using System.Text.Json.Nodes;
using static PropIntel.Api.Services.Plan.J;

namespace PropIntel.Api.Services.Plan;

/// <summary>The separate states of the land. Each rests on its own fact, so none can stand in for another.</summary>
public record LandTotals(double Target, double Identified, double Evaluated, double Approved, double Negotiated, double Contracted, double Registered, double Cleared, double Conditional,
    double Usable, double Feasible, double Ready, double Remaining, double Unidentified, double? Completion, double Dropped);

/// <summary>
/// What a plan says about itself: land, money, earned value, people's load and health. Every figure is counted from
/// the records when asked; nothing is typed in and nothing is kept. The mock API has the same in server/plan/measures.js.
/// </summary>
public static class PlanMeasures
{
    private static IEnumerable<Parcel> Live(PlanDoc plan) => plan.Parcels.Where(p => p.Stage != "Dropped");
    /// <summary>A parcel counts by its verified extent once measured, and by the claimed extent until then.</summary>
    public static double ExtentOf(Parcel p) => p.Verified > 0 ? p.Verified : p.Claimed;
    public static double KharabOf(Parcel p) => p.Surveys.Count > 0 ? p.Surveys.Sum(s => s.Kharab) : p.Kharab;
    public static bool Feasible(Parcel p) => p.Technical is "Feasible" or "Feasible with conditions";
    private static bool Paid(Payment x) => x.PaidOn.Length > 0;

    public static LandTotals Land(PlanDoc plan)
    {
        var parcels = Live(plan).ToList(); var owners = parcels.SelectMany(p => p.Owners).ToList(); var surveys = parcels.SelectMany(p => p.Surveys).ToList();
        var target = plan.Charter.TargetExtent; var identified = parcels.Sum(ExtentOf); var registered = owners.Where(o => o.RegisteredOn.Length > 0).Sum(o => o.Extent);
        return new(
            target, identified,
            parcels.Where(p => p.EvaluatedOn.Length > 0).Sum(ExtentOf), parcels.Where(p => p.ApprovedOn.Length > 0).Sum(ExtentOf),
            owners.Where(o => o.Commercial == "Agreed").Sum(o => o.Extent), owners.Where(o => o.AgreementOn.Length > 0).Sum(o => o.Extent), registered,
            surveys.Where(s => s.Legal == "Cleared").Sum(s => s.Extent), surveys.Where(s => s.Legal == "Cleared with conditions").Sum(s => s.Extent),
            Math.Max(0, identified - parcels.Sum(KharabOf)), parcels.Where(Feasible).Sum(ExtentOf),
            // Ready for development: registered, with a clear title on every survey number of its parcel, on land found
            // technically feasible. Finishing tasks does not add to it.
            parcels.Where(p => Feasible(p) && p.Surveys.Count > 0 && p.Surveys.All(s => s.Legal == "Cleared")).SelectMany(p => p.Owners.Where(o => o.RegisteredOn.Length > 0)).Sum(o => o.Extent),
            Math.Max(0, target - registered), Math.Max(0, target - identified),
            target > 0 ? Math.Min(100, Math.Round(registered / target * 1000) / 10) : null,
            plan.Parcels.Where(p => p.Stage == "Dropped").Sum(ExtentOf));
    }

    private static bool Open(JsonObject r) => S(r, "status") is not ("Closed" or "Accepted");
    public static int ScoreOf(JsonObject r) => (int)(N(r, "probability") * N(r, "impact"));
    /// <summary>What is left of a risk once its mitigation is in place; the inherent score until that has been assessed.</summary>
    public static int ResidualOf(JsonObject r) => N(r, "residualProbability") > 0 && N(r, "residualImpact") > 0 ? (int)(N(r, "residualProbability") * N(r, "residualImpact")) : ScoreOf(r);
    public static string BandOf(int score) => score >= 15 ? "High" : score >= 8 ? "Medium" : "Low";

