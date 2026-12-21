using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using PropIntel.Api.Data;
using PropIntel.Api.Services.Plan;

namespace PropIntel.Api.Services;

/// <summary>Land opportunities: checks and possible duplicates. The mock API has the same in server/opportunities.js.</summary>
public static partial class OpportunityRules
{
    public static readonly string[] States = ["Lead", "Screening", "Pricing", "Field investigation", "Evaluation", "Approved for pursuit", "Negotiation", "Partially acquired", "Acquired", "On hold", "Rejected", "Dropped"];
    public static readonly string[] Priorities = ["High", "Medium", "Low"];
    public static readonly string[] Sources = ["Land head", "Broker", "Owner direct", "Referral", "Other"];
    /// <summary>A project can be made from an opportunity at these states.</summary>
    public static readonly string[] Pursued = ["Approved for pursuit", "Negotiation", "Partially acquired", "Acquired"];
    /// <summary>A project is the acquisition project: the tasks of acquiring the land, managed with a manager and field
    /// workers. It starts once the land is approved for pursuit (the development project built later is outside LandIntel).</summary>
    public static readonly string[] ProjectReady = Pursued;

    [GeneratedRegex(@"[^a-z0-9]+")] private static partial Regex NotWord();
    public static string NameKey(string? s) => NotWord().Replace((s ?? "").Trim().ToLowerInvariant(), " ").Trim();

    private static bool Has(JsonElement e, string k) => e.ValueKind == JsonValueKind.Object && e.TryGetProperty(k, out _);
    private static string Txt(JsonElement e, string k, int max)
    {
        if (e.ValueKind != JsonValueKind.Object || !e.TryGetProperty(k, out var v)) return "";
        var s = v.ValueKind switch { JsonValueKind.String => (v.GetString() ?? "").Trim(), JsonValueKind.Number => v.GetRawText(), _ => "" };
        return s.Length > max ? s[..max] : s;
    }

    /// <summary>Applies what a page sent to the opportunity; an error in words, or empty.</summary>
    public static string Read(JsonElement b, LandOpportunity o)
    {
        foreach (var (k, max) in new[] { ("name", 150), ("village", 100), ("taluk", 100), ("district", 100), ("state", 60), ("roadWidth", 40), ("roadAccess", 60), ("landClassification", 60), ("landHead", 100), ("manager", 100), ("recommendation", 300), ("notes", 2000) })
        {
            if (!Has(b, k)) continue;
            var t = Txt(b, k, max);
            switch (k)
            {
                case "name": o.Name = t; break; case "village": o.Village = t; break; case "taluk": o.Taluk = t; break; case "district": o.District = t; break; case "state": o.State = t; break;
                case "roadWidth": o.RoadWidth = t; break; case "roadAccess": o.RoadAccess = t; break; case "landClassification": o.LandClassification = t; break;
                case "landHead": o.LandHead = t; break; case "manager": o.Manager = t; break; case "recommendation": o.Recommendation = t; break; default: o.Notes = t; break;
            }
        }
        if (o.Name.Length == 0) return "Name the land";
        if (Has(b, "pinCode")) { var p = Txt(b, "pinCode", 6); if (p.Length > 0 && !Regex.IsMatch(p, @"^\d{6}$")) return "The PIN code has six digits"; o.PinCode = p; }
        if (Has(b, "dealType")) o.DealType = Regex.Replace(Txt(b, "dealType", 40).ToUpperInvariant(), @"\s*/\s*", "/");
        if (Has(b, "coordinates"))
        {
            var c = Txt(b, "coordinates", 80);
            if (c.Length == 0) o.Coordinates = "";
            else if (Market.Place(c) is { } p && Market.PinOf(p) is { } at) o.Coordinates = string.Create(CultureInfo.InvariantCulture, $"{at[0]},{at[1]}");
            else return "Enter the coordinates as latitude, longitude";
        }
        foreach (var (k, list) in new[] { ("status", States), ("priority", Priorities), ("source", Sources) })
        {
            if (!Has(b, k)) continue;
            var v = Txt(b, k, 40);
            if (!list.Contains(v)) return $"Choose the {k}";
            if (k == "status") o.Status = v; else if (k == "priority") o.Priority = v; else o.Source = v;
        }
        foreach (var k in new[] { "extentAcres", "expectedPrice" })
        {
            if (!Has(b, k)) continue;
            var raw = Txt(b, k, 30);
            double? n = raw.Length == 0 ? null : double.TryParse(raw, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) && double.IsFinite(d) && d >= 0 ? d : double.NaN;
            if (n is double x && double.IsNaN(x)) return k == "extentAcres" ? "The extent is a number of acres" : "The expected price is a number of rupees";
            if (k == "extentAcres") o.ExtentAcres = n; else o.ExpectedPrice = n;
        }
        if (Has(b, "identifiedOn")) { var d = Txt(b, "identifiedOn", 10); if (d.Length > 0 && !PricingRules.RealDay(d)) return "Enter the date identified"; o.IdentifiedOn = d; }
        return "";
    }

