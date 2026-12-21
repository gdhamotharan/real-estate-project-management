using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;
using static PropIntel.Api.Services.PricingRules;

namespace PropIntel.Api.Controllers;

/// <summary>
/// The pricing desk: land parcels sent by land heads to the market intelligence and pricing team, and the pricing,
/// opinion, query or hold sent back, with turnaround in working days. Anyone of the organization reads it and records
/// parcels and pricing; only an administrator imports the team's workbook. Requests and their history are never deleted.
/// The mock API has the same routes in server/pricingDesk.js.
/// </summary>
public partial class PricingController(AppDb db, FileStore files) : ApiControllerBase(db)
{
    private FileStore Files { get; } = files;
    private string Actor => Me.Length > 0 ? Me : "Administrator";
    [GeneratedRegex(@"^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$")] private static partial Regex PlacePattern();

    private Task<Dictionary<string, string>> Map() => MapOf(Db);
    /// <summary>The organization's mapping of recommendation wording to a status (also read by the land register).</summary>
    internal static async Task<Dictionary<string, string>> MapOf(AppDb db) =>
        await db.PricingSettings.AsNoTracking().FirstOrDefaultAsync(x => x.Key == "statusMap") is { } s ? JsonSerializer.Deserialize<Dictionary<string, string>>(s.Data) ?? DefaultMap() : DefaultMap();

    private async Task<HashSet<string>> Holidays() => [.. await Db.Holidays.AsNoTracking().Select(h => h.Day).ToListAsync()];

    /// <summary>A request with what is worked out from it, in the shape the pages read.</summary>
    private static Dictionary<string, object?> Out(PricingRequest r, ISet<string> off, IReadOnlyDictionary<string, string> map)
    {
        var outcome = OutcomeOf(r.Recommendation, map);
        var start = StartOf(r.ReceivedOn, r.QueryReplyOn, r.RevertOn);
        int? tat = start.Length > 0 && RealDay(r.RevertOn) ? TatDays(start, r.RevertOn, off) : null;
        return new()
        {
            ["id"] = r.Id, ["land"] = r.Land, ["location"] = r.Location, ["coordinates"] = r.Coordinates, ["extentAcres"] = r.ExtentAcres, ["extentText"] = r.ExtentText,
            ["roadWidth"] = r.RoadWidth, ["dealType"] = r.DealType, ["product"] = r.Product, ["price"] = r.Price, ["priceText"] = r.PriceText, ["landHead"] = r.LandHead,
            ["evaluator"] = r.Evaluator, ["visitStatus"] = r.VisitStatus, ["recommendation"] = r.Recommendation, ["receivedOn"] = r.ReceivedOn, ["revertOn"] = r.RevertOn,
            ["queryReplyOn"] = r.QueryReplyOn, ["comments"] = r.Comments, ["opportunityId"] = r.OpportunityId ?? "", ["parcelIds"] = r.ParcelIds, ["source"] = r.Source, ["problems"] = r.Problems, ["createdBy"] = r.CreatedBy,
            ["startOn"] = start, ["tat"] = tat, ["bucket"] = BucketOf(r.ReceivedOn, r.RevertOn, tat), ["outcome"] = outcome,
            ["pricingSharedOn"] = outcome == "Pricing shared" ? r.RevertOn : "", ["queryRaisedOn"] = outcome == "Query" ? r.RevertOn : "",
        };
    }

