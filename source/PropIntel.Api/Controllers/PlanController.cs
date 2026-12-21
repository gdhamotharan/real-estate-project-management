using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;
using PropIntel.Api.Services.Plan;
using static PropIntel.Api.Services.Plan.J;

namespace PropIntel.Api.Controllers;

/// <summary>
/// The plan of a project: charter, land being put together, work, schedule, people, money, risks, changes and handover.
/// The project manager or an administrator changes the plan; a member of the team reads it, raises risks and issues,
/// and reports on the activities they own. Prices, payments, budgets and owners' contact details are sent only to those
/// who manage the project or hold a role in MoneyRoles. The mock API has the same rules in server/plan/routes.js.
/// </summary>
public partial class PlanController(AppDb db, FileStore files) : ApiControllerBase(db)
{
    private const string Manager = "Project manager";
    private bool Admin => User.IsInRole(Roles.Administrator);
    private string Actor => Me.Length > 0 ? Me : "Administrator";
    private static string Today => Clock.Day;

    public record Access(Project Project, bool Manages, List<string> Roles, List<string> People, List<string> Holidays, List<object> Properties, List<Property> AllProperties, Dictionary<string, object> Linked)
    {
        /// <summary>The land the project was made from.</summary>
        public object? Opportunity { get; init; }
        public Dictionary<string, List<string>> MemberRoles => Project.Members.GroupBy(m => m.Name).ToDictionary(g => g.Key, g => g.Select(m => m.Role).ToList());
        public List<string> Team => [.. Project.Members.Select(m => m.Name).Distinct()];
        public bool Member => Manages || Roles.Count > 0;
        public bool Money => Manages || Roles.Any(PlanLists.MoneyRoles.Contains);
    }

    private async Task<List<string>> People() =>
        [.. (await Db.Users.AsNoTracking().Where(u => u.Active).Select(u => u.DisplayName).ToListAsync())
            .Concat(await Db.People.AsNoTracking().Where(x => x.UserId == null && x.Active).Select(x => x.Name).ToListAsync()).Distinct().Order(StringComparer.Ordinal)];