    /// <summary>How ready one parcel is, out of 100, with the parts shown so the figure can be checked. Legal, commercial,
    /// registered and technical readiness are also given apart: none is implied by another or by tasks being done.</summary>
    public static object Readiness(Parcel parcel, List<JsonObject> risks)
    {
        var extent = ExtentOf(parcel) is > 0 and var e ? e : 1;
        double Share(IEnumerable<double> rows) => Math.Min(1, rows.Sum() / extent);
        var high = risks.Where(r => Open(r) && S(r, "parcelId") == parcel.Id && ResidualOf(r) >= 15).Select(r => S(r, "id")).ToList();
        var parts = new List<(string Label, int Weight, double Done)>
        {
            ("Evaluated", 10, parcel.EvaluatedOn.Length > 0 ? 1 : 0), ("Approved for pursuit", 10, parcel.ApprovedOn.Length > 0 ? 1 : 0), ("Technically feasible", 10, Feasible(parcel) ? 1 : 0),
            ("Owners agreed", 15, Share(parcel.Owners.Where(o => o.Commercial == "Agreed").Select(o => o.Extent))),
            ("Title cleared", 25, Share(parcel.Surveys.Where(s => s.Legal == "Cleared").Select(s => s.Extent))),
            ("Agreements signed", 10, Share(parcel.Owners.Where(o => o.AgreementOn.Length > 0).Select(o => o.Extent))),
            ("Registered", 20, Share(parcel.Owners.Where(o => o.RegisteredOn.Length > 0).Select(o => o.Extent))),
        }.Select(p => new { label = p.Label, weight = p.Weight, points = (int)Math.Round(p.Weight * p.Done) }).ToList();
        if (high.Count > 0) parts.Add(new { label = $"Open high risk: {string.Join(", ", high)}", weight = 0, points = -20 });
        int Percent(IEnumerable<double> rows) => (int)Math.Round(Share(rows) * 100);
        return new
        {
            score = Math.Max(0, parts.Sum(p => p.points)), parts, blockedBy = high,
            legal = Percent(parcel.Surveys.Where(s => s.Legal == "Cleared").Select(s => s.Extent)), commercial = Percent(parcel.Owners.Where(o => o.AgreementOn.Length > 0).Select(o => o.Extent)),
            registered = Percent(parcel.Owners.Where(o => o.RegisteredOn.Length > 0).Select(o => o.Extent)), technical = parcel.Technical,
        };
    }

    /// <summary>Parcels that touch, as a surveyor recorded them. This says nothing about the legal boundary: only a survey does.</summary>
    public static object Contiguity(PlanDoc plan)
    {
        var parcels = Live(plan).ToList(); var byId = parcels.ToDictionary(p => p.Id);
        List<string> Touches(Parcel p) => p.Adjoins.Where(id => byId.TryGetValue(id, out var n) && n.Adjoins.Contains(p.Id)).ToList();
        List<(List<string> Ids, double Extent)> Groups(Func<Parcel, bool> keep)
        {
            var seen = new HashSet<string>(); var groups = new List<(List<string>, double)>();
            foreach (var p in parcels.Where(keep))
            {
                if (!seen.Add(p.Id)) continue;
                var group = new List<Parcel>(); var queue = new Queue<Parcel>([p]);
                while (queue.Count > 0) { var at = queue.Dequeue(); group.Add(at); foreach (var id in Touches(at)) if (keep(byId[id]) && seen.Add(id)) queue.Enqueue(byId[id]); }
                groups.Add((group.Select(x => x.Id).ToList(), group.Sum(ExtentOf)));
            }
            return groups.OrderByDescending(g => g.Item2).ToList();
        }
        bool Secured(Parcel p) => p.Owners.Count > 0 && p.Owners.All(o => o.AgreementOn.Length > 0);
        var all = Groups(_ => true); var signed = Groups(Secured);
        int GroupOf(string id) => signed.FindIndex(g => g.Ids.Contains(id));
        var identified = parcels.Sum(ExtentOf); var target = plan.Charter.TargetExtent;
        object Out(List<(List<string> Ids, double Extent)> g) => g.Select(x => new { parcelIds = x.Ids, extent = x.Extent });
        return new
        {
            recorded = parcels.Any(p => p.Adjoins.Count > 0), groups = Out(all), signed = Out(signed), largest = all.FirstOrDefault().Extent, largestSigned = signed.FirstOrDefault().Extent,
            isolated = parcels.Count > 1 ? parcels.Where(p => Touches(p).Count == 0).Select(p => p.Id).ToList() : [],
            // A parcel not yet under agreement that lies between two separate blocks of signed land.
            connectors = parcels.Where(p => !Secured(p) && Touches(p).Select(GroupOf).Where(i => i >= 0).Distinct().Count() > 1).Select(p => p.Id).ToList(),
            // Without this parcel the land found so far no longer reaches the target.
            essential = target > 0 ? parcels.Where(p => identified >= target && identified - ExtentOf(p) < target).Select(p => p.Id).ToList() : [],
            minimum = plan.Charter.MinContiguous,
        };
    }

