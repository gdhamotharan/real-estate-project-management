using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using PropIntel.Api.Services.Plan;

namespace PropIntel.Api.Services;

/// <summary>
/// Market intelligence: competing projects, each held once for the organization, with a dated survey every time someone
/// visits or calls. Every figure a survey gives (sold share, sales a month, density, the all-in price) is worked out here
/// from what was entered, never typed. The mock API has the same rules in server/market.js.
/// </summary>
public static partial class Market
{
    public static readonly string[] ProductTypes = ["Apartment", "Villa", "Row villa", "Plot", "Apartment and villa", "Commercial"];
    public static readonly string[] Stages = ["Not started", "Excavation", "Foundation", "Structure", "Finishing", "Ready", "Under development", "Completed"];
    public static readonly string[] Sources = ["Site visit", "Phone call", "Broker", "Portal listing", "Imported"];
    private static readonly string[] SurveyNumbers = ["launchedUnits", "soldUnits", "enquiredSize", "launchPrice", "quotedPrice", "negotiatedPrice", "variableCharges", "fixedCharges", "parking", "gstPercent", "gstAmount"];

    private static readonly JsonSerializerOptions O = PlanDoc.Json;

    public class Competitor
    {
        public string Id { get; set; } = "";
        public string Name { get; set; } = "";
        public string Developer { get; set; } = "";
        public string MicroMarket { get; set; } = "";
        public string Location { get; set; } = "";
        public string Type { get; set; } = ProductTypes[0];
        public double? LandAcres { get; set; }
        public double? TotalUnits { get; set; }
        public string Configuration { get; set; } = "";
        public string UnitSizes { get; set; } = "";
        public string Floors { get; set; } = "";
        public string StartOn { get; set; } = "";
        public string PossessionOn { get; set; } = "";
        public string ReraNo { get; set; } = "";
        public string Note { get; set; } = "";
        public string CreatedBy { get; set; } = "";
        public string CreatedAt { get; set; } = "";
        public List<Survey> Surveys { get; set; } = [];
        [JsonIgnore] public string Key => $"{Name.ToLowerInvariant()}|{MicroMarket.ToLowerInvariant()}";
    }

    public class Survey
    {
        public string Id { get; set; } = "";
        public string On { get; set; } = "";
        public string By { get; set; } = "";
        public string Source { get; set; } = "";
        public string Stage { get; set; } = "";
        public string Note { get; set; } = "";
        public string Resale { get; set; } = "";
        public string Key { get; set; } = "";
        public double? LaunchedUnits { get; set; }
        public double? SoldUnits { get; set; }
        public double? EnquiredSize { get; set; }
        public double? LaunchPrice { get; set; }
        public double? QuotedPrice { get; set; }
        public double? NegotiatedPrice { get; set; }
        public double? VariableCharges { get; set; }
        public double? FixedCharges { get; set; }
        public double? Parking { get; set; }
        public double? GstPercent { get; set; }
        /// <summary>The GST amount the surveyor entered ("Variable GST" in the team's workbook); used before any estimate.</summary>
        public double? GstAmount { get; set; }
        public void Set(string key, double? v)
        {
            switch (key)
            {
                case "launchedUnits": LaunchedUnits = v; break; case "soldUnits": SoldUnits = v; break; case "enquiredSize": EnquiredSize = v; break;
                case "launchPrice": LaunchPrice = v; break; case "quotedPrice": QuotedPrice = v; break; case "negotiatedPrice": NegotiatedPrice = v; break;
                case "variableCharges": VariableCharges = v; break; case "fixedCharges": FixedCharges = v; break; case "parking": Parking = v; break; case "gstPercent": GstPercent = v; break; case "gstAmount": GstAmount = v; break;
            }
        }
    }

    /// <summary>A survey as the pages see it: what was entered, and the figures worked out from it.</summary>
    public class SurveyView : Survey
    {
        public double? SoldPercent { get; set; }
        public double? MonthlySales { get; set; }
        public double? Density { get; set; }
        public long? BaseCost { get; set; }
        public long? Gst { get; set; }
        public bool GstEntered { get; set; }
        public long? AllIn { get; set; }
        public long? AllInPerSqft { get; set; }
        public double? Discount { get; set; }
    }