    // Null when there is no such project, or this person has no part in it: the two look the same.
    private async Task<Access?> AccessTo(string projectId)
    {
        var p = await Db.Projects.AsNoTracking().Include(x => x.Members).FirstOrDefaultAsync(x => x.Id == projectId);
        if (p is null) return null;
        var roles = p.Members.Where(m => m.Name == Me).Select(m => m.Role).ToList();
        if (!Admin && roles.Count == 0) return null;
        var all = await Db.Properties.AsNoTracking().OrderBy(x => x.Id).ToListAsync();
        var names = all.Where(x => p.PropertyIds.Contains(x.Id)).Select(x => (object)new { id = x.Id, name = x.Name }).ToList();
        // What the organization has recorded on each property a parcel can be linked to: title chain, legal registers and documents.
        var titles = await Db.TitleInstruments.AsNoTracking().Where(t => t.Status != "Withdrawn").GroupBy(t => t.PropertyId).Select(g => new { g.Key, n = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.n);
        var legal = await Db.LegalRecords.AsNoTracking().GroupBy(t => t.PropertyId).Select(g => new { g.Key, n = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.n);
        var docs = await Db.DocumentFiles.AsNoTracking().Where(d => d.PropertyId != "").GroupBy(t => t.PropertyId).Select(g => new { g.Key, n = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.n);
        var linked = all.ToDictionary(x => x.Id, x => (object)new
        {
            id = x.Id, name = x.Name, owner = x.Owner, survey = string.Join("/", new[] { x.Survey, x.Subdivision }.Where(v => v.Length > 0)), village = x.Village, area = x.Area,
            titleEntries = titles.GetValueOrDefault(x.Id), legalRecords = legal.GetValueOrDefault(x.Id), documents = docs.GetValueOrDefault(x.Id),
        });
        return new(p, Admin || roles.Contains(Manager), roles, await People(), await Db.Holidays.AsNoTracking().Select(h => h.Day).ToListAsync(), names, all, linked) { Opportunity = (await OpportunitiesOfProjects()).GetValueOrDefault(p.Id) };
    }

    private static PlanDoc Blank(string projectId) => new()
    {
        ProjectId = projectId,
        HandoverRules = PlanLists.HandoverRules.ToDictionary(r => r.Key, _ => true),
    };
    private async Task<PlanDoc> Load(string projectId, bool track = false)
    {
        var row = track ? await Db.Plans.FindAsync(projectId) : await Db.Plans.AsNoTracking().FirstOrDefaultAsync(x => x.ProjectId == projectId);
        var plan = row is null ? Blank(projectId) : JsonSerializer.Deserialize<PlanDoc>(row.Data, PlanDoc.Json)!;
        foreach (var (key, _) in PlanLists.HandoverRules) plan.HandoverRules.TryAdd(key, true);
        // A plan stored by an older version, with parcel facts of its own (or parcels not yet registered while its land is
        // known): those move to the register now, the plan's values winning. Decided before the facts are read in.
        var move = row is not null && (plan.Parcels.Any(x => PlanLand.NeedsMoving(x, false)) || plan.Parcels.Any(x => x.LandParcelId.Length == 0) && await Db.Opportunities.AnyAsync(o => o.ProjectId == projectId));
        // One copy of a parcel (PlanLand): its facts are read from the land register.
        await PlanLand.Compose(Db, [plan]);
        if (move)
        {
            var saved = await Db.Plans.FindAsync(projectId);
            if (saved is not null)
            {
                saved.Data = await PlanLand.Store(Db, plan, "LandIntel");
                Db.PlanLogs.Add(new PlanLog { ProjectId = projectId, At = DateTime.UtcNow, Actor = "LandIntel", Area = "Land", Action = "Parcel facts moved to the land register" });
                await Db.SaveChangesAsync();
            }
        }
        await WithSteps(projectId, plan);
        return plan;
    }

    // The plan brought in line with the project's steps (PlanSteps), and saved when that changed it.
    private async Task WithSteps(string projectId, PlanDoc plan)
    {
        var steps = await Db.Projects.AsNoTracking().Where(p => p.Id == projectId).SelectMany(p => p.Steps)
            .Select(s => new { s.Key, s.Title, s.PropertyId, s.Stage, s.Assignee, s.Days, s.StartOn, s.Status, Checks = s.Checks.OrderBy(c => c.Position).Select(c => c.Text).ToList() }).ToListAsync();
        var log = await Db.ProjectLogs.AsNoTracking().Where(h => h.ProjectId == projectId && h.Step != "").OrderBy(h => h.Seq).Select(h => new { h.Step, h.Action, h.At }).ToListAsync();
        var names = await Db.Properties.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name);
        var changed = PlanSteps.Sync(plan, [.. steps.Select(s => new PlanSteps.Step(s.Key, s.Title, s.PropertyId, s.Stage, s.Assignee, s.Days, s.StartOn, s.Status, s.Checks))],
            [.. log.Select(h => new PlanSteps.Event(h.Step, h.Action, PropIntel.Api.Services.Clock.At(h.At).ToString("yyyy-MM-dd")))], id => names.GetValueOrDefault(id));
        if (!changed) return;
        var data = await PlanLand.Store(Db, plan, "LandIntel");
        var row = await Db.Plans.FindAsync(projectId);
        if (row is null) Db.Plans.Add(new PlanRecord { ProjectId = projectId, Data = data, Rev = plan.Rev });
        else row.Data = data;
        Db.PlanLogs.Add(new PlanLog { ProjectId = projectId, At = DateTime.UtcNow, Actor = "LandIntel", Area = "Steps", Action = "Plan updated from the project's steps" });
        await Db.SaveChangesAsync();
    }
    /// <summary>Every plan of the organization with its project's name: for people's load and survey numbers entered twice.</summary>
    private async Task<List<(string ProjectId, string Project, PlanDoc Plan)>> AllPlans()
    {
        var names = await Db.Projects.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name);
        var all = (await Db.Plans.AsNoTracking().ToListAsync()).Where(r => names.ContainsKey(r.ProjectId))
            .Select(r => (r.ProjectId, names[r.ProjectId], JsonSerializer.Deserialize<PlanDoc>(r.Data, PlanDoc.Json)!)).ToList();
        await PlanLand.Compose(Db, [.. all.Select(x => x.Item3)]);
        return all;
    }

    private static Cpm.Result Scheduled(PlanDoc plan, Access access) =>
        Cpm.Schedule(plan.Activities, plan.Links, plan.Charter.StartOn, Today, [.. access.Holidays, .. plan.Calendar.Holidays.Select(h => h.Day)], plan.Calendar.Weekend);

    /// <summary>Someone limited to some parcels sees those, and the work, risks and money of the whole project or of those parcels.</summary>
    private static PlanDoc Within(PlanDoc whole, List<string> ids)
    {
        var plan = whole.Copy(); bool Keep(JsonObject x) => S(x, "parcelId").Length == 0 || ids.Contains(S(x, "parcelId"));
        var parents = plan.Activities.Select(a => a.Parent).Where(p => p.Length > 0).ToHashSet();
        var acts = plan.Activities.Where(a => a.ParcelIds.Count == 0 || a.ParcelIds.Any(ids.Contains)).ToList();
        for (var again = true; again;) { var kids = acts.Select(a => a.Parent).ToHashSet(); var next = acts.Where(a => !parents.Contains(a.Id) || kids.Contains(a.Id)).ToList(); again = next.Count != acts.Count; acts = next; }
        var shown = acts.Select(a => a.Id).ToHashSet();
        plan.Parcels = plan.Parcels.Where(x => ids.Contains(x.Id)).ToList(); plan.Activities = acts; plan.Links = plan.Links.Where(l => shown.Contains(l.From) && shown.Contains(l.To)).ToList();
        foreach (var name in new[] { "risks", "issues", "deliverables", "allocations", "budget" }) plan.Lists[name] = plan.List(name).Where(Keep).ToList();
        plan.Visits = plan.Visits.Where(v => v.ParcelId.Length == 0 || ids.Contains(v.ParcelId)).ToList();
        return plan;
    }

    private static JsonObject Node(object value) => (JsonObject)JsonSerializer.SerializeToNode(value, PlanDoc.Json)!;
    private static string Code(Dictionary<string, string> codes, Activity? a) => a is null ? "" : $"{codes.GetValueOrDefault(a.Id)} {a.Name}".Trim();

    // ---- What the pages are sent ----
    private object View(PlanDoc whole, Access access, List<(string ProjectId, string Project, PlanDoc Plan)> all)
    {
        var scope = access.Manages ? null : whole.Scopes.FirstOrDefault(x => x.Person == Me);
        var plan = scope is null ? whole : Within(whole, scope.ParcelIds);
        var now = Today; var sch = Scheduled(plan, access); var rows = sch.Rows; var cal = sch.Calendar;
        var codes = Cpm.Numbering(plan.Activities); var progress = Cpm.Progress(plan.Activities, rows);
        var baseline = plan.Baselines.LastOrDefault(); var bases = (baseline?.Activities ?? []).ToDictionary(b => b.Id);
        var byId = plan.Activities.ToDictionary(a => a.Id);
        string ParcelName(string id) => plan.Parcels.FirstOrDefault(x => x.Id == id)?.Name ?? id;
        string Label(string id) => Code(codes, byId.GetValueOrDefault(id));
        int Between(string from, string to) => cal?.Between(from, to) ?? 0;

        List<string> GateReasons(Activity a) => a.Gate != "legal" ? [] : a.ParcelIds.SelectMany(id =>
        {
            var parcel = plan.Parcels.FirstOrDefault(x => x.Id == id);
            if (parcel is null) return Enumerable.Empty<string>();
            if (parcel.Surveys.Count == 0) return [$"No survey number is recorded for {parcel.Name}"];
            return parcel.Surveys.Where(s => s.Legal is not ("Cleared" or "Cleared with conditions")).Select(s => $"Title not cleared: {parcel.Name}, Sy. No. {s.Number} ({s.Legal})");
        }).ToList();

        var order = new List<(Activity A, int Depth)>();
        void Walk(string parent, int depth) { foreach (var a in plan.Activities.Where(x => x.Parent == parent).OrderBy(x => x.Order)) { order.Add((a, depth)); Walk(a.Id, depth + 1); } }
        Walk("", 0);
        var issues = plan.List("issues");
        var activities = order.Select(item =>
        {
            var (a, depth) = item; var r = rows.GetValueOrDefault(a.Id); var b = bases.GetValueOrDefault(a.Id); var kids = plan.Activities.Any(x => x.Parent == a.Id);
            var blockedBy = r is not null && !r.Done && !kids ? r.WaitsFor.Select(id => $"Waits for {Label(id)}").Concat(GateReasons(a)).ToList() : [];
            // Blocked: held by a gate, such as a title not cleared. Waiting: earlier work is not finished yet, as planned.
            var gated = r is not null && !r.Done && !kids && GateReasons(a).Count > 0;
            var status = r is null ? "Not scheduled" : r.Done ? "Completed" : gated && !r.Begun ? "Blocked" : r.Late ? "Delayed" : r.Begun ? "In progress" : blockedBy.Count > 0 ? "Waiting" : "Not started";
            var o = Node(a);
            if (!access.Money) { o.Remove("budget"); o.Remove("actualCost"); }
            o["notBefore"] = a.Start; o["code"] = codes.GetValueOrDefault(a.Id); o["depth"] = depth; o["hasChildren"] = kids;
            o["start"] = r?.Start ?? ""; o["finish"] = r?.Finish ?? ""; o["lateStart"] = r?.LateStart ?? ""; o["lateFinish"] = r?.LateFinish ?? ""; o["days"] = r?.Days ?? 0;
            o["totalFloat"] = r?.TotalFloat ?? 0; o["freeFloat"] = r?.FreeFloat ?? 0; o["critical"] = r?.Critical ?? false; o["progress"] = progress.GetValueOrDefault(a.Id);
            o["status"] = status; o["blockedBy"] = Node(new { list = blockedBy })["list"]!.DeepClone();
            o["waiting"] = issues.Any(i => S(i, "kind") == "Query" && S(i, "activityId") == a.Id && S(i, "answeredOn").Length == 0 && S(i, "status") is not ("Resolved" or "Closed"));
            o["baselineStart"] = b?.Start ?? ""; o["baselineFinish"] = b?.Finish ?? ""; o["variance"] = b is not null && r is not null ? Between(b.Finish, r.Finish) : null;
            o["predecessors"] = Node(new { list = plan.Links.Where(l => l.To == a.Id).Select(l => new { l.Id, l.From, l.To, l.Type, l.Lag, name = Label(l.From) }) })["list"]!.DeepClone();
            o["successors"] = Node(new { list = plan.Links.Where(l => l.From == a.Id).Select(l => new { l.Id, l.From, l.To, l.Type, l.Lag, name = Label(l.To) }) })["list"]!.DeepClone();
            o["parcels"] = Node(new { list = a.ParcelIds.Select(ParcelName) })["list"]!.DeepClone();
            return o;
        }).ToList();
        var leaves = activities.Where(a => !B(a, "hasChildren")).ToList();

        // Land
        var risks = plan.List("risks").Select(r =>
        {
            var o = (JsonObject)r.DeepClone(); var residual = PlanMeasures.ResidualOf(r); var closed = S(r, "status") == "Closed";
            o["score"] = PlanMeasures.ScoreOf(r); o["residual"] = residual; o["band"] = PlanMeasures.BandOf(residual);
            o["escalation"] = residual >= 15 && !closed ? "Steering committee" : residual >= 8 && !closed ? "Project manager" : "Risk owner";
            o["parcel"] = S(r, "parcelId").Length > 0 ? ParcelName(S(r, "parcelId")) : "";
            o["age"] = S(r, "identifiedOn").Length > 0 ? Math.Max(0, Between(S(r, "identifiedOn"), now)) : 0;
            return o;
        }).ToList();
        object OwnerOut(Owner o, double extent)
        {
            var paid = o.Payments.Where(x => x.PaidOn.Length > 0).Sum(x => x.Amount);
            var share = extent > 0 ? Math.Round(o.Extent / extent * 1000) / 10 : (double?)null;
            return access.Money
                ? new { o.Id, o.Name, o.Extent, share, o.Commercial, o.AgreementOn, o.RegisteredOn, o.RegistrationNo, o.Note, o.Contact, o.Asking, o.Negotiated, o.Approved, o.Agreement, o.Advance, o.Payments, paid, outstanding = Math.Max(0, o.Agreement - paid), restricted = false }
                : new { o.Id, o.Name, o.Extent, share, o.Commercial, o.AgreementOn, o.RegisteredOn, o.RegistrationNo, o.Note, Contact = "", Asking = 0L, Negotiated = 0L, Approved = 0L, Agreement = 0L, Advance = 0L, Payments = new List<Payment>(), paid = 0L, outstanding = 0L, restricted = true };
        }
        var parcels = plan.Parcels.Select(x =>
        {
            var extent = PlanMeasures.ExtentOf(x); var o = Node(x);
            // Tasks done on the parcel: a measure of work, shown beside the state of the land and never instead of it.
            var tasks = leaves.Where(a => a["parcelIds"]!.AsArray().Any(id => id?.GetValue<string>() == x.Id)).ToList(); var finished = tasks.Count(a => S(a, "status") == "Completed");
            o["owners"] = JsonSerializer.SerializeToNode(x.Owners.Select(w => OwnerOut(w, extent)), PlanDoc.Json);
            o["extent"] = extent; o["kharabTotal"] = PlanMeasures.KharabOf(x); o["usable"] = Math.Max(0, extent - PlanMeasures.KharabOf(x));
            o["readiness"] = JsonSerializer.SerializeToNode(PlanMeasures.Readiness(x, plan.List("risks")), PlanDoc.Json);
            var walked = PlanExtra.Area(x.Boundary); var checks = PlanMeasures.Mismatches(x);
            if (walked > 0 && extent > 0 && Math.Abs(walked - extent) / extent > 0.05) checks.Add(new { kind = "Boundary walked differs from the extent on record by more than 5%", a = walked, b = extent });
            o["mismatches"] = JsonSerializer.SerializeToNode(checks, PlanDoc.Json); o["boundaryArea"] = walked;
            o["property"] = x.PropertyId.Length > 0 && access.Linked.TryGetValue(x.PropertyId, out var linked) ? JsonSerializer.SerializeToNode(linked, PlanDoc.Json) : null;
            o["cleared"] = x.Surveys.Count(s => s.Legal == "Cleared");
            o["work"] = Node(new { done = finished, total = tasks.Count, percent = tasks.Count > 0 ? (int?)Math.Round(100.0 * finished / tasks.Count) : null });
            o["risks"] = JsonSerializer.SerializeToNode(risks.Where(r => S(r, "parcelId") == x.Id && S(r, "status") != "Closed").Select(r => new { id = S(r, "id"), title = S(r, "title"), band = S(r, "band") }), PlanDoc.Json);
            return o;
        }).ToList();
        var totals = PlanMeasures.Land(plan);
        var others = all.Where(o => o.ProjectId != plan.ProjectId);
        var holders = plan.Parcels.Where(q => q.Stage != "Dropped").SelectMany(q => q.Owners).GroupBy(o => o.Name).Select(g => new { name = g.Key, extent = g.Sum(o => o.Extent), share = totals.Identified > 0 ? Math.Round(g.Sum(o => o.Extent) / totals.Identified * 1000) / 10 : 0 }).OrderByDescending(h => h.extent).Take(10);
        var duplicates = PlanMeasures.Duplicates(plan, others);
        var land = new
        {
            totals, contiguity = PlanMeasures.Contiguity(plan), duplicates, overlaps = PlanExtra.Overlaps(plan.Parcels),
            byStage = PlanLists.Pipeline.Select(stage => new { stage, parcels = plan.Parcels.Count(x => x.Stage == stage), extent = plan.Parcels.Where(x => x.Stage == stage).Sum(PlanMeasures.ExtentOf) }),
            holders,
        };

        // Money, people, performance
        var money = PlanMeasures.Budget(plan, now);
        var load = PlanMeasures.Workload(all.Where(o => o.ProjectId != plan.ProjectId).Append((plan.ProjectId, access.Project.Name, plan)), now);
        var mine = plan.List("allocations").Select(a => S(a, "person")).Concat(plan.List("profiles").Select(f => S(f, "person"))).ToHashSet();
        var ownLoad = new PlanMeasures.Load(load.Weeks, load.Rows.Where(r => mine.Contains(r.Person)).ToList());
        var reference = baseline?.Finish is { Length: > 0 } bf ? bf : plan.Charter.FinishOn;
        int? variance = reference.Length > 0 && sch.Finish.Length > 0 && cal is not null ? cal.Between(reference, sch.Finish) : null;
        var legalOpen = plan.Parcels.Where(x => x.Stage != "Dropped" && (x.Surveys.Count == 0 || x.Surveys.Any(s => s.Legal is not ("Cleared" or "Cleared with conditions"))))
            .SelectMany(x => x.Owners.Where(o => o.AgreementOn.Length > 0)).Sum(o => o.Extent);
        var (overallHealth, healthLines) = PlanMeasures.Health(plan, totals, money, variance, ownLoad, legalOpen, baseline is not null ? "baseline" : "target date");
        var evm = cal is not null ? PlanMeasures.EarnedValue(plan, baseline, cal, progress, now) : null;
        var done = leaves.Count(a => S(a, "status") == "Completed");
        int? planned = null;
        if (baseline is not null && cal is not null)
        {
            var at = cal.Index(now) + 1; double total = 0, due = 0;
            foreach (var b in baseline.Activities.Where(x => !x.Summary)) { int from = cal.Index(b.Start), to = cal.Index(b.Finish) + 1, span = Math.Max(1, to - from); total += span; due += span * Math.Clamp((double)(at - from) / span, 0, 1); }
            planned = total > 0 ? (int)Math.Round(due / total * 100) : null;
        }
        var weights = leaves.Select(a => (P: N(a, "progress"), W: Math.Max(N(a, "days"), B(a, "milestone") ? 0 : 1))).ToList();
        var overall = weights.Sum(w => w.W) is > 0 and var tw ? (int)Math.Round(weights.Sum(w => w.P * w.W) / tw) : 0;

        // Handover: every enabled condition must hold.
        var kept = plan.Parcels.Where(x => x.Stage != "Dropped").ToList(); var overdue = money.Land.Dues.Where(d => d.Overdue).ToList();
        var before = leaves.Where(a => S(a, "tkey") is not ("handover" or "handoverreport")).ToList();
        var openHigh = risks.Count(r => S(r, "band") == "High" && S(r, "status") != "Closed");
        var openIssues = issues.Count(i => S(i, "severity") is "High" or "Critical" && S(i, "status") is not ("Resolved" or "Closed"));
        var deliverables = plan.List("deliverables");
        var notFeasible = kept.Count(x => !PlanMeasures.Feasible(x));
        var facts = new Dictionary<string, (bool Met, string Detail)>
        {
            ["registered"] = (totals.Target > 0 && totals.Registered >= totals.Target, totals.Target > 0 ? $"{Math.Round(totals.Registered / totals.Target * 100)}% of the target is registered" : "No target extent is set"),
            ["cleared"] = (kept.Count > 0 && kept.All(x => x.Surveys.Count > 0 && x.Surveys.All(s => s.Legal == "Cleared")), $"{kept.SelectMany(x => x.Surveys).Count(s => s.Legal != "Cleared")} survey number(s) not cleared{(kept.Any(x => x.Surveys.Count == 0) ? "; a parcel has no survey number recorded" : "")}"),
            ["technical"] = (kept.Count > 0 && notFeasible == 0, $"{notFeasible} parcel(s) not found feasible"),
            ["risks"] = (openHigh == 0, $"{openHigh} open"),
            ["issues"] = (openIssues == 0, $"{openIssues} open"),
            ["deliverables"] = (deliverables.Where(d => B(d, "mandatory")).All(d => S(d, "status") == "Accepted"), $"{deliverables.Count(d => B(d, "mandatory") && S(d, "status") != "Accepted")} not accepted"),
            ["activities"] = (before.Count > 0 && before.All(a => S(a, "status") == "Completed"), $"{before.Count(a => S(a, "status") != "Completed")} not completed"),
            ["payments"] = (overdue.Count == 0, $"{overdue.Count} overdue"),
        };
        var conditions = PlanLists.HandoverRules.Select(r => new { key = r.Key, label = r.Label, enabled = plan.HandoverRules.GetValueOrDefault(r.Key, true), met = facts[r.Key].Met, detail = facts[r.Key].Detail }).ToList();
        var handover = new { conditions, ready = conditions.Where(c => c.enabled).All(c => c.met), record = plan.Handover };

        // What wants attention now, the most pressing first.
        var attention = new List<object>();
        void Note(string tone, string text, string tab, string id = "") => attention.Add(new { tone, text, tab, id });
        if (sch.Error.Length > 0) Note("red", sch.Error, "wbs");
        foreach (var d in duplicates) { var j = Node(d); Note("red", $"Survey number {S(j, "survey")} is entered twice: {j["first"]!["parcel"]} and {j["second"]!["parcel"]}", "land", j["second"]!["parcelId"]!.GetValue<string>()); }
        foreach (var o in land.overlaps.Select(Node)) Note("red", $"Boundaries overlap: {S(o, "names")}. Check with the survey sketches.", "land", S(o, "a"));
        foreach (var r in risks.Where(x => S(x, "band") == "High" && S(x, "status") != "Closed")) Note("red", $"High risk {S(r, "id")}: {S(r, "title")}", "risks", S(r, "id"));
        foreach (var a in leaves.Where(x => S(x, "status") == "Delayed" && B(x, "critical"))) Note("red", $"Delayed on the critical path: {S(a, "code")} {S(a, "name")}", "gantt", S(a, "id"));
        if (access.Money) foreach (var d in overdue) Note("red", $"Payment overdue to {d.Owner}: {d.Label}", "land", d.ParcelId);
        foreach (var r in ownLoad.Rows.Where(x => x.Peak > 100)) Note("amber", $"{r.Person} is allocated {r.Peak}% in a coming week", "resources");
        foreach (var a in leaves.Where(x => S(x, "status") == "Blocked")) Note("amber", $"Blocked: {S(a, "code")} {S(a, "name")}. {a["blockedBy"]!.AsArray().Last()}", "wbs", S(a, "id"));
        foreach (var a in leaves.Where(x => S(x, "status") == "Delayed" && !B(x, "critical"))) Note("amber", $"Delayed: {S(a, "code")} {S(a, "name")}", "gantt", S(a, "id"));
        foreach (var i in issues.Where(x => S(x, "status") is not ("Resolved" or "Closed") && S(x, "targetOn").Length > 0 && string.CompareOrdinal(S(x, "targetOn"), now) < 0)) Note("amber", $"Issue {S(i, "id")} is past its target date: {S(i, "title")}", "issues", S(i, "id"));
        foreach (var i in issues.Where(x => S(x, "kind") == "Query" && S(x, "sentOn").Length > 0 && S(x, "answeredOn").Length == 0 && Between(S(x, "sentOn"), now) > 5)) Note("amber", $"Query {S(i, "id")} has waited {Between(S(i, "sentOn"), now)} working days for {(S(i, "responder") is { Length: > 0 } who ? who : "an answer")}", "issues", S(i, "id"));
        foreach (var c in plan.List("changes").Where(x => S(x, "status") == "Submitted")) Note("blue", $"Change request {S(c, "id")} is waiting for a decision", "changes", S(c, "id"));
        foreach (var d in deliverables.Where(x => S(x, "status") == "Submitted")) Note("blue", $"Deliverable {S(d, "id")} is waiting for review: {S(d, "name")}", "deliverables", S(d, "id"));
        if (access.Money) foreach (var d in money.Land.Dues.Where(x => !x.Overdue && x.DueOn.Length > 0 && Between(now, x.DueOn) <= 10)) Note("blue", $"Payment due to {d.Owner} on {d.DueOn}: {d.Label}", "land", d.ParcelId);
        foreach (var x in parcels.Where(q => S(q, "stage") != "Dropped")) foreach (var m in x["mismatches"]!.AsArray()) Note("blue", $"{S(x, "name")}: {m!["kind"]!.GetValue<string>().ToLowerInvariant()}", "land", S(x, "id"));
        foreach (var m in activities.Where(a => B(a, "milestone") && S(a, "status") != "Completed" && S(a, "finish").Length > 0 && Between(now, S(a, "finish")) is >= 0 and <= 10)) Note("blue", $"Milestone within 10 working days: {S(m, "name")}", "milestones", S(m, "id"));

        var changes = plan.List("changes").Select(c =>
        {
            var o = (JsonObject)c.DeepClone();
            if (S(c, "status") is "Approved" or "Rejected" or "Withdrawn") return o;
            o["waitingOn"] = S(c, "status") == "Submitted" ? PlanExtra.WaitingOn(plan, "changes", (int)N(c, "step")) : "";
            var trial = plan.Copy(); ApplyChange(trial, c);
            var after = Scheduled(trial, access);
            var moved = after.Rows.Where(kv => !kv.Value.Summary && rows.GetValueOrDefault(kv.Key)?.Finish != kv.Value.Finish).Select(kv => Label(kv.Key)).ToList();
            o["impact"] = Node(new { finishBefore = sch.Finish, finishAfter = after.Finish, days = sch.Finish.Length > 0 && after.Finish.Length > 0 && cal is not null ? cal.Between(sch.Finish, after.Finish) : 0, moved, cost = N(c, "budgetDelta"), extent = N(c, "extentDelta"), error = after.Error });
            return o;
        }).ToList();

        var charter = Node(plan.Charter);
        if (!access.Money) { charter["maxBudget"] = null; charter["targetCostPerAcre"] = null; }
        var businessCase = Node(plan.BusinessCase);
        if (!access.Money) { businessCase["revenue"] = ""; businessCase["landCost"] = ""; businessCase["developmentCost"] = ""; businessCase["restricted"] = true; }
        JsonObject Hide(JsonObject d) => B(d, "confidential") && !access.Money ? new JsonObject { ["id"] = S(d, "id"), ["title"] = "Confidential decision", ["on"] = S(d, "on"), ["by"] = "", ["detail"] = "", ["reference"] = "", ["confidential"] = true, ["restricted"] = true } : d;
        object? Money()
        {
            if (!access.Money) return null;
            var lines = money.Lines.Select(l => { var o = (JsonObject)l.Item.DeepClone(); o["original"] = l.Original; o["approved"] = l.Approved; o["committed"] = l.Committed; o["actual"] = l.Actual; o["accrued"] = l.Accrued; o["remaining"] = l.Remaining; o["toComplete"] = l.ToComplete; o["atCompletion"] = l.AtCompletion; o["variance"] = l.Variance; o["fromOwners"] = l.FromOwners; return o; });
            return new { lines, totals = money.Totals, land = money.Land, ceiling = money.Ceiling, perAcre = money.PerAcre };
        }
        var profiles = plan.List("profiles").Select(f => { var o = (JsonObject)f.DeepClone(); if (!access.Money) o["costRate"] = null; return o; });
        return new
        {
            project = new { id = access.Project.Id, name = access.Project.Name, client = access.Project.Client, properties = access.Properties, opportunity = access.Opportunity }, rev = whole.Rev, today = now,
            scope = scope is null ? null : new { parcels = scope.ParcelIds },
            routes = new Dictionary<string, List<RouteStep>> { ["changes"] = plan.Routes.GetValueOrDefault("changes") ?? [], ["deliverables"] = plan.Routes.GetValueOrDefault("deliverables") ?? [], ["businessCase"] = plan.Routes.GetValueOrDefault("businessCase") ?? [] },
            delegations = plan.Delegations, scopes = access.Manages ? plan.Scopes : [], extraWork = plan.ExtraWork, photos = plan.Photos, snapshots = plan.Snapshots, leave = plan.List("leave"),
            visits = plan.Visits.OrderByDescending(v => v.CheckIn.At, StringComparer.Ordinal).Select(v => { var o = Node(v); o["activity"] = Label(v.ActivityId); o["parcel"] = ParcelName(v.ParcelId); return o; }), siteRadius = plan.SiteRadius,
            can = new { manage = access.Manages, member = access.Member, money = access.Money },
            empty = !plan.Activities.Any(a => !PlanSteps.FromStep(a)) && plan.Parcels.Count == 0 && plan.Charter.TargetExtent == 0,
            charter, businessCase, governance = plan.Governance, calendar = plan.Calendar, rules = plan.Rules, thresholds = plan.Thresholds, handoverRules = plan.HandoverRules,
            activities, links = plan.Links,
            schedule = new
            {
                start = activities.Select(a => S(a, "start")).Where(s => s.Length > 0).Order(StringComparer.Ordinal).FirstOrDefault() ?? "", finish = sch.Finish, critical = sch.Critical, error = sch.Error,
                target = plan.Charter.FinishOn, baselineFinish = baseline?.Finish ?? "", variance, reference = baseline is not null ? "baseline" : plan.Charter.FinishOn.Length > 0 ? "target date" : "",
                progress = overall, planned, done, total = leaves.Count,
            },
            baselines = plan.Baselines.Select(b => new { b.Id, b.Name, b.At, b.By, b.ChangeId, b.Rule, b.Finish, activities = b.Activities.Count, budget = access.Money ? b.Activities.Sum(x => x.Budget) : (long?)null }),
            parcels, land, risks,
            issues = issues.Select(i => { var o = (JsonObject)i.DeepClone(); var from = S(i, "sentOn").Length > 0 ? S(i, "sentOn") : S(i, "raisedOn"); o["age"] = from.Length > 0 ? Math.Max(0, Between(from, S(i, "answeredOn").Length > 0 ? S(i, "answeredOn") : now)) : 0; return o; }),
            changes,
            deliverables = deliverables.Select(d => { var o = (JsonObject)d.DeepClone(); o["waitingOn"] = S(d, "status") != "Submitted" ? "" : plan.Routes.GetValueOrDefault("deliverables") is { Count: > 0 } ? PlanExtra.WaitingOn(plan, "deliverables", (int)N(d, "step")) : S(d, "reviewer") is { Length: > 0 } rv ? rv : "Project manager"; return o; }),
            stakeholders = plan.List("stakeholders"), raci = plan.List("raci"), meetings = plan.List("meetings"), decisions = plan.List("decisions").Select(Hide),
            allocations = plan.List("allocations"), profiles, load = ownLoad,
            money = Money(), evm = access.Money ? evm : null, health = new { overall = overallHealth, lines = healthLines }, attention, handover,
            meta = new
            {
                pipeline = PlanLists.Pipeline, technicalStates = PlanLists.TechnicalStates, legalStates = PlanLists.LegalStates, commercialStates = PlanLists.CommercialStates, dealTypes = PlanLists.DealTypes,
                linkTypes = PlanLists.LinkTypes, evmRules = PlanLists.EvmRules, workstreams = PlanLists.Workstreams, units = PlanLists.Units.Select(u => new { code = u.Code, label = u.Label }), states = PlanLists.StateDocuments.Keys,
                documents = PlanLists.DocumentsOf(plan.Charter.State), templates = new[] { new { code = PlanLists.ProgrammeCode, name = PlanLists.ProgrammeName, description = PlanLists.ProgrammeDescription } },
                people = access.Member ? access.People : [], members = access.Project.Members.Select(m => new { m.Name, m.Role }), holidays = access.Holidays.Count,
                roles = access.Project.Members.Select(m => m.Role).Concat(PlanLists.MoneyRoles).Distinct().Order(StringComparer.Ordinal), routeKinds = PlanExtra.RouteKinds,
                properties = access.Manages ? access.AllProperties.Select(x => new { id = x.Id, name = x.Name, survey = string.Join("/", new[] { x.Survey, x.Subdivision }.Where(v => v.Length > 0)), village = x.Village, taluk = x.Taluk, district = x.District, owner = x.Owner, location = x.Location }).ToList<object>() : [],
            },
        };
    }

    [HttpGet("projects/{projectId}/plan")]
    public async Task<IActionResult> Get(string projectId)
    {
        if (await AccessTo(projectId) is not { } access) return Fail(404, "Project not found");
        // Who looked at prices, payments and budgets is recorded, once a day for each person.
        if (access.Money)
        {
            var since = DateTime.UtcNow.Date;
            if (!await Db.PlanLogs.AnyAsync(h => h.ProjectId == projectId && h.Area == "Access" && h.Actor == Actor && h.At >= since) && await Db.Projects.AnyAsync(x => x.Id == projectId))
            {
                Db.PlanLogs.Add(new PlanLog { ProjectId = projectId, At = DateTime.UtcNow, Actor = Actor, Area = "Access", Action = "Viewed restricted figures", Detail = "Prices, payments and budget" });
                await Db.SaveChangesAsync();
            }
        }
        return Ok(View(await Load(projectId), access, await AllPlans()));
    }

    /// <summary>Who changed what, newest first. Entries about money are for those who may see it.</summary>
    [HttpGet("projects/{projectId}/plan/history")]
    public async Task<IActionResult> History(string projectId)
    {
        if (await AccessTo(projectId) is not { } access) return Fail(404, "Project not found");
        var items = await Db.PlanLogs.AsNoTracking().Where(h => h.ProjectId == projectId && (access.Money || (h.Area != "Budget" && h.Area != "Owner")))
            .OrderByDescending(h => h.Seq).Take(500).Select(h => new { projectId = h.ProjectId, at = h.At, actor = h.Actor, area = h.Area, action = h.Action, detail = h.Detail }).ToListAsync();
        return Ok(new { items });
    }

    /// <summary>One line for each project this person may open, for the portfolio.</summary>
    [HttpGet("portfolio")]
    public async Task<IActionResult> Portfolio()
    {
        var all = await AllPlans(); var items = new List<object>();
        foreach (var id in await Db.Projects.AsNoTracking().OrderBy(p => p.Id).Select(p => p.Id).ToListAsync())
        {
            if (await AccessTo(id) is not { } access) continue;
            var plan = all.FirstOrDefault(x => x.ProjectId == id).Plan ?? Blank(id);
            var v = Node(View(plan, access, all));
            var high = v["risks"]!.AsArray().Select(r => r!.AsObject()).Where(r => S(r, "band") == "High" && S(r, "status") != "Closed").Select(r => new { id = S(r, "id"), title = S(r, "title") });
            var c = v["charter"]!.AsObject(); var sch = v["schedule"]!.AsObject(); var money = v["money"] as JsonObject;
            items.Add(new
            {
                id, name = access.Project.Name, client = access.Project.Client, planned = !B(v, "empty"), code = S(c, "code"), programme = S(c, "programme"), sponsor = S(c, "sponsor"),
                manager = S(c, "manager") is { Length: > 0 } m ? m : access.Project.Members.FirstOrDefault(x => x.Role == Manager)?.Name ?? "",
                region = S(c, "region"), city = S(c, "city"), microMarket = S(c, "microMarket"), unit = S(c, "unit"), location = S(c, "location"),
                health = v["health"]!["overall"]!.GetValue<string>(), lines = v["health"]!["lines"], totals = v["land"]!["totals"], parcels = plan.Parcels.Count(x => x.Stage != "Dropped"),
                start = S(sch, "start") is { Length: > 0 } s ? s : S(c, "startOn"), finish = S(sch, "finish"), target = S(c, "finishOn"), variance = sch["variance"], progress = sch["progress"], planned100 = sch["planned"],
                approved = money is null ? null : (double?)(N(money["totals"]!.AsObject(), "approved") is > 0 and var ap ? ap : N(money, "ceiling")), forecast = money is null ? null : (double?)N(money["totals"]!.AsObject(), "atCompletion"),
                highRisks = high, pendingChanges = v["changes"]!.AsArray().Count(x => S(x!.AsObject(), "status") == "Submitted"),
                attention = v["attention"]!.AsArray().Count(x => S(x!.AsObject(), "tone") == "red"),
                critical = v["activities"]!.AsArray().Select(x => x!.AsObject()).Where(a => B(a, "critical") && !B(a, "hasChildren") && S(a, "status") != "Completed").Take(3).Select(a => $"{S(a, "code")} {S(a, "name")}"),
                handover = plan.Handover is not null ? "Handed over" : B(v["handover"]!.AsObject(), "ready") ? "Ready for handover" : "",
            });
        }
        return Ok(new { items });
    }

    /// <summary>People's load over every project this person may open.</summary>
    [HttpGet("resources")]
    public async Task<IActionResult> Resources()
    {
        var open = new List<(string ProjectId, string Project, PlanDoc Plan)>();
        foreach (var x in await AllPlans()) if (await AccessTo(x.ProjectId) is not null) open.Add(x);
        var load = PlanMeasures.Workload(open, Today);
        return Ok(new { weeks = load.Weeks, rows = load.Rows, allocations = open.SelectMany(p => p.Plan.List("allocations").Select(a => { var o = (JsonObject)a.DeepClone(); o["projectId"] = p.ProjectId; o["project"] = p.Project; return o; })) });
    }

    /// <summary>People who could do an activity, best first, with the reasons. Nobody is assigned by this.</summary>
    [HttpGet("projects/{projectId}/plan/recommend")]
    public async Task<IActionResult> Recommend(string projectId, [FromQuery] string? activityId)
    {
        if (await AccessTo(projectId) is not { } access) return Fail(404, "Project not found");
        var all = await AllPlans(); var plan = await Load(projectId);
        if (plan.Activities.FirstOrDefault(a => a.Id == activityId) is not { } a) return Fail(404, "Activity not found");
        var row = Scheduled(plan, access).Rows.GetValueOrDefault(a.Id);
        var load = PlanMeasures.Workload(all, Today, 26);
        return Ok(new { items = PlanExtra.Suggest(a, row?.Start ?? "", row?.Finish ?? "", access.People, all.SelectMany(x => x.Plan.List("profiles")).ToList(), load, all.SelectMany(x => x.Plan.List("leave")).ToList()) });
    }

    /// <summary>
    /// What wants this person now, over every plan they may open: their activities due or overdue, decisions waiting on
    /// them, their queries and risks past their dates, and payments due. Shown with the reminders in the top bar.
    /// </summary>
    private static bool StepNode(JsonObject n) => S(n, "tkey") is "step" or "steps-root" or "steps-property";

    /// <summary>
    /// The plan's part of Tasks & Approvals, in the same rows as the steps: activities this person owns, and decisions
    /// waiting for them; for a manager also everyone's open activities. Step activities are left out: the steps are
    /// listed as they are. Called by ProjectsController.Tasks. The mock API does the same in server/plan/routes.js.
    /// </summary>
    [NonAction]
    public async Task<(List<JsonObject> Mine, List<JsonObject> Team)> Worklist()
    {
        List<JsonObject> mine = [], team = []; var now = Today;
        var names = await Db.Projects.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name);
        // Every project, also one whose plan was never opened: its steps make the plan.
        foreach (var projectId in names.Keys.Order(StringComparer.Ordinal))
        {
            if (await AccessTo(projectId) is not { } access) continue;
            var plan = await Load(projectId);
            if (plan.Activities.Count == 0) continue;
            var v = Node(View(plan, access, await AllPlans()));
            JsonObject Row(string key, string step, string property, string status, string assignee, string due, bool waiting, string todo, string tab) => new()
            {
                ["projectId"] = projectId, ["project"] = names[projectId], ["key"] = key, ["step"] = step, ["propertyId"] = "", ["property"] = property, ["status"] = status, ["assignee"] = assignee,
                ["dueOn"] = due, ["overdue"] = due.Length > 0 && string.CompareOrdinal(due, now) < 0, ["waiting"] = waiting, ["todo"] = todo, ["source"] = "plan", ["link"] = $"/projects/{projectId}/plan/{tab}",
            };
            foreach (var a in v["activities"]!.AsArray().Select(n => n!.AsObject()).Where(n => !B(n, "hasChildren") && !B(n, "milestone") && S(n, "status") != "Completed" && !StepNode(n)))
            {
                bool own = Me.Length > 0 && S(a, "owner") == Me, waiting = S(a, "status") is "Waiting" or "Blocked";
                var parcels = string.Join(", ", a["parcels"]!.AsArray().Select(x => x!.GetValue<string>()));
                if (own) mine.Add(Row(S(a, "id"), $"{S(a, "code")} {S(a, "name")}", parcels, S(a, "status"), S(a, "owner"), S(a, "finish"), waiting, waiting ? "" : "Do", "wbs"));
                if (access.Manages) team.Add(Row(S(a, "id"), $"{S(a, "code")} {S(a, "name")}", parcels, S(a, "status"), S(a, "owner"), S(a, "finish"), waiting, own && !waiting ? "Do" : "", "wbs"));
            }
            bool Decides(string kind, int step, string author) => PlanExtra.Decider(plan, kind, step, Actor, access.Roles, Admin, access.Manages, author, now, access.MemberRoles).Ok;
            foreach (var c in plan.List("changes").Where(c => S(c, "status") == "Submitted" && Decides("changes", (int)N(c, "step"), S(c, "requestedBy"))))
                mine.Add(Row(S(c, "id"), $"Change request {S(c, "id")}: {S(c, "title")}", "", "Submitted", S(c, "requestedBy"), "", false, "Approve", "changes"));
            foreach (var d in plan.List("deliverables").Where(d => S(d, "status") == "Submitted" && S(d, "submittedBy") != Actor && (plan.Routes.GetValueOrDefault("deliverables") is { Count: > 0 } ? Decides("deliverables", (int)N(d, "step"), S(d, "submittedBy")) : access.Manages || S(d, "reviewer") == Me)))
                mine.Add(Row(S(d, "id"), $"Review: {S(d, "name")}", "", "Submitted", S(d, "submittedBy"), "", false, "Approve", "deliverables"));
            if (plan.BusinessCase.Status == "Submitted" && Decides("businessCase", plan.BusinessCase.Step, plan.BusinessCase.SubmittedBy))
                mine.Add(Row("business-case", "Business case", "", "Submitted", plan.BusinessCase.SubmittedBy, "", false, "Approve", "charter"));
        }
        return (mine, team);
    }

