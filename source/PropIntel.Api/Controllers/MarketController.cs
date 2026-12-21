using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;
using PropIntel.Api.Services.Plan;
using static PropIntel.Api.Services.Market;

namespace PropIntel.Api.Controllers;

/// <summary>
/// Competing projects and their dated surveys, for the organization: the Market page, the parcel's pricing and the field
/// app's competitor survey. Anyone of the organization reads and adds surveys; only an administrator imports a workbook.
/// A competitor is never deleted. The mock API has the same routes in server/market.js.
/// </summary>
public class MarketController(AppDb db) : ApiControllerBase(db)
{
    private string Actor => Me.Length > 0 ? Me : "Administrator";
    internal static Competitor Read(CompetitorRecord r) => JsonSerializer.Deserialize<Competitor>(r.Data, PlanDoc.Json)!;

    private async Task<List<(CompetitorRecord Row, Competitor C)>> All() =>
        [.. (await Db.Competitors.ToListAsync()).Select(r => (r, Read(r)))];

    private async Task<string> NextId() => $"CMP-{await Db.Next("competitor_number"):0000}";

    private void Keep(CompetitorRecord row, Competitor c)
    {
        (row.Data, row.NameKey, row.UpdatedAt) = (JsonSerializer.Serialize(c, PlanDoc.Json), c.Key, DateTime.UtcNow);
    }

    /// <summary>The list: by place (near=lat,lng and radius in km), micro-market, kind, or words.</summary>
    [HttpGet("competitors")]
    public async Task<IActionResult> List(string? near, double? radius, string? q, string? market, string? type)
    {
        var place = string.IsNullOrWhiteSpace(near) ? null : Place(near);
        var from = place is null ? null : PinOf(place);
        var within = radius is > 0 ? radius.Value : 15;
        var words = Clean(q, 100).ToLowerInvariant();
        (market, type) = (Clean(market, 100), Clean(type, 40));
        var all = (await All()).Select(x => x.C).ToList();
        var items = all.Select(c => View(c, from))
            .Where(c => (words.Length == 0 || c.Text.Contains(words)) && (market.Length == 0 || c.MicroMarket == market) && (type.Length == 0 || c.Type == type) && (from is null || c.DistanceKm <= within))
            .OrderBy(c => from is null ? 0 : c.DistanceKm).ThenBy(c => from is null ? c.Name : "", StringComparer.Ordinal)
            .Select(c => c.Json).ToList();
        return Ok(new { items, markets = all.Select(c => c.MicroMarket).Where(m => m.Length > 0).Distinct().Order(StringComparer.Ordinal), productTypes = ProductTypes, stages = Stages, sources = Sources });
    }

