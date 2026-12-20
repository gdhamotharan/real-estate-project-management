using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;

namespace PropIntel.Api.Controllers;

public record PattaInput(string? District, string? Taluk, string? Village, string? PattaNo, string? Reference, string? SignedBy, string? SignedOn, string? Unit, string? Source,
    List<PattaOwner?>? Owners, List<PattaLine?>? Lines);

/// <summary>
/// The Patta register of a property. A person enters the particulars from the government page or a copy; someone else verifies.
/// Nothing is fetched from the government site. Differences from the property's own particulars are pointed out, not decided.
/// </summary>
public partial class PattaController(AppDb db) : ApiControllerBase(db)
{
    static readonly string[] Units = ["Hectare - Are", "Square metre", "Square foot", "Cent", "Acre"];
    static readonly string[] LandTypes = ["Wet (Nanjai)", "Dry (Punjai)", "Natham", "Other"];
    static readonly string[] Sources = ["TN Patta page", "Scanned copy", "Manual entry"];

    // 1200, 1.5, or hectare and are written as "0 - 04.50".
    [GeneratedRegex(@"^\d+(\.\d+)?(\s*-\s*\d+(\.\d+)?)?$")] private static partial Regex Extent();
    private static string Plain(string value) => new(value.Where(char.IsLetterOrDigit).Select(char.ToLowerInvariant).ToArray());
    private bool May(string roles) => roles.Split(',').Any(User.IsInRole);
    private void Log(PattaRecord r, string action, string comment = "") =>
        Db.Add(new PattaEvent { PattaId = r.Id, PropertyId = r.PropertyId, At = DateTime.UtcNow, Actor = Me, Action = action, Comment = comment });

    /// <summary>What a person should look at: the latest Patta against the property. They may be spellings; a person decides.</summary>
    private static List<string> Differences(Property p, PattaRecord? latest)
    {
        var found = new List<string>();
        if (latest is null) return found;
        var owners = string.Join(", ", latest.Owners.Select(o => o.Name));
        if (p.Owner.Length > 0 && !latest.Owners.Any(o => Plain(o.Name ?? "").Contains(Plain(p.Owner)) || Plain(p.Owner).Contains(Plain(o.Name ?? "x"))))
            found.Add($"The Patta owner \"{owners}\" differs from the registered owner \"{p.Owner}\".");
        if (p.Village.Length > 0 && Plain(p.Village) != Plain(latest.Village)) found.Add($"The Patta village \"{latest.Village}\" differs from the property's village \"{p.Village}\".");
        var own = Plain(p.Subdivision.Length > 0 ? $"{p.Survey}/{p.Subdivision}" : p.Survey);
        var listed = latest.Lines.Select(l => Plain(string.IsNullOrEmpty(l.Subdivision) ? l.Survey ?? "" : $"{l.Survey}/{l.Subdivision}")).ToList();
        if (own.Length > 0 && !listed.Contains(own) && !(p.Subdivision.Length == 0 && latest.Lines.Any(l => Plain(l.Survey ?? "") == own)))
            found.Add($"The Patta does not list survey number {(p.Subdivision.Length > 0 ? $"{p.Survey}/{p.Subdivision}" : p.Survey)}.");
        return found;
    }

    private async Task<object> View(Property p)
    {
        var records = await Db.Pattas.AsNoTracking().Where(r => r.PropertyId == p.Id).OrderByDescending(r => r.Id).ToListAsync();
        var history = await Db.PattaEvents.AsNoTracking().Where(h => h.PropertyId == p.Id).OrderBy(h => h.Seq).ToListAsync();
        return new
        {
            mayRecord = May(Roles.UploadDocuments), mayVerify = May(Roles.CheckTitle),
            items = records.Select(r => new { record = r, owners = r.Owners, lines = r.Lines, history = history.Where(h => h.PattaId == r.Id) }),
            differences = Differences(p, records.FirstOrDefault(r => r.Status != "Withdrawn")),
        };
    }