    private static string Key(params string[] parts) => string.Join("|", parts.Select(p => System.Text.RegularExpressions.Regex.Replace(p.Trim().ToLowerInvariant(), @"\s+", " ")));
    /// <summary>The same survey number entered twice, here or in another project of the organization.</summary>
    public static List<object> Duplicates(PlanDoc plan, IEnumerable<(string ProjectId, string Project, PlanDoc Plan)> others)
    {
        var seen = new Dictionary<string, (string ProjectId, string Project, string ParcelId, string Parcel)>(); var found = new List<object>(); var mine = false;
        void Add(string projectId, string project, Parcel p, Survey s)
        {
            if (s.Number.Length == 0) return;
            foreach (var hissa in s.Subdivisions.Count > 0 ? s.Subdivisions.Select(x => x.Hissa) : [""])
            {
                var k = Key(s.Village.Length > 0 ? s.Village : p.Village, s.Number, hissa);
                if (seen.TryGetValue(k, out var first) && first.ParcelId != p.Id)
                { if (mine) found.Add(new { survey = s.Number + (hissa.Length > 0 ? "/" + hissa : ""), village = s.Village.Length > 0 ? s.Village : p.Village, first = new { projectId = first.ProjectId, project = first.Project, parcelId = first.ParcelId, parcel = first.Parcel }, second = new { projectId, project, parcelId = p.Id, parcel = p.Name } }); }
                else seen[k] = (projectId, project, p.Id, p.Name);
            }
        }
        foreach (var o in others) foreach (var p in o.Plan.Parcels.Where(x => x.Stage != "Dropped")) foreach (var s in p.Surveys) Add(o.ProjectId, o.Project, p, s);
        mine = true;
        foreach (var p in Live(plan)) foreach (var s in p.Surveys) Add("", "", p, s);
        return found;
    }

    /// <summary>Extents that do not agree with each other on one parcel.</summary>
    public static List<object> Mismatches(Parcel parcel)
    {
        var extent = ExtentOf(parcel); var outp = new List<object>();
        bool Near(double a, double b) => Math.Abs(a - b) <= Math.Max(11, extent * 0.001);
        var surveys = parcel.Surveys.Sum(s => s.Extent); var owners = parcel.Owners.Sum(o => o.Extent);
        if (parcel.Verified > 0 && parcel.Claimed > 0 && !Near(parcel.Verified, parcel.Claimed)) outp.Add(new { kind = "Claimed and verified extent differ", a = parcel.Claimed, b = parcel.Verified });
        if (parcel.Surveys.Count > 0 && !Near(surveys, extent)) outp.Add(new { kind = "Survey numbers do not add up to the parcel", a = surveys, b = extent });
        if (parcel.Owners.Count > 0 && !Near(owners, extent)) outp.Add(new { kind = "Owners' extents do not add up to the parcel", a = owners, b = extent });
        foreach (var s in parcel.Surveys) { var parts = s.Subdivisions.Sum(x => x.Extent); if (s.Subdivisions.Count > 0 && !Near(parts, s.Extent)) outp.Add(new { kind = $"Subdivisions of {s.Number} do not add up to it", a = parts, b = s.Extent }); }
        return outp;
    }

    // ---- Money ----
    public record Due(string ParcelId, string Parcel, string OwnerId, string Owner, string Label, long Amount, string DueOn, bool Overdue);
    public record Acquisition(long Agreed, long Paid, long Outstanding, long ToCome, long Forecast, List<Due> Dues, double ContractedExtent);

