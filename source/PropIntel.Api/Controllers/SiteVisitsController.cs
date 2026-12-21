using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;
using static PropIntel.Api.Services.SiteVisitRules;

namespace PropIntel.Api.Controllers;

/// <summary>
/// Site visits of lands (Services/SiteVisitRules.cs). Anyone of the organization sees a land's visits; anyone named
/// assigns one or records its outcome; only an administrator imports the tracker's visit sheets. The mock API has the
/// same routes in portal-react/server/siteVisitRoutes.js.
/// </summary>
public class SiteVisitsController(AppDb db) : ApiControllerBase(db)
{
    private string Actor => Me.Length > 0 ? Me : "Administrator";
    public sealed record ImportRow(string? Sheet, string? Row, string? Land, string? Extent, string? Team, string? Status, string? Flag, string? Comments);
    public sealed record ImportInput(List<ImportRow>? Items);

    private static object Out(SiteVisit v) => new
    {
        id = v.Id, opportunityId = v.OpportunityId, pricingRequestId = v.PricingRequestId, assignee = v.Assignee, plannedOn = v.PlannedOn, note = v.Note, status = v.Status, visitedOn = v.VisitedOn,
        comments = v.Comments, reason = v.Reason, critical = v.Critical, criticalNote = v.CriticalNote, source = v.Source, importKey = v.ImportKey, createdBy = v.CreatedBy, createdAt = v.CreatedAt,
        history = HistoryOf(v).Select(h => new { at = h.At, by = h.By, text = h.Text }),
    };
    private void LandLog(string opportunityId, string action, string detail) =>
        Db.OpportunityLogs.Add(new OpportunityLog { OpportunityId = opportunityId, At = DateTime.UtcNow, Actor = Actor, Action = action, Detail = detail.Length > 500 ? detail[..500] : detail });

    [HttpGet("opportunities/{id}/visits")]
    public async Task<IActionResult> List(string id)
    {
        if (!await Db.Opportunities.AnyAsync(o => o.Id == id)) return Fail(404, "Opportunity not found");
        var items = (await Db.SiteVisits.AsNoTracking().Where(v => v.OpportunityId == id).ToListAsync()).OrderByDescending(v => v.Id, StringComparer.Ordinal).Select(Out).ToList();
        // Who can be sent: the pricing team (evaluators) and the team members visits were given to.
        var people = (await Db.PricingRequests.AsNoTracking().Select(r => r.Evaluator).Distinct().ToListAsync())
            .Concat(await Db.SiteVisits.AsNoTracking().Select(v => v.Assignee).Distinct().ToListAsync()).Where(x => x.Length > 0).Distinct().Order(StringComparer.Ordinal).ToList();
        return Ok(new { items, states = States, people });
    }

    [HttpPost("opportunities/{id}/visits")]
    public async Task<IActionResult> Assign(string id, Input input)
    {
        if (!await Db.Opportunities.AnyAsync(o => o.Id == id)) return Fail(404, "Opportunity not found");
        var v = new SiteVisit { OpportunityId = id, Source = "Entered", CreatedBy = Actor, CreatedAt = DateTime.UtcNow };
        if (SiteVisitRules.Assign(v, input, Clock.Day) is { Length: > 0 } error) return Fail(400, error);
        if (v.PricingRequestId.Length > 0 && !await Db.PricingRequests.AnyAsync(r => r.Id == v.PricingRequestId && r.OpportunityId == id)) return Fail(400, "Choose a pricing request of this land");
        v.Id = $"SV-{await Db.Next("site_visit_number"):00000}";
        Add(v, Actor, [$"Assigned to {v.Assignee}{(v.PlannedOn.Length > 0 ? $" for {v.PlannedOn}" : "")}"]);
        Db.SiteVisits.Add(v);
        LandLog(id, "Site visit assigned", $"{v.Id} · {v.Assignee}");
        await Db.SaveChangesAsync();
        return StatusCode(201, Out(v));
    }

