using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Services.Plan;
using static PropIntel.Api.Services.Plan.J;

namespace PropIntel.Api.Controllers;

public partial class PlanController
{
    private static readonly string[] Priorities = ["Low", "Medium", "High"];

    // ---- Work the plan makes by itself ----
    private static Activity AddActivity(PlanDoc plan, Activity a)
    {
        a.Id = plan.NextId("ACT"); a.Order = plan.NextOrder();
        a.Duration = a.Milestone ? 0 : Math.Max(1, a.Duration);
        plan.Activities.Add(a);
        return a;
    }
    private static void AddLink(PlanDoc plan, string? from, string? to, string type = "FS", int lag = 0)
    {
        if (string.IsNullOrEmpty(from) || string.IsNullOrEmpty(to) || from == to || plan.Links.Any(l => l.From == from && l.To == to)) return;
        plan.Links.Add(new Link { Id = plan.NextId("LNK"), From = from, To = to, Type = type, Lag = lag });
    }
    private static void AddDeliverable(PlanDoc plan, string name, string activityId, string parcelId = "") => plan.List("deliverables").Add(new JsonObject
    {
        ["id"] = plan.NextId("DLV"), ["name"] = name, ["activityId"] = activityId, ["parcelId"] = parcelId, ["owner"] = "", ["reviewer"] = "", ["dueOn"] = "", ["criteria"] = "", ["mandatory"] = true,
        ["status"] = "Not submitted", ["version"] = 0, ["submittedOn"] = "", ["submittedBy"] = "", ["decidedBy"] = "", ["decidedOn"] = "", ["comments"] = "", ["reference"] = "",
    });

    /// <summary>Entries of a template under one heading. Returns key to id, so they can be tied to other work.</summary>
    private static Dictionary<string, string> FromTemplate(PlanDoc plan, IEnumerable<PlanLists.Entry> entries, string parent, string parcelId = "", string surveyId = "", string prefix = "")
    {
        var ids = new Dictionary<string, string>();
        foreach (var e in entries)
        {
            var made = AddActivity(plan, new Activity { Parent = parent, Name = prefix + e.Name, Duration = e.Days, Workstream = e.Stream, Milestone = e.Milestone, Gate = e.Gate, Tkey = e.Key, ParcelIds = parcelId.Length > 0 ? [parcelId] : [], SurveyIds = surveyId.Length > 0 ? [surveyId] : [] });
            ids[e.Key] = made.Id;
            if (e.Deliverable.Length > 0) AddDeliverable(plan, e.Deliverable, made.Id, parcelId);
        }
        foreach (var e in entries) foreach (var before in e.After ?? []) AddLink(plan, ids.GetValueOrDefault(before), ids.GetValueOrDefault(e.Key));
        return ids;
    }
    private static string? ProgrammeOf(PlanDoc plan, string key) => plan.Activities.FirstOrDefault(a => a.Tkey == key && a.ParcelIds.Count == 0)?.Id;
    private static string? ParcelActivity(PlanDoc plan, string parcelId, string key) => plan.Activities.FirstOrDefault(a => a.Tkey == key && a.ParcelIds.Contains(parcelId) && a.SurveyIds.Count == 0)?.Id;

    internal static void WorkForParcel(PlanDoc plan, Parcel parcel)
    {
        var root = plan.Activities.FirstOrDefault(a => a.Tkey == "parcels-root") ?? AddActivity(plan, new Activity { Name = "Land parcels", Tkey = "parcels-root" });
        var heading = AddActivity(plan, new Activity { Parent = root.Id, Name = $"Parcel: {parcel.Name}", Tkey = "parcel", ParcelIds = [parcel.Id] });
        var ids = FromTemplate(plan, PlanExtra.WorkFor(parcel.DealType), heading.Id, parcel.Id);
        // The manager's own lines for every new parcel, one after another, after the site inspection.
        var previous = ids["inspection"];
        foreach (var line in plan.ExtraWork)
        {
            var made = AddActivity(plan, new Activity { Parent = heading.Id, Name = line.Name, Duration = line.Days, Milestone = line.Days == 0, Workstream = line.Stream, ParcelIds = [parcel.Id] });
            AddLink(plan, previous, made.Id); previous = made.Id;
        }
        // Tied to the programme where it has those stages: negotiation follows the agreed approach, and the programme's milestones wait for every parcel.
        AddLink(plan, ProgrammeOf(plan, "approach"), ids["negotiation"]);
        AddLink(plan, ids["agreement"], ProgrammeOf(plan, "agreements"));
        AddLink(plan, ids["registration"], ProgrammeOf(plan, "registered"));
    }
    internal static void WorkForSurvey(PlanDoc plan, Parcel parcel, Survey survey)
    {
        if (plan.Activities.FirstOrDefault(a => a.Tkey == "parcel" && a.ParcelIds.Contains(parcel.Id)) is not { } heading) return;
        var ids = FromTemplate(plan, PlanLists.SurveyWork, heading.Id, parcel.Id, survey.Id, $"Sy. No. {survey.Number}: ");
        // The agreement of the parcel waits for the title opinion on each of its survey numbers.
        AddLink(plan, ids["opinion"], ParcelActivity(plan, parcel.Id, "agreement"));
    }

    /// <summary>What a change request asks for, applied to a plan: on a copy to show its effect, and on the plan when approved.</summary>
    private static void ApplyChange(PlanDoc plan, JsonObject c)
    {
        if (plan.Activities.FirstOrDefault(x => x.Id == S(c, "activityId")) is { } a)
        {
            if (S(c, "newStart").Length > 0) a.Start = S(c, "newStart");
            if (N(c, "newDuration") > 0 && !a.Milestone) a.Duration = (int)N(c, "newDuration");
        }
        if (plan.List("budget").FirstOrDefault(b => S(b, "id") == S(c, "budgetLineId")) is { } line && N(c, "budgetDelta") != 0)
        {
            line["approved"] = (long)Math.Max(0, N(line, "approved") + N(c, "budgetDelta"));
            var revisions = line["revisions"] as JsonArray ?? [];
            revisions.Add(new JsonObject { ["change"] = S(c, "id"), ["delta"] = N(c, "budgetDelta") });
            line["revisions"] = revisions;
        }
        if (N(c, "extentDelta") != 0) plan.Charter.TargetExtent = Math.Max(0, plan.Charter.TargetExtent + N(c, "extentDelta"));
    }

    private static Baseline Snapshot(PlanDoc plan, Access access, string name, string by, string changeId, string rule)
    {
        var sch = Scheduled(plan, access); var heads = plan.Activities.Select(a => a.Parent).Where(p => p.Length > 0).ToHashSet();
        var made = new Baseline
        {
            Id = plan.NextId("BL"), Name = name, At = DateTime.UtcNow.ToString("o"), By = by, ChangeId = changeId, Rule = rule, Finish = sch.Finish, TargetExtent = plan.Charter.TargetExtent, FinishOn = plan.Charter.FinishOn,
            Activities = plan.Activities.Select(a => new BaselineActivity { Id = a.Id, Start = sch.Rows.GetValueOrDefault(a.Id)?.Start ?? "", Finish = sch.Rows.GetValueOrDefault(a.Id)?.Finish ?? "", Budget = heads.Contains(a.Id) ? 0 : a.Budget, Summary = heads.Contains(a.Id) }).ToList(),
        };
        plan.Baselines.Add(made);
        return made;
    }