    [HttpGet("plan-notices")]
    public async Task<IActionResult> PlanNotices()
    {
        var items = new List<(string Kind, string ProjectId, string Project, string Tab, string Id, string Text, string DueOn)>(); var now = Today; var all = await AllPlans();
        bool Soon(string d) => d.Length > 0 && string.CompareOrdinal(d, now) >= 0 && DateOnly.ParseExact(d, "yyyy-MM-dd").DayNumber - DateOnly.ParseExact(now, "yyyy-MM-dd").DayNumber <= 3;
        foreach (var (projectId, project, plan) in all)
        {
            if (plan.Activities.Count == 0 && plan.Parcels.Count == 0 || await AccessTo(projectId) is not { } access) continue;
            var v = Node(View(plan, access, all));
            void Add(string kind, string tab, string id, string text, string due = "") => items.Add((kind, projectId, project, tab, id, text, due));
            // Steps have their own reminders: not repeated here.
            foreach (var a in v["activities"]!.AsArray().Select(n => n!.AsObject()).Where(n => !B(n, "hasChildren") && S(n, "status") != "Completed" && !StepNode(n) && Me.Length > 0 && S(n, "owner") == Me))
            {
                var (finish, start, label) = (S(a, "finish"), S(a, "start"), $"{S(a, "code")} {S(a, "name")}");
                if (finish.Length > 0 && string.CompareOrdinal(finish, now) < 0) Add("Overdue", "wbs", S(a, "id"), label, finish);
                else if (S(a, "status") == "Blocked") Add("Blocked", "wbs", S(a, "id"), $"{label}: {a["blockedBy"]!.AsArray().Last()}", finish);
                else if (Soon(finish)) Add("Due soon", "wbs", S(a, "id"), label, finish);
                else if (S(a, "status") == "Not started" && (string.CompareOrdinal(start, now) <= 0 || Soon(start))) Add("Ready to start", "wbs", S(a, "id"), label, start);
            }
            bool Decides(string kind, int step, string author) => PlanExtra.Decider(plan, kind, step, Actor, access.Roles, Admin, access.Manages, author, now, access.MemberRoles).Ok;
            foreach (var c in plan.List("changes").Where(c => S(c, "status") == "Submitted" && Decides("changes", (int)N(c, "step"), S(c, "requestedBy")))) Add("Waiting for your decision", "changes", S(c, "id"), $"{S(c, "id")} {S(c, "title")}");
            foreach (var d in plan.List("deliverables").Where(d => S(d, "status") == "Submitted" && S(d, "submittedBy") != Actor && (plan.Routes.GetValueOrDefault("deliverables") is { Count: > 0 } ? Decides("deliverables", (int)N(d, "step"), S(d, "submittedBy")) : access.Manages || S(d, "reviewer") == Me)))
                Add("Waiting for your decision", "deliverables", S(d, "id"), $"{S(d, "id")} {S(d, "name")}");
            if (plan.BusinessCase.Status == "Submitted" && Decides("businessCase", plan.BusinessCase.Step, plan.BusinessCase.SubmittedBy)) Add("Waiting for your decision", "charter", "", "Business case");
            foreach (var i in v["issues"]!.AsArray().Select(n => n!.AsObject()).Where(i => S(i, "status") is not ("Resolved" or "Closed") && (S(i, "owner") == Me || (access.Manages && N(i, "age") > 10))
                && ((S(i, "targetOn").Length > 0 && string.CompareOrdinal(S(i, "targetOn"), now) < 0) || (S(i, "kind") == "Query" && N(i, "age") > 5)))) Add("Overdue", "issues", S(i, "id"), $"{S(i, "id")} {S(i, "title")}", S(i, "targetOn"));
            foreach (var r in plan.List("risks").Where(r => S(r, "status") != "Closed" && S(r, "owner") == Me && S(r, "targetOn").Length > 0 && string.CompareOrdinal(S(r, "targetOn"), now) < 0)) Add("Overdue", "risks", S(r, "id"), $"{S(r, "id")} {S(r, "title")}", S(r, "targetOn"));
            if (access.Money) foreach (var d in PlanMeasures.AcquisitionOf(plan, now).Dues.Where(d => d.DueOn.Length > 0 && (d.Overdue || Soon(d.DueOn)))) Add(d.Overdue ? "Overdue" : "Due soon", "land", d.ParcelId, $"{d.Owner}: {d.Label}", d.DueOn);
        }
        string[] rank = ["Waiting for your decision", "Overdue", "Blocked", "Due soon", "Ready to start"];
        return Ok(new { items = items.OrderBy(x => System.Array.IndexOf(rank, x.Kind)).ThenBy(x => x.DueOn.Length > 0 ? x.DueOn : "9", StringComparer.Ordinal)
            .Select(x => new { kind = x.Kind, projectId = x.ProjectId, project = x.Project, tab = x.Tab, id = x.Id, text = x.Text, dueOn = x.DueOn }) });
    }