    /// <summary>Agreements signed are commitments and payments made are actual cost, counted from the owners' records.</summary>
    public static Acquisition AcquisitionOf(PlanDoc plan, string today)
    {
        var parcels = Live(plan).ToList(); var owners = parcels.SelectMany(p => p.Owners).ToList();
        long PaidOf(Owner o) => o.Payments.Where(Paid).Sum(x => x.Amount);
        var signed = owners.Where(o => o.AgreementOn.Length > 0).ToList();
        var agreed = signed.Sum(o => o.Agreement); var paid = owners.Sum(PaidOf);
        // Land not yet under agreement, at the best figure known: approved, negotiated, asking, then the target rate.
        var rate = plan.Charter.TargetCostPerAcre ?? 0;
        long Expected(Owner o) => o.Approved > 0 ? o.Approved : o.Negotiated > 0 ? o.Negotiated : o.Asking > 0 ? o.Asking : (long)Math.Round(PlanLists.Acres(o.Extent) * rate);
        var unowned = parcels.Sum(p => Math.Max(0, ExtentOf(p) - p.Owners.Sum(o => o.Extent)));
        var toCome = owners.Where(o => o.AgreementOn.Length == 0 && o.Commercial != "Withdrawn").Sum(Expected) + (long)Math.Round(PlanLists.Acres(unowned) * rate);
        var dues = parcels.SelectMany(p => p.Owners.SelectMany(o => o.Payments.Where(x => !Paid(x)).Select(x => new Due(p.Id, p.Name, o.Id, o.Name, x.Label, x.Amount, x.DueOn, x.DueOn.Length > 0 && string.CompareOrdinal(x.DueOn, today) < 0))))
            .OrderBy(d => d.DueOn.Length > 0 ? d.DueOn : "9999", StringComparer.Ordinal).ToList();
        return new(agreed, paid, Math.Max(0, agreed - paid), toCome, Math.Max(agreed, paid) + toCome, dues, signed.Sum(o => o.Extent));
    }

    public record Line(JsonObject Item, long Original, long Approved, long Committed, long Actual, long Accrued, long Remaining, long ToComplete, long AtCompletion, long Variance, bool FromOwners);
    public record Money(List<Line> Lines, Dictionary<string, long> Totals, Acquisition Land, long Ceiling, object PerAcre);

    /// <summary>One line for each budget head. The land line is counted from the owners; the others are as entered.</summary>
    public static Money Budget(PlanDoc plan, string today)
    {
        var land = AcquisitionOf(plan, today);
        var lines = plan.List("budget").Select(b =>
        {
            var isLand = S(b, "category") == "Land acquisition" && S(b, "parcelId").Length == 0;
            long approved = (long)N(b, "approved"), committed = isLand ? land.Outstanding : (long)N(b, "committed"), actual = isLand ? land.Paid : (long)N(b, "actual");
            var entered = b["toComplete"] is JsonValue v && v.TryGetValue<double>(out var t) ? (long?)t : null;
            var toComplete = isLand ? land.Outstanding + land.ToCome : entered ?? Math.Max(approved - actual, committed);
            return new Line(b, (long)N(b, "original"), approved, committed, actual, (long)N(b, "accrued"), approved - committed - actual, toComplete, actual + toComplete, approved - (actual + toComplete), isLand);
        }).ToList();
        var totals = new Dictionary<string, long>
        {
            ["original"] = lines.Sum(l => l.Original), ["approved"] = lines.Sum(l => l.Approved), ["committed"] = lines.Sum(l => l.Committed), ["actual"] = lines.Sum(l => l.Actual), ["accrued"] = lines.Sum(l => l.Accrued),
            ["remaining"] = lines.Sum(l => l.Remaining), ["toComplete"] = lines.Sum(l => l.ToComplete), ["atCompletion"] = lines.Sum(l => l.AtCompletion), ["variance"] = lines.Sum(l => l.Variance),
        };
        var t = Land(plan);
        long? Per(long amount, double extent) => extent > 0 ? (long)Math.Round(amount / PlanLists.Acres(extent)) : null;
        return new(lines, totals, land, plan.Charter.MaxBudget ?? 0, new
        {
            committed = Per(land.Agreed, land.ContractedExtent), forecast = Per(land.Forecast, t.Identified), usable = Per(land.Forecast, t.Usable), target = plan.Charter.TargetCostPerAcre ?? 0,
            sqft = land.ContractedExtent > 0 ? Math.Round(land.Agreed / land.ContractedExtent * 100) / 100 : (double?)null,
        });
    }

