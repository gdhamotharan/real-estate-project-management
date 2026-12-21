using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;
using PropIntel.Api.Services.Plan;

namespace PropIntel.Api.Controllers;

/// <summary>
/// The land assessment report of a pricing request, in the team's Nandi Hills layout: site summary with photos, competition
/// map, summary and pricing tables, and the full comparison. Issuing keeps the report's data as version n, never changed.
/// The mock API has the same routes in server/pricingDesk.js and the same assembly in server/pricing.js (reportData).
/// </summary>
public partial class PricingController
{
    public static readonly string[] PhotoLabels = ["Access road", "Elevation", "Site overview", "Main entrance", "North boundary", "South boundary", "East boundary", "West boundary", "Surroundings", "Other"];
    private const long PhotoLimit = 8 * 1024 * 1024;

    /// <summary>"8.39 Cr for 5400 sft" or "59.27 L for 1200 sft", cut to two decimals.</summary>
    public static string TicketSize(double? allIn, double? size)
    {
        if (allIn is not > 0 || size is not > 0) return "";
        // Cut, not rounded, to two decimals, as the team's report does (₹1,60,84,920 is "1.60 Cr").
        var v = allIn >= 1e7 ? string.Create(CultureInfo.InvariantCulture, $"{Math.Floor(allIn.Value / 1e5) / 100:0.00} Cr") : string.Create(CultureInfo.InvariantCulture, $"{Math.Floor(allIn.Value / 1e3) / 100:0.00} L");
        return string.Create(CultureInfo.InvariantCulture, $"{v} for {Math.Round(size.Value, MidpointRounding.AwayFromZero)} sft");
    }

    private static JsonObject Config(PricingRequest r) => JsonNode.Parse(r.Report) as JsonObject ?? [];
    private static double[]? Pin(PricingRequest r) => Market.PinOf(r.Coordinates);

    private async Task<List<(Market.Competitor C, double? Km)>> CompetitorsFrom(PricingRequest r)
    {
        var from = Pin(r);
        return [.. (await Db.Competitors.AsNoTracking().ToListAsync()).Select(x => JsonSerializer.Deserialize<Market.Competitor>(x.Data, PlanDoc.Json)!).Select(c => (c, Market.View(c, from).DistanceKm))];
    }

    private async Task<List<PricingPhoto>> PhotosOf(string id) => await Db.PricingPhotos.AsNoTracking().Where(p => p.RequestId == id).OrderBy(p => p.At).ToListAsync();

    /// <summary>What the report shows: the same fields, names and order as the mock's reportData.</summary>
    /// <summary>The report says whether its price is indicative (no survey numbers on record), kept with an issued version.</summary>
    private async Task<JsonObject> Noted(JsonObject data, PricingRequest r)
    {
        var n = (int)WithSurveys([], r, await SurveyCounts(Db))["surveys"]!;
        data["surveys"] = n; data["indicative"] = n == 0;
        return data;
    }