    /// <summary>Survey numbers on record, per parcel and per land (opportunity); a dropped parcel does not count.</summary>
    internal static async Task<(Dictionary<string, int> ByParcel, Dictionary<string, int> ByLand)> SurveyCounts(AppDb db)
    {
        var parcels = await db.LandParcels.AsNoTracking().Where(p => p.Status != "Dropped").Select(p => new { p.Id, p.OpportunityId }).ToListAsync();
        var numbers = await db.SurveyNumbers.AsNoTracking().GroupBy(s => s.ParcelId).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.Count);
        var byParcel = parcels.ToDictionary(p => p.Id, p => numbers.GetValueOrDefault(p.Id));
        var byLand = parcels.Where(p => p.OpportunityId.Length > 0).GroupBy(p => p.OpportunityId).ToDictionary(g => g.Key, g => g.Sum(p => byParcel[p.Id]));
        return (byParcel, byLand);
    }

    /// <summary>A request with the survey numbers behind it: of the parcels it names, else of its land. With none, its price
    /// is indicative (early pricing on a name, a place and a rough extent). As withSurveys in server/landRegister.js.</summary>
    internal static Dictionary<string, object?> WithSurveys(Dictionary<string, object?> o, PricingRequest r, (Dictionary<string, int> ByParcel, Dictionary<string, int> ByLand) c)
    {
        var n = r.ParcelIds.Count > 0 ? r.ParcelIds.Sum(id => c.ByParcel.GetValueOrDefault(id)) : c.ByLand.GetValueOrDefault(r.OpportunityId ?? "");
        o["surveys"] = n; o["indicative"] = n == 0;
        return o;
    }

    /// <summary>Requests waiting for the signed-in person, as items of My Work (same shape as the mock's pricingWork).</summary>
    internal async Task<List<System.Text.Json.Nodes.JsonObject>> Work()
    {
        if (Me.Length == 0) return [];
        var (off, map) = (await Holidays(), await Map());
        return [.. (await Db.PricingRequests.AsNoTracking().OrderBy(r => r.Id).ToListAsync()).Select(r => (R: r, Step: WorkStep(OutcomeOf(r.Recommendation, map), r.Evaluator, r.LandHead, Me))).Where(x => x.Step.Length > 0)
            .Select(x => new System.Text.Json.Nodes.JsonObject
            {
                ["source"] = "pricing", ["projectId"] = x.R.OpportunityId ?? "", ["key"] = x.R.Id, ["project"] = x.R.Land.Length > 0 ? x.R.Land : x.R.Id, ["property"] = x.R.Location, ["step"] = x.Step,
                ["status"] = OutcomeOf(x.R.Recommendation, map), ["assignee"] = Me, ["dueOn"] = "", ["overdue"] = false, ["waiting"] = false, ["todo"] = "Do",
                ["link"] = $"/land/pricing?request={Uri.EscapeDataString(x.R.Id)}",
            })];
    }

    private static Dictionary<string, object?> Summary(List<Dictionary<string, object?>> list)
    {
        static string S(Dictionary<string, object?> r, string k) => r[k] as string ?? "";
        Dictionary<string, object?> Counts(List<Dictionary<string, object?>> rs) => Outcomes.ToDictionary(o => o, o => (object?)rs.Count(r => S(r, "outcome") == o));
        Dictionary<string, object?> Tat(List<Dictionary<string, object?>> rs)
        {
            var shared = rs.Where(r => S(r, "outcome") == "Pricing shared").ToList();
            var b = Buckets.ToDictionary(k => k, k => shared.Count(r => S(r, "bucket") == k));
            var all = b.Values.Sum();
            var tats = shared.Select(r => r["tat"] as int?).Where(t => t is >= 0).Select(t => (double)t!.Value).ToList();
            return new() { ["buckets"] = b, ["withinSeven"] = all == 0 ? 0 : Math.Round((b["Up to 4 days"] + b["5 to 7 days"]) * 1000.0 / all, MidpointRounding.AwayFromZero) / 10, ["averageTat"] = tats.Count == 0 ? 0 : Math.Round(tats.Average() * 100, MidpointRounding.AwayFromZero) / 100 };
        }
        Dictionary<string, object?> Merge(params Dictionary<string, object?>[] parts) { var d = new Dictionary<string, object?>(); foreach (var p in parts) foreach (var (k, v) in p) d[k] = v; return d; }
        IEnumerable<IGrouping<string, Dictionary<string, object?>>> By(IEnumerable<Dictionary<string, object?>> rs, Func<Dictionary<string, object?>, string> key) =>
            rs.GroupBy(r => key(r) is { Length: > 0 } k ? k : "Not specified").OrderBy(g => g.Key, StringComparer.Ordinal);
        return Merge(new() { ["received"] = list.Count }, Counts(list), Tat(list), new()
        {
            ["byLandHead"] = By(list, r => S(r, "landHead")).Select(g => Merge(new() { ["name"] = g.Key, ["received"] = g.Count() }, Counts([.. g]))).ToList(),
            ["byEvaluator"] = By(list, r => S(r, "evaluator")).Select(g => Merge(new() { ["name"] = g.Key, ["received"] = g.Count() }, Counts([.. g]), Tat([.. g]))).ToList(),
            ["byMonth"] = By(list.Where(r => RealDay(S(r, "receivedOn"))), r => S(r, "receivedOn")[..7]).Select(g => Merge(new() { ["month"] = g.Key, ["received"] = g.Count() }, Counts([.. g]), Tat([.. g]))).ToList(),
        });
    }

    /// <summary>The register and its dashboard; the period is by request date, as in the workbook's DASHBOARD sheet.</summary>
    [HttpGet("pricing-desk")]
    public async Task<IActionResult> List(string? from, string? to, string? landHead, string? evaluator, string? deal, string? visit, string? outcome, string? q, string? surveys = null)
    {
        var (off, map, counts) = (await Holidays(), await Map(), await SurveyCounts(Db));
        var rows = (await Db.PricingRequests.AsNoTracking().ToListAsync()).Select(r => WithSurveys(Out(r, off, map), r, counts)).ToList();
        string S(Dictionary<string, object?> r, string k) => r[k] as string ?? "";
        (from, to) = (Clean(from, 10), Clean(to, 10));
        var words = Clean(q, 100).ToLowerInvariant();
        bool Fits(Dictionary<string, object?> r) => (string.IsNullOrEmpty(landHead) || S(r, "landHead") == landHead) && (string.IsNullOrEmpty(evaluator) || (S(r, "evaluator") is { Length: > 0 } e ? e : "Unassigned") == evaluator)
            && (string.IsNullOrEmpty(deal) || S(r, "dealType") == deal) && (string.IsNullOrEmpty(visit) || S(r, "visitStatus") == visit);
        bool InPeriod(Dictionary<string, object?> r) => (from.Length == 0 || (S(r, "receivedOn").Length > 0 && string.CompareOrdinal(S(r, "receivedOn"), from) >= 0)) && (to.Length == 0 || (S(r, "receivedOn").Length > 0 && string.CompareOrdinal(S(r, "receivedOn"), to) <= 0));
        var period = rows.Where(r => Fits(r) && InPeriod(r)).ToList();
        var items = period.Where(r => (string.IsNullOrEmpty(outcome) || S(r, "outcome") == outcome) && (surveys != "none" || (bool)r["indicative"]!) && (words.Length == 0 || $"{S(r, "id")} {S(r, "land")} {S(r, "location")} {S(r, "landHead")} {S(r, "evaluator")}".ToLowerInvariant().Contains(words)))
            .OrderByDescending(r => S(r, "receivedOn"), StringComparer.Ordinal).ThenByDescending(r => S(r, "id"), StringComparer.Ordinal).ToList();
        List<string> Values(string k) => [.. rows.Select(r => S(r, k)).Where(v => v.Length > 0).Distinct().Order(StringComparer.Ordinal)];
        var forSummary = period.Select(r => new Dictionary<string, object?>(r) { ["evaluator"] = S(r, "evaluator") is { Length: > 0 } e ? e : "Unassigned" }).ToList();
        // Early pricing with no survey numbers on record is indicative: counted, so land heads know which lands to complete.
        var summary = Summary(forSummary);
        summary["withoutSurveys"] = period.Count(r => (bool)r["indicative"]!);
        summary["sharedWithoutSurveys"] = period.Count(r => (bool)r["indicative"]! && S(r, "outcome") == "Pricing shared");
        return Ok(new
        {
            items, summary, landHeads = Values("landHead"), evaluators = Values("evaluator").Append("Unassigned").Distinct(), dealTypes = Values("dealType"),
            outcomes = Outcomes, recommendations = Recommendations, visitStates = VisitStates, problems = rows.Count(r => ((List<string>)r["problems"]!).Count > 0), canAdmin = User.IsInRole(Roles.Administrator),
        });
    }

    [HttpGet("pricing-desk/{id}")]
    public async Task<IActionResult> One(string id)
    {
        if (await Db.PricingRequests.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id) is not { } r) return Fail(404, "Request not found");
        var o = WithSurveys(Out(r, await Holidays(), await Map()), r, await SurveyCounts(Db));
        // The parcels it covered, and those of its opportunity it could name; its queries, oldest first.
        var opp = r.OpportunityId ?? "";
        var near = await Db.LandParcels.AsNoTracking().Where(p => r.ParcelIds.Contains(p.Id) || (opp != "" && p.OpportunityId == opp)).OrderBy(p => p.Id).ToListAsync();
        o["queries"] = QueriesOf(r);
        o["parcels"] = near.Where(p => r.ParcelIds.Contains(p.Id)).Select(p => new { id = p.Id, name = p.Name, opportunityId = p.OpportunityId }).ToList();
        o["parcelChoices"] = near.Where(p => opp != "" && p.OpportunityId == opp).Select(p => new { id = p.Id, name = p.Name }).ToList();
        o["history"] = await Db.PricingLogs.AsNoTracking().Where(h => h.RequestId == id).OrderByDescending(h => h.Seq)
            .Select(h => new { at = h.At, actor = h.Actor, action = h.Action, detail = h.Detail }).ToListAsync();
        return Ok(o);
    }

    // ---- Reading a request from a page or the import (the mock's readRequest) ----
    private static bool Has(JsonElement e, string k) => e.ValueKind == JsonValueKind.Object && e.TryGetProperty(k, out _);
    private static string Txt(JsonElement e, string k, int max = 200)
    {
        if (e.ValueKind != JsonValueKind.Object || !e.TryGetProperty(k, out var v)) return "";
        var s = v.ValueKind switch { JsonValueKind.String => (v.GetString() ?? "").Trim(), JsonValueKind.Number => v.GetRawText(), _ => "" };
        return s.Length > max ? s[..max] : s;
    }
    private static double? Num(JsonElement e, string k, out bool bad)
    {
        bad = false;
        if (e.ValueKind != JsonValueKind.Object || !e.TryGetProperty(k, out var v) || v.ValueKind is JsonValueKind.Null || (v.ValueKind == JsonValueKind.String && (v.GetString() ?? "").Trim().Length == 0)) return null;
        if (v.ValueKind == JsonValueKind.Number) return v.GetDouble();
        if (v.ValueKind == JsonValueKind.String && double.TryParse(v.GetString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var d) && double.IsFinite(d)) return d;
        bad = true; return null;
    }
    private static string? Place(string t) { var m = PlacePattern().Match(t); return m.Success && Math.Abs(double.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture)) <= 90 && Math.Abs(double.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture)) <= 180 ? $"{m.Groups[1].Value},{m.Groups[2].Value}" : null; }

    private static string Read(JsonElement b, PricingRequest r, bool imported, IReadOnlyDictionary<string, string> map)
    {
        if (imported) r.Problems = [];
        void Problem(string p) { if (!r.Problems.Contains(p)) r.Problems.Add(p); }
        foreach (var (k, max) in new[] { ("land", 150), ("location", 200), ("extentText", 40), ("priceText", 300), ("roadWidth", 40), ("product", 60), ("landHead", 100), ("evaluator", 100), ("comments", 2000) })
        {
            if (!Has(b, k)) continue;
            var t = Txt(b, k, max);
            switch (k) { case "land": r.Land = t; break; case "location": r.Location = t; break; case "extentText": r.ExtentText = t; break; case "priceText": r.PriceText = t; break; case "roadWidth": r.RoadWidth = t; break; case "product": r.Product = t; break; case "landHead": r.LandHead = t; break; case "evaluator": r.Evaluator = t; break; default: r.Comments = t; break; }
        }
        if (r.Land.Length == 0) return "Name the land";
        if (Has(b, "dealType")) r.DealType = Regex.Replace(Txt(b, "dealType", 40).ToUpperInvariant(), @"\s*/\s*", "/");
        if (Has(b, "visitStatus")) { var v = Txt(b, "visitStatus", 20); if (v.Length > 0 && !VisitStates.Contains(v)) return "Choose the visit status"; r.VisitStatus = v.Length > 0 ? v : "Not specified"; }
        // Kept as written: the status comes from the mapping, the wording stays the source's.
        if (Has(b, "recommendation")) r.Recommendation = Txt(b, "recommendation", 60);
        if (Has(b, "coordinates"))
        {
            var c = Txt(b, "coordinates", 80);
            if (c.Length > 0 && Place(c) is null) { if (!imported) return "Enter the coordinates as latitude, longitude"; Problem($"Coordinates not read: {c}"); r.Coordinates = ""; }
            else r.Coordinates = c.Length > 0 ? Place(c)! : "";
        }
        foreach (var k in new[] { "extentAcres", "price" })
        {
            if (!Has(b, k)) continue;
            var n = Num(b, k, out var bad);
            if (bad || n < 0) return k == "price" ? "The price is a number of rupees a square foot" : "The extent is a number of acres";
            if (k == "price") r.Price = n; else r.ExtentAcres = n;
        }
        foreach (var k in new[] { "receivedOn", "revertOn", "queryReplyOn" })
        {
            if (!Has(b, k)) continue;
            var d = Txt(b, k, 10);
            if (d.Length > 0 && !RealDay(d)) return "Enter the dates";
            if (k == "receivedOn") r.ReceivedOn = d; else if (k == "revertOn") r.RevertOn = d; else r.QueryReplyOn = d;
        }
        // Checked when the dates are being set, so a row imported with wrong dates can still be commented on and corrected.
        var dates = Has(b, "receivedOn") || Has(b, "revertOn") || Has(b, "queryReplyOn");
        if (r.RevertOn.Length > 0 && r.ReceivedOn.Length > 0 && string.CompareOrdinal(r.RevertOn, r.ReceivedOn) < 0) { if (!imported && dates) return "The revert date is before the request date"; Problem("Revert date before request date"); }
        if (r.QueryReplyOn.Length > 0 && r.ReceivedOn.Length > 0 && string.CompareOrdinal(r.QueryReplyOn, r.ReceivedOn) < 0) { if (!imported && dates) return "The query reply is before the request"; Problem("Query reply before request date"); }
        if (imported && b.TryGetProperty("problems", out var ps) && ps.ValueKind == JsonValueKind.Array) foreach (var p in ps.EnumerateArray().Take(20)) if (p.ValueKind == JsonValueKind.String) Problem(p.GetString()![..Math.Min(200, p.GetString()!.Length)]);
        var shared = OutcomeOf(r.Recommendation, map) == "Pricing shared" && Key(r.Recommendation) != "PRICING VERBALLY SHARED" && r.Price is not > 0;
        if (shared && imported) Problem("Pricing shared without a price");
        if (shared && !imported && (Has(b, "recommendation") || Has(b, "price"))) return "Enter the recommended price when pricing is shared";
        return "";
    }

    private static readonly string[] Watched = ["Evaluator", "VisitStatus", "Recommendation", "Price", "RevertOn", "QueryReplyOn", "ReceivedOn", "Comments", "Land", "Coordinates", "ExtentAcres", "RoadWidth", "DealType", "Product", "LandHead"];
    private static Dictionary<string, string> Snap(PricingRequest r) => Watched.ToDictionary(k => k, k => Convert.ToString(typeof(PricingRequest).GetProperty(k)!.GetValue(r), CultureInfo.InvariantCulture) ?? "");

    private async Task<string> NextId() => $"PRQ-{await Db.Next("pricing_number"):00000}";

    /// <summary>A new parcel for pricing, or a change to one.</summary>
    [HttpPost("pricing-desk")]
    public async Task<IActionResult> Save([FromBody] JsonElement body)
    {
        if (Db.Tenant is null) return Fail(403, "Choose an organization first");
        var id = Txt(body, "id", 20);
        var r = id.Length > 0 ? await Db.PricingRequests.FirstOrDefaultAsync(x => x.Id == id) : null;
        if (id.Length > 0 && r is null) return Fail(404, "Request not found");
        var isNew = r is null;
        r ??= new PricingRequest();
        var before = Snap(r);
        if (Read(body, r, false, await Map()) is { Length: > 0 } error) return Fail(400, error);
        var now = DateTime.UtcNow; string action, detail;
        if (isNew)
        {
            (r.Id, r.Source, r.CreatedBy, r.CreatedAt, r.EditedAt) = (await NextId(), "Entered", Actor, now, now);
            // A pricing evaluation belongs to an opportunity: the one named, or a new one for this land.
            var named = Txt(body, "opportunityId", 20);
            if (named.Length > 0 && !await Db.Opportunities.AnyAsync(o => o.Id == named)) return Fail(400, "Choose an opportunity from the list");
            r.OpportunityId = named.Length > 0 ? named : (await OpportunitiesController.ForRequest(Db, r, Actor)).Id;
            Db.PricingRequests.Add(r);
            (action, detail) = ("Parcel received for pricing", r.Land);
        }
        else
        {
            var after = Snap(r); var changed = Watched.Where(k => before[k] != after[k]).ToList();
            if (changed.Count == 0) return Ok(Out(r, await Holidays(), await Map()));
            action = before["Recommendation"] != after["Recommendation"] ? $"Recommendation: {(r.Recommendation.Length > 0 ? r.Recommendation : "none")}" : changed.Contains("Evaluator") ? "Evaluator assigned" : "Request updated";
            detail = string.Join(" · ", changed.Select(k => $"{char.ToLowerInvariant(k[0])}{k[1..]}: {before[k]} → {after[k]}"));
            r.EditedAt = now;
        }
        Db.PricingLogs.Add(new PricingLog { RequestId = r.Id, At = now, Actor = Actor, Action = action, Detail = detail.Length > 500 ? detail[..500] : detail });
        try { await Db.SaveChangesAsync(); }
        catch (DbUpdateConcurrencyException) { return Fail(409, "Someone else changed this request. Reload and try again."); }
        return isNew ? Created201(Out(r, await Holidays(), await Map())) : Ok(Out(r, await Holidays(), await Map()));
    }

    /// <summary>The team's workbook brought in: unchanged rows left, untouched rows updated, rows changed here reported as conflicts.</summary>
    /// <summary>The parcels a request covered: parcels of its opportunity in the land register.</summary>
    [HttpPost("pricing-desk/{id}/parcels")]
    public async Task<IActionResult> Parcels(string id, [FromBody] JsonElement body)
    {
        if (await Db.PricingRequests.FirstOrDefaultAsync(r => r.Id == id) is not { } r) return Fail(404, "Request not found");
        var ids = body.ValueKind == JsonValueKind.Object && body.TryGetProperty("parcelIds", out var a) && a.ValueKind == JsonValueKind.Array
            ? a.EnumerateArray().Where(x => x.ValueKind == JsonValueKind.String).Select(x => Clean(x.GetString(), 20)).Where(x => x.Length > 0).Distinct().ToList() : [];
        var opp = r.OpportunityId ?? "";
        if (await Db.LandParcels.AsNoTracking().CountAsync(p => ids.Contains(p.Id) && p.OpportunityId == opp) != ids.Count) return Fail(400, "Choose parcels of this request's opportunity");
        var before = r.ParcelIds;
        if (before.Order(StringComparer.Ordinal).SequenceEqual(ids.Order(StringComparer.Ordinal))) return Ok(new { parcelIds = before });
        r.ParcelIds = ids;
        Log(r, "Parcels priced", $"{(before.Count > 0 ? string.Join(", ", before) : "none")} → {(ids.Count > 0 ? string.Join(", ", ids) : "none")}");
        await Db.SaveChangesAsync();
        return Ok(new { parcelIds = ids });
    }

    /// <summary>A query raised by the pricing team (rules in PricingRules.RaiseQuery).</summary>
    [HttpPost("pricing-desk/{id}/queries")]
    public async Task<IActionResult> RaiseQuery(string id, [FromBody] JsonElement body)
    {
        if (await Db.PricingRequests.FirstOrDefaultAsync(r => r.Id == id) is not { } r) return Fail(404, "Request not found");
        if (PricingRules.RaiseQuery(r, Txt(body, "question", 1000), Actor, Clock.Day) is { Length: > 0 } error) return Fail(400, error);
        r.EditedAt = DateTime.UtcNow;
        Log(r, "Query raised", QueriesOf(r)[^1].Question);
        await Db.SaveChangesAsync();
        return StatusCode(201, Out(r, await Holidays(), await Map()));
    }

    /// <summary>The land head's answer to the open query (rules in PricingRules.AnswerQuery).</summary>
    [HttpPost("pricing-desk/{id}/queries/answer")]
    public async Task<IActionResult> AnswerQuery(string id, [FromBody] JsonElement body)
    {
        if (await Db.PricingRequests.FirstOrDefaultAsync(r => r.Id == id) is not { } r) return Fail(404, "Request not found");
        if (PricingRules.AnswerQuery(r, Txt(body, "answer", 1000), Actor, Clock.Day) is { Length: > 0 } error) return Fail(400, error);
        r.EditedAt = DateTime.UtcNow;
        Log(r, "Query answered", QueriesOf(r).Last(x => x.AnsweredOn == r.QueryReplyOn).Answer);
        await Db.SaveChangesAsync();
        return Ok(Out(r, await Holidays(), await Map()));
    }

    private void Log(PricingRequest r, string action, string detail) =>
        Db.PricingLogs.Add(new PricingLog { RequestId = r.Id, At = DateTime.UtcNow, Actor = Actor, Action = action, Detail = detail.Length > 500 ? detail[..500] : detail });

    [HttpPost("pricing-desk/import")]
    [Authorize(Roles = Roles.Administrator)]
    [RequestSizeLimit(16 * 1024 * 1024)]
    public async Task<IActionResult> Import([FromBody] JsonElement body)
    {
        if (Db.Tenant is null) return Fail(403, "Choose an organization first");
        int added = 0, updated = 0, unchanged = 0, withProblems = 0, holidaysAdded = 0; List<string> conflicts = [], refused = [];
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock("pricing-import");
        if (body.TryGetProperty("holidays", out var hs) && hs.ValueKind == JsonValueKind.Array)
        {
            var have = await Holidays();
            foreach (var h in hs.EnumerateArray())
            {
                var day = Txt(h, "day", 10);
                if (RealDay(day) && have.Add(day)) { Db.Holidays.Add(new Holiday { Day = day, Name = Txt(h, "name", 100) is { Length: > 0 } n ? n : "Holiday" }); holidaysAdded++; }
            }
        }
        var known = await Db.PricingRequests.Where(r => r.ImportKey != "").ToDictionaryAsync(r => r.ImportKey);
        var map = await Map();
        var now = DateTime.UtcNow;
        var rows = body.TryGetProperty("items", out var list) && list.ValueKind == JsonValueKind.Array ? list.EnumerateArray().Take(5000).ToList() : [];
        foreach (var row in rows)
        {
            var key = Txt(row, "importKey", 100); var sig = row.GetRawText();
            if (key.Length == 0) { refused.Add($"{Txt(row, "land")}: no import key"); continue; }
            var was = known.GetValueOrDefault(key);
            if (was is not null && was.ImportSig == sig) { unchanged++; continue; }
            if (was is not null && was.EditedAt is { } edited && edited > (was.ImportedAt ?? DateTime.MinValue)) { conflicts.Add($"{was.Id} {was.Land}: changed here since the last import; the workbook row was not applied"); continue; }
            var r = was ?? new PricingRequest();
            if (Read(row, r, true, map) is { Length: > 0 } error) { refused.Add($"{key} {Txt(row, "land")}: {error}"); if (was is not null) Db.Entry(was).Reload(); continue; }
            (r.ImportKey, r.ImportSig, r.ImportedAt, r.Source) = (key, sig, now, Txt(row, "source", 120) is { Length: > 0 } s ? s : "Imported");
            r.Raw = row.TryGetProperty("raw", out var raw) && raw.ValueKind == JsonValueKind.Object ? raw.GetRawText() : "{}";
            if (was is null) { (r.Id, r.CreatedBy, r.CreatedAt) = (await NextId(), "Import", now); r.OpportunityId = (await OpportunitiesController.ForRequest(Db, r, "Import")).Id; Db.PricingRequests.Add(r); known[key] = r; added++; } else updated++;
            if (r.Problems.Count > 0) withProblems++;
            Db.PricingLogs.Add(new PricingLog { RequestId = r.Id, At = now, Actor = "Import", Action = was is null ? "Imported from the workbook" : "Updated from the workbook", Detail = string.Join("; ", r.Problems) is var d && d.Length > 500 ? d[..500] : string.Join("; ", r.Problems) });
        }
        // The batch is kept: when, by whom, from which file, and what happened to every row.
        var summary = new { added, updated, unchanged, conflicts, refused, withProblems, holidaysAdded };
        var batch = new PricingImport { Id = $"IMP-{await Db.Next("pricing_import_number"):0000}", At = now, By = Actor, Source = Txt(body, "source", 200) is { Length: > 0 } src ? src : "Workbook", Rows = rows.Count, Summary = JsonSerializer.Serialize(summary) };
        Db.PricingImports.Add(batch);
        await Db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new { batch = batch.Id, added, updated, unchanged, conflicts, refused, withProblems, holidaysAdded });
    }

    [HttpGet("pricing-desk/imports")]
    public async Task<IActionResult> Imports() => Ok(new
    {
        items = (await Db.PricingImports.AsNoTracking().OrderByDescending(b => b.At).ToListAsync())
            .Select(b => new Dictionary<string, object?>(JsonSerializer.Deserialize<Dictionary<string, object?>>(b.Summary) ?? []) { ["id"] = b.Id, ["at"] = b.At, ["by"] = b.By, ["source"] = b.Source, ["rows"] = b.Rows }),
    });

    /// <summary>The status mapping: every wording seen, its status, and wording not yet mapped.</summary>
    [HttpGet("pricing-desk/statuses")]
    public async Task<IActionResult> Statuses()
    {
        var map = await Map();
        var seen = (await Db.PricingRequests.AsNoTracking().Select(r => r.Recommendation).ToListAsync()).Select(Key).Where(k => k.Length > 0).GroupBy(k => k).ToDictionary(g => g.Key, g => g.Count());
        var setting = await Db.PricingSettings.AsNoTracking().FirstOrDefaultAsync(x => x.Key == "statusMap");
        return Ok(new
        {
            statuses = Outcomes,
            items = map.Keys.Concat(seen.Keys).Distinct().Order(StringComparer.Ordinal).Select(t => new { text = t, status = map.GetValueOrDefault(t, ""), seen = seen.GetValueOrDefault(t), mapped = map.ContainsKey(t) }),
            changedBy = setting?.ChangedBy ?? "", changedAt = setting?.ChangedAt,
        });
    }

    [HttpPost("pricing-desk/statuses")]
    [Authorize(Roles = Roles.Administrator)]
    public async Task<IActionResult> SaveStatuses([FromBody] JsonElement body)
    {
        if (Db.Tenant is null) return Fail(403, "Choose an organization first");
        var next = new Dictionary<string, string>();
        if (body.TryGetProperty("items", out var items) && items.ValueKind == JsonValueKind.Array)
            foreach (var it in items.EnumerateArray().Take(500))
            {
                var (t, st) = (Key(Txt(it, "text", 60)), Txt(it, "status", 40));
                if (t.Length == 0) continue;
                if (!Outcomes.Contains(st)) return Fail(400, $"Choose a status for {t}");
                next[t] = st;
            }
        var row = await Db.PricingSettings.FirstOrDefaultAsync(x => x.Key == "statusMap");
        if (row is null) Db.PricingSettings.Add(row = new PricingSetting { Key = "statusMap" });
        (row.Data, row.ChangedBy, row.ChangedAt) = (JsonSerializer.Serialize(next), Actor, DateTime.UtcNow);
        await Db.SaveChangesAsync();
        return Ok(new { ok = true });
    }
}