    /// <summary>
    /// Earned value, only against an approved baseline and by the rule fixed in it: "0-100" earns an activity's budget when
    /// it is finished, "50-50" half at the start and half at the finish, "percent" by reported progress. Planned value
    /// spreads each budget evenly over the working days of its baseline dates. Actual cost is the cost recorded on the
    /// activities. With no cost performance yet, the estimate at completion is what was spent plus the budget of what is left.
    /// </summary>
    public static object? EarnedValue(PlanDoc plan, Baseline? baseline, Cpm.WorkCalendar cal, Dictionary<string, int> progress, string today)
    {
        if (baseline is null) return null;
        var now = cal.Index(today) + 1; var byId = plan.Activities.ToDictionary(a => a.Id);
        double pv = 0, ev = 0, bac = 0;
        foreach (var b in baseline.Activities)
        {
            if (b.Budget == 0) continue;
            bac += b.Budget;
            int from = cal.Index(b.Start), to = cal.Index(b.Finish) + 1, span = Math.Max(1, to - from);
            pv += b.Budget * Math.Clamp((double)(now - from) / span, 0, 1);
            if (!byId.TryGetValue(b.Id, out var a)) continue;
            var earned = baseline.Rule == "percent" ? progress.GetValueOrDefault(a.Id) / 100.0 : baseline.Rule == "50-50" ? a.ActualFinish.Length > 0 ? 1 : a.ActualStart.Length > 0 ? 0.5 : 0 : a.ActualFinish.Length > 0 ? 1 : 0;
            ev += b.Budget * earned;
        }
        double ac = plan.Activities.Sum(a => a.ActualCost);
        double? Ratio(double x, double y) => y > 0 ? Math.Round(x / y * 100) / 100 : null;
        var cpi = Ratio(ev, ac); var spi = Ratio(ev, pv);
        var eac = cpi is { } c && c > 0 ? Math.Round(bac / c) : Math.Round(ac + (bac - ev));
        return new { rule = baseline.Rule, baseline = baseline.Name, bac = Math.Round(bac), pv = Math.Round(pv), ev = Math.Round(ev), ac = Math.Round(ac), sv = Math.Round(ev - pv), cv = Math.Round(ev - ac), spi, cpi, eac, etc = Math.Max(0, eac - Math.Round(ac)), vac = Math.Round(bac) - eac, measurable = bac > 0 };
    }

    // ---- People ----
    public static List<string> WeeksFrom(string day, int count)
    {
        var d = DateOnly.ParseExact(day, "yyyy-MM-dd"); var monday = d.AddDays(-(((int)d.DayOfWeek + 6) % 7));
        return Enumerable.Range(0, count).Select(i => monday.AddDays(7 * i).ToString("yyyy-MM-dd")).ToList();
    }
    /// <summary>Leave is working days away that week (of six); capacity is what the person can take that week.</summary>
    public record WeekLoad(double Percent, List<object> Items, int Leave, int Capacity);
    public record PersonLoad(string Person, List<WeekLoad> Weeks, JsonObject? Profile, double Peak, double Average, int Over);
    public record Load(List<string> Weeks, List<PersonLoad> Rows);