    private static JsonObject ReportData(PricingRequest r, List<(Market.Competitor C, double? Km)> comps, List<PricingPhoto> photos)
    {
        var cfg = Config(r);
        var ids = cfg["competitorIds"] is JsonArray a ? a.Select(x => x?.GetValue<string>() ?? "").ToList() : [];
        var photoIds = cfg["photoIds"] is JsonArray pa ? pa.Select(x => x?.GetValue<string>() ?? "").ToHashSet() : photos.Select(p => p.Id).ToHashSet();
        var rows = new JsonArray();
        var n = 0;
        foreach (var id in ids)
        {
            if (comps.FirstOrDefault(x => x.C.Id == id) is not { C: { } c } item) continue;
            var s = c.Surveys.OrderByDescending(x => x.On, StringComparer.Ordinal).Select(x => Market.Measure(c, x)).FirstOrDefault();
            rows.Add(new JsonObject
            {
                ["n"] = ++n, ["id"] = c.Id, ["name"] = c.Name, ["developer"] = c.Developer, ["type"] = c.Type, ["location"] = c.Location, ["distanceKm"] = item.Km, ["startOn"] = c.StartOn, ["possessionOn"] = c.PossessionOn,
                ["landAcres"] = c.LandAcres, ["totalUnits"] = c.TotalUnits, ["configuration"] = c.Configuration, ["unitSizes"] = c.UnitSizes, ["floors"] = c.Floors,
                ["surveyOn"] = s?.On ?? "", ["source"] = s?.Source ?? "", ["by"] = s?.By ?? "", ["stage"] = s?.Stage ?? "", ["launchedUnits"] = s?.LaunchedUnits, ["soldUnits"] = s?.SoldUnits, ["soldPercent"] = s?.SoldPercent,
                ["monthlySales"] = s?.MonthlySales, ["density"] = s?.Density, ["gstPercent"] = s?.GstPercent, ["enquiredSize"] = s?.EnquiredSize, ["launchPrice"] = s?.LaunchPrice,
                ["quotedPrice"] = s?.QuotedPrice, ["negotiatedPrice"] = s?.NegotiatedPrice, ["baseCost"] = s?.BaseCost, ["variableCharges"] = s?.VariableCharges, ["fixedCharges"] = s?.FixedCharges,
                ["parking"] = s?.Parking, ["gst"] = s?.Gst, ["allIn"] = s?.AllIn, ["allInPerSqft"] = s?.AllInPerSqft, ["ticket"] = TicketSize(s?.AllIn, s?.EnquiredSize),
            });
        }
        string Str(string k) => cfg[k] is JsonValue v && v.TryGetValue<string>(out var t) ? t : "";
        var resale = new JsonArray();
        if (cfg["resale"] is JsonArray ra) foreach (var x in ra.OfType<JsonObject>()) resale.Add(new JsonObject { ["project"] = x["project"]?.DeepClone(), ["portal"] = x["portal"]?.DeepClone(), ["low"] = x["low"]?.DeepClone(), ["high"] = x["high"]?.DeepClone() });
        return new JsonObject
        {
            ["land"] = r.Land, ["extentAcres"] = r.ExtentAcres, ["extentText"] = r.ExtentText, ["roadWidth"] = r.RoadWidth, ["dealType"] = r.DealType, ["product"] = r.Product, ["coordinates"] = r.Coordinates,
            ["mapLink"] = r.Coordinates.Length > 0 ? $"https://www.google.com/maps/search/?api=1&query={r.Coordinates}" : r.Location.StartsWith("http", StringComparison.Ordinal) ? r.Location : "",
            ["team"] = Str("team") is { Length: > 0 } team ? team : "Market Intelligence & Pricing Team", ["title"] = Str("title") is { Length: > 0 } title ? title : r.Land,
            ["photos"] = new JsonArray([.. photos.Where(p => photoIds.Contains(p.Id)).Select(p => (JsonNode)new JsonObject { ["id"] = p.Id, ["label"] = p.Label })]),
            ["resale"] = resale, ["competitors"] = rows,
        };
    }

    private object PhotoOut(PricingPhoto p) => new { id = p.Id, label = p.Label, at = p.At, by = p.By, hash = p.Sha256, size = p.Size };