    /// <summary>The field app's list: site work owned by this person, where it is, and the photos it needs. Visits are saved through /api/field-app as before.</summary>
    [HttpGet("field-tasks")]
    public async Task<IActionResult> FieldTasks()
    {
        var items = new List<JsonObject>(); var all = await AllPlans();
        foreach (var (projectId, project, plan) in all)
        {
            if (plan.Activities.Count == 0 || await AccessTo(projectId) is not { } access) continue;
            var v = Node(View(plan, access, all)); var parcels = v["parcels"]!.AsArray().Select(n => n!.AsObject()).ToList();
            foreach (var a in v["activities"]!.AsArray().Select(n => n!.AsObject()).Where(a => !B(a, "hasChildren") && S(a, "status") != "Completed" && S(a, "workstream") is "Field Inspection" or "Survey and Boundary" && (Me.Length == 0 || S(a, "owner") == Me)))
            {
                var ids = a["parcelIds"]!.AsArray().Select(x => x!.GetValue<string>()).ToList(); var parcel = parcels.FirstOrDefault(p => ids.Contains(S(p, "id")));
                var activityId = S(a, "id"); var pin = PlanField.PinOf(plan.Parcels.FirstOrDefault(p => p.Id == S(parcel ?? [], "id")));
                items.Add(new JsonObject
                {
                    ["projectId"] = projectId, ["project"] = project, ["activityId"] = activityId, ["activity"] = $"{S(a, "code")} {S(a, "name")}", ["status"] = S(a, "status"), ["start"] = S(a, "start"), ["finish"] = S(a, "finish"), ["owner"] = S(a, "owner"),
                    ["parcel"] = parcel is null ? null : new JsonObject { ["id"] = S(parcel, "id"), ["name"] = S(parcel, "name"), ["village"] = S(parcel, "village"), ["location"] = S(parcel, "location"), ["boundary"] = parcel["boundary"]?.DeepClone(),
                        ["pin"] = pin is null ? null : new JsonArray(pin[0], pin[1]), ["extent"] = N(parcel, "extent"),
                        ["surveys"] = new JsonArray(parcel["surveys"]!.AsArray().Select(x => (JsonNode)JsonValue.Create(S(x!.AsObject(), "number"))!).ToArray()) },
                    ["photos"] = new JsonArray(plan.Photos.Select(x => (JsonNode)JsonValue.Create(x)!).ToArray()), ["radius"] = plan.SiteRadius,
                    ["visits"] = JsonSerializer.SerializeToNode(plan.Visits.Where(v => v.ActivityId == activityId).Select(v => new { id = v.Id, at = v.CheckIn.At, by = v.By, done = v.CheckOut is not null, score = v.Completeness.Score, photos = v.Photos.Count, uploaded = v.Photos.Count(p => p.Uploaded) }), PlanDoc.Json),
                });
            }
        }
        return Ok(new { items = items.OrderBy(i => S(i, "start"), StringComparer.Ordinal), hazards = PlanField.Hazards, accessTypes = PlanField.AccessTypes });
    }