    /// <summary>Each person's load week by week over every plan given. More than 100 in a week is an over-allocation.</summary>
    public static Load Workload(IEnumerable<(string ProjectId, string Project, PlanDoc Plan)> plans, string from, int weeks = 12)
    {
        var starts = WeeksFrom(from, weeks); var people = new Dictionary<string, (List<(double Percent, List<object> Items)> Weeks, JsonObject? Profile)>();
        var leaveDays = new Dictionary<(string, int), int>();
        (List<(double Percent, List<object> Items)> Weeks, JsonObject? Profile) Empty() => (starts.Select(_ => (0.0, new List<object>())).ToList(), null);
        foreach (var (projectId, project, plan) in plans)
        {
            foreach (var a in plan.List("allocations"))
            {
                var person = S(a, "person"); var row = people.GetValueOrDefault(person, Empty());
                for (var i = 0; i < starts.Count; i++)
                {
                    var end = DateOnly.ParseExact(starts[i], "yyyy-MM-dd").AddDays(6).ToString("yyyy-MM-dd");
                    var (f, t) = (S(a, "from"), S(a, "to"));
                    if (string.CompareOrdinal(f.Length > 0 ? f : "0000", end) <= 0 && string.CompareOrdinal(t.Length > 0 ? t : "9999", starts[i]) >= 0)
                    {
                        var what = S(a, "workstream");
                        row.Weeks[i].Items.Add(new { projectId, project, what, percent = N(a, "percent") });
                        row.Weeks[i] = (row.Weeks[i].Percent + N(a, "percent"), row.Weeks[i].Items);
                    }
                }
                people[person] = row;
            }
            foreach (var f in plan.List("profiles")) { var person = S(f, "person"); var row = people.GetValueOrDefault(person, Empty()); people[person] = (row.Weeks, row.Profile ?? f); }
            // Working days away in a week lower what the person can take that week.
            foreach (var l in plan.List("leave"))
            {
                var person = S(l, "person"); var row = people.GetValueOrDefault(person, Empty()); people[person] = row;
                for (var i = 0; i < starts.Count; i++)
                {
                    var off = 0; var start = DateOnly.ParseExact(starts[i], "yyyy-MM-dd");
                    for (var d = 0; d < 6; d++) { var day = start.AddDays(d).ToString("yyyy-MM-dd"); if (string.CompareOrdinal(day, S(l, "from")) >= 0 && string.CompareOrdinal(day, S(l, "to")) <= 0) off++; }
                    if (off > 0) leaveDays[(person, i)] = Math.Min(6, leaveDays.GetValueOrDefault((person, i)) + off);
                }
            }
        }
        var rows = people.Select(p =>
            {
                var list = p.Value.Weeks.Select((w, i) => { var leave = leaveDays.GetValueOrDefault((p.Key, i)); return new WeekLoad(w.Percent, w.Items, leave, (int)Math.Round(100.0 * (6 - leave) / 6)); }).ToList();
                return new PersonLoad(p.Key, list, p.Value.Profile, list.Count > 0 ? Math.Max(0, list.Max(w => w.Percent)) : 0, Math.Round(list.Average(w => w.Percent)), list.Count(w => w.Percent > w.Capacity));
            })
            .OrderByDescending(r => r.Peak).ThenBy(r => r.Person, StringComparer.Ordinal).ToList();
        return new(starts, rows);
    }

    // ---- Health ----
    public static readonly Dictionary<string, double> DefaultThresholds = new() { ["scheduleAmber"] = 1, ["scheduleRed"] = 10, ["costAmber"] = 0, ["costRed"] = 5, ["loadAmber"] = 100, ["loadRed"] = 150 };
    public record HealthLine(string Dimension, string Status, string Reason, string Tab);