    [HttpGet("pricing-desk/{id}/report")]
    public async Task<IActionResult> Report(string id, double? radius)
    {
        if (await Db.PricingRequests.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id) is not { } r) return Fail(404, "Request not found");
        var cfg = Config(r);
        var within = radius is > 0 ? radius.Value : cfg["radius"] is JsonValue rv && rv.TryGetValue<double>(out var d) ? d : 15;
        var comps = await CompetitorsFrom(r); var photos = await PhotosOf(id);
        var chosen = cfg["competitorIds"] is JsonArray a ? a.Select(x => x?.GetValue<string>() ?? "").ToHashSet() : [];
        var near = comps.Where(x => x.Km <= within).OrderBy(x => x.Km).ToList();
        var candidates = near.Concat(comps.Where(x => chosen.Contains(x.C.Id) && !near.Contains(x))).Select(x =>
        {
            var s = x.C.Surveys.OrderByDescending(v => v.On, StringComparer.Ordinal).Select(v => Market.Measure(x.C, v)).FirstOrDefault();
            return new { id = x.C.Id, name = x.C.Name, developer = x.C.Developer, type = x.C.Type, microMarket = x.C.MicroMarket, distanceKm = x.Km, surveyOn = s?.On ?? "", allInPerSqft = s?.AllInPerSqft };
        });
        var config = new JsonObject { ["competitorIds"] = new JsonArray(), ["resale"] = new JsonArray(), ["radius"] = 15 };
        foreach (var (k, v) in cfg) config[k] = v?.DeepClone();
        return Ok(new
        {
            preview = await Noted(ReportData(r, comps, photos), r), config, photoLabels = PhotoLabels, photos = photos.Select(PhotoOut), candidates,
            withoutLocation = comps.Count(x => x.Km is null), siteHasLocation = Pin(r) is not null,
            versions = await Db.PricingReports.AsNoTracking().Where(v => v.RequestId == id).OrderBy(v => v.Version).Select(v => new { version = v.Version, at = v.At, by = v.By }).ToListAsync(),
        });
    }

    [HttpPost("pricing-desk/{id}/report")]
    public async Task<IActionResult> SaveReport(string id, [FromBody] JsonElement body)
    {
        if (await Db.PricingRequests.FirstOrDefaultAsync(x => x.Id == id) is not { } r) return Fail(404, "Request not found");
        var known = (await Db.Competitors.AsNoTracking().Select(c => c.Id).ToListAsync()).ToHashSet();
        var asked = body.TryGetProperty("competitorIds", out var ci) && ci.ValueKind == JsonValueKind.Array ? ci.EnumerateArray().Select(x => x.ValueKind == JsonValueKind.String ? x.GetString()!.Trim() : "").ToList() : [];
        var ids = asked.Where(known.Contains).Distinct().Take(30).ToList();
        if (asked.Count > 0 && ids.Count != asked.Distinct().Count()) return Fail(400, "Choose competitors from the list");
        var resale = new JsonArray();
        if (body.TryGetProperty("resale", out var rs) && rs.ValueKind == JsonValueKind.Array)
            foreach (var x in rs.EnumerateArray().Take(20))
            {
                double? Num(string k) => x.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : x.TryGetProperty(k, out v) && v.ValueKind == JsonValueKind.String && double.TryParse(v.GetString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var d) ? d : null;
                var (project, portal, low, high) = (Txt(x, "project", 100), Txt(x, "portal", 60), Num("low") is > 0 ? Num("low") : null, Num("high") is > 0 ? Num("high") : null);
                if (project.Length == 0 && portal.Length == 0) continue;
                if (low > high) return Fail(400, "A resale range starts above where it ends");
                resale.Add(new JsonObject { ["project"] = project, ["portal"] = portal, ["low"] = low, ["high"] = high });
            }
        var cfg = Config(r);
        cfg["competitorIds"] = new JsonArray([.. ids.Select(x => (JsonNode)x)]); cfg["resale"] = resale;
        cfg["radius"] = Math.Min(50, Math.Max(1, body.TryGetProperty("radius", out var rr) && rr.ValueKind == JsonValueKind.Number ? rr.GetDouble() : 15));
        cfg["title"] = Txt(body, "title", 150); cfg["team"] = Txt(body, "team", 100);
        if (body.TryGetProperty("photoIds", out var pi) && pi.ValueKind == JsonValueKind.Array)
        {
            var mine = (await PhotosOf(id)).Select(p => p.Id).ToHashSet();
            cfg["photoIds"] = new JsonArray([.. pi.EnumerateArray().Select(x => x.GetString() ?? "").Where(mine.Contains).Select(x => (JsonNode)x)]);
        }
        (r.Report, r.EditedAt) = (cfg.ToJsonString(), DateTime.UtcNow);
        Db.PricingLogs.Add(new PricingLog { RequestId = id, At = DateTime.UtcNow, Actor = Actor, Action = "Report contents changed", Detail = $"{ids.Count} competitors, {resale.Count} resale lines" });
        await Db.SaveChangesAsync();
        return Ok(new { ok = true });
    }

    [HttpPost("pricing-desk/{id}/report/issue")]
    public async Task<IActionResult> Issue(string id)
    {
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock($"pricing-report:{id}");
        if (await Db.PricingRequests.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id) is not { } r) return Fail(404, "Request not found");
        var data = await Noted(ReportData(r, await CompetitorsFrom(r), await PhotosOf(id)), r);
        if (data["competitors"]!.AsArray().Count == 0) return Fail(400, "Choose the competing projects first");
        var version = await Db.PricingReports.CountAsync(v => v.RequestId == id) + 1;
        Db.PricingReports.Add(new PricingReport { RequestId = id, Version = version, At = DateTime.UtcNow, By = Actor, Data = data.ToJsonString() });
        Db.PricingLogs.Add(new PricingLog { RequestId = id, At = DateTime.UtcNow, Actor = Actor, Action = $"Report version {version} issued", Detail = $"{data["competitors"]!.AsArray().Count} competitors, {data["photos"]!.AsArray().Count} photos" });
        await Db.SaveChangesAsync();
        await tx.CommitAsync();
        return Created201(new { version });
    }

    [HttpGet("pricing-desk/{id}/reports/{version:int}")]
    public async Task<IActionResult> Version(string id, int version) =>
        await Db.PricingReports.AsNoTracking().FirstOrDefaultAsync(v => v.RequestId == id && v.Version == version) is { } v
            ? Ok(new { requestId = id, version = v.Version, at = v.At, by = v.By, data = JsonNode.Parse(v.Data) })
            : Fail(404, "Version not found");

    /// <summary>A site photo for the report, kept as sent; the same file twice is refused.</summary>
    [HttpPost("pricing-desk/{id}/photos")]
    [RequestSizeLimit(PhotoLimit + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = PhotoLimit + 64 * 1024)]
    public async Task<IActionResult> UploadPhoto(string id, IFormFile? file, [FromForm] string? label)
    {
        if (await Db.PricingRequests.FirstOrDefaultAsync(x => x.Id == id) is not { } r) return Fail(404, "Request not found");
        if (file is not { Length: > 0 }) return Fail(415, "Send the photo as a file");
        if (file.Length > PhotoLimit) return Fail(413, "The photo is larger than 8 MB");
        label = Clean(label, 40);
        if (!PhotoLabels.Contains(label)) return Fail(400, "Choose what the photo shows");
        byte[] bytes; await using (var stream = file.OpenReadStream()) { using var ms = new MemoryStream(); await stream.CopyToAsync(ms); bytes = ms.ToArray(); }
        var kind = FileStore.TypeOf(bytes);
        if (kind is not ("image/jpeg" or "image/png")) return Fail(400, "Send a JPEG or PNG photo");
        var hash = FileStore.Fingerprint(bytes);
        if (await Db.PricingPhotos.AnyAsync(p => p.RequestId == id && p.Sha256 == hash)) return Fail(409, "This photo is already in the report");
        var photo = new PricingPhoto { Id = $"PPH-{hash[..16]}-{id}", RequestId = id, Label = label, ContentType = kind, Size = bytes.Length, Sha256 = hash, By = Actor, At = DateTime.UtcNow };
        var stored = $"PRICING-{photo.Id}";
        if (!Files.Exists(stored)) await Files.Save(stored, bytes);
        Db.PricingPhotos.Add(photo);
        Db.PricingLogs.Add(new PricingLog { RequestId = id, At = photo.At, Actor = Actor, Action = "Site photo added", Detail = $"{label} · {hash[..12]}" });
        r.EditedAt = photo.At;
        await Db.SaveChangesAsync();
        return Created201(PhotoOut(photo));
    }

    [HttpGet("pricing-desk/photos/{photoId}")]
    public async Task<IActionResult> Photo(string photoId) =>
        await Db.PricingPhotos.AsNoTracking().FirstOrDefaultAsync(p => p.Id == photoId) is { } p && await Files.Read($"PRICING-{p.Id}") is { } bytes
            ? File(bytes, p.ContentType)
            : Fail(404, "Photo not found");
}