    public record Duplicate(string Id, string Name, string Status, List<string> Reasons);

    /// <summary>The same name in the same village, or coordinates within `metres`: shown for a person to judge, never merged.</summary>
    public static List<Duplicate> Duplicates(LandOpportunity o, IEnumerable<LandOpportunity> others, int metres = 250)
    {
        var at = Market.PinOf(o.Coordinates); var (key, village) = (NameKey(o.Name), NameKey(o.Village));
        var found = new List<Duplicate>();
        foreach (var x in others.Where(x => x.Id != o.Id))
        {
            var reasons = new List<string>();
            if (key.Length > 0 && NameKey(x.Name) == key && NameKey(x.Village) == village) reasons.Add("Same name and village");
            if (at is not null && Market.PinOf(x.Coordinates) is { } bt) { var d = PlanField.Distance(at, bt); if (d <= metres) reasons.Add($"{d} m apart"); }
            if (reasons.Count > 0) found.Add(new(x.Id, x.Name, x.Status, reasons));
        }
        return found;
    }

    /// <summary>Land at each stage for the dashboard: lands and acres, each land once at its current status; lands with
    /// no recorded extent are counted apart so the acres are not taken as complete. Same as landByStage in the mock.</summary>
    public static object LandByStage(IReadOnlyList<(string Status, double? Acres)> lands)
    {
        static double Round(double v) => Math.Round(v * 100, MidpointRounding.AwayFromZero) / 100;
        var stages = States.Select(status =>
        {
            var of = lands.Where(o => o.Status == status).ToList();
            return new { status, lands = of.Count, acres = Round(of.Sum(o => o.Acres ?? 0)), withoutExtent = of.Count(o => o.Acres is null) };
        }).ToList();
        return new { stages, lands = lands.Count, acres = Round(stages.Sum(x => x.acres)), withoutExtent = stages.Sum(x => x.withoutExtent) };
    }

    /// <summary>The land portfolio: the whole pipeline by stage, and the land not yet acquired or dropped grouped by land
    /// head, deal type and taluk, each land counted once. Same as landPortfolio in the mock.</summary>
    public static object LandPortfolio(IReadOnlyList<LandOpportunity> lands)
    {
        static double Round(double v) => Math.Round(v * 100, MidpointRounding.AwayFromZero) / 100;
        var open = lands.Where(o => o.Status is not ("Acquired" or "Rejected" or "Dropped")).ToList();
        object Group(Func<LandOpportunity, string> key) => open.GroupBy(o => key(o) is { Length: > 0 } k ? k : "Not recorded")
            .Select(g => new { name = g.Key, lands = g.Count(), acres = Round(g.Sum(o => o.ExtentAcres ?? 0)) }).OrderByDescending(x => x.acres).ThenByDescending(x => x.lands).ToList();
        var stages = System.Text.Json.JsonSerializer.SerializeToNode(LandByStage([.. lands.Select(o => (o.Status, o.ExtentAcres))]))!.AsObject();
        stages["open"] = open.Count;
        stages["projects"] = lands.Count(o => o.ProjectId is not null);
        stages["withoutProject"] = System.Text.Json.JsonSerializer.SerializeToNode(States.ToDictionary(s => s, s => lands.Count(o => o.Status == s && o.ProjectId is null)));
        stages["byLandHead"] = System.Text.Json.JsonSerializer.SerializeToNode(Group(o => o.LandHead));
        stages["byDealType"] = System.Text.Json.JsonSerializer.SerializeToNode(Group(o => o.DealType));
        stages["byTaluk"] = System.Text.Json.JsonSerializer.SerializeToNode(Group(o => o.Taluk.Length > 0 ? o.Taluk : o.District));
        return stages;
    }
}
