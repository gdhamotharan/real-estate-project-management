using System.Globalization;
using System.Text.Json.Nodes;
using static PropIntel.Api.Services.Plan.J;

namespace PropIntel.Api.Services.Plan;

/// <summary>
/// Boundaries on the ground, approval routes, trends, suggested people and work by deal type.
/// The mock API has the same rules in server/plan/extra.js.
/// </summary>
public static class PlanExtra
{
    public static readonly string[] DefaultPhotos = ["Access road", "Site elevation", "Boundary corners", "Encroachments or structures", "Hazards (HT line, lake, drain)"];
    public static readonly Dictionary<string, string> RouteKinds = new() { ["changes"] = "Change requests", ["deliverables"] = "Deliverables", ["businessCase"] = "Business case" };

    // ---- Boundaries ----
    // Area and overlaps on a flat projection around the parcel: close enough to compare with the extent on record,
    // and never a survey.
    private const double R = 6371008.8, SqmToSqft = 10.7639104;
    private static List<(double X, double Y)> Project(List<double[]> points, double lat0) =>
        points.Select(p => (R * (p[1] * Math.PI / 180) * Math.Cos(lat0 * Math.PI / 180), R * (p[0] * Math.PI / 180))).ToList();

    public static (List<double[]>? Points, string Error) ReadBoundary(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return ([], "");
        var points = new List<double[]>();
        foreach (var line in text.Split(['\n', ';'], StringSplitOptions.RemoveEmptyEntries).Select(l => l.Trim()).Where(l => l.Length > 0))
        {
            var parts = line.Split([' ', ',', '\t'], StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length != 2 || !double.TryParse(parts[0], NumberStyles.Float, CultureInfo.InvariantCulture, out var lat) || !double.TryParse(parts[1], NumberStyles.Float, CultureInfo.InvariantCulture, out var lng)
                || Math.Abs(lat) > 90 || Math.Abs(lng) > 180) return (null, "Write each corner as latitude, longitude on its own line");
            points.Add([Math.Round(lat, 7), Math.Round(lng, 7)]);
        }
        if (points.Count is > 0 and < 3) return (null, "A boundary needs at least three corners");
        if (points.Count > 500) return (null, "A boundary has at most 500 corners");
        return (points, "");
    }

    /// <summary>Square feet inside the boundary.</summary>
    public static double Area(List<double[]> points)
    {
        if (points.Count < 3) return 0;
        var xy = Project(points, points.Average(p => p[0])); double twice = 0;
        for (var i = 0; i < xy.Count; i++) { var (a, b) = (xy[i], xy[(i + 1) % xy.Count]); twice += a.X * b.Y - b.X * a.Y; }
        return Math.Round(Math.Abs(twice) / 2 * SqmToSqft);
    }

    private static double Cross((double X, double Y) o, (double X, double Y) a, (double X, double Y) b) => (a.X - o.X) * (b.Y - o.Y) - (a.Y - o.Y) * (b.X - o.X);
    private static bool SegmentsCross((double, double) p1, (double, double) p2, (double, double) q1, (double, double) q2)
    {
        double d1 = Cross(q1, q2, p1), d2 = Cross(q1, q2, p2), d3 = Cross(p1, p2, q1), d4 = Cross(p1, p2, q2);
        return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
    }
    private static bool Inside((double X, double Y) pt, List<(double X, double Y)> poly)
    {
        var c = false;
        for (int i = 0, j = poly.Count - 1; i < poly.Count; j = i++)
            if ((poly[i].Y > pt.Y) != (poly[j].Y > pt.Y) && pt.X < (poly[j].X - poly[i].X) * (pt.Y - poly[i].Y) / (poly[j].Y - poly[i].Y) + poly[i].X) c = !c;
        return c;
    }
    /// <summary>Crossing edges or a corner inside the other; touching along an edge is not an overlap.</summary>
    public static bool Overlap(List<double[]> a, List<double[]> b)
    {
        if (a.Count < 3 || b.Count < 3) return false;
        var lat0 = (a[0][0] + b[0][0]) / 2; var A = Project(a, lat0); var B = Project(b, lat0);
        for (var i = 0; i < A.Count; i++) for (var j = 0; j < B.Count; j++) if (SegmentsCross(A[i], A[(i + 1) % A.Count], B[j], B[(j + 1) % B.Count])) return true;
        return A.Any(p => Inside(p, B)) || B.Any(p => Inside(p, A));
    }
    public static List<object> Overlaps(List<Parcel> parcels)
    {
        var shown = parcels.Where(p => p.Stage != "Dropped" && p.Boundary.Count >= 3).ToList(); var outp = new List<object>();
        for (var i = 0; i < shown.Count; i++) for (var j = i + 1; j < shown.Count; j++)
            if (Overlap(shown[i].Boundary, shown[j].Boundary)) outp.Add(new { a = shown[i].Id, b = shown[j].Id, names = $"{shown[i].Name} and {shown[j].Name}" });
        return outp;
    }