    // The tracker's visit sheets ("21.11. Visits", "1"): each row matched to a land by name (and extent when names
    // repeat); a row seen before is skipped; rows without a match are reported, never dropped silently.
    [HttpPost("site-visits/import")]
    [Authorize(Roles = Roles.Administrator)]
    public async Task<IActionResult> Import(ImportInput input)
    {
        var lands = await Db.Opportunities.AsNoTracking().ToListAsync();
        var seen = (await Db.SiteVisits.AsNoTracking().Where(v => v.ImportKey != "").Select(v => v.ImportKey).ToListAsync()).ToHashSet();
        int added = 0, unchanged = 0;
        var unmatched = new List<object>();
        foreach (var row in (input.Items ?? []).Take(5000))
        {
            var key = $"{row.Sheet}#{row.Row}";
            if (!seen.Add(key)) { unchanged++; continue; }
            if (Match(row.Land, row.Extent, lands) is not { } o) { unmatched.Add(new { sheet = row.Sheet, row = row.Row, land = row.Land }); continue; }
            var visited = string.Equals((row.Status ?? "").Trim(), "Visited", StringComparison.OrdinalIgnoreCase);
            var critical = (row.Flag ?? "").Contains("critical", StringComparison.OrdinalIgnoreCase);
            var comments = (row.Comments ?? "").Trim();
            var v = new SiteVisit
            {
                Id = $"SV-{await Db.Next("site_visit_number"):00000}", OpportunityId = o.Id, Assignee = (row.Team ?? "").Trim() is { Length: > 0 } t ? t : "Not recorded", Status = visited ? "Visited" : "Not visited",
                Comments = visited ? comments : "", Reason = visited ? "" : comments.Length > 0 ? comments : "Recorded as not visited in the tracker", Critical = critical, CriticalNote = critical ? "Marked CRITICAL in the tracker" : "",
                Source = $"Imported from the tracker, sheet {row.Sheet} row {row.Row}", ImportKey = key, CreatedBy = "Import", CreatedAt = DateTime.UtcNow,
            };
            Add(v, "Import", [$"From the tracker: {((row.Status ?? "").Trim() is { Length: > 0 } st ? st : "no status")}{(critical ? ", CRITICAL" : "")}"]);
            Db.SiteVisits.Add(v); added++;
        }
        await Db.SaveChangesAsync();
        return Ok(new { added, unchanged, unmatched });
    }

    [HttpPost("site-visits/{vid}")]
    public async Task<IActionResult> Change(string vid, Input input)
    {
        if (await Db.SiteVisits.FirstOrDefaultAsync(v => v.Id == vid) is not { } v) return Fail(404, "Visit not found");
        var was = v.Status;
        var changed = new List<string>();
        if (SiteVisitRules.Change(v, input, Clock.Day, changed) is { Length: > 0 } error) return Fail(400, error);
        if (changed.Count == 0) return Ok(Out(v));
        Add(v, Actor, changed);
        LandLog(v.OpportunityId, v.Status != was ? $"Site visit {v.Status.ToLowerInvariant()}" : "Site visit changed", $"{v.Id} · {string.Join(" · ", changed)}");
        // When a visit is made, the land's pricing request records it too (the tracker's visit status).
        if (v.Status == "Visited" && was != "Visited")
        {
            var r = (await Db.PricingRequests.Where(x => x.OpportunityId == v.OpportunityId && (v.PricingRequestId == "" || x.Id == v.PricingRequestId)).ToListAsync())
                .OrderByDescending(x => x.ReceivedOn, StringComparer.Ordinal).FirstOrDefault();
            if (r is not null && r.VisitStatus != "Visited")
            {
                r.VisitStatus = "Visited";
                Db.PricingLogs.Add(new PricingLog { RequestId = r.Id, At = DateTime.UtcNow, Actor = Actor, Action = "Site visited", Detail = $"{v.Id} · {v.VisitedOn}" });
            }
        }
        await Db.SaveChangesAsync();
        return Ok(Out(v));
    }

    /// <summary>Visits waiting for the signed-in person, as items of My Work (same shape as the mock's visitWork).</summary>
    internal async Task<List<System.Text.Json.Nodes.JsonObject>> Work()
    {
        if (Me.Length == 0) return [];
        var me = Me.Trim().ToLowerInvariant();
        var mine = (await Db.SiteVisits.AsNoTracking().Where(v => v.Status == "Planned" || v.Status == "Not visited").ToListAsync()).Where(v => v.Assignee.Trim().ToLowerInvariant() == me).ToList();
        var names = await Db.Opportunities.AsNoTracking().Where(o => mine.Select(v => v.OpportunityId).Contains(o.Id)).ToDictionaryAsync(o => o.Id, o => o.Name);
        return [.. mine.Select(v => new System.Text.Json.Nodes.JsonObject
        {
            ["source"] = "visit", ["projectId"] = v.OpportunityId, ["key"] = v.Id, ["project"] = names.GetValueOrDefault(v.OpportunityId, v.OpportunityId), ["property"] = v.Critical ? "Critical" : "",
            ["step"] = v.Status == "Not visited" ? "Visit the site again" : "Visit the site", ["status"] = v.Status, ["assignee"] = v.Assignee, ["dueOn"] = v.PlannedOn, ["overdue"] = false, ["waiting"] = false, ["todo"] = "Do",
            ["link"] = $"/land/{v.OpportunityId}/visits",
        })];
    }
}
