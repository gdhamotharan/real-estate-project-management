using System.Globalization;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record NewVisit(string? PropertyId, string? Stage, string? Occupancy, string? Boundary, List<string>? Photos, string? Notes);

/// <summary>The field app shown on the Apps page.</summary>
public class FieldAppController(AppDb db, Records records) : ApiControllerBase(db)
{
    [HttpGet("field-app")]
    public async Task<IActionResult> Get()
    {
        var legal = await records.Reference("fieldLegal");
        var visits = await Db.FieldVisits.AsNoTracking().ToDictionaryAsync(v => v.PropertyId);
        var properties = await Db.Properties.AsNoTracking().OrderByDescending(p => p.Id).ToListAsync();
        var jobs = properties.Select(p =>
        {
            var visit = visits.GetValueOrDefault(p.Id);
            var record = legal[p.Id] as JsonObject ?? new JsonObject
            {
                ["checks"] = new JsonArray(new JsonArray("Encumbrance certificate", "Not received", false), new JsonArray("Patta", "Not received", false), new JsonArray("Deed match", "Not assessed", false)),
                ["guideline"] = "Not available",
                ["values"] = new JsonArray(),
            };
            var checks = record["checks"]!.AsArray();
            // Sample scoring: legal checks 60, boundary 25, photos 10.
            object? report = visit is null ? null : new
            {
                score = (int)Math.Round(checks.Count(c => (bool)c![2]!) / (double)checks.Count * 60, MidpointRounding.AwayFromZero)
                    + visit.Boundary switch { "Yes" => 25, "Unsure" => 10, _ => 0 } + Math.Min(visit.Photos.Count * 5, 10),
                values = record["values"],
            };
            return new
            {
                id = p.Id, name = p.Name, address = p.Address, owner = p.Owner, survey = p.Survey,
                state = visit is null ? "Not visited" : visit.Synced ? "Synced" : "Saved, not synced",
                checks, guideline = record["guideline"], visit, report,
            };
        }).ToList();
        return Ok(new { options = await records.ReferenceNode("fieldOptions"), jobs });
    }

    [HttpPost("field-app/visits")]
    [Authorize(Roles = Roles.FieldVisits)]
    public async Task<IActionResult> SaveVisit(NewVisit input)
    {
        if (await Find(input.PropertyId) is not { } p) return Fail(400, "Choose a registered property");
        var options = await records.Reference("fieldOptions");
        List<string> Allowed(string key) => options[key]!.AsArray().Select(x => (string)x!).ToList();
        if (!Allowed("stage").Contains(input.Stage ?? "") || !Allowed("occupancy").Contains(input.Occupancy ?? "") || !Allowed("boundary").Contains(input.Boundary ?? ""))
            return Fail(400, "Complete the visit checklist");

        var visit = await Db.FieldVisits.FindAsync(p.Id);
        if (visit is null) Db.Add(visit = new FieldVisit { PropertyId = p.Id });
        visit.Date = Clock.Now.ToString("dd MMM yyyy", CultureInfo.InvariantCulture);
        visit.Time = Clock.Now.ToString("hh:mm tt", CultureInfo.InvariantCulture);
        (visit.Stage, visit.Occupancy, visit.Boundary) = (input.Stage!, input.Occupancy!, input.Boundary!);
        visit.Photos = Allowed("photos").Where(x => input.Photos?.Contains(x) == true).ToList();
        visit.Notes = Clean(input.Notes);
        visit.Synced = false;
        await Db.SaveChangesAsync();
        return Created201(visit);
    }

    [HttpPost("field-app/sync")]
    [Authorize(Roles = Roles.FieldVisits)]
    public async Task<IActionResult> Sync() =>
        Ok(new { synced = await Db.FieldVisits.Where(v => !v.Synced).ExecuteUpdateAsync(v => v.SetProperty(x => x.Synced, true)) });
}