    /// <summary>
    /// A photo of a visit, sent after the visit, one at a time. It is kept only if it matches the fingerprint the phone took
    /// when it was made, and only from the person who made the visit (or the project manager). Sending it again changes nothing.
    /// </summary>
    [HttpPost("projects/{projectId}/plan/visits/{visitId}/photos")]
    [RequestSizeLimit(PhotoLimit + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = PhotoLimit + 64 * 1024)]
    public async Task<IActionResult> UploadPhoto(string projectId, string visitId, IFormFile? file, [FromForm] string? photoId)
    {
        if (file is null || file.Length == 0) return Fail(415, "Send the photo as a file");
        if (file.Length > PhotoLimit) return Fail(400, "The photo is too large");
        if (await AccessTo(projectId) is not { } access) return Fail(404, "Project not found");
        var plan = await Load(projectId);
        if (plan.Visits.FirstOrDefault(v => v.Id == visitId) is not { } visit) return Fail(404, "Send the visit before its photos");
        if (visit.By != Actor && !access.Manages) return Fail(403, "Only the person who made the visit sends its photos");
        if (visit.Photos.FirstOrDefault(p => p.Id == photoId) is not { } meta) return Fail(404, "This photo is not part of the visit");
        using var buffer = new MemoryStream();
        await file.CopyToAsync(buffer);
        var bytes = buffer.ToArray();
        // The type is read from the first bytes, not taken from the name or the browser.
        if (FileStore.TypeOf(bytes) is not ("image/jpeg" or "image/png") || FileStore.TypeOf(bytes) is not { } type) return Fail(400, "Send a JPEG or PNG photo");
        var hash = FileStore.Fingerprint(bytes);
        if (hash != meta.Hash) return Fail(422, "The photo does not match the fingerprint taken when it was made");
        var stored = $"PHOTO-{meta.Id}";
        if (!files.Exists(stored)) await files.Save(stored, bytes);
        if (meta.Uploaded) return Ok(new { uploaded = true, id = meta.Id });
        var result = await Change(projectId, default, "member", x =>
        {
            var v = x.Plan.Visits.FirstOrDefault(y => y.Id == visitId); var m = v?.Photos.FirstOrDefault(p => p.Id == meta.Id);
            if (m is null || v is null) return Outcome.Fail("This photo is not part of the visit", 404);
            m.Uploaded = true;
            Db.FieldPhotos.Add(new FieldPhoto { Id = m.Id, ProjectId = projectId, VisitId = v.Id, Label = m.Label, ContentType = type, Size = bytes.LongLength, Sha256 = hash, By = x.Actor, ReceivedAt = DateTime.UtcNow });
            return new("Field", "Site photo received", $"{m.Label} · {v.Id[..8]}");
        }, afterHandover: true);
        return result is ObjectResult { StatusCode: >= 400 } ? result : Ok(new { uploaded = true, id = meta.Id });
    }
    private const int PhotoLimit = 8 * 1024 * 1024;