    /// <summary>Each line is Green, Amber or Red by a stated rule, with the figures it was judged on; "Not assessed" when the
    /// record it needs is missing. The worst line is the health of the project.</summary>
    public static (string Overall, List<HealthLine> Lines) Health(PlanDoc plan, LandTotals totals, Money money, int? variance, Load load, double legalOpen, string link)
    {
        double Th(string k) => plan.Thresholds.TryGetValue(k, out var v) ? v : DefaultThresholds[k];
        var lines = new List<HealthLine>();
        void Add(string d, string s, string r, string tab) => lines.Add(new(d, s, r, tab));
        string Plural(int n, string word) => $"{n} {word}{(n == 1 ? "" : "s")}";
        if (variance is not { } v) Add("Schedule", "Not assessed", "No target finish date or baseline to compare with.", "gantt");
        else Add("Schedule", v >= Th("scheduleRed") ? "Red" : v >= Th("scheduleAmber") ? "Amber" : "Green", v > 0 ? $"Forecast finish is {Plural(v, "working day")} after the {link}." : $"Forecast finish is on or before the {link}.", "gantt");
        var b = money.Totals["approved"] > 0 ? money.Totals["approved"] : money.Ceiling;
        if (b == 0) Add("Cost", "Not assessed", "No approved budget is recorded.", "budget");
        else { var over = Math.Round((double)(money.Totals["atCompletion"] - b) / b * 1000) / 10; Add("Cost", over > Th("costRed") ? "Red" : over > Th("costAmber") ? "Amber" : "Green", over > 0 ? $"Forecast cost is {over}% over the approved budget." : "Forecast cost is within the approved budget.", "budget"); }
        var open = plan.List("risks").Where(Open).ToList(); var high = open.Where(r => ResidualOf(r) >= 15).ToList(); var medium = open.Where(r => ResidualOf(r) >= 8).ToList();
        Add("Risk", high.Count > 0 ? "Red" : medium.Count > 0 ? "Amber" : "Green", high.Count > 0 ? $"{Plural(high.Count, "open high risk")}: {string.Join(", ", high.Select(r => S(r, "id")))}." : medium.Count > 0 ? $"{Plural(medium.Count, "open medium risk")}." : "No open risk scored medium or high.", "risks");
        var notClear = Live(plan).SelectMany(p => p.Surveys.Where(s => s.Legal == "Not clear").Select(s => $"{p.Name} {s.Number}")).ToList();
        if (totals.Identified == 0) Add("Legal readiness", "Not assessed", "No land is recorded yet.", "land");
        else Add("Legal readiness", notClear.Count > 0 ? "Red" : legalOpen > 0 ? "Amber" : "Green", notClear.Count > 0 ? $"Title is not clear on {string.Join(", ", notClear)}." : legalOpen > 0 ? "Land is under agreement whose survey numbers are not all cleared." : "No land is under agreement without a clear title.", "land");
        var notFeasible = Live(plan).Where(p => p.Technical == "Not feasible").Select(p => p.Name).ToList();
        if (totals.Identified == 0) Add("Technical readiness", "Not assessed", "No land is recorded yet.", "land");
        else Add("Technical readiness", notFeasible.Count > 0 ? "Red" : totals.Feasible < totals.Identified ? "Amber" : "Green", notFeasible.Count > 0 ? $"Found not feasible: {string.Join(", ", notFeasible)}." : totals.Feasible < totals.Identified ? $"{Math.Round(totals.Feasible / totals.Identified * 100)}% of the land found is assessed as feasible." : "All land found is assessed as feasible.", "land");
        if (totals.Target == 0) Add("Aggregation", "Not assessed", "No target extent is set in the charter.", "charter");
        else { var min = plan.Charter.MinContiguous; Add("Aggregation", totals.Identified < (min > 0 ? min : totals.Target * 0.5) ? "Red" : totals.Identified < totals.Target ? "Amber" : "Green", totals.Identified < totals.Target ? $"Land found so far covers {Math.Round(totals.Identified / totals.Target * 100)}% of the target." : "Land found so far covers the target.", "land"); }
        if (load.Rows.Count == 0) Add("Resources", "Not assessed", "Nobody is allocated yet.", "resources");
        else { var peak = load.Rows.Max(r => r.Peak); var over = load.Rows.Where(r => r.Peak > Th("loadAmber")).ToList(); Add("Resources", peak > Th("loadRed") ? "Red" : peak > Th("loadAmber") ? "Amber" : "Green", over.Count > 0 ? string.Join(", ", over.Select(r => $"{r.Person} {r.Peak}%")) + " in the coming weeks." : "Nobody is allocated over 100%.", "resources"); }
        var pending = plan.List("changes").Count(c => S(c, "status") == "Submitted");
        Add("Scope", pending > 0 ? "Amber" : "Green", pending > 0 ? $"{Plural(pending, "change request")} waiting for a decision." : "No change request is waiting.", "changes");
        var rank = new Dictionary<string, int> { ["Red"] = 3, ["Amber"] = 2, ["Green"] = 1, ["Not assessed"] = 0 };
        return (lines.Aggregate("Not assessed", (w, l) => rank[l.Status] > rank[w] ? l.Status : w), lines);
    }
}