    // Rounded as the browser rounds: halves go up.
    private static double R(double v) => Math.Round(v, MidpointRounding.AwayFromZero);
    private static bool RealDay(string v) => v.Length == 10 && DateOnly.TryParseExact(v, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);
    private static double Ms(string day) => (DateTime.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture) - DateTime.UnixEpoch).TotalMilliseconds;
    private static double? Months(string from, string to) => RealDay(from) && RealDay(to) ? Math.Max(1, (Ms(to) - Ms(from)) / (30.44 * 864e5)) : null;
    private static bool Truthy(double? v) => v is { } d && d != 0;

    /// <summary>
    /// What a survey says, worked out. GST is charged on the base cost, the variable charges and the car park, at the rate
    /// entered; fixed charges carry no GST. Amounts are rupees; prices are rupees a square foot.
    /// </summary>
    public static SurveyView Measure(Competitor c, Survey s)
    {
        var v = JsonSerializer.Deserialize<SurveyView>(JsonSerializer.Serialize(s, O), O)!;
        double size = s.EnquiredSize ?? 0, rate = Truthy(s.NegotiatedPrice) ? s.NegotiatedPrice!.Value : s.QuotedPrice ?? 0, b = R(rate * size);
        // The entered amount ("Variable GST" in the workbook is not one formula); only without it is the rate used to estimate.
        var gst = s.GstAmount is { } entered ? R(entered) : R((s.GstPercent ?? 0) / 100 * (b + (s.VariableCharges ?? 0) + (s.Parking ?? 0)));
        v.GstEntered = s.GstAmount is not null;
        var allIn = b + (s.VariableCharges ?? 0) + (s.FixedCharges ?? 0) + (s.Parking ?? 0) + gst;
        double units = Truthy(s.LaunchedUnits) ? s.LaunchedUnits!.Value : c.TotalUnits ?? 0;
        var run = Months(c.StartOn, s.On);
        v.SoldPercent = units != 0 && s.SoldUnits is { } sold ? R(sold / units * 1000) / 10 : null;
        v.MonthlySales = run is { } m && s.SoldUnits is { } sold2 ? R(sold2 / m * 100) / 100 : null;
        v.Density = Truthy(c.LandAcres) ? R((Truthy(c.TotalUnits) ? c.TotalUnits!.Value : units) / c.LandAcres!.Value * 100) / 100 : null;
        var priced = size != 0 && rate != 0;
        v.BaseCost = priced ? (long)b : null; v.Gst = priced ? (long)gst : null; v.AllIn = priced ? (long)allIn : null;
        v.AllInPerSqft = priced ? (long)R(allIn / size) : null;
        v.Discount = Truthy(s.QuotedPrice) && Truthy(s.NegotiatedPrice) ? R((1 - s.NegotiatedPrice!.Value / s.QuotedPrice!.Value) * 1000) / 10 : null;
        return v;
    }

    /// <summary>A competitor as the pages see it: its latest survey's figures in front, every survey kept behind.</summary>
    public record Shown(JsonObject Json, string Name, string MicroMarket, string Type, string Text, double? DistanceKm);
    public static Shown View(Competitor c, double[]? from)
    {
        var surveys = c.Surveys.OrderByDescending(s => s.On, StringComparer.Ordinal).Select(s => Measure(c, s)).ToList();
        var at = PinOf(c.Location);
        double? km = at is not null && from is not null ? R(PlanField.Distance(from, at) / 100.0) / 10 : null;
        var o = JsonSerializer.SerializeToNode(c, O)!.AsObject();
        o["surveys"] = JsonSerializer.SerializeToNode(surveys, O);
        o["latest"] = surveys.Count > 0 ? JsonSerializer.SerializeToNode(surveys[0], O) : null;
        o["distanceKm"] = km;
        o["staleDays"] = surveys.Count > 0 ? (int)R((Ms(Clock.Day) - Ms(surveys[0].On)) / 864e5) : null;
        return new(o, c.Name, c.MicroMarket, c.Type, $"{c.Id} {c.Name} {c.Developer} {c.MicroMarket}".ToLowerInvariant(), km);
    }

    /// <summary>
    /// The competition report in the layout of the team's own workbook: a sheet for each micro-market, a column for each
    /// project (from its latest survey), and the same rows. The mock API builds the same in server/market.js.
    /// </summary>
    public static List<Xlsx.Sheet> CompetitionReport(List<(Competitor C, double? Km)> items)
    {
        static string Month(string d) => d.Length == 10 && DateOnly.TryParseExact(d, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var x) ? x.ToString("MMM-yyyy", CultureInfo.InvariantCulture) : "";
        static Xlsx.Cell? N(double? v, Xlsx.Style s = Xlsx.Style.Number) => v is { } d ? new(d, s) : null;
        static Xlsx.Cell T(string v) => new(v);
        var rows = new List<(string Label, Func<Competitor, double?, SurveyView?, Xlsx.Cell?> Get)>
        {
            ("PROJECT", (c, k, s) => new(c.Name, Xlsx.Style.Head)), ("DEVELOPER", (c, k, s) => T(c.Developer)), ("Start Date", (c, k, s) => T(Month(c.StartOn))), ("Possession", (c, k, s) => T(Month(c.PossessionOn))),
            ("Distance from Site (kms)", (c, k, s) => N(k, Xlsx.Style.Decimal)), ("Land Extent (Acre)", (c, k, s) => N(c.LandAcres, Xlsx.Style.Decimal)), ("Total Supply (units)", (c, k, s) => N(c.TotalUnits)),
            ("Launched Units", (c, k, s) => N(s?.LaunchedUnits)), ("Sold till date", (c, k, s) => N(s?.SoldUnits)), ("Sold (%)", (c, k, s) => N(s?.SoldPercent / 100, Xlsx.Style.Percent)),
            ("Avg Monthly sales", (c, k, s) => N(s?.MonthlySales, Xlsx.Style.Decimal)), ("DENSITY (Units / Acre)", (c, k, s) => N(s?.Density, Xlsx.Style.Decimal)), ("Product Typology", (c, k, s) => T(c.Type)),
            ("Configuration", (c, k, s) => T(c.Configuration)), ("Unit Size (sft)", (c, k, s) => T(c.UnitSizes)), ("Total Floors", (c, k, s) => T(c.Floors)), ("Stage of construction", (c, k, s) => T(s?.Stage ?? "")),
            ("Survey Month", (c, k, s) => T(Month(s?.On ?? ""))), ("GST", (c, k, s) => N(s?.GstPercent / 100, Xlsx.Style.Percent)), ("Enquired Size (Sft)", (c, k, s) => N(s?.EnquiredSize)), ("Launch Price (₹)", (c, k, s) => N(s?.LaunchPrice)),
            ("Quoted Base Price (₹/sft)", (c, k, s) => N(s?.QuotedPrice)), ("RBP (Base price) (₹/sft)", (c, k, s) => N(s?.NegotiatedPrice)), ("Base cost (₹) - (A)", (c, k, s) => N(s?.BaseCost)),
            ("Variable Charges (₹)", (c, k, s) => N(s?.VariableCharges)), ("Fixed Charges (₹)", (c, k, s) => N(s?.FixedCharges)), ("Car parking (₹)", (c, k, s) => N(s?.Parking)), ("Variable GST (₹)", (c, k, s) => N(s?.Gst)),
            ("Total Other Costs - (B)", (c, k, s) => N(s?.AllIn is { } a ? a - (s.BaseCost ?? 0) : null)), ("All inclusive price - (A + B)", (c, k, s) => s?.AllIn is { } a ? new(a, Xlsx.Style.Bold) : null),
            ("", (c, k, s) => null), ("All inclusive (₹/sft)", (c, k, s) => N(s?.AllInPerSqft)), ("Surveyed", (c, k, s) => T(s is null ? "" : string.Join(" · ", new[] { s.Source, s.By }.Where(x => x.Length > 0)))),
        };
        return [.. items.GroupBy(x => x.C.MicroMarket.Length > 0 ? x.C.MicroMarket : "No micro-market").OrderBy(g => g.Key, StringComparer.Ordinal).Select(g =>
        {
            var list = g.Select(x => (x.C, x.Km, Latest: x.C.Surveys.OrderByDescending(s => s.On, StringComparer.Ordinal).Select(s => Measure(x.C, s)).FirstOrDefault())).ToList();
            var sheetRows = rows.Select((r, i) => (List<Xlsx.Cell?>)[r.Label.Length > 0 ? new(r.Label, i == 0 ? Xlsx.Style.Head : Xlsx.Style.Bold) : null, .. list.Select(x => r.Get(x.C, x.Km, x.Latest))]).ToList();
            return new Xlsx.Sheet(g.Key.ToUpperInvariant(), sheetRows, [30, .. list.Select(_ => 22.0)]);
        })];
    }

    [GeneratedRegex(@"^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$")] private static partial Regex PlacePattern();
    /// <summary>"latitude,longitude" when the text is a place on the earth; null when it is not.</summary>
    public static string? Place(string text)
    {
        var m = PlacePattern().Match(text.Length > 60 ? text[..60] : text);
        if (!m.Success) return null;
        double lat = double.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture), lng = double.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture);
        return Math.Abs(lat) <= 90 && Math.Abs(lng) <= 180 ? $"{m.Groups[1].Value},{m.Groups[2].Value}" : null;
    }
    public static double[]? PinOf(string location)
    {
        var parts = location.Split(',');
        return parts.Length == 2 && double.TryParse(parts[0], NumberStyles.Float, CultureInfo.InvariantCulture, out var a) && double.TryParse(parts[1], NumberStyles.Float, CultureInfo.InvariantCulture, out var b) ? [a, b] : null;
    }

    private static bool Has(JsonElement e, string key) => e.ValueKind == JsonValueKind.Object && e.TryGetProperty(key, out _);
    private static JsonElement Get(JsonElement e, string key) => e.ValueKind == JsonValueKind.Object && e.TryGetProperty(key, out var v) ? v : default;
    /// <summary>Trimmed text and cut to length; a number is taken as its text.</summary>
    public static string Text(JsonElement e, string key, int max = 200)
    {
        var v = Get(e, key);
        var s = v.ValueKind switch { JsonValueKind.String => (v.GetString() ?? "").Trim(), JsonValueKind.Number => v.GetRawText(), _ => "" };
        return s.Length > max ? s[..max] : s;
    }
    /// <summary>A number; null when not given or empty; NaN when it is not a number.</summary>
    private static double? Num(JsonElement e, string key)
    {
        var v = Get(e, key);
        return v.ValueKind switch
        {
            JsonValueKind.Number => v.GetDouble(), JsonValueKind.Null or JsonValueKind.Undefined => null,
            JsonValueKind.String when (v.GetString() ?? "").Length == 0 => null,
            JsonValueKind.String => double.TryParse(v.GetString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var d) && double.IsFinite(d) ? d : double.NaN,
            _ => double.NaN,
        };
    }

    public static (Competitor? Competitor, string Error) ReadCompetitor(JsonElement body, Competitor? existing)
    {
        var c = existing is null ? new Competitor() : JsonSerializer.Deserialize<Competitor>(JsonSerializer.Serialize(existing, O), O)!;
        foreach (var (k, max) in new[] { ("name", 150), ("developer", 150), ("microMarket", 100), ("configuration", 100), ("unitSizes", 100), ("floors", 60), ("reraNo", 60), ("note", 2000) })
        {
            if (!Has(body, k)) continue;
            var t = Text(body, k, max);
            switch (k) { case "name": c.Name = t; break; case "developer": c.Developer = t; break; case "microMarket": c.MicroMarket = t; break; case "configuration": c.Configuration = t; break; case "unitSizes": c.UnitSizes = t; break; case "floors": c.Floors = t; break; case "reraNo": c.ReraNo = t; break; default: c.Note = t; break; }
        }
        if (c.Name.Length == 0) return (null, "Name the project");
        if (Has(body, "type")) { var t = Text(body, "type", 40); if (!ProductTypes.Contains(t)) return (null, "Choose the kind of product"); c.Type = t; }
        // From the field app: the place of a site visit, kept only when the project has none.
        var onlyIfMissing = Get(body, "onlyIfMissing").ValueKind == JsonValueKind.True || Text(body, "onlyIfMissing") == "true";
        if (Has(body, "location") && !(onlyIfMissing && c.Location.Length > 0))
        {
            var given = Text(body, "location", 60);
            var p = given.Length == 0 ? "" : Place(given);
            if (p is null) return (null, "Enter the location as latitude, longitude");
            c.Location = p;
        }
        foreach (var k in new[] { "landAcres", "totalUnits" })
        {
            if (!Has(body, k)) continue;
            var n = Num(body, k);
            if (n is double d && (double.IsNaN(d) || d < 0)) return (null, "Land and units are numbers");
            if (k == "landAcres") c.LandAcres = n; else c.TotalUnits = n;
        }
        foreach (var k in new[] { "startOn", "possessionOn" })
        {
            if (!Has(body, k)) continue;
            var d = Text(body, k, 10);
            if (d.Length > 0 && !RealDay(d)) return (null, "Enter the dates");
            if (k == "startOn") c.StartOn = d; else c.PossessionOn = d;
        }
        return (c, "");
    }

    public static (Survey? Survey, string Error) ReadSurvey(JsonElement body, string actor)
    {
        var on = Text(body, "on", 10);
        if (on.Length == 0) on = Clock.Day;
        if (!RealDay(on) || string.CompareOrdinal(on, Clock.Day) > 0) return (null, "Enter the survey date; it cannot be in the future");
        var source = Text(body, "source", 40); var stage = Text(body, "stage", 40);
        var s = new Survey { On = on, By = actor, Source = Sources.Contains(source) ? source : Sources[0], Stage = Stages.Contains(stage) ? stage : "", Note = Text(body, "note", 2000), Resale = Text(body, "resale", 300) };
        foreach (var k in SurveyNumbers)
        {
            var n = Num(body, k);
            if (n is double d && (double.IsNaN(d) || d < 0)) return (null, $"{k}: enter a number");
            s.Set(k, n);
        }
        if (s.GstPercent > 28) return (null, "GST is a percentage up to 28");
        if (s.SoldUnits is { } sold && s.LaunchedUnits is { } launched && sold > launched) return (null, "More units sold than launched");
        if (Truthy(s.NegotiatedPrice) && Truthy(s.QuotedPrice) && s.NegotiatedPrice > s.QuotedPrice) return (null, "The negotiated price is above the quoted price");
        if (!Truthy(s.QuotedPrice) && !Truthy(s.NegotiatedPrice) && s.SoldUnits is null) return (null, "Record at least a price or the units sold");
        return (s, "");
    }
}