    [HttpGet("projects/{projectId}/plan/photos/{photoId}")]
    public async Task<IActionResult> Photo(string projectId, string photoId)
    {
        if (await AccessTo(projectId) is null) return Fail(404, "Project not found");
        if (await Db.FieldPhotos.AsNoTracking().FirstOrDefaultAsync(p => p.Id == photoId && p.ProjectId == projectId) is not { } kept || await files.Read($"PHOTO-{kept.Id}") is not { } bytes) return Fail(404, "Photo not found");
        Response.Headers.CacheControl = "private, max-age=86400";
        return File(bytes, kept.ContentType);
    }

    // ---- Changing the plan ----
    public record Outcome(string Area, string Action, string Detail = "", bool Created = false, string Made = "", int Code = 0, string Error = "")
    {
        public static Outcome Fail(string error, int code = 400) => new("", "", Code: code, Error: error);
    }
    public class Ctx
    {
        public required JsonElement Body;
        public required PlanDoc Plan;
        public required Access Access;
        public required PlanLists.Known Known;
        public required string Actor, Me, Today;
        public bool Admin;
    }

    /// <summary>
    /// Every change goes through here: in one transaction, with the plan locked, checked against the version the page
    /// had, applied, scheduled (a loop is refused), saved and written to the history.
    /// `needs`: "manage", "money" or "member".
    /// </summary>
    private async Task<IActionResult> Change(string projectId, JsonElement body, string needs, Func<Ctx, Outcome> work, bool afterHandover = false)
    {
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock($"plan:{projectId}");
        if (await AccessTo(projectId) is not { } access) return Fail(404, "Project not found");
        if (needs == "manage" && !access.Manages) return Fail(403, "Only the project manager or an administrator can do this");
        if (needs == "money" && !access.Money) return Fail(403, "You do not have permission to see or change this");
        if (!access.Member) return Fail(403, "You are not on the team of this project");
        // Loaded first: bringing in the project's steps may make the plan's row.
        var plan = await Load(projectId);
        var row = await Db.Plans.FindAsync(projectId);
        // The step activities follow the project's steps: they are changed on the project page.
        var path = Request.Path.Value ?? "";
        if (path.Contains("/plan/activities", StringComparison.Ordinal))
        {
            var named = new List<string> { RouteData.Values["activityId"]?.ToString() ?? "", Str(body, "id", 40), Str(body, "parent", 40) };
            named.AddRange(Strings(body, "ids") ?? []);
            if (named.Where(n => n.Length > 0).Any(n => PlanSteps.FromStep(plan.Activities.FirstOrDefault(a => a.Id == n))))
                return Fail(409, "This comes from the project's steps: change it on the project page, where the step is done and approved");
        }
        if (path.Contains("/plan/links/", StringComparison.Ordinal) && path.EndsWith("/remove", StringComparison.Ordinal) && plan.Links.FirstOrDefault(l => l.Id == RouteData.Values["linkId"]?.ToString())?.FromSteps == true)
            return Fail(409, "This order comes from the stages of the project's steps: change the stages on the project page");
        // Sent twice (a retry on a poor connection): the first one counted.
        var key = Str(body, "key", 60);
        if (key.Length > 0 && plan.Keys.Contains(key)) return Ok(View(plan, access, await AllPlans()));
        if (Has(body, "rev") && Number(body, "rev") is { } rev && (int)rev != plan.Rev) return Fail(409, "Someone else changed the plan. Reload the page and try again.");
        if (plan.Handover is not null && !afterHandover) return Fail(409, "This project has been handed over. Reopen it to change the plan.");
        var known = new PlanLists.Known(access.People, plan.Parcels.Select(x => x.Id).ToList(), plan.Activities.Select(a => a.Id).ToList(), plan.List("budget").Select(b => S(b, "id")).ToList(), Today);
        var outcome = work(new Ctx { Body = body, Plan = plan, Access = access, Known = known, Actor = Actor, Me = Me, Today = Today, Admin = Admin });
        if (outcome.Error.Length > 0) return Fail(outcome.Code, outcome.Error);
        if (Scheduled(plan, access).Error is { Length: > 0 } loop) return Fail(409, loop);
        plan.Rev++;
        if (key.Length > 0) plan.Keys = [.. plan.Keys.Append(key).TakeLast(50)];
        // Today's line for the trends, worked out on the whole plan.
        var all = await AllPlans();
        var whole = Node(View(plan, access with { Manages = true }, all));
        PlanExtra.Snapshot(plan, PlanMeasures.Land(plan), whole["health"]!["overall"]!.GetValue<string>(), S(whole["schedule"]!.AsObject(), "finish"), (int)N(whole["schedule"]!.AsObject(), "progress"), Today);
        var data = await PlanLand.Store(Db, plan, Actor);
        if (row is null) Db.Plans.Add(new PlanRecord { ProjectId = projectId, Data = data, Rev = plan.Rev });
        else { row.Data = data; row.Rev = plan.Rev; }
        Db.PlanLogs.Add(new PlanLog { ProjectId = projectId, At = DateTime.UtcNow, Actor = Actor, Area = outcome.Area, Action = outcome.Action, Detail = Clean(outcome.Detail, 500) });
        await Db.SaveChangesAsync();
        await tx.CommitAsync();
        var view = Node(View(plan, access, await AllPlans()));
        view["made"] = outcome.Made;
        return StatusCode(outcome.Created ? 201 : 200, view);
    }