    // ---- Charter, business case, settings ----
    [HttpPost("projects/{projectId}/plan/charter")]
    public Task<IActionResult> SaveCharter(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var c = JsonSerializer.Deserialize<Charter>(JsonSerializer.Serialize(x.Plan.Charter, PlanDoc.Json), PlanDoc.Json)!;
        void Text(string key, Action<string> set, int max) { if (Has(body, key)) set(Str(body, key, max)); }
        Text("code", v => c.Code = v, 150); Text("programme", v => c.Programme = v, 150); Text("businessUnit", v => c.BusinessUnit = v, 150); Text("region", v => c.Region = v, 150); Text("city", v => c.City = v, 150); Text("microMarket", v => c.MicroMarket = v, 150);
        Text("location", v => c.Location = v, 150); Text("developmentType", v => c.DevelopmentType = v, 150); Text("productType", v => c.ProductType = v, 150);
        Text("objectives", v => c.Objectives = v, 4000); Text("justification", v => c.Justification = v, 4000); Text("benefits", v => c.Benefits = v, 4000); Text("constraints", v => c.Constraints = v, 4000);
        Text("assumptions", v => c.Assumptions = v, 4000); Text("dependencies", v => c.Dependencies = v, 4000); Text("successCriteria", v => c.SuccessCriteria = v, 4000);
        foreach (var (key, set) in new (string, Action<string>)[] { ("sponsor", v => c.Sponsor = v), ("manager", v => c.Manager = v) })
            if (Has(body, key)) { var who = Str(body, key, 100); if (who.Length > 0 && !x.Known.People.Contains(who)) return Outcome.Fail("Choose a person of the organization"); set(who); }
        if (Has(body, "state")) { if (!PlanLists.StateDocuments.ContainsKey(Str(body, "state"))) return Outcome.Fail("Choose the state"); c.State = Str(body, "state"); }
        if (Has(body, "unit")) { if (!PlanLists.Units.Any(u => u.Code == Str(body, "unit"))) return Outcome.Fail("Choose the unit of land"); c.Unit = Str(body, "unit"); }
        if (Has(body, "targetExtent")) { if (Extent(body, "targetExtent") is not { } v) return Outcome.Fail("Enter the extent as a number"); c.TargetExtent = v; }
        if (Has(body, "minContiguous")) { if (Extent(body, "minContiguous") is not { } v) return Outcome.Fail("Enter the extent as a number"); c.MinContiguous = v; }
        if (Has(body, "maxBudget") && x.Access.Money) { if (Rupees(body, "maxBudget") is not { } v) return Outcome.Fail("Enter the amount in rupees"); c.MaxBudget = v; }
        if (Has(body, "targetCostPerAcre") && x.Access.Money) { if (Rupees(body, "targetCostPerAcre") is not { } v) return Outcome.Fail("Enter the amount in rupees"); c.TargetCostPerAcre = v; }
        if (Has(body, "startOn")) { if (Day(body, "startOn") is not { } v) return Outcome.Fail("Enter the date"); c.StartOn = v; }
        if (Has(body, "finishOn")) { if (Day(body, "finishOn") is not { } v) return Outcome.Fail("Enter the date"); c.FinishOn = v; }
        if (c.StartOn.Length > 0 && c.FinishOn.Length > 0 && string.CompareOrdinal(c.FinishOn, c.StartOn) < 0) return Outcome.Fail("The target completion date is before the start date");
        if (c.TargetExtent > 0 && c.MinContiguous > c.TargetExtent) return Outcome.Fail("The minimum contiguous extent is more than the target extent");
        // A date in an approved baseline is changed by a change request, not here.
        if (x.Plan.Baselines.Count > 0 && (c.FinishOn != x.Plan.Charter.FinishOn || c.TargetExtent != x.Plan.Charter.TargetExtent)) return Outcome.Fail("The plan has an approved baseline. Change the target date or extent with a change request.", 409);
        x.Plan.Charter = c;
        if (Array(body, "weekend") is { } weekend) x.Plan.Calendar.Weekend = weekend.Select(w => w.ValueKind == JsonValueKind.Number ? w.GetInt32() : int.TryParse(w.GetString(), out var n) ? n : -1).Where(n => n is >= 1 and <= 6).Distinct().ToList();
        return new("Charter", "Charter saved");
    });

    [HttpPost("projects/{projectId}/plan/business-case")]
    public Task<IActionResult> SaveBusinessCase(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "member", x =>
    {
        var b = x.Plan.BusinessCase;
        if (Has(body, "decide"))
        {
            var decide = Str(body, "decide");
            if (decide is not ("Approved" or "Rejected" or "Returned")) return Outcome.Fail("Choose the decision");
            if (b.Status != "Submitted") return Outcome.Fail("The business case is not waiting for a decision", 409);
            var who = PlanExtra.Decider(x.Plan, "businessCase", b.Step, x.Actor, x.Access.Roles, x.Admin, x.Access.Manages, b.SubmittedBy, x.Today, x.Access.MemberRoles);
            if (!who.Ok) return Outcome.Fail(who.Error, 403);
            var note = Str(body, "note", 1000);
            b.Approvals.Add(new ApprovalEntry { Step = who.Label, By = x.Actor, On = x.Today, Decision = decide, Note = note });
            if (decide == "Approved" && !who.Last) { b.Step++; return new("Business case", "Business case approved at a step", who.Label); }
            (b.Status, b.Step, b.DecidedBy, b.DecidedOn, b.Note) = (decide == "Returned" ? "Draft" : decide, 0, x.Actor, x.Today, note);
            return new("Business case", $"Business case {decide.ToLowerInvariant()}", note);
        }
        if (!x.Access.Manages) return Outcome.Fail("Only the project manager or an administrator can do this", 403);
        if (b.Status == "Approved") return Outcome.Fail("An approved business case is not edited. Raise a change request.", 409);
        var money = x.Access.Money;
        foreach (var (key, set) in new (string, Action<string>)[] { ("alignment", v => b.Alignment = v), ("acquisition", v => b.Acquisition = v), ("demand", v => b.Demand = v), ("potential", v => b.Potential = v),
            ("feasibility", v => b.Feasibility = v), ("alternatives", v => b.Alternatives = v), ("recommendation", v => b.Recommendation = v) })
            if (Has(body, key)) set(Str(body, key, 4000));
        if (money) foreach (var (key, set) in new (string, Action<string>)[] { ("revenue", v => b.Revenue = v), ("landCost", v => b.LandCost = v), ("developmentCost", v => b.DevelopmentCost = v) })
            if (Has(body, key)) set(Str(body, key, 4000));
        if (Flag(body, "submit"))
        {
            if (b.Recommendation.Length == 0) return Outcome.Fail("Write the management recommendation before submitting");
            (b.Status, b.SubmittedBy, b.SubmittedOn, b.Step) = ("Submitted", x.Actor, x.Today, 0);
        }
        return new("Business case", Flag(body, "submit") ? "Business case submitted" : "Business case saved");
    });

    [HttpPost("projects/{projectId}/plan/settings")]
    public Task<IActionResult> SaveSettings(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var g = x.Plan.Governance;
        foreach (var (key, set) in new (string, Action<string>)[] { ("steering", v => g.Steering = v), ("escalation", v => g.Escalation = v), ("approvals", v => g.Approvals = v), ("reviews", v => g.Reviews = v) })
            if (Has(body, key)) set(Str(body, key, 4000));
        if (Has(body, "handoverRules") && body.GetProperty("handoverRules").ValueKind == JsonValueKind.Object)
            foreach (var (key, _) in PlanLists.HandoverRules) if (body.GetProperty("handoverRules").TryGetProperty(key, out var v)) x.Plan.HandoverRules[key] = v.ValueKind == JsonValueKind.True;
        if (Has(body, "rules") && body.GetProperty("rules").ValueKind == JsonValueKind.Object)
        {
            var r = body.GetProperty("rules"); bool? Get(string k) => r.TryGetProperty(k, out var v) ? v.ValueKind == JsonValueKind.True : null;
            if (Get("documentsBeforeClearance") is { } a) x.Plan.Rules.DocumentsBeforeClearance = a;
            if (Get("riskEvidence") is { } b) x.Plan.Rules.RiskEvidence = b;
            if (Get("autoWork") is { } c) x.Plan.Rules.AutoWork = c;
        }
        if (Has(body, "thresholds") && body.GetProperty("thresholds").ValueKind == JsonValueKind.Object)
            foreach (var p in body.GetProperty("thresholds").EnumerateObject())
                if (PlanMeasures.DefaultThresholds.ContainsKey(p.Name) && double.TryParse(p.Value.ToString(), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var n) && n >= 0) x.Plan.Thresholds[p.Name] = n;
        var roles = x.Access.Project.Members.Select(m => m.Role).Concat(PlanLists.MoneyRoles).ToHashSet(); var team = x.Access.Team;
        if (Has(body, "routes") && body.GetProperty("routes").ValueKind == JsonValueKind.Object)
            foreach (var (kind, label) in PlanExtra.RouteKinds)
            {
                if (!body.GetProperty("routes").TryGetProperty(kind, out var list)) continue;
                // An approver must be able to open the project: a member of its team.
                var (steps, error) = PlanExtra.ReadRoute(list, team, roles);
                if (steps is null) return Outcome.Fail($"{label}: {error}");
                var waiting = kind switch { "changes" => x.Plan.List("changes").Any(c => S(c, "status") == "Submitted"), "deliverables" => x.Plan.List("deliverables").Any(d => S(d, "status") == "Submitted"), _ => x.Plan.BusinessCase.Status == "Submitted" };
                if (waiting && JsonSerializer.Serialize(steps) != JsonSerializer.Serialize(x.Plan.Routes.GetValueOrDefault(kind) ?? [])) return Outcome.Fail($"{label}: decide what is waiting before changing its route", 409);
                x.Plan.Routes[kind] = steps;
            }
        if (Array(body, "delegations") is { } delegations)
        {
            var list = delegations.Where(d => d.ValueKind == JsonValueKind.Object).Select(d => new { from = Str(d, "from", 100), to = Str(d, "to", 100), fromDay = Day(d, "fromDay"), toDay = Day(d, "toDay") }).Where(d => d.from.Length + d.to.Length > 0).ToList();
            if (list.Any(d => !team.Contains(d.from) || !team.Contains(d.to) || d.from == d.to)) return Outcome.Fail("A delegation is from one member of the team to another");
            if (list.Any(d => d.fromDay is null || d.toDay is null || (d.fromDay.Length > 0 && d.toDay.Length > 0 && string.CompareOrdinal(d.toDay, d.fromDay) < 0))) return Outcome.Fail("Enter the dates of each delegation");
            x.Plan.Delegations = list.Select(d => new Delegation { From = d.from, To = d.to, FromDay = d.fromDay!, ToDay = d.toDay! }).ToList();
        }
        if (Array(body, "scopes") is { } scopes)
        {
            var list = scopes.Where(d => d.ValueKind == JsonValueKind.Object).Select(d => new Scope { Person = Str(d, "person", 100), ParcelIds = (Strings(d, "parcelIds") ?? []).Where(x.Known.Parcels.Contains).ToList() }).Where(d => d.Person.Length > 0).ToList();
            if (list.Any(d => !x.Known.People.Contains(d.Person) || d.ParcelIds.Count == 0)) return Outcome.Fail("Limit each person to at least one parcel of this project");
            if (list.Select(d => d.Person).Distinct().Count() != list.Count) return Outcome.Fail("A person is listed twice");
            x.Plan.Scopes = list;
        }
        if (Has(body, "extraWork")) { var (lines, error) = PlanExtra.ReadExtraWork(Str(body, "extraWork", 6000)); if (lines is null) return Outcome.Fail(error); x.Plan.ExtraWork = lines; }
        if (Strings(body, "photos") is { } photos)
        {
            var list = photos.Select(v => v.Length > 100 ? v[..100] : v).Where(v => v.Length > 0).Distinct().Take(20).ToList();
            if (list.Count == 0) return Outcome.Fail("Keep at least one required photo");
            x.Plan.Photos = list;
        }
        if (Array(body, "holidays") is { } holidays)
        {
            var list = holidays.Where(h => h.ValueKind == JsonValueKind.Object).Select(h => new { day = Day(h, "day"), name = Str(h, "name", 80) }).Where(h => h.day != "").ToList();
            if (list.Any(h => h.day is null || h.name.Length == 0)) return Outcome.Fail("Each project holiday needs a date and a name");
            x.Plan.Calendar.Holidays = list.GroupBy(h => h.day!).Select(g => new PlanHoliday { Day = g.Key, Name = g.Last().name }).OrderBy(h => h.Day, StringComparer.Ordinal).ToList();
        }
        return new("Governance", "Settings saved");
    });

    /// <summary>The stages of the programme, made once from the template.</summary>
    [HttpPost("projects/{projectId}/plan/template")]
    public Task<IActionResult> StartFromTemplate(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (Str(body, "template") != PlanLists.ProgrammeCode) return Outcome.Fail("Choose a template");
        if (x.Plan.Activities.Any(a => a.Tkey.Length > 0 && a.ParcelIds.Count == 0 && a.Tkey is not ("parcels-root" or "meeting-actions") && !PlanSteps.FromStep(a))) return Outcome.Fail("This plan was already started from a template", 409);
        Programme(x.Plan, (_, _) => { });
        return new("Plan", "Plan started from a template", PlanLists.ProgrammeName);
    });
    private static Dictionary<string, string> Programme(PlanDoc plan, Action<Activity, PlanLists.Entry> dress)
    {
        var ids = new Dictionary<string, string>(); var all = new List<PlanLists.Entry>();
        foreach (var (name, entries) in PlanLists.Programme)
        {
            var heading = AddActivity(plan, new Activity { Name = name });
            foreach (var e in entries)
            {
                var made = AddActivity(plan, new Activity { Parent = heading.Id, Name = e.Name, Duration = e.Days, Workstream = e.Stream, Milestone = e.Milestone, Tkey = e.Key });
                dress(made, e);
                ids[e.Key] = made.Id; all.Add(e);
                if (e.Deliverable.Length > 0) AddDeliverable(plan, e.Deliverable, made.Id);
            }
        }
        foreach (var e in all) foreach (var before in e.After ?? []) AddLink(plan, ids.GetValueOrDefault(before), ids[e.Key]);
        // Parcels recorded before the template: their work is tied to it now.
        foreach (var p in plan.Parcels)
        {
            AddLink(plan, ids["approach"], ParcelActivity(plan, p.Id, "negotiation"));
            AddLink(plan, ParcelActivity(plan, p.Id, "agreement"), ids["agreements"]);
            AddLink(plan, ParcelActivity(plan, p.Id, "registration"), ids["registered"]);
        }
        return ids;
    }

    // ---- Land ----
    private static string? ReadParcel(JsonElement body, PlanDoc plan, Parcel p, ICollection<string> properties)
    {
        foreach (var (key, set) in new (string, Action<string>)[] { ("name", v => p.Name = v), ("village", v => p.Village = v), ("taluk", v => p.Taluk = v), ("district", v => p.District = v), ("areaShare", v => p.AreaShare = v), ("revenueShare", v => p.RevenueShare = v) })
            if (Has(body, key)) set(Str(body, key, 150));
        if (Has(body, "note")) p.Note = Str(body, "note", 2000);
        if (p.Name.Length == 0) return "Name the parcel";
        if (plan.Parcels.Any(x => x.Id != p.Id && string.Equals(x.Name, p.Name, StringComparison.OrdinalIgnoreCase))) return "Another parcel of this project has that name";
        if (Has(body, "stage")) { if (!PlanLists.Pipeline.Contains(Str(body, "stage"))) return "Choose the stage"; p.Stage = Str(body, "stage"); }
        if (Has(body, "dealType")) { if (!PlanLists.DealTypes.Contains(Str(body, "dealType"))) return "Choose the deal type"; p.DealType = Str(body, "dealType"); }
        if (Has(body, "technicalNote")) p.TechnicalNote = Str(body, "technicalNote", 2000);
        if (Has(body, "technical")) { if (!PlanLists.TechnicalStates.Contains(Str(body, "technical"))) return "Choose the technical feasibility"; p.Technical = Str(body, "technical"); }
        if (p.Technical is "Feasible with conditions" or "Not feasible" && p.TechnicalNote.Length == 0) return "Write the conditions or the reason in the technical note";
        foreach (var (key, set) in new (string, Action<double>)[] { ("claimed", v => p.Claimed = v), ("verified", v => p.Verified = v), ("kharab", v => p.Kharab = v) })
            if (Has(body, key)) { if (Extent(body, key) is not { } v) return "Enter the extent as a number"; set(v); }
        if (p.Claimed == 0 && p.Verified == 0) return "Enter the claimed or the verified extent";
        foreach (var (key, set) in new (string, Action<string>)[] { ("evaluatedOn", v => p.EvaluatedOn = v), ("approvedOn", v => p.ApprovedOn = v) })
            if (Has(body, key)) { if (Day(body, key) is not { } v) return "Enter the date"; set(v); }
        if (p.ApprovedOn.Length > 0 && p.EvaluatedOn.Length == 0) return "A parcel is evaluated before it is approved for pursuit";
        if (Has(body, "location"))
        {
            var m = Regex.Match(Str(body, "location", 60), @"^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$");
            if (Str(body, "location").Length > 0 && !m.Success) return "Enter the location as latitude, longitude";
            p.Location = m.Success ? $"{m.Groups[1].Value},{m.Groups[2].Value}" : "";
        }
        if (Has(body, "propertyId")) { p.PropertyId = Str(body, "propertyId", 40); if (p.PropertyId.Length > 0 && !properties.Contains(p.PropertyId)) return "Link a property registered in this organization"; }
        if (Has(body, "boundary")) { var (points, error) = PlanExtra.ReadBoundary(Str(body, "boundary", 40000)); if (points is null) return error; p.Boundary = points; }
        if (Strings(body, "adjoins") is { } adjoins) p.Adjoins = adjoins.Distinct().Where(id => id != p.Id && plan.Parcels.Any(x => x.Id == id)).ToList();
        // A stage that names a fact needs the fact.
        bool All(Func<Owner, bool> test) => p.Owners.Count > 0 && p.Owners.All(test);
        if (p.Stage is "Agreement executed" or "Registration pending" && !All(o => o.AgreementOn.Length > 0)) return "409:This stage needs a signed agreement with every owner of the parcel";
        if (p.Stage == "Registered" && !All(o => o.RegisteredOn.Length > 0)) return "409:This stage needs the registration of every owner's land";
        if (p.Stage == "Legally cleared" && !(p.Surveys.Count > 0 && p.Surveys.All(s => s.Legal == "Cleared"))) return "409:This stage needs a clear title on every survey number of the parcel";
        if (p.Stage == "Dropped" && p.Note.Length == 0) return "Say in the note why the parcel is dropped";
        return null;
    }
    private static Outcome FailFrom(string error) => error.StartsWith("409:") ? Outcome.Fail(error[4..], 409) : Outcome.Fail(error);
    /// <summary>Adjoining is recorded on both parcels.</summary>
    private static void Touch(PlanDoc plan, Parcel parcel)
    {
        foreach (var x in plan.Parcels.Where(x => x.Id != parcel.Id))
        {
            var has = x.Adjoins.Contains(parcel.Id); var should = parcel.Adjoins.Contains(x.Id);
            if (has && !should) x.Adjoins.Remove(parcel.Id); else if (!has && should) x.Adjoins.Add(parcel.Id);
        }
    }

    [HttpPost("projects/{projectId}/plan/parcels")]
    public Task<IActionResult> SaveParcel(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var id = Str(body, "id", 40); var existing = id.Length > 0 ? x.Plan.Parcels.FirstOrDefault(p => p.Id == id) : null;
        if (id.Length > 0 && existing is null) return Outcome.Fail("Parcel not found", 404);
        var parcel = existing is null ? new Parcel() : JsonSerializer.Deserialize<Parcel>(JsonSerializer.Serialize(existing, PlanDoc.Json), PlanDoc.Json)!;
        if (ReadParcel(body, x.Plan, parcel, x.Access.AllProperties.Select(q => q.Id).ToHashSet()) is { } error) return FailFrom(error);
        if (existing is not null)
        {
            if (existing.Stage != parcel.Stage) parcel.History.Add(new(x.Today, x.Actor, $"{existing.Stage} → {parcel.Stage}"));
            x.Plan.Parcels[x.Plan.Parcels.IndexOf(existing)] = parcel; Touch(x.Plan, parcel);
            return new("Land", "Parcel changed", $"{parcel.Id} · {parcel.Name}{(existing.Stage != parcel.Stage ? $" · {existing.Stage} → {parcel.Stage}" : "")}");
        }
        parcel.Id = x.Plan.NextId("PCL"); parcel.History = [new(x.Today, x.Actor, "Added")];
        x.Plan.Parcels.Add(parcel); Touch(x.Plan, parcel);
        if (x.Plan.Rules.AutoWork) WorkForParcel(x.Plan, parcel);
        return new("Land", "Parcel added", $"{parcel.Id} · {parcel.Name}", true, parcel.Id);
    });

    [HttpPost("projects/{projectId}/plan/parcels/{parcelId}/surveys")]
    public Task<IActionResult> SaveSurvey(string projectId, string parcelId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Parcels.FirstOrDefault(p => p.Id == parcelId) is not { } parcel) return Outcome.Fail("Parcel not found", 404);
        var id = Str(body, "id", 40); var existing = id.Length > 0 ? parcel.Surveys.FirstOrDefault(s => s.Id == id) : null;
        if (id.Length > 0 && existing is null) return Outcome.Fail("Survey number not found", 404);
        var s = existing is null
            ? new Survey { Village = parcel.Village, Taluk = parcel.Taluk, Documents = PlanLists.DocumentsOf(x.Plan.Charter.State).Select(n => new SurveyDocument { Name = n }).ToList() }
            : JsonSerializer.Deserialize<Survey>(JsonSerializer.Serialize(existing, PlanDoc.Json), PlanDoc.Json)!;
        foreach (var (key, set) in new (string, Action<string>)[] { ("number", v => s.Number = v), ("village", v => s.Village = v), ("hobli", v => s.Hobli = v), ("taluk", v => s.Taluk = v) })
            if (Has(body, key)) set(Str(body, key, 80));
        if (Has(body, "legalNote")) s.LegalNote = Str(body, "legalNote", 2000);
        if (s.Number.Length == 0) return Outcome.Fail("Enter the survey number");
        if (parcel.Surveys.Any(o => o.Id != s.Id && string.Equals(o.Number, s.Number, StringComparison.OrdinalIgnoreCase) && string.Equals(o.Village, s.Village, StringComparison.OrdinalIgnoreCase))) return Outcome.Fail("This parcel already has that survey number");
        if (Has(body, "extent")) { if (Extent(body, "extent") is not { } v) return Outcome.Fail("Enter the extent as a number"); s.Extent = v; }
        if (Has(body, "kharab")) { if (Extent(body, "kharab") is not { } v) return Outcome.Fail("Enter the extent as a number"); s.Kharab = v; }
        if (s.Extent == 0) return Outcome.Fail("Enter the extent of the survey number");
        if (s.Kharab > s.Extent) return Outcome.Fail("The kharab extent is more than the survey number");
        if (Array(body, "subdivisions") is { } subs)
        {
            var parts = new List<Subdivision>();
            foreach (var sub in subs.Where(v => v.ValueKind == JsonValueKind.Object))
            {
                var hissa = Str(sub, "hissa", 30); if (hissa.Length == 0) continue;
                if (Extent(sub, "extent") is not { } ext) return Outcome.Fail("Enter the extent of each subdivision as a number");
                parts.Add(new Subdivision { Id = Str(sub, "id", 40) is { Length: > 0 } sid ? sid : x.Plan.NextId("SUB"), Hissa = hissa, Extent = ext });
            }
            if (parts.Select(p => p.Hissa.ToLowerInvariant()).Distinct().Count() != parts.Count) return Outcome.Fail("A subdivision is entered twice");
            s.Subdivisions = parts;
        }
        if (Strings(body, "documents") is { } received) foreach (var d in s.Documents) d.Received = received.Contains(d.Name);
        if (Has(body, "legal"))
        {
            var legal = Str(body, "legal");
            if (!PlanLists.LegalStates.Contains(legal)) return Outcome.Fail("Choose the legal status");
            var missing = s.Documents.Where(d => !d.Received).Select(d => d.Name).ToList();
            if (legal == "Cleared" && x.Plan.Rules.DocumentsBeforeClearance && missing.Count > 0) return Outcome.Fail($"The title cannot be marked clear while documents are missing: {string.Join(", ", missing)}", 409);
            if (legal is "Cleared with conditions" or "Not clear" && s.LegalNote.Length == 0) return Outcome.Fail("Write the conditions or the defect in the legal note");
            s.Legal = legal;
        }
        if (existing is not null)
        {
            parcel.Surveys[parcel.Surveys.IndexOf(existing)] = s;
            return new("Land", "Survey number changed", $"{parcel.Name} · Sy. No. {s.Number}{(existing.Legal != s.Legal ? $" · {existing.Legal} → {s.Legal}" : "")}");
        }
        s.Id = x.Plan.NextId("SVY"); parcel.Surveys.Add(s);
        if (x.Plan.Rules.AutoWork) WorkForSurvey(x.Plan, parcel, s);
        return new("Land", "Survey number added", $"{parcel.Name} · Sy. No. {s.Number}", true, s.Id);
    });

    [HttpPost("projects/{projectId}/plan/parcels/{parcelId}/owners")]
    public Task<IActionResult> SaveOwner(string projectId, string parcelId, [FromBody] JsonElement body) => Change(projectId, body, "money", x =>
    {
        if (!x.Access.Manages) return Outcome.Fail("Only the project manager or an administrator can do this", 403);
        if (x.Plan.Parcels.FirstOrDefault(p => p.Id == parcelId) is not { } parcel) return Outcome.Fail("Parcel not found", 404);
        var id = Str(body, "id", 40); var existing = id.Length > 0 ? parcel.Owners.FirstOrDefault(o => o.Id == id) : null;
        if (id.Length > 0 && existing is null) return Outcome.Fail("Owner not found", 404);
        var o = existing is null ? new Owner() : JsonSerializer.Deserialize<Owner>(JsonSerializer.Serialize(existing, PlanDoc.Json), PlanDoc.Json)!;
        foreach (var (key, set) in new (string, Action<string>)[] { ("name", v => o.Name = v), ("contact", v => o.Contact = v), ("registrationNo", v => o.RegistrationNo = v) }) if (Has(body, key)) set(Str(body, key, 150));
        if (Has(body, "note")) o.Note = Str(body, "note", 2000);
        if (o.Name.Length == 0) return Outcome.Fail("Name the owner");
        if (Has(body, "extent")) { if (Extent(body, "extent") is not { } v) return Outcome.Fail("Enter the extent as a number"); o.Extent = v; }
        if (o.Extent == 0) return Outcome.Fail("Enter the extent this owner holds");
        if (Has(body, "commercial")) { if (!PlanLists.CommercialStates.Contains(Str(body, "commercial"))) return Outcome.Fail("Choose the commercial status"); o.Commercial = Str(body, "commercial"); }
        foreach (var (key, set) in new (string, Action<long>)[] { ("asking", v => o.Asking = v), ("negotiated", v => o.Negotiated = v), ("approved", v => o.Approved = v), ("agreement", v => o.Agreement = v), ("advance", v => o.Advance = v) })
            if (Has(body, key)) { if (Rupees(body, key) is not { } v) return Outcome.Fail("Enter the amount in rupees"); set(v); }
        foreach (var (key, set) in new (string, Action<string>)[] { ("agreementOn", v => o.AgreementOn = v), ("registeredOn", v => o.RegisteredOn = v) })
            if (Has(body, key)) { if (Day(body, key) is not { } v) return Outcome.Fail("Enter the date"); set(v); }
        if (Array(body, "payments") is { } payments)
        {
            var list = new List<Payment>();
            foreach (var p in payments.Where(v => v.ValueKind == JsonValueKind.Object))
            {
                var label = Str(p, "label", 120); if (label.Length == 0) continue;
                if (Rupees(p, "amount") is not { } amount || amount == 0 || Day(p, "dueOn") is not { } due || Day(p, "paidOn") is not { } paid) return Outcome.Fail("Each payment needs an amount, and dates that are real");
                list.Add(new Payment { Id = Str(p, "id", 40) is { Length: > 0 } pid ? pid : x.Plan.NextId("PAY"), Label = label, Amount = amount, DueOn = due, PaidOn = paid });
            }
            o.Payments = list;
        }
        // Each state of the land rests on its own fact, in order.
        if (o.AgreementOn.Length > 0 && o.Commercial != "Agreed") return Outcome.Fail("An agreement is signed only after the owner has agreed terms", 409);
        if (o.AgreementOn.Length > 0 && o.Agreement == 0) return Outcome.Fail("Enter the agreement amount");
        if (o.RegisteredOn.Length > 0 && o.AgreementOn.Length == 0) return Outcome.Fail("Land is registered only after its agreement is signed", 409);
        if (o.RegisteredOn.Length > 0 && o.RegistrationNo.Length == 0) return Outcome.Fail("Enter the registration document number");
        if (o.Agreement > 0 && o.Payments.Where(p => p.PaidOn.Length > 0).Sum(p => p.Amount) > o.Agreement) return Outcome.Fail("The payments made are more than the agreement amount");
        if (existing is not null) parcel.Owners[parcel.Owners.IndexOf(existing)] = o; else { o.Id = x.Plan.NextId("OWN"); parcel.Owners.Add(o); }
        return new("Owner", existing is null ? "Owner added" : "Owner changed", $"{parcel.Name} · {o.Name}", existing is null, o.Id);
    });

    /// <summary>A survey number or an owner comes off a parcel only while nothing rests on it.</summary>
    [HttpPost("projects/{projectId}/plan/parcels/{parcelId}/{list}/{itemId}/remove")]
    public Task<IActionResult> RemoveFromParcel(string projectId, string parcelId, string list, string itemId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Parcels.FirstOrDefault(p => p.Id == parcelId) is not { } parcel || list is not ("surveys" or "owners")) return Outcome.Fail("Not found", 404);
        if (list == "owners")
        {
            if (parcel.Owners.FirstOrDefault(o => o.Id == itemId) is not { } owner) return Outcome.Fail("Not found", 404);
            if (owner.AgreementOn.Length > 0 || owner.Payments.Any(p => p.PaidOn.Length > 0)) return Outcome.Fail("An owner with a signed agreement or a payment made is kept. Mark the owner as withdrawn instead.", 409);
            parcel.Owners.Remove(owner);
            return new("Owner", "Owner removed", $"{parcel.Name} · {owner.Name}");
        }
        if (parcel.Surveys.FirstOrDefault(s => s.Id == itemId) is not { } survey) return Outcome.Fail("Not found", 404);
        if (x.Plan.Activities.Any(a => a.SurveyIds.Contains(survey.Id) && (a.ActualStart.Length > 0 || a.ActualFinish.Length > 0))) return Outcome.Fail("Work has begun on this survey number, so it is kept", 409);
        parcel.Surveys.Remove(survey);
        var gone = x.Plan.Activities.Where(a => a.SurveyIds.Contains(survey.Id)).Select(a => a.Id).ToHashSet();
        x.Plan.Activities.RemoveAll(a => gone.Contains(a.Id)); x.Plan.Links.RemoveAll(l => gone.Contains(l.From) || gone.Contains(l.To));
        x.Plan.List("deliverables").RemoveAll(d => gone.Contains(S(d, "activityId")));
        return new("Land", "Survey number removed", $"{parcel.Name} · {survey.Number}");
    });

    /// <summary>Some survey numbers of a parcel become a parcel of their own. The first parcel keeps its history.</summary>
    [HttpPost("projects/{projectId}/plan/parcels/{parcelId}/split")]
    public Task<IActionResult> Split(string projectId, string parcelId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Parcels.FirstOrDefault(p => p.Id == parcelId) is not { } parcel) return Outcome.Fail("Parcel not found", 404);
        var name = Str(body, "name", 150); var ids = Strings(body, "surveyIds") ?? [];
        var moved = parcel.Surveys.Where(s => ids.Contains(s.Id)).ToList();
        if (name.Length == 0 || x.Plan.Parcels.Any(p => string.Equals(p.Name, name, StringComparison.OrdinalIgnoreCase))) return Outcome.Fail("Give the new parcel a name of its own");
        if (moved.Count == 0 || moved.Count == parcel.Surveys.Count) return Outcome.Fail("Choose some of the survey numbers, not all of them");
        var extent = moved.Sum(s => s.Extent);
        var made = JsonSerializer.Deserialize<Parcel>(JsonSerializer.Serialize(parcel, PlanDoc.Json), PlanDoc.Json)!;
        made.Id = x.Plan.NextId("PCL"); made.Name = name; made.Surveys = moved; made.Owners = []; made.Claimed = extent; made.Verified = parcel.Verified > 0 ? extent : 0; made.Kharab = 0; made.Adjoins = [parcel.Id];
        made.History = [new(x.Today, x.Actor, $"Split from {parcel.Name}")];
        parcel.Surveys.RemoveAll(s => ids.Contains(s.Id));
        parcel.Claimed = Math.Max(0, parcel.Claimed - extent); if (parcel.Verified > 0) parcel.Verified = Math.Max(0, parcel.Verified - extent);
        if (!parcel.Adjoins.Contains(made.Id)) parcel.Adjoins.Add(made.Id);
        parcel.History.Add(new(x.Today, x.Actor, $"{string.Join(", ", moved.Select(s => s.Number))} split off as {name}"));
        x.Plan.Parcels.Add(made);
        // The work on those survey numbers goes with them.
        if (x.Plan.Rules.AutoWork) WorkForParcel(x.Plan, made);
        var heading = x.Plan.Activities.FirstOrDefault(a => a.Tkey == "parcel" && a.ParcelIds.Contains(made.Id));
        foreach (var a in x.Plan.Activities.Where(a => a.SurveyIds.Any(ids.Contains))) { a.ParcelIds = [made.Id]; if (heading is not null) a.Parent = heading.Id; }
        foreach (var s in moved)
        {
            var opinion = x.Plan.Activities.FirstOrDefault(a => a.Tkey == "opinion" && a.SurveyIds.Contains(s.Id))?.Id;
            var oldAgreement = ParcelActivity(x.Plan, parcel.Id, "agreement");
            x.Plan.Links.RemoveAll(l => l.From == opinion && l.To == oldAgreement);
            AddLink(x.Plan, opinion, ParcelActivity(x.Plan, made.Id, "agreement"));
        }
        return new("Land", "Parcel split", $"{parcel.Name} → {name} ({string.Join(", ", moved.Select(s => s.Number))})", true, made.Id);
    });

    /// <summary>One parcel is taken into another. It stays in the record, marked as merged, with its history.</summary>
    [HttpPost("projects/{projectId}/plan/parcels/{parcelId}/merge")]
    public Task<IActionResult> Merge(string projectId, string parcelId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var from = x.Plan.Parcels.FirstOrDefault(p => p.Id == parcelId); var into = x.Plan.Parcels.FirstOrDefault(p => p.Id == Str(body, "into", 40));
        if (from is null || into is null || from == into) return Outcome.Fail("Choose the parcel to merge into");
        if (from.Stage == "Dropped" || into.Stage == "Dropped") return Outcome.Fail("A dropped parcel is not merged", 409);
        into.Surveys.AddRange(from.Surveys); into.Owners.AddRange(from.Owners);
        into.Claimed += from.Claimed; into.Verified = into.Verified > 0 && from.Verified > 0 ? into.Verified + from.Verified : 0; into.Kharab += from.Kharab;
        into.Adjoins = into.Adjoins.Concat(from.Adjoins).Distinct().Where(id => id != into.Id && id != from.Id).ToList();
        into.History.Add(new(x.Today, x.Actor, $"{from.Name} merged in"));
        foreach (var a in x.Plan.Activities.Where(a => a.ParcelIds.Contains(from.Id) && a.Tkey != "parcel")) a.ParcelIds = a.ParcelIds.Select(id => id == from.Id ? into.Id : id).Distinct().ToList();
        foreach (var name in new[] { "risks", "issues", "deliverables", "allocations" }) foreach (var item in x.Plan.List(name).Where(i => S(i, "parcelId") == from.Id)) item["parcelId"] = into.Id;
        (from.Surveys, from.Owners, from.Stage, from.MergedInto, from.Adjoins, from.Note) = ([], [], "Dropped", into.Id, [], $"Merged into {into.Name}");
        from.History.Add(new(x.Today, x.Actor, $"Merged into {into.Name}"));
        Touch(x.Plan, into); Touch(x.Plan, from);
        return new("Land", "Parcels merged", $"{from.Name} → {into.Name}");
    });

    // ---- Work ----
    private static string? ReadActivity(JsonElement body, Activity a, PlanLists.Known known)
    {
        if (Has(body, "name")) a.Name = Str(body, "name", 200);
        foreach (var (key, set) in new (string, Action<string>)[] { ("description", v => a.Description = v), ("note", v => a.Note = v), ("delayReason", v => a.DelayReason = v) }) if (Has(body, key)) set(Str(body, key, 4000));
        if (a.Name.Length == 0) return "Name the activity";
        if (Has(body, "workstream")) a.Workstream = Str(body, "workstream", 80);
        if (Has(body, "owner")) { a.Owner = Str(body, "owner", 100); if (a.Owner.Length > 0 && !known.People.Contains(a.Owner)) return "Choose a person of the organization as the owner"; }
        if (Has(body, "approver")) { a.Approver = Str(body, "approver", 100); if (a.Approver.Length > 0 && !known.People.Contains(a.Approver)) return "Choose a person of the organization as the approver"; }
        if (Has(body, "milestone")) a.Milestone = Flag(body, "milestone");
        if (Has(body, "duration")) { if (Number(body, "duration") is not { } n || n != Math.Floor(n) || n < 0 || n > 1000) return "Enter the duration in working days, from 1 to 1000"; a.Duration = a.Milestone ? 0 : Math.Max(1, (int)n); }
        if (a.Milestone) a.Duration = 0; else if (a.Duration == 0) a.Duration = 1;
        if (Has(body, "start")) { if (Day(body, "start") is not { } d) return "Enter the start date"; a.Start = d; }
        if (Has(body, "priority")) { if (!Priorities.Contains(Str(body, "priority"))) return "Choose the priority"; a.Priority = Str(body, "priority"); }
        if (Has(body, "effort")) { if (Number(body, "effort") is not { } n || n < 0) return "Enter the effort in hours"; a.Effort = n; }
        if (Has(body, "budget")) { if (Rupees(body, "budget") is not { } n) return "Enter the budget in rupees"; a.Budget = n; }
        if (Has(body, "gate")) a.Gate = Str(body, "gate") == "legal" ? "legal" : "";
        if (Strings(body, "parcelIds") is { } parcels) a.ParcelIds = parcels.Where(known.Parcels.Contains).ToList();
        if (Array(body, "criteria") is { } criteria) a.Criteria = criteria.Where(c => c.ValueKind == JsonValueKind.Object).Select(c => new Criterion { Text = Str(c, "text", 300), Met = Flag(c, "met") }).Where(c => c.Text.Length > 0).ToList();
        return null;
    }
    private static bool Descends(PlanDoc plan, string id, string from)
    {
        for (var at = plan.Activities.FirstOrDefault(a => a.Id == id); at is not null; at = plan.Activities.FirstOrDefault(a => a.Id == at.Parent)) if (at.Id == from) return true;
        return false;
    }

    [HttpPost("projects/{projectId}/plan/activities")]
    public Task<IActionResult> SaveActivity(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var id = Str(body, "id", 40); var existing = id.Length > 0 ? x.Plan.Activities.FirstOrDefault(a => a.Id == id) : null;
        if (id.Length > 0 && existing is null) return Outcome.Fail("Activity not found", 404);
        if (existing is not null)
        {
            // The dates of work in an approved baseline move the forecast, never the baseline: that stays as approved.
            var copy = JsonSerializer.Deserialize<Activity>(JsonSerializer.Serialize(existing, PlanDoc.Json), PlanDoc.Json)!;
            if (ReadActivity(body, copy, x.Known) is { } error) return Outcome.Fail(error);
            x.Plan.Activities[x.Plan.Activities.IndexOf(existing)] = copy;
            return new("Plan", "Activity changed", copy.Name);
        }
        var parent = Str(body, "parent", 40);
        if (parent.Length > 0 && !x.Plan.Activities.Any(a => a.Id == parent)) return Outcome.Fail("The heading it goes under was not found");
        var draft = new Activity { Parent = parent };
        if (ReadActivity(body, draft, x.Known) is { } problem) return Outcome.Fail(problem);
        // Work under an activity that had work of its own: that activity becomes a heading only.
        if (x.Plan.Activities.FirstOrDefault(a => a.Id == parent) is { } above)
        {
            if (above.ActualStart.Length > 0 || above.ActualFinish.Length > 0) return Outcome.Fail("That activity has begun. Add the new one beside it, not under it.", 409);
            x.Plan.Links.RemoveAll(l => l.From == above.Id || l.To == above.Id);
        }
        var made = AddActivity(x.Plan, draft);
        return new("Plan", "Activity added", made.Name, true, made.Id);
    });

    /// <summary>Several at once: one name on each line, "name | days | workstream"; spaces or dashes in front put a line under the one above.</summary>
    [HttpPost("projects/{projectId}/plan/activities/bulk")]
    public Task<IActionResult> AddMany(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var root = Str(body, "parent", 40); var lines = Str(body, "text", 60000).Split('\n').Select(l => l.TrimEnd('\r')).Where(l => l.Trim().Length > 0).Take(300).ToList();
        if (root.Length > 0 && !x.Plan.Activities.Any(a => a.Id == root)) return Outcome.Fail("The heading it goes under was not found");
        if (lines.Count == 0) return Outcome.Fail("Write one activity on each line");
        var stack = new List<(int Depth, string Id)> { (-1, root) };
        foreach (var line in lines)
        {
            var indent = Regex.Match(line, @"^[\s\-•*>]*").Value; var depth = indent.Replace("\t", "  ").Length / 2;
            var parts = Regex.Split(line[indent.Length..], @"\s*[|;]\s*");
            var days = parts.Length > 1 && int.TryParse(parts[1].Trim(), out var n) ? n : 1;
            while (stack.Count > 1 && stack[^1].Depth >= depth) stack.RemoveAt(stack.Count - 1);
            var name = parts[0].Trim(); if (name.Length > 200) name = name[..200];
            var made = AddActivity(x.Plan, new Activity { Parent = stack[^1].Id, Name = name, Duration = days > 0 ? days : 1, Milestone = parts.Length > 1 && parts[1].Trim() == "0", Workstream = parts.Length > 2 ? parts[2].Trim() : "" });
            stack.Add((depth, made.Id));
        }
        return new("Plan", "Activities added", $"{lines.Count} activities", true);
    });

    /// <summary>The same change to several activities.</summary>
    [HttpPost("projects/{projectId}/plan/activities/update")]
    public Task<IActionResult> UpdateMany(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var ids = Strings(body, "ids") ?? []; var chosen = x.Plan.Activities.Where(a => ids.Contains(a.Id)).ToList();
        if (chosen.Count == 0) return Outcome.Fail("Choose the activities");
        var owner = Str(body, "owner", 100); var stream = Str(body, "workstream", 80); var shift = (int)(Number(body, "shift") ?? 0); var priority = Str(body, "priority");
        if (owner.Length > 0 && !x.Known.People.Contains(owner)) return Outcome.Fail("Choose a person of the organization as the owner");
        foreach (var a in chosen)
        {
            if (owner.Length > 0) a.Owner = owner;
            if (stream.Length > 0) a.Workstream = stream;
            if (Priorities.Contains(priority)) a.Priority = priority;
            if (shift != 0 && a.Start.Length > 0) a.Start = DateOnly.ParseExact(a.Start, "yyyy-MM-dd").AddDays(shift).ToString("yyyy-MM-dd");
        }
        return new("Plan", "Activities changed", $"{chosen.Count} activities");
    });

    [HttpPost("projects/{projectId}/plan/activities/{activityId}/move")]
    public Task<IActionResult> Move(string projectId, string activityId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Activities.FirstOrDefault(a => a.Id == activityId) is not { } a) return Outcome.Fail("Activity not found", 404);
        List<Activity> Siblings() => x.Plan.Activities.Where(s => s.Parent == a.Parent).OrderBy(s => s.Order).ToList();
        var at = Siblings().IndexOf(a); var to = Str(body, "to");
        if (to is "up" or "down")
        {
            var i = at + (to == "up" ? -1 : 1); var list = Siblings();
            if (i < 0 || i >= list.Count) return Outcome.Fail("It is already at that end");
            (a.Order, list[i].Order) = (list[i].Order, a.Order);
        }
        else if (to == "in")
        {
            // Under the activity just above it.
            if (at == 0) return Outcome.Fail("There is nothing above to put it under");
            var above = Siblings()[at - 1];
            if (above.ActualStart.Length > 0 || above.ActualFinish.Length > 0) return Outcome.Fail("The activity above has begun, so nothing goes under it", 409);
            x.Plan.Links.RemoveAll(l => l.From == above.Id || l.To == above.Id);
            a.Parent = above.Id; a.Order = x.Plan.NextOrder();
        }
        else if (to == "out")
        {
            if (x.Plan.Activities.FirstOrDefault(p => p.Id == a.Parent) is not { } parent) return Outcome.Fail("It is already at the top level");
            a.Parent = parent.Parent; a.Order = parent.Order + 0.5;
            foreach (var s in Siblings()) s.Order = x.Plan.NextOrder();
        }
        else
        {
            var parent = Str(body, "parent", 40);
            if (parent.Length > 0 && (!x.Plan.Activities.Any(p => p.Id == parent) || Descends(x.Plan, parent, a.Id))) return Outcome.Fail("It cannot go under itself");
            a.Parent = parent; a.Order = x.Plan.NextOrder();
        }
        return new("Plan", "Activity moved", a.Name);
    });

    /// <summary>A copy of an activity and everything under it, not begun, with the links between the copies.</summary>
    [HttpPost("projects/{projectId}/plan/activities/{activityId}/copy")]
    public Task<IActionResult> CopyActivity(string projectId, string activityId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Activities.FirstOrDefault(a => a.Id == activityId) is not { } source) return Outcome.Fail("Activity not found", 404);
        var ids = new Dictionary<string, string>();
        void Clone(Activity a, string parent, bool top)
        {
            var made = AddActivity(x.Plan, new Activity
            {
                Parent = parent, Name = top ? $"{a.Name} (copy)" : a.Name, Description = a.Description, Workstream = a.Workstream, Owner = a.Owner, Start = a.Start, Duration = a.Duration, Milestone = a.Milestone, Gate = a.Gate,
                Priority = a.Priority, Effort = a.Effort, Budget = a.Budget, Approver = a.Approver, ParcelIds = [.. a.ParcelIds], SurveyIds = [.. a.SurveyIds], Criteria = a.Criteria.Select(c => new Criterion { Text = c.Text }).ToList(),
            });
            ids[a.Id] = made.Id;
            foreach (var k in x.Plan.Activities.Where(k => k.Parent == a.Id).OrderBy(k => k.Order).ToList()) Clone(k, made.Id, false);
        }
        Clone(source, source.Parent, true);
        foreach (var l in x.Plan.Links.ToList()) if (ids.ContainsKey(l.From) && ids.ContainsKey(l.To)) AddLink(x.Plan, ids[l.From], ids[l.To], l.Type, l.Lag);
        return new("Plan", "Activity copied", source.Name, true, ids[source.Id]);
    });

    [HttpPost("projects/{projectId}/plan/activities/{activityId}/remove")]
    public Task<IActionResult> RemoveActivity(string projectId, string activityId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Activities.FirstOrDefault(a => a.Id == activityId) is not { } a) return Outcome.Fail("Activity not found", 404);
        var gone = x.Plan.Activities.Where(g => Descends(x.Plan, g.Id, a.Id)).ToList();
        if (gone.Any(g => g.ActualStart.Length > 0 || g.ActualFinish.Length > 0)) return Outcome.Fail("Work that has begun is not removed", 409);
        if (gone.Any(g => x.Plan.Baselines.Any(b => b.Activities.Any(v => v.Id == g.Id)))) return Outcome.Fail("This is part of an approved baseline. Raise a change request to take it out of scope.", 409);
        var ids = gone.Select(g => g.Id).ToHashSet();
        x.Plan.Activities.RemoveAll(g => ids.Contains(g.Id)); x.Plan.Links.RemoveAll(l => ids.Contains(l.From) || ids.Contains(l.To));
        x.Plan.List("deliverables").RemoveAll(d => ids.Contains(S(d, "activityId")) && S(d, "status") == "Not submitted");
        return new("Plan", "Activity removed", gone.Count > 1 ? $"{a.Name} and {gone.Count - 1} under it" : a.Name);
    });

    /// <summary>What happened on an activity. Its owner reports; the manager may report for anyone.</summary>
    [HttpPost("projects/{projectId}/plan/activities/{activityId}/progress")]
    public Task<IActionResult> Report(string projectId, string activityId, [FromBody] JsonElement body) => Change(projectId, body, "member", x =>
    {
        if (x.Plan.Activities.FirstOrDefault(a => a.Id == activityId) is not { } a) return Outcome.Fail("Activity not found", 404);
        if (!x.Access.Manages && a.Owner != x.Me) return Outcome.Fail("Only the owner of the activity or the project manager reports on it", 403);
        if (x.Plan.Activities.Any(k => k.Parent == a.Id)) return Outcome.Fail("A heading follows the activities under it", 409);
        var rows = Scheduled(x.Plan, x.Access).Rows; string Name(string id) => x.Plan.Activities.FirstOrDefault(k => k.Id == id)?.Name ?? id;
        var on = Has(body, "on") ? Day(body, "on") : x.Today;
        if (on is null || on.Length == 0 || string.CompareOrdinal(on, x.Today) > 0) return Outcome.Fail("Enter the date; it cannot be in the future");
        var gate = a.Gate != "legal" ? [] : a.ParcelIds.SelectMany(id => x.Plan.Parcels.FirstOrDefault(p => p.Id == id) is not { } p ? [] : p.Surveys.Count == 0 ? [$"no survey number is recorded for {p.Name}"]
            : p.Surveys.Where(s => s.Legal is not ("Cleared" or "Cleared with conditions")).Select(s => $"the title of {p.Name}, Sy. No. {s.Number} is not cleared")).ToList();
        var before = x.Plan.Links.Where(l => l.To == a.Id && l.Type == "FS" && !(rows.GetValueOrDefault(l.From)?.Done ?? false)).Select(l => Name(l.From)).ToList();
        switch (Str(body, "action"))
        {
            case "start":
                if (a.ActualStart.Length > 0) return Outcome.Fail("This activity has already begun", 409);
                if (before.Count > 0) return Outcome.Fail($"It waits for: {string.Join("; ", before)}", 409);
                if (gate.Count > 0) return Outcome.Fail($"It cannot begin: {string.Join("; ", gate)}", 409);
                a.ActualStart = on;
                return new("Plan", "Activity started", a.Name);
            case "complete":
                if (a.ActualFinish.Length > 0) return Outcome.Fail("This activity is already completed", 409);
                var waits = before.Concat(x.Plan.Links.Where(l => l.To == a.Id && l.Type == "FF" && !(rows.GetValueOrDefault(l.From)?.Done ?? false)).Select(l => Name(l.From))).ToList();
                if (waits.Count > 0) return Outcome.Fail($"It waits for: {string.Join("; ", waits)}", 409);
                if (gate.Count > 0) return Outcome.Fail($"It cannot be completed: {string.Join("; ", gate)}", 409);
                var owed = x.Plan.List("deliverables").Where(d => S(d, "activityId") == a.Id && B(d, "mandatory") && S(d, "status") != "Accepted").Select(d => S(d, "name")).ToList();
                if (owed.Count > 0) return Outcome.Fail($"Mandatory deliverables are not accepted yet: {string.Join(", ", owed)}", 409);
                var unmet = a.Criteria.Where(c => !c.Met).Select(c => c.Text).ToList();
                if (unmet.Count > 0) return Outcome.Fail($"Completion criteria not met: {string.Join("; ", unmet)}", 409);
                if (a.ActualStart.Length > 0 && string.CompareOrdinal(on, a.ActualStart) < 0) return Outcome.Fail("It cannot finish before it began");
                if (a.ActualStart.Length == 0) a.ActualStart = on;
                a.ActualFinish = on; a.Progress = 100;
                return new("Plan", a.Milestone ? "Milestone reached" : "Activity completed", a.Name);
            case "reopen":
                if (!x.Access.Manages) return Outcome.Fail("Only the project manager or an administrator reopens work", 403);
                if (a.ActualStart.Length == 0) return Outcome.Fail("This activity has not begun", 409);
                if (a.ActualFinish.Length > 0) { a.ActualFinish = ""; a.Progress = Math.Min(a.Progress, 90); } else a.ActualStart = "";
                return new("Plan", "Activity reopened", a.Name);
        }
        // A report: how far it is, what it has cost, and which criteria are met.
        if (Has(body, "progress"))
        {
            if (Number(body, "progress") is not { } n || n != Math.Floor(n) || n < 0 || n > 99) return Outcome.Fail("Progress is a whole number from 0 to 99; complete the activity to reach 100");
            if (a.ActualStart.Length == 0) return Outcome.Fail("Start the activity before reporting progress", 409);
            a.Progress = (int)n;
        }
        if (Has(body, "actualCost"))
        {
            if (!x.Access.Money) return Outcome.Fail("You do not have permission to see or change this", 403);
            if (Rupees(body, "actualCost") is not { } cost) return Outcome.Fail("Enter the cost in rupees");
            a.ActualCost = cost;
        }
        if (Has(body, "delayReason")) a.DelayReason = Str(body, "delayReason", 1000);
        if (Has(body, "note")) a.Note = Str(body, "note", 2000);
        if (Array(body, "met") is { } met) { var chosen = met.Where(m => m.ValueKind == JsonValueKind.Number).Select(m => m.GetInt32()).ToHashSet(); for (var i = 0; i < a.Criteria.Count; i++) a.Criteria[i].Met = chosen.Contains(i); }
        if ((rows.GetValueOrDefault(a.Id)?.Late ?? false) && a.DelayReason.Length == 0 && Has(body, "progress")) return Outcome.Fail("This activity is late: give the reason for the delay");
        return new("Plan", "Progress reported", $"{a.Name} · {a.Progress}%");
    });

    [HttpPost("projects/{projectId}/plan/links")]
    public Task<IActionResult> SaveLink(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var (from, to) = (Str(body, "from", 40), Str(body, "to", 40)); var type = PlanLists.LinkTypes.Contains(Str(body, "type")) ? Str(body, "type") : "FS";
        var leaves = Cpm.Leaves(x.Plan.Activities).Select(a => a.Id).ToHashSet();
        if (!leaves.Contains(from) || !leaves.Contains(to)) return Outcome.Fail("Link two activities; a heading takes its dates from what is under it");
        if (from == to) return Outcome.Fail("An activity cannot wait for itself");
        if (Number(body, "lag") is not { } lag || lag != Math.Floor(lag) || Math.Abs(lag) > 500) return Outcome.Fail("Enter the lag in whole working days");
        var existing = x.Plan.Links.FirstOrDefault(l => l.From == from && l.To == to);
        if (Cpm.FindLoop(x.Plan.Activities.Select(a => a.Id), x.Plan.Links.Where(l => l != existing).Select(l => (l.From, l.To)).Append((from, to))) is not null)
            return Outcome.Fail("That link would make a loop: each activity would wait for the other", 409);
        if (existing is not null) { existing.Type = type; existing.Lag = (int)lag; }
        else x.Plan.Links.Add(new Link { Id = x.Plan.NextId("LNK"), From = from, To = to, Type = type, Lag = (int)lag });
        var names = x.Plan.Activities.ToDictionary(a => a.Id, a => a.Name);
        return new("Plan", existing is null ? "Link added" : "Link changed", $"{names[from]} → {names[to]} ({type}{(lag != 0 ? $", {(lag > 0 ? "+" : "")}{lag}" : "")})");
    });

    [HttpPost("projects/{projectId}/plan/links/{linkId}/remove")]
    public Task<IActionResult> RemoveLink(string projectId, string linkId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
        x.Plan.Links.RemoveAll(l => l.Id == linkId) == 0 ? Outcome.Fail("Link not found", 404) : new("Plan", "Link removed"));

    /// <summary>The approved plan, kept as it was. The first is set by the manager; a later one comes only from an approved change.</summary>
    [HttpPost("projects/{projectId}/plan/baselines")]
    public Task<IActionResult> SetBaseline(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.Baselines.Count > 0) return Outcome.Fail("The plan already has an approved baseline. A new baseline comes from an approved change request, and the earlier one is kept.", 409);
        if (Cpm.Leaves(x.Plan.Activities).Count == 0) return Outcome.Fail("Plan the activities before setting a baseline");
        var rule = PlanLists.EvmRules.ContainsKey(Str(body, "rule")) ? Str(body, "rule") : "0-100";
        var made = Snapshot(x.Plan, x.Access, Str(body, "name", 100) is { Length: > 0 } n ? n : "Original baseline", x.Actor, "", rule);
        return new("Plan", "Baseline set", $"{made.Name} · finish {made.Finish}", true);
    });

    // ---- Decisions on registers ----
    [HttpPost("projects/{projectId}/plan/changes/{itemId}/{verb}")]
    public Task<IActionResult> DecideChange(string projectId, string itemId, string verb, [FromBody] JsonElement body) => Change(projectId, body, "member", x =>
    {
        if (x.Plan.List("changes").FirstOrDefault(c => S(c, "id") == itemId) is not { } c) return Outcome.Fail("Change request not found", 404);
        var status = S(c, "status");
        if (verb is "submit" or "withdraw" && !x.Access.Manages && S(c, "requestedBy") != x.Actor) return Outcome.Fail("Only the person who asked or the project manager can do this", 403);
        switch (verb)
        {
            case "submit":
                if (status != "Draft") return Outcome.Fail("Only a draft is submitted", 409);
                c["status"] = "Submitted"; c["submittedOn"] = x.Today; c["step"] = 0;
                return new("Change", "Change request submitted", $"{itemId} · {S(c, "title")}");
            case "withdraw":
                if (status is not ("Draft" or "Submitted")) return Outcome.Fail("This request is already decided", 409);
                c["status"] = "Withdrawn";
                return new("Change", "Change request withdrawn", itemId);
            case "approve" or "reject":
                if (status != "Submitted") return Outcome.Fail("This request is not waiting for a decision", 409);
                var who = PlanExtra.Decider(x.Plan, "changes", (int)N(c, "step"), x.Actor, x.Access.Roles, x.Admin, x.Access.Manages, S(c, "requestedBy"), x.Today, x.Access.MemberRoles);
                if (!who.Ok) return Outcome.Fail(who.Error, 403);
                var note = Str(body, "note", 1000);
                var approvals = c["approvals"] as JsonArray ?? []; c["approvals"] = approvals;
                approvals.Add(new JsonObject { ["step"] = who.Label, ["by"] = x.Actor, ["on"] = x.Today, ["decision"] = verb == "approve" ? "Approved" : "Rejected", ["note"] = note });
                if (verb == "approve" && !who.Last) { c["step"] = (int)N(c, "step") + 1; return new("Change", "Change request approved at a step", $"{itemId} · {who.Label}"); }
                if (verb == "reject")
                {
                    if (note.Length == 0) return Outcome.Fail("Give the reason");
                    c["status"] = "Rejected"; c["decidedBy"] = x.Actor; c["decidedOn"] = x.Today; c["note"] = note;
                    return new("Change", "Change request rejected", $"{itemId} · {note}");
                }
                // Approved: the plan changes, and the plan as it now stands becomes the next baseline. The earlier baselines stay.
                ApplyChange(x.Plan, c);
                if (Scheduled(x.Plan, x.Access).Error is { Length: > 0 } loop) return Outcome.Fail(loop, 409);
                c["status"] = "Approved"; c["decidedBy"] = x.Actor; c["decidedOn"] = x.Today; c["note"] = note;
                var made = Snapshot(x.Plan, x.Access, $"Baseline {x.Plan.Baselines.Count + 1} · {itemId}", x.Actor, itemId, x.Plan.Baselines.LastOrDefault()?.Rule ?? "0-100");
                c["baseline"] = made.Id;
                return new("Change", "Change request approved", $"{itemId} · {S(c, "title")} · {made.Name}");
            default: return Outcome.Fail("Unknown endpoint", 404);
        }
    });

    [HttpPost("projects/{projectId}/plan/deliverables/{itemId}/{verb}")]
    public Task<IActionResult> DecideDeliverable(string projectId, string itemId, string verb, [FromBody] JsonElement body) =>
        verb == "remove" ? RemoveItem(projectId, "deliverables", itemId, body) : Change(projectId, body, "member", x =>
    {
        if (x.Plan.List("deliverables").FirstOrDefault(d => S(d, "id") == itemId) is not { } d) return Outcome.Fail("Deliverable not found", 404);
        if (verb == "submit")
        {
            if (!x.Access.Manages && S(d, "owner") != x.Me) return Outcome.Fail("Only the owner of the deliverable or the project manager submits it", 403);
            if (S(d, "status") == "Accepted") return Outcome.Fail("This deliverable is already accepted", 409);
            var reference = Str(body, "reference", 300);
            if (reference.Length == 0) return Outcome.Fail("Say where the document is: its name, number or link");
            d["status"] = "Submitted"; d["step"] = 0; d["version"] = (int)N(d, "version") + 1; d["submittedOn"] = x.Today; d["submittedBy"] = x.Actor; d["reference"] = reference; d["comments"] = "";
            return new("Deliverable", "Deliverable submitted", $"{itemId} · {S(d, "name")} · version {N(d, "version")}");
        }
        if (verb is not ("accept" or "reject")) return Outcome.Fail("Unknown endpoint", 404);
        if (S(d, "status") != "Submitted") return Outcome.Fail("This deliverable is not waiting for review", 409);
        if (S(d, "submittedBy") == x.Actor) return Outcome.Fail("The person who submitted it cannot accept it", 403);
        var comments = Str(body, "comments", 1000);
        if (verb == "reject" && comments.Length == 0) return Outcome.Fail("Give the reason");
        var (last, label) = (true, "Reviewer");
        if (x.Plan.Routes.GetValueOrDefault("deliverables") is { Count: > 0 })
        {
            var who = PlanExtra.Decider(x.Plan, "deliverables", (int)N(d, "step"), x.Actor, x.Access.Roles, x.Admin, false, S(d, "submittedBy"), x.Today, x.Access.MemberRoles);
            if (!who.Ok) return Outcome.Fail(who.Error, 403);
            (last, label) = (who.Last, who.Label);
        }
        else if (!x.Access.Manages && S(d, "reviewer") != x.Me) return Outcome.Fail("Only the reviewer or the project manager decides", 403);
        var approvals = d["approvals"] as JsonArray ?? []; d["approvals"] = approvals;
        approvals.Add(new JsonObject { ["step"] = label, ["by"] = x.Actor, ["on"] = x.Today, ["decision"] = verb == "accept" ? "Accepted" : "Rejected", ["note"] = comments });
        if (verb == "accept" && !last) { d["step"] = (int)N(d, "step") + 1; return new("Deliverable", "Deliverable accepted at a step", $"{itemId} · {label}"); }
        d["step"] = 0;
        d["status"] = verb == "accept" ? "Accepted" : "Rejected"; d["decidedBy"] = x.Actor; d["decidedOn"] = x.Today; d["comments"] = comments;
        return new("Deliverable", verb == "accept" ? "Deliverable accepted" : "Deliverable rejected", $"{itemId} · {S(d, "name")}");
    });

    /// <summary>An action from a meeting, and making one into an activity or an issue.</summary>
    [HttpPost("projects/{projectId}/plan/meetings/{itemId}/actions")]
    public Task<IActionResult> AddMeetingAction(string projectId, string itemId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (x.Plan.List("meetings").FirstOrDefault(m => S(m, "id") == itemId) is not { } m) return Outcome.Fail("Meeting not found", 404);
        var (words, owner) = (Str(body, "text", 300), Str(body, "owner", 100)); var due = Day(body, "dueOn");
        if (words.Length == 0) return Outcome.Fail("Write the action");
        if (owner.Length > 0 && !x.Known.People.Contains(owner)) return Outcome.Fail("Choose a person of the organization");
        if (due is null) return Outcome.Fail("Enter the date");
        var actions = m["actions"] as JsonArray ?? []; m["actions"] = actions;
        actions.Add(new JsonObject { ["id"] = x.Plan.NextId("MA"), ["text"] = words, ["owner"] = owner, ["dueOn"] = due, ["madeInto"] = "" });
        return new("Governance", "Meeting action added", $"{itemId} · {words}");
    });

    [HttpPost("projects/{projectId}/plan/meetings/{itemId}/actions/{actionId}/convert")]
    public Task<IActionResult> ConvertMeetingAction(string projectId, string itemId, string actionId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var m = x.Plan.List("meetings").FirstOrDefault(m => S(m, "id") == itemId);
        if ((m?["actions"] as JsonArray)?.Select(a => a!.AsObject()).FirstOrDefault(a => S(a, "id") == actionId) is not { } action || m is null) return Outcome.Fail("Action not found", 404);
        if (S(action, "madeInto").Length > 0) return Outcome.Fail($"This action is already {S(action, "madeInto")}", 409);
        if (Str(body, "to") == "issue")
        {
            var id = x.Plan.NextId("ISS");
            x.Plan.List("issues").Add(new JsonObject
            {
                ["id"] = id, ["kind"] = "Issue", ["title"] = S(action, "text"), ["description"] = $"From {itemId}: {S(m, "title")}", ["rootCause"] = "", ["severity"] = "Medium", ["priority"] = "Medium", ["owner"] = S(action, "owner"),
                ["activityId"] = "", ["parcelId"] = "", ["targetOn"] = S(action, "dueOn"), ["plan"] = "", ["responder"] = "", ["sentOn"] = "", ["answeredOn"] = "", ["status"] = "Open", ["resolution"] = "", ["raisedBy"] = x.Actor, ["raisedOn"] = x.Today,
            });
            action["madeInto"] = id;
        }
        else
        {
            var root = x.Plan.Activities.FirstOrDefault(a => a.Tkey == "meeting-actions") ?? AddActivity(x.Plan, new Activity { Name = "Meeting actions", Tkey = "meeting-actions" });
            action["madeInto"] = AddActivity(x.Plan, new Activity { Parent = root.Id, Name = S(action, "text"), Owner = S(action, "owner"), Description = $"From {itemId}: {S(m, "title")}", Duration = 1 }).Id;
        }
        return new("Governance", "Meeting action converted", $"{S(action, "text")} → {S(action, "madeInto")}");
    });

    // ---- The price recommended for a parcel: kept with every revision and what it is based on ----
    public static readonly string[] PricedProducts = ["Apartment", "Villa", "Row villa", "Plot", "Commercial"];
    [HttpPost("projects/{projectId}/plan/parcels/{parcelId}/pricing")]
    public Task<IActionResult> SavePricing(string projectId, string parcelId, [FromBody] JsonElement body) => Change(projectId, body, "member", x =>
    {
        if (x.Plan.Parcels.FirstOrDefault(p => p.Id == parcelId) is not { } parcel) return Outcome.Fail("Parcel not found", 404);
        var product = Str(body, "product", 40);
        if (!PricedProducts.Contains(product)) return Outcome.Fail("Choose the product");
        if (Number(body, "price") is not { } price || price <= 0 || price > 1e6) return Outcome.Fail("Enter the price in rupees a square foot");
        var basis = Str(body, "basis", 2000);
        if (basis.Length == 0) return Outcome.Fail("Say what the price is based on");
        var comps = (Strings(body, "competitors") ?? []).Select(c => c.Length > 20 ? c[..20] : c).Where(c => c.Length > 0).Take(30).ToList();
        var before = parcel.Pricing.LastOrDefault(p => p.Product == product);
        parcel.Pricing.Add(new(x.Plan.NextId("PRC"), product, (long)Math.Round(price), basis, comps, x.Today, x.Actor, before?.Id ?? ""));
        return new("Pricing", before is null ? "Price recommended" : "Price revised", $"{parcel.Name} · {product} ₹{Math.Round(price)}{(before is null ? "" : $" (was ₹{before.Price})")}");
    });

    // ---- Site visits from the field app ----
    [HttpPost("projects/{projectId}/plan/visits")]
    public Task<IActionResult> SaveVisit(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "member", x =>
    {
        if (x.Plan.Activities.FirstOrDefault(a => a.Id == Str(body, "activityId", 40)) is not { } a) return Outcome.Fail("Activity not found", 404);
        if (!x.Access.Manages && a.Owner != x.Me) return Outcome.Fail("Only the owner of the activity or the project manager records its visit", 403);
        var parcel = x.Plan.Parcels.FirstOrDefault(p => a.ParcelIds.Contains(p.Id));
        var (visit, error) = PlanField.ReadVisit(body, parcel, x.Plan.SiteRadius, DateTime.UtcNow);
        if (visit is null) return Outcome.Fail(error);
        var existing = x.Plan.Visits.FirstOrDefault(v => v.Id == visit.Id);
        if (existing is not null && existing.By != x.Actor) return Outcome.Fail("This visit was recorded by someone else", 409);
        var now = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ", System.Globalization.CultureInfo.InvariantCulture);
        (visit.ActivityId, visit.ParcelId, visit.By, visit.ReceivedAt, visit.UpdatedAt) = (a.Id, parcel?.Id ?? "", x.Actor, existing?.ReceivedAt ?? now, now);
        foreach (var p in visit.Photos) p.Uploaded = existing?.Photos.FirstOrDefault(y => y.Id == p.Id)?.Uploaded ?? false;
        visit.Completeness = PlanField.CompletenessOf(visit, x.Plan.Photos);
        if (existing is not null) x.Plan.Visits[x.Plan.Visits.IndexOf(existing)] = visit; else x.Plan.Visits.Add(visit);
        // The activity has begun on the day of the check-in, when nothing holds it back.
        var rows = Scheduled(x.Plan, x.Access).Rows;
        var waits = x.Plan.Links.Any(l => l.To == a.Id && l.Type == "FS" && !(rows.GetValueOrDefault(l.From)?.Done ?? false));
        var gated = a.Gate == "legal" && a.ParcelIds.Any(id => x.Plan.Parcels.FirstOrDefault(p => p.Id == id) is not { } p || p.Surveys.Count == 0 || p.Surveys.Any(s => s.Legal is not ("Cleared" or "Cleared with conditions")));
        if (a.ActualStart.Length == 0 && !waits && !gated)
            a.ActualStart = PropIntel.Api.Services.Clock.At(DateTime.Parse(visit.CheckIn.At, System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.AdjustToUniversal)).ToString("yyyy-MM-dd");
        // Checked out: the site visit report of the activity goes for review.
        if (visit.CheckOut is not null)
            foreach (var d in x.Plan.List("deliverables").Where(d => S(d, "activityId") == a.Id && S(d, "status") is "Not submitted" or "Rejected"))
            {
                d["status"] = "Submitted"; d["version"] = (int)N(d, "version") + 1; d["submittedOn"] = x.Today; d["submittedBy"] = x.Actor;
                d["reference"] = $"Site visit {visit.Id[..8]}, {visit.Completeness.Score}% complete"; d["comments"] = ""; d["step"] = 0;
            }
        return new("Field", existing is null ? "Site visit recorded" : "Site visit updated", $"{a.Name}{(parcel is null ? "" : $" · {parcel.Name}")} · {visit.Completeness.Score}%", existing is null, visit.Id);
    });

    // ---- Handover ----
    [HttpPost("projects/{projectId}/plan/handover")]
    public Task<IActionResult> HandOver(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        if (Flag(body, "reopen"))
        {
            if (!x.Admin) return Outcome.Fail("Only an administrator reopens a project that was handed over", 403);
            if (x.Plan.Handover is null) return Outcome.Fail("This project has not been handed over", 409);
            x.Plan.Handover = null;
            return new("Handover", "Handover reopened");
        }
        if (x.Plan.Handover is not null) return Outcome.Fail("This project has already been handed over", 409);
        var v = Node(View(x.Plan, x.Access, []));
        var unmet = v["handover"]!["conditions"]!.AsArray().Select(c => c!.AsObject()).Where(c => B(c, "enabled") && !B(c, "met")).ToList();
        if (unmet.Count > 0) return Outcome.Fail($"The project cannot be handed over yet. {string.Join(". ", unmet.Select(c => $"{S(c, "label")}: {S(c, "detail")}"))}.", 409);
        var to = Str(body, "to", 150);
        if (to.Length == 0) return Outcome.Fail("Say who receives the land for development");
        x.Plan.Handover = new Handover { On = x.Today, By = x.Actor, To = to, Note = Str(body, "note", 2000), Totals = PlanMeasures.Land(x.Plan) };
        return new("Handover", "Project handed over", to);
    }, afterHandover: true);

    // ---- Registers ----
    // Risks, issues, change requests, deliverables, stakeholders, responsibilities, meetings, decisions, budget lines,
    // allocations and resources are saved the same way, each by its fields in PlanLists.Registers.
    [HttpPost("projects/{projectId}/plan/{register}")]
    public Task<IActionResult> SaveItem(string projectId, string register, [FromBody] JsonElement body)
    {
        if (!PlanLists.Registers.TryGetValue(register, out var spec)) return Task.FromResult<IActionResult>(Fail(404, "Unknown endpoint"));
        return Change(projectId, body, "member", x =>
        {
            if (spec.Money && !x.Access.Money) return Outcome.Fail("You do not have permission to see or change this", 403);
            var list = x.Plan.List(register); var id = Str(body, "id", 40);
            var existing = id.Length > 0 ? list.FirstOrDefault(i => S(i, "id") == id) : null;
            if (id.Length > 0 && existing is null) return Outcome.Fail($"{spec.Label} not found", 404);
            // The team raises risks and issues; the rest is the manager's.
            if (!x.Access.Manages && (!spec.MembersRaise || existing is not null)) return Outcome.Fail("Only the project manager or an administrator can do this", 403);
            var (item, error) = PlanLists.ReadItem(register, body, x.Known, existing is null);
            if (item is null) return Outcome.Fail(error);
            if (spec.Unique.Length > 0 && list.Any(i => S(i, "id") != id && S(i, spec.Unique) == S(item, spec.Unique))) return Outcome.Fail($"{S(item, spec.Unique)} is already in the list");
            switch (register)
            {
                case "risks":
                    if (S(item, "status") == "Closed" && x.Plan.Rules.RiskEvidence && S(item, "evidence").Length == 0) return Outcome.Fail("A risk is closed only with evidence that it is resolved", 409);
                    if (S(item, "status") == "Accepted") { item["acceptedBy"] = x.Actor; item["acceptedOn"] = x.Today; }
                    break;
                case "issues":
                    if (S(item, "status") is "Resolved" or "Closed" && S(item, "resolution").Length == 0) return Outcome.Fail("Write how the issue was resolved before closing it", 409);
                    if (S(item, "kind") == "Query" && S(item, "responder").Length == 0) return Outcome.Fail("Say who must answer the query");
                    if (S(item, "answeredOn").Length > 0 && S(item, "sentOn").Length > 0 && string.CompareOrdinal(S(item, "answeredOn"), S(item, "sentOn")) < 0) return Outcome.Fail("The answer cannot come before the query");
                    break;
                case "changes":
                    if (existing is not null && S(existing, "status") != "Draft") return Outcome.Fail("Only a draft change request is edited", 409);
                    if (S(item, "activityId").Length == 0 && N(item, "budgetDelta") == 0 && N(item, "extentDelta") == 0) return Outcome.Fail("Say what the change moves: an activity, a budget line or the target extent");
                    if (S(item, "activityId").Length > 0 && S(item, "newStart").Length == 0 && N(item, "newDuration") == 0) return Outcome.Fail("Give the new start or the new duration of the activity");
                    if (N(item, "budgetDelta") != 0 && S(item, "budgetLineId").Length == 0) return Outcome.Fail("Choose the budget line to change");
                    break;
                case "allocations":
                    if (string.CompareOrdinal(S(item, "to"), S(item, "from")) < 0) return Outcome.Fail("The allocation ends before it begins");
                    break;
                case "raci":
                    if (S(item, "consulted").Split(',').Select(v => v.Trim()).Contains(S(item, "accountable"))) return Outcome.Fail("The accountable person is not also consulted");
                    break;
                case "budget":
                    if (existing is not null && N(item, "approved") != N(existing, "approved") && x.Plan.Baselines.Count > 0) return Outcome.Fail("The plan has an approved baseline. Change an approved budget with a change request.", 409);
                    break;
            }
            var what = new[] { "title", "name", "outcome", "person" }.Select(k => S(item, k)).FirstOrDefault(v => v.Length > 0) ?? "";
            var area = spec.Money ? "Budget" : spec.Label;
            if (existing is not null) { foreach (var (k, v) in item) existing[k] = v?.DeepClone(); return new(area, $"{spec.Label} changed", $"{id} · {what}"); }
            var made = new JsonObject { ["id"] = x.Plan.NextId(spec.Prefix) };
            foreach (var (k, v) in item) made[k] = v?.DeepClone();
            if (register is "risks" or "issues") { made["raisedBy"] = x.Actor; made["raisedOn"] = x.Today; }
            if (register == "changes") { made["status"] = "Draft"; made["requestedBy"] = x.Actor; made["requestedOn"] = x.Today; made["decidedBy"] = ""; made["decidedOn"] = ""; made["note"] = ""; }
            if (register == "deliverables") { made["status"] = "Not submitted"; made["version"] = 0; made["submittedOn"] = ""; made["submittedBy"] = ""; made["decidedBy"] = ""; made["decidedOn"] = ""; made["comments"] = ""; made["reference"] = ""; }
            if (register == "meetings") made["actions"] = new JsonArray();
            if (register == "budget" && N(made, "original") == 0) made["original"] = N(made, "approved");
            list.Add(made);
            return new(area, $"{spec.Label} added", $"{S(made, "id")} · {what}", true, S(made, "id"));
        });
    }

    [HttpPost("projects/{projectId}/plan/{register}/{itemId}/remove")]
    public Task<IActionResult> RemoveItem(string projectId, string register, string itemId, [FromBody] JsonElement body)
    {
        if (!PlanLists.Registers.TryGetValue(register, out var spec)) return Task.FromResult<IActionResult>(Fail(404, "Unknown endpoint"));
        return Change(projectId, body, "manage", x =>
        {
            if (spec.Money && !x.Access.Money) return Outcome.Fail("You do not have permission to see or change this", 403);
            if (spec.Kept) return Outcome.Fail($"A {spec.Label.ToLowerInvariant()} is kept in the record; close or withdraw it instead", 409);
            var list = x.Plan.List(register);
            if (list.FirstOrDefault(i => S(i, "id") == itemId) is not { } item) return Outcome.Fail($"{spec.Label} not found", 404);
            if (register == "deliverables" && S(item, "status") != "Not submitted") return Outcome.Fail("A deliverable that was submitted is kept", 409);
            if (register == "budget" && (N(item, "actual") > 0 || N(item, "committed") > 0 || item["revisions"] is JsonArray { Count: > 0 })) return Outcome.Fail("A budget line with cost or commitments on it is kept", 409);
            list.Remove(item);
            return new(spec.Money ? "Budget" : spec.Label, $"{spec.Label} removed", itemId);
        });
    }

    /// <summary>A filled-in plan to look at: 100 acres from three parcels, marked as example data. Made only in an empty plan.</summary>
    [HttpPost("projects/{projectId}/plan/example")]
    public Task<IActionResult> Example(string projectId, [FromBody] JsonElement body) => Change(projectId, body, "manage", x =>
    {
        var plan = x.Plan;
        if (plan.Activities.Any(a => !PlanSteps.FromStep(a)) || plan.Parcels.Count > 0) return Outcome.Fail("The example is made only in an empty plan", 409);
        var today = DateOnly.ParseExact(x.Today, "yyyy-MM-dd");
        string Ago(int n) => today.AddDays(-n).ToString("yyyy-MM-dd"); string Ahead(int n) => Ago(-n);
        string Who(int i) => x.Known.People.Count > 0 ? x.Known.People[i % x.Known.People.Count] : "";
        static double Ac(double n) => Math.Round(n * PlanLists.Acre);
        var c = plan.Charter;
        (c.Code, c.Sponsor, c.Manager, c.BusinessUnit, c.Region, c.State, c.City, c.MicroMarket, c.Location) = ("EXAMPLE-100", Who(0), x.Access.Project.Members.FirstOrDefault(m => m.Role == Manager)?.Name ?? Who(1), "Example data", "North Bengaluru", "Karnataka", "Bengaluru", "Devanahalli", "13.2786,77.7117");
        (c.DevelopmentType, c.ProductType, c.Unit, c.TargetExtent, c.MinContiguous, c.MaxBudget, c.TargetCostPerAcre, c.StartOn, c.FinishOn) = ("Plotted and villa development", "Villas", "acre-gunta", Ac(100), Ac(60), 4200000000, 35000000, Ago(40), Ahead(300));
        c.Objectives = "EXAMPLE DATA, not a real project. Put together 100 acres of contiguous land for a villa development."; c.SuccessCriteria = "100 acres registered and legally cleared within budget.";
        var i = 0;
        var ids = Programme(plan, (a, e) => { a.Owner = Who(i++); a.Budget = e.Milestone ? 0 : e.Days * 40000; });
        void Done(string key, int from, int to) { var a = plan.Activities.First(a => a.Id == ids[key]); (a.ActualStart, a.ActualFinish, a.Progress) = (Ago(from), Ago(to), 100); }
        Done("charter", 40, 35); Done("team", 34, 31); Done("target", 31, 31); Done("sourcing", 30, 14);
        var identify = plan.Activities.First(a => a.Id == ids["identify"]); (identify.ActualStart, identify.Progress) = (Ago(13), 60);
        Parcel AddParcel(string name, double acres, string stage, Action<Parcel> more)
        {
            var p = new Parcel { Id = plan.NextId("PCL"), Name = name, Village = "Example village", Taluk = "Devanahalli", District = "Bengaluru Rural", Stage = stage, Claimed = Ac(acres), History = [new(x.Today, "Example", "Added")] };
            more(p); plan.Parcels.Add(p); WorkForParcel(plan, p); return p;
        }
        Survey AddSurvey(Parcel p, string number, double acres, string legal, double kharab = 0)
        {
            var s = new Survey { Id = plan.NextId("SVY"), Number = number, Village = p.Village, Hobli = "Kasaba", Taluk = p.Taluk, Extent = Ac(acres), Kharab = Ac(kharab), Legal = legal, LegalNote = legal == "Not clear" ? "A sale agreement of 2011 with a third party is not cancelled." : "", Documents = PlanLists.DocumentsOf("Karnataka").Select(n => new SurveyDocument { Name = n, Received = legal == "Cleared" }).ToList() };
            p.Surveys.Add(s); WorkForSurvey(plan, p, s); return s;
        }
        void AddOwner(Parcel p, string name, double acres, string commercial, Action<Owner>? more = null)
        {
            var o = new Owner { Id = plan.NextId("OWN"), Name = name, Extent = Ac(acres), Commercial = commercial, Asking = (long)(acres * 40000000), Negotiated = commercial == "Agreed" ? (long)(acres * 36000000) : 0, Approved = commercial == "Agreed" ? (long)(acres * 36000000) : 0 };
            more?.Invoke(o); p.Owners.Add(o);
        }
        var a = AddParcel("Parcel A", 30, "Agreement executed", p => { p.Verified = Ac(30); p.EvaluatedOn = Ago(25); p.ApprovedOn = Ago(20); p.Technical = "Feasible"; });
        var b = AddParcel("Parcel B", 40, "Legal due diligence", p => { p.EvaluatedOn = Ago(18); p.ApprovedOn = Ago(12); });
        var cc = AddParcel("Parcel C", 30, "Commercial negotiation", p => p.EvaluatedOn = Ago(10));
        a.Adjoins = [b.Id]; b.Adjoins = [a.Id, cc.Id]; cc.Adjoins = [b.Id];
        AddSurvey(a, "45", 18, "Cleared", 0.5); AddSurvey(a, "46/1", 12, "Cleared"); var disputed = AddSurvey(b, "51", 25, "Not clear"); AddSurvey(b, "52/2A", 15, "In review"); AddSurvey(cc, "60", 30, "Not started", 1);
        AddOwner(a, "Example Owner One", 30, "Agreed", o =>
        {
            (o.Agreement, o.Advance, o.AgreementOn) = (1080000000, 108000000, Ago(8));
            o.Payments = [new Payment { Id = plan.NextId("PAY"), Label = "Advance", Amount = 108000000, DueOn = Ago(8), PaidOn = Ago(8) }, new Payment { Id = plan.NextId("PAY"), Label = "On registration", Amount = 972000000, DueOn = Ahead(45) }];
        });
        AddOwner(b, "Example Owner Two", 25, "Agreed"); AddOwner(b, "Example Owner Three", 15, "In negotiation"); AddOwner(cc, "Example Owner Four", 30, "In negotiation");
        foreach (var (category, name, approved) in new[] { ("Land acquisition", "Purchase of land", 3600000000L), ("Legal", "Title search and opinions", 12000000L), ("Survey", "Boundary surveys", 4000000L), ("Registration and stamp duty", "Stamp duty and registration", 240000000L), ("Contingency", "Contingency", 100000000L) })
            plan.List("budget").Add(new JsonObject { ["id"] = plan.NextId("BUD"), ["category"] = category, ["name"] = name, ["parcelId"] = "", ["original"] = approved, ["approved"] = approved, ["committed"] = 0, ["actual"] = category == "Legal" ? 1800000 : 0, ["accrued"] = 0, ["toComplete"] = "" });
        plan.List("risks").Add(new JsonObject
        {
            ["id"] = plan.NextId("RSK"), ["title"] = "Earlier sale agreement on Sy. No. 51", ["category"] = "Land title risk", ["description"] = "A 2011 agreement with a third party is not cancelled.", ["parcelId"] = b.Id, ["surveyNumber"] = disputed.Number,
            ["owner"] = Who(2), ["identifiedOn"] = Ago(6), ["probability"] = 4, ["impact"] = 5, ["mitigation"] = "Obtain a registered cancellation deed from the earlier buyer.", ["contingency"] = "Drop Sy. No. 51 and source 25 acres elsewhere.",
            ["residualProbability"] = 0, ["residualImpact"] = 0, ["targetOn"] = Ahead(30), ["status"] = "Open", ["evidence"] = "", ["raisedBy"] = "Example", ["raisedOn"] = Ago(6),
        });
        if (x.Known.People.Count > 0)
            foreach (var (k, (stream, percent)) in new[] { ("Legal Due Diligence", 80), ("Survey and Boundary", 60), ("Commercial Negotiation", 70), ("Legal Due Diligence", 50) }.Select((v, k) => (k, v)))
                plan.List("allocations").Add(new JsonObject { ["id"] = plan.NextId("ALC"), ["person"] = Who(k == 3 ? 0 : k), ["workstream"] = stream, ["activityId"] = "", ["parcelId"] = "", ["percent"] = percent, ["from"] = Ago(10), ["to"] = Ahead(60), ["plannedHours"] = 0, ["actualHours"] = 0 });
        return new("Plan", "Example plan made", "EXAMPLE DATA: 100 acres from three parcels", true);
    });
}