    /// <summary>The competition report as an Excel file, in the team's workbook layout: one micro-market, or the projects around a site.</summary>
    [HttpGet("competitors/report.xlsx")]
    public async Task<IActionResult> Report(string? market, string? near, double? radius)
    {
        var place = string.IsNullOrWhiteSpace(near) ? null : Place(near);
        var from = place is null ? null : PinOf(place);
        var within = radius is > 0 ? radius.Value : 15;
        market = Clean(market, 100);
        var items = (await All()).Select(x => x.C).Select(c => (C: c, Km: View(c, from).DistanceKm))
            .Where(x => (market.Length == 0 || x.C.MicroMarket == market) && (from is null || x.Km <= within))
            .OrderBy(x => from is null ? 0 : x.Km).ThenBy(x => from is null ? x.C.Name : "", StringComparer.Ordinal).ToList();
        if (items.Count == 0) return Fail(404, "No competing project to report");
        var name = $"competition-{System.Text.RegularExpressions.Regex.Replace((market.Length > 0 ? market : from is null ? "all" : "near-site").ToLowerInvariant(), "[^a-z0-9]+", "-")}.xlsx";
        return File(Xlsx.Workbook(CompetitionReport(items)), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", name);
    }

    [HttpGet("competitors/{id}")]
    public async Task<IActionResult> One(string id) =>
        await Db.Competitors.FindAsync(id) is { } r ? Ok(View(Read(r), null).Json) : Fail(404, "Competitor not found");

    [HttpPost("competitors")]
    public async Task<IActionResult> Save([FromBody] JsonElement body)
    {
        if (Db.Tenant is null) return Fail(403, "Choose an organization first");
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock("competitors");
        var id = Text(body, "id", 20);
        var row = id.Length > 0 ? await Db.Competitors.FindAsync(id) : null;
        if (id.Length > 0 && row is null) return Fail(404, "Competitor not found");
        var (c, error) = ReadCompetitor(body, row is null ? null : Read(row));
        if (c is null) return Fail(400, error);
        // The same project is not entered twice: same name in the same micro-market.
        if (await Db.Competitors.AnyAsync(x => x.NameKey == c.Key && x.Id != c.Id)) return Fail(409, "This project is already in the list for that micro-market");
        if (row is null)
        {
            (c.Id, c.CreatedBy, c.CreatedAt) = (await NextId(), Actor, DateTime.UtcNow.ToString("o"));
            row = new CompetitorRecord { Id = c.Id };
            Db.Competitors.Add(row);
        }
        Keep(row, c);
        await Db.SaveChangesAsync();
        await tx.CommitAsync();
        var shown = View(c, null).Json;
        return id.Length > 0 ? Ok(shown) : Created201(shown);
    }

    [HttpPost("competitors/{id}/surveys")]
    public async Task<IActionResult> AddSurvey(string id, [FromBody] JsonElement body)
    {
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock($"competitor:{id}");
        if (await Db.Competitors.FindAsync(id) is not { } row) return Fail(404, "Competitor not found");
        var c = Read(row);
        var (survey, error) = ReadSurvey(body, Actor);
        if (survey is null) return Fail(400, error);
        // Sent twice from a phone: the same survey, not two.
        var key = Text(body, "key", 60);
        if (key.Length > 0 && c.Surveys.Any(s => s.Key == key)) return Ok(View(c, null).Json);
        (survey.Id, survey.Key) = ($"SRV-{c.Surveys.Count + 1}", key);
        c.Surveys.Add(survey);
        Keep(row, c);
        await Db.SaveChangesAsync();
        await tx.CommitAsync();
        return Created201(View(c, null).Json);
    }

    /// <summary>Many at once, for bringing in an existing workbook. A project already listed gets the surveys.</summary>
    [HttpPost("competitors/import")]
    [Authorize(Roles = Roles.Administrator)]
    [RequestSizeLimit(8 * 1024 * 1024)]
    public async Task<IActionResult> Import([FromBody] JsonElement body)
    {
        if (Db.Tenant is null) return Fail(403, "Choose an organization first");
        var rows = body.ValueKind == JsonValueKind.Object && body.TryGetProperty("items", out var list) && list.ValueKind == JsonValueKind.Array ? list.EnumerateArray().Take(2000).ToList() : [];
        int added = 0, surveys = 0, filled = 0; var skipped = new List<string>();
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock("competitors");
        var known = (await All()).ToDictionary(x => x.C.Key, x => (x.Row, x.C));
        foreach (var item in rows)
        {
            var (read, error) = ReadCompetitor(item, null);
            if (read is null) { skipped.Add($"{(Text(item, "name") is { Length: > 0 } n ? n : "?")}: {error}"); continue; }
            if (!known.TryGetValue(read.Key, out var entry))
            {
                (read.Id, read.CreatedBy, read.CreatedAt) = (await NextId(), "Import", DateTime.UtcNow.ToString("o"));
                entry = (new CompetitorRecord { Id = read.Id }, read);
                Db.Competitors.Add(entry.Row); known[read.Key] = entry; added++;
            }
            var c = entry.C;
            if (item.TryGetProperty("surveys", out var given) && given.ValueKind == JsonValueKind.Array)
                foreach (var s in given.EnumerateArray())
                {
                    var o = System.Text.Json.Nodes.JsonNode.Parse(s.GetRawText()) as System.Text.Json.Nodes.JsonObject ?? [];
                    o["source"] = "Imported";
                    var (survey, bad) = ReadSurvey(JsonSerializer.SerializeToElement(o), "Import");
                    if (survey is null) { skipped.Add($"{c.Name} {Text(s, "on")}: {bad}"); continue; }
                    // Seen before: only a GST amount the earlier import did not have is added to it.
                    if (c.Surveys.FirstOrDefault(x => x.On == survey.On && x.QuotedPrice == survey.QuotedPrice && x.SoldUnits == survey.SoldUnits) is { } same)
                    {
                        if (same.GstAmount is null && survey.GstAmount is not null) { same.GstAmount = survey.GstAmount; filled++; }
                        continue;
                    }
                    survey.Id = $"SRV-{c.Surveys.Count + 1}"; c.Surveys.Add(survey); surveys++;
                }
            Keep(entry.Row, c);
        }
        await Db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new { added, surveys, filled, skipped });
    }
}