    // ---- Approval routes ----
    public static (List<RouteStep>? Steps, string Error) ReadRoute(System.Text.Json.JsonElement list, ICollection<string> team, ICollection<string> roles)
    {
        if (list.ValueKind != System.Text.Json.JsonValueKind.Array) return ([], "");
        string Get(System.Text.Json.JsonElement e, string k, int max) => e.ValueKind == System.Text.Json.JsonValueKind.Object && e.TryGetProperty(k, out var v) && v.ValueKind == System.Text.Json.JsonValueKind.String ? (v.GetString() ?? "").Trim() is var s && s.Length > max ? s[..max] : (v.GetString() ?? "").Trim() : "";
        var steps = list.EnumerateArray().Select(e => new RouteStep { Name = Get(e, "name", 80), Person = Get(e, "person", 100), Role = Get(e, "role", 100) }).Where(s => s.Name.Length + s.Person.Length + s.Role.Length > 0).ToList();
        if (steps.Count > 6) return (null, "A route has at most six steps");
        foreach (var s in steps)
        {
            if (s.Person.Length == 0 && s.Role.Length == 0) return (null, $"Step \"{s.Name}\": name a person or a role");
            if (s.Person.Length > 0 && !team.Contains(s.Person)) return (null, $"{s.Person} is not on the team of this project");
            if (s.Role.Length > 0 && !roles.Contains(s.Role)) return (null, $"{s.Role} is not a role of the project");
            if (s.Name.Length == 0) s.Name = s.Person.Length > 0 ? s.Person : s.Role;
        }
        return (steps, "");
    }

    public record Decision(bool Ok, bool Last, string Label, string Error);
    /// <summary>
    /// Whether this person may decide the current step of an item. A step is done by its person, a holder of its role,
    /// someone the approver delegated to for that period, or an administrator (which the history says). With no route
    /// the project manager decides. Nobody decides what they asked for or submitted.
    /// </summary>
    public static Decision Decider(PlanDoc plan, string kind, int at, string actor, ICollection<string> actorRoles, bool admin, bool manages, string author, string day, Dictionary<string, List<string>> memberRoles)
    {
        var steps = plan.Routes.GetValueOrDefault(kind) ?? [];
        if (author.Length > 0 && author == actor) return new(false, false, "", "The person who asked for this cannot decide it");
        if (steps.Count == 0) return manages ? new(true, true, "Project manager", "") : new(false, false, "", "Only the project manager or an administrator can decide this");
        if (at >= steps.Count) return new(false, false, "", "This item has no step left to decide");
        var step = steps[at]; var last = at == steps.Count - 1;
        bool Fits(string who) => (step.Person.Length > 0 && step.Person == who) || (step.Role.Length > 0 && memberRoles.GetValueOrDefault(who, []).Contains(step.Role));
        if ((step.Person.Length > 0 && step.Person == actor) || (step.Role.Length > 0 && actorRoles.Contains(step.Role))) return new(true, last, step.Name, "");
        var delegated = plan.Delegations.FirstOrDefault(d => d.To == actor && (d.FromDay.Length == 0 || string.CompareOrdinal(d.FromDay, day) <= 0) && (d.ToDay.Length == 0 || string.CompareOrdinal(d.ToDay, day) >= 0) && Fits(d.From));
        if (delegated is not null) return new(true, last, $"{step.Name} (for {delegated.From})", "");
        if (admin) return new(true, last, $"{step.Name} (by an administrator)", "");
        return new(false, false, "", $"This step is for {(step.Person.Length > 0 ? step.Person : $"the {step.Role}")}");
    }
    public static string WaitingOn(PlanDoc plan, string kind, int at)
    {
        var steps = plan.Routes.GetValueOrDefault(kind) ?? [];
        if (steps.Count == 0) return "Project manager";
        return at < steps.Count ? steps[at].Person.Length > 0 ? steps[at].Person : steps[at].Role : "";
    }

    // ---- Trends ----
    public static void Snapshot(PlanDoc plan, LandTotals totals, string health, string finish, int progress, string today)
    {
        var risks = plan.List("risks");
        var row = new JsonObject
        {
            ["day"] = today, ["health"] = health, ["target"] = totals.Target, ["identified"] = totals.Identified, ["contracted"] = totals.Contracted, ["registered"] = totals.Registered,
            ["cleared"] = totals.Cleared, ["ready"] = totals.Ready, ["openRisks"] = risks.Count(r => S(r, "status") is not ("Closed" or "Accepted")),
            ["highRisks"] = risks.Count(r => S(r, "status") != "Closed" && PlanMeasures.ScoreOf(r) >= 15),
            ["openIssues"] = plan.List("issues").Count(i => S(i, "status") is not ("Resolved" or "Closed")), ["finish"] = finish, ["progress"] = progress,
        };
        plan.Snapshots = [.. plan.Snapshots.Where(s => S(s, "day") != today).Append(row).TakeLast(730)];
    }