    [HttpGet("patta/{id}")]
    public async Task<IActionResult> Get(string id) => await Find(id) is { } p ? Ok(await View(p)) : Fail(404, "Property not found");

    [HttpPost("patta/{id}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.UploadDocuments)]
    public async Task<IActionResult> Record(string id, PattaInput input)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        var (district, taluk, village, number) = (Clean(input.District), Clean(input.Taluk), Clean(input.Village), Clean(input.PattaNo, 40));
        if (district.Length == 0 || taluk.Length == 0 || village.Length == 0 || number.Length == 0) return Fail(400, "Enter the district, taluk, village and Patta number");
        if (!Units.Contains(input.Unit)) return Fail(400, "Choose the unit of extent");
        var owners = (input.Owners ?? []).Select(o => new PattaOwner(Clean(o?.Name), Clean(o?.Relation, 40), Clean(o?.Relative))).Where(o => o.Name!.Length > 0).Take(20).ToList();
        if (owners.Count == 0) return Fail(400, "Name at least one owner");
        if (input.Lines is not { Count: > 0 and <= 30 }) return Fail(400, "Enter at least one survey number");
        var lines = new List<PattaLine>();
        foreach (var l in input.Lines)
        {
            var line = new PattaLine(Clean(l?.Survey, 20), Clean(l?.Subdivision, 20), Clean(l?.LandType, 30), Clean(l?.Extent, 20), Clean(l?.Tax, 20));
            if (line.Survey!.Length == 0 || line.Extent!.Length == 0) return Fail(400, "Give the survey number and extent on every line");
            if (!Extent().IsMatch(line.Extent)) return Fail(400, "Enter the extent as a number");
            if (line.LandType!.Length > 0 && !LandTypes.Contains(line.LandType)) return Fail(400, "Choose the land type from the list");
            lines.Add(line);
        }
        if (await Db.Pattas.AnyAsync(r => r.PropertyId == p.Id && r.PattaNo == number && r.Status != "Withdrawn")) return Fail(409, "This Patta is already recorded for this property");
        var record = new PattaRecord
        {
            Id = $"PAT-{await Db.Next("patta_number"):0000}", PropertyId = p.Id, District = district, Taluk = taluk, Village = village, PattaNo = number,
            Reference = Clean(input.Reference, 80), SignedBy = Clean(input.SignedBy), SignedOn = Clean(input.SignedOn, 40), Unit = input.Unit!,
            Source = Sources.Contains(input.Source) ? input.Source! : "Manual entry", RecordedBy = Me, RecordedAt = DateTime.UtcNow,
        };
        record.Set(owners, lines);
        Db.Add(record);
        Log(record, "Recorded", record.Source);
        await Db.SaveChangesAsync();
        return Created201(await View(p));
    }

    [HttpPost("patta/{id}/{recordId}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.UploadDocuments)]
    public async Task<IActionResult> Decide(string id, string recordId, FileDecision input)
    {
        if (await Find(id) is not { } p || await Db.Pattas.FirstOrDefaultAsync(r => r.Id == recordId && r.PropertyId == id) is not { } record) return Fail(404, "Patta not found");
        var comment = Clean(input.Comment, 1000);
        switch (input.Decision)
        {
            case "Verified":
                if (!May(Roles.CheckTitle)) return Fail(403, "You do not have permission to do this");
                if (record.RecordedBy == Me) return Fail(400, "Someone other than the person who recorded it must verify it");
                if (record.Status != "Pending verification") return Fail(409, "This record has already been decided");
                record.VerifiedBy = Me;
                break;
            case "Withdrawn":
                if (!May(Roles.CheckTitle) && record.RecordedBy != Me) return Fail(403, "You do not have permission to do this");
                if (record.Status == "Withdrawn") return Fail(409, "This record has already been decided");
                if (comment.Length == 0) return Fail(400, "Give the reason");
                break;
            default: return Fail(400, "Unknown action");
        }
        record.Status = input.Decision;
        Log(record, input.Decision, comment);
        await Db.SaveChangesAsync();
        return Ok(await View(p));
    }
}
