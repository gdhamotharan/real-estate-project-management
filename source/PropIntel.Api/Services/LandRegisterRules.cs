using PropIntel.Api.Services.Plan;

namespace PropIntel.Api.Services;

/// <summary>
/// The land register of opportunities: duplicate checks and the land assembly. The mock API has the same rules in
/// server/landRegister.js. A parcel here is the shape the pages read (with its survey numbers and owners).
/// </summary>
public static class LandRegisterRules
{
    public static readonly string[] AcquiredStates = ["Registered", "Legally cleared"];
    public static readonly string[] LegalStates = ["Not started", "In review", "Cleared", "Cleared with conditions", "Not clear"];
    private const double Acre = 43560;

    public record Share(string OwnerId, string Name, string Relation, string Contact, string Share_, double Extent);
    public class Svy { public string Id = "", Number = "", Subdivision = "", Village = "", Legal = "Not started", Note = ""; public double Extent, Kharab; public List<Share> Owners = []; }
    public class Reg { public string Id = "", OpportunityId = "", Name = "", Village = "", Status = "Lead", Coordinates = ""; public double Claimed; public List<double[]> Boundary = []; public List<string> Adjoins = []; public List<Svy> Surveys = []; public List<Share> Owners = []; }
    public record Rules(bool SameSurveyNumber = true, int WithinMetres = 100, bool BoundaryOverlap = true);
    public record Reason(string ParcelId, string Parcel, string OpportunityId, string Text);

    private static string K(string? s) => System.Text.RegularExpressions.Regex.Replace((s ?? "").Trim().ToLowerInvariant(), @"\s+", " ");

    public static List<Reason> Duplicates(Reg parcel, Svy? survey, IEnumerable<Reg> all, Rules rules)
    {
        var outList = new List<Reason>();
        foreach (var other in all.Where(o => o.Id != parcel.Id))
        {
            if (survey is not null && rules.SameSurveyNumber)
                foreach (var s in other.Surveys)
                    if (K(s.Number) == K(survey.Number) && K(s.Subdivision) == K(survey.Subdivision) && K(s.Village.Length > 0 ? s.Village : other.Village) == K(survey.Village.Length > 0 ? survey.Village : parcel.Village))
                        outList.Add(new(other.Id, other.Name, other.OpportunityId, $"Survey number {survey.Number}{(survey.Subdivision.Length > 0 ? "/" + survey.Subdivision : "")} in {(survey.Village.Length > 0 ? survey.Village : parcel.Village.Length > 0 ? parcel.Village : "the same village")} is already recorded"));
            if (survey is null && rules.WithinMetres > 0 && Market.PinOf(parcel.Coordinates) is { } a && Market.PinOf(other.Coordinates) is { } b && PlanField.Distance(a, b) is var d && d <= rules.WithinMetres)
                outList.Add(new(other.Id, other.Name, other.OpportunityId, $"{d} m from it"));
            if (survey is null && rules.BoundaryOverlap && parcel.Boundary.Count >= 3 && other.Boundary.Count >= 3 && PlanExtra.Overlap(parcel.Boundary, other.Boundary))
                outList.Add(new(other.Id, other.Name, other.OpportunityId, "Boundaries overlap"));
        }
        return outList;
    }

    /// <summary>The land of an opportunity put together; each acre counted once. Same fields as the mock's assembly().</summary>
    public static Dictionary<string, object?> Assembly(List<Reg> parcels)
    {
        var live = parcels.Where(p => p.Status != "Dropped").ToList();
        double Sum(IEnumerable<Reg> l) => l.Sum(p => p.Claimed);
        var (total, acquired, onHold) = (Sum(live), Sum(live.Where(p => AcquiredStates.Contains(p.Status))), Sum(live.Where(p => p.Status == "On hold")));
        var owners = new Dictionary<string, (string OwnerId, string Name, double Extent, List<string> Surveys)>();
        // Owners of survey numbers, and owners of a parcel whose survey number is not known (shown as the parcel's name).
        void Add(Share o, string where)
        {
            var k = o.OwnerId.Length > 0 ? o.OwnerId : o.Name;
            var row = owners.GetValueOrDefault(k, (o.OwnerId, o.Name, 0, new List<string>()));
            row.Extent += o.Extent; row.Surveys.Add(where); owners[k] = row;
        }
        foreach (var p in live)
        {
            foreach (var s in p.Surveys) foreach (var o in s.Owners) Add(o, s.Number + (s.Subdivision.Length > 0 ? "/" + s.Subdivision : ""));
            foreach (var o in p.Owners) Add(o, p.Name);
        }
        var seen = new HashSet<string>(); var groups = new List<(List<string> Parcels, double Extent)>();
        foreach (var p in live)
        {
            if (seen.Contains(p.Id)) continue;
            var group = new List<Reg>(); var stack = new Stack<string>([p.Id]);
            while (stack.Count > 0)
            {
                var id = stack.Pop(); if (!seen.Add(id)) continue;
                if (live.FirstOrDefault(x => x.Id == id) is not { } q) continue;
                group.Add(q);
                foreach (var a in q.Adjoins.Concat(live.Where(x => x.Adjoins.Contains(id)).Select(x => x.Id))) if (!seen.Contains(a)) stack.Push(a);
            }
            groups.Add((group.Select(x => x.Id).ToList(), Sum(group)));
        }
        var surveys = live.SelectMany(p => p.Surveys.Select(s => new { parcelId = p.Id, number = s.Number, subdivision = s.Subdivision, extent = s.Extent, legal = s.Legal, owners = s.Owners.Count, ownersExtent = s.Owners.Sum(o => o.Extent) })).ToList();
        var shown = live.Where(p => p.Boundary.Count >= 3).Select(p => new Parcel { Id = p.Id, Name = p.Name, Boundary = p.Boundary }).ToList();
        return new()
        {
            ["total"] = total, ["acquired"] = acquired, ["pending"] = total - acquired - onHold, ["onHold"] = onHold,
            ["byStatus"] = PlanLists.Pipeline.Select(s => (s, v: Sum(live.Where(p => p.Status == s)))).Where(x => x.v > 0).ToDictionary(x => x.s, x => x.v),
            ["acres"] = new { total = total / Acre, acquired = acquired / Acre },
            ["owners"] = owners.Values.OrderByDescending(o => o.Extent).Select(o => new { ownerId = o.OwnerId, name = o.Name, extent = o.Extent, surveys = o.Surveys }).ToList(),
            ["ownerCount"] = owners.Count, ["surveyCount"] = surveys.Count,
            ["fragmentation"] = total > 0 ? Math.Round(owners.Count / (total / Acre / 10) * 10, MidpointRounding.AwayFromZero) / 10 : 0,
            ["surveys"] = surveys, ["surveysWithoutOwners"] = surveys.Count(s => s.owners == 0), ["surveysOwnersShort"] = surveys.Count(s => s.owners > 0 && s.ownersExtent > 0 && s.ownersExtent < s.extent),
            ["contiguous"] = groups.OrderByDescending(g => g.Extent).Select(g => new { parcels = g.Parcels, extent = g.Extent }).ToList(),
            ["largestContiguous"] = groups.Count > 0 ? groups.Max(g => g.Extent) : 0,
            ["overlaps"] = PlanExtra.Overlaps(shown),
        };
    }
}