    // ---- Suggested people: a suggestion only; nobody is assigned until the manager chooses. ----
    public static List<object> Suggest(Activity a, string start, string finish, List<string> people, List<JsonObject> profiles, PlanMeasures.Load load, List<JsonObject> leave)
    {
        var words = System.Text.RegularExpressions.Regex.Split($"{a.Workstream} {a.Name}".ToLowerInvariant(), "[^a-z]+").Where(w => w.Length > 3).ToList();
        var weeks = load.Weeks.Select((w, i) => (w, i)).Where(x => string.CompareOrdinal(x.w, finish.Length > 0 ? finish : x.w) <= 0 && string.CompareOrdinal(DateOnly.ParseExact(x.w, "yyyy-MM-dd").AddDays(6).ToString("yyyy-MM-dd"), start.Length > 0 ? start : x.w) >= 0).Select(x => x.i).ToList();
        return people.Select(person =>
        {
            var profile = profiles.FirstOrDefault(p => S(p, "person") == person); var row = load.Rows.FirstOrDefault(r => r.Person == person);
            var text = profile is null ? "" : $"{S(profile, "skill")} {S(profile, "department")} {S(profile, "designation")}".ToLowerInvariant();
            var fit = words.Count(text.Contains); var busy = row is not null && weeks.Count > 0 ? weeks.Max(i => row.Weeks[i].Percent) : 0;
            var away = leave.Where(l => S(l, "person") == person && string.CompareOrdinal(S(l, "from"), finish.Length > 0 ? finish : S(l, "from")) <= 0 && string.CompareOrdinal(S(l, "to"), start.Length > 0 ? start : S(l, "to")) >= 0).ToList();
            var reasons = new List<string> { fit > 0 ? $"skills match ({fit})" : "no matching skill recorded", $"{busy}% allocated then" };
            if (away.Count > 0) reasons.Add($"on leave {string.Join(", ", away.Select(l => $"{S(l, "from")} to {S(l, "to")}"))}");
            return (Person: person, Score: fit * 30 - busy / 2 - (away.Count > 0 ? 80 : 0) + (profile is not null ? 5 : 0), Busy: busy, Reasons: reasons);
        }).OrderByDescending(x => x.Score).Take(6).Select(x => (object)new { person = x.Person, score = x.Score, busy = x.Busy, reasons = x.Reasons }).ToList();
    }

    // ---- Work by deal type ----
    private static PlanLists.Entry E(string key, string name, int days, string stream, string[]? after = null, bool milestone = false, string gate = "", string deliverable = "") => new(key, name, days, stream, after, milestone, gate, deliverable);
    private static readonly PlanLists.Entry[] Joint =
    [
        E("inspection", "Site inspection", 3, "Field Inspection", deliverable: "Site visit report"),
        E("boundary", "Boundary survey", 5, "Survey and Boundary", ["inspection"], deliverable: "Boundary survey report"),
        E("negotiation", "Agree area and revenue shares", 20, "Commercial Negotiation", ["inspection"]),
        E("termsheet", "Term sheet signed", 0, "Commercial Negotiation", ["negotiation"], milestone: true),
        E("agreement", "Joint development agreement and power of attorney", 7, "Finance and Acquisition", ["termsheet"], gate: "legal", deliverable: "Sale agreement"),
        E("sharing", "Area sharing agreement", 5, "Finance and Acquisition", ["agreement"]),
        E("registration", "Register the agreements", 7, "Registration", ["sharing"], deliverable: "Registration document"),
    ];
    private static readonly PlanLists.Entry[] Redevelopment =
    [
        E("inspection", "Site and building inspection", 3, "Field Inspection", deliverable: "Site visit report"),
        E("boundary", "Boundary and building survey", 5, "Survey and Boundary", ["inspection"], deliverable: "Boundary survey report"),
        E("negotiation", "Agree terms with all owners and occupants", 25, "Commercial Negotiation", ["inspection"]),
        E("termsheet", "Term sheet signed", 0, "Commercial Negotiation", ["negotiation"], milestone: true),
        E("agreement", "Development agreement", 7, "Finance and Acquisition", ["termsheet"], gate: "legal", deliverable: "Sale agreement"),
        E("registration", "Registration", 7, "Registration", ["agreement"], deliverable: "Registration document"),
    ];
    public static PlanLists.Entry[] WorkFor(string dealType) => dealType switch { "Joint development" or "Joint venture" => Joint, "Redevelopment" => Redevelopment, _ => PlanLists.ParcelWork };

    /// <summary>"name | days | workstream" on each line.</summary>
    public static (List<ExtraLine>? Lines, string Error) ReadExtraWork(string text)
    {
        var lines = new List<ExtraLine>(); var i = 0;
        foreach (var line in text.Split('\n').Select(l => l.Trim()).Where(l => l.Length > 0).Take(30))
        {
            i++;
            var parts = line.Split('|').Select(p => p.Trim()).ToArray();
            var days = 1;
            if (parts[0].Length == 0 || (parts.Length > 1 && parts[1].Length > 0 && (!int.TryParse(parts[1], out days) || days < 0 || days > 500))) return (null, $"Line {i}: write \"name | working days | workstream\"");
            lines.Add(new ExtraLine { Name = parts[0].Length > 200 ? parts[0][..200] : parts[0], Days = days, Stream = parts.Length > 2 ? parts[2] : "" });
        }
        return (lines, "");
    }
}