    // ---- Reading what was sent ----
    private static bool Has(JsonElement body, string key) => body.ValueKind == JsonValueKind.Object && body.TryGetProperty(key, out var v) && v.ValueKind != JsonValueKind.Null && v.ValueKind != JsonValueKind.Undefined;
    private static string Str(JsonElement body, string key, int max = 200)
    {
        if (!Has(body, key)) return "";
        var v = body.GetProperty(key);
        var s = v.ValueKind switch { JsonValueKind.String => v.GetString() ?? "", JsonValueKind.Number => v.GetRawText(), JsonValueKind.True => "true", JsonValueKind.False => "false", _ => "" };
        s = s.Trim();
        return s.Length > max ? s[..max] : s;
    }
    private static double? Number(JsonElement body, string key) => Str(body, key, 40) is { Length: > 0 } s && double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) && double.IsFinite(n) ? n : Str(body, key) == "" ? 0 : null;
    private static bool Flag(JsonElement body, string key) => Str(body, key) is "true" or "on";
    private static List<JsonElement>? Array(JsonElement body, string key) => Has(body, key) && body.GetProperty(key).ValueKind == JsonValueKind.Array ? [.. body.GetProperty(key).EnumerateArray()] : null;
    private static List<string>? Strings(JsonElement body, string key) => Array(body, key)?.Where(x => x.ValueKind is JsonValueKind.String or JsonValueKind.Number).Select(x => x.ValueKind == JsonValueKind.String ? x.GetString()!.Trim() : x.GetRawText()).ToList();
    /// <summary>An extent in square feet; 0 when empty; null when it is not one.</summary>
    private static double? Extent(JsonElement body, string key) => Number(body, key) is { } n && n >= 0 && n <= 5e9 ? Math.Round(n * 100) / 100 : null;
    private static long? Rupees(JsonElement body, string key) => Number(body, key) is { } n && n >= 0 && n <= 1e13 ? (long)Math.Round(n) : null;
    /// <summary>A day as kept: "" when empty, null when it is not a real date.</summary>
    private static string? Day(JsonElement body, string key) { var d = Str(body, key, 10); return d.Length == 0 ? "" : Cpm.RealDay(d) ? d : null; }
}
