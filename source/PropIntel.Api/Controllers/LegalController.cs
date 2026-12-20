using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record LegalInput(string? Kind, string? Type, string? Reference, string? Authority, string? Party, string? Amount, string? Date, string? DateTo, string? Finding, string? Notes, string? FileId);

/// <summary>Encumbrance, litigation and approval registers, and the readiness checklist built from them.</summary>
public class LegalController(AppDb db) : ApiControllerBase(db)
{
    public static readonly Dictionary<string, string[]> Types = new()
    {
        ["Encumbrance"] = ["Search with no encumbrance", "Mortgage", "Lease", "Court attachment", "Release or discharge", "Other charge"],
        ["Litigation"] = ["Search with no case found", "Civil suit", "Criminal complaint", "Acquisition proceeding", "Revenue dispute", "Other proceeding"],
        ["Approval"] = ["Building plan", "Layout approval", "Completion certificate", "Occupancy certificate", "Property tax receipt", "Other approval"],
    };
    public static readonly string[] Findings = ["Nothing adverse", "Open", "Closed"];

    private bool CanVerify => Roles.CheckTitle.Split(',').Any(User.IsInRole);

    private void Log(LegalRecord record, string action, string comment = "") =>
        Db.Add(new LegalEvent { RecordId = record.Id, PropertyId = record.PropertyId, At = DateTime.UtcNow, Actor = Me, Action = action, Comment = comment });

    private async Task<object> View(Property p)
    {
        var records = await Db.LegalRecords.AsNoTracking().Where(r => r.PropertyId == p.Id).OrderByDescending(r => r.Id).ToListAsync();
        var history = await Db.LegalEvents.AsNoTracking().Where(h => h.PropertyId == p.Id).OrderBy(h => h.Seq).ToListAsync();
        var files = await Db.DocumentFiles.AsNoTracking().Where(f => f.PropertyId == p.Id).OrderBy(f => f.Id).ToListAsync();
        var instruments = await Db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == p.Id).ToListAsync();
        var reports = await Db.Reports.AsNoTracking().Where(r => r.PropertyId == p.Id).ToListAsync();
        var readiness = Readiness.Check(p, instruments, files, records, reports);
        // Records made from a certificate of the project point to a file that is not among the property's own.
        var elsewhere = records.Select(r => r.FileId).Where(id => id.Length > 0 && files.All(f => f.Id != id)).Distinct().ToList();
        var linked = elsewhere.Count == 0 ? [] : await Db.DocumentFiles.AsNoTracking().Where(f => elsewhere.Contains(f.Id)).ToListAsync();
        return new
        {
            types = Types,
            findings = Findings,
            documents = files.Where(f => f.Status is "Uploaded" or "Verified").Select(f => new { id = f.Id, name = f.Name, status = f.Status }),
            items = records.Select(r => new
            {
                record = r,
                document = files.Concat(linked).Where(f => f.Id == r.FileId).Select(f => new { id = f.Id, name = f.Name, status = f.Status }).FirstOrDefault(),
                history = history.Where(h => h.RecordId == r.Id),
            }),
            readiness = new { items = readiness, done = readiness.Count(x => x.Done), total = readiness.Count },
        };
    }

    // Empty is allowed; anything else must be a real date that has happened.
    private static bool PastDate(string value) =>
        value.Length == 0 || (DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) && day <= Clock.Today);

    [HttpGet("legal/{id}")]
    public async Task<IActionResult> Get(string id) => await Find(id) is { } p ? Ok(await View(p)) : Fail(404, "Property not found");

    [HttpPost("legal/{id}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.RecordLegal)]
    public async Task<IActionResult> Record(string id, LegalInput input)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        var (record, error) = await Make(Db, p, input, Me);
        if (record is null) return Fail(400, error);
        await Db.SaveChangesAsync();
        return Created201(await View(p));
    }

    /// <summary>Checks a record and adds it with its history, unsaved. Typed records and those read from a certificate go through here.</summary>
    internal static async Task<(LegalRecord? Record, string Error)> Make(AppDb db, Property p, LegalInput input, string actor)
    {
        var (kind, type, date, dateTo, amountText, fileId) = (Clean(input.Kind), Clean(input.Type), Clean(input.Date, 10), Clean(input.DateTo, 10), Clean(input.Amount, 20), Clean(input.FileId));
        if (!Types.TryGetValue(kind, out var types) || !types.Contains(type)) return (null, "Choose the type of record");
        if (!Findings.Contains(input.Finding)) return (null, "Choose what was found");
        if (date.Length == 0 || !PastDate(date) || !PastDate(dateTo)) return (null, "Enter the date; it cannot be in the future");
        if (dateTo.Length > 0 && string.CompareOrdinal(dateTo, date) < 0) return (null, "The period ends before it starts");
        if (kind == "Encumbrance" && dateTo.Length == 0) return (null, "Enter the date up to which the records were searched");
        if (Clean(input.Authority).Length == 0) return (null, "Name the office, court or authority");
        decimal? amount = null;
        if (amountText.Length > 0)
        {
            if (!decimal.TryParse(amountText, NumberStyles.Number, CultureInfo.InvariantCulture, out var number) || number < 0) return (null, "The amount must be a number");
            amount = number;
        }
        // The property's own document, or a certificate of its project.
        if (fileId.Length > 0 && await DeedsController.FileFor(db, p.Id, fileId) is not { Status: "Uploaded" or "Verified" })
            return (null, "Choose a current document of this property");

        var record = new LegalRecord
        {
            Id = $"LR-{await db.Next("legal_number"):0000}", PropertyId = p.Id, Kind = kind, Type = type, Reference = Clean(input.Reference, 80),
            Authority = Clean(input.Authority), Party = Clean(input.Party), Amount = amount, Date = date, DateTo = dateTo,
            Finding = input.Finding!, Notes = Clean(input.Notes, 1000), FileId = fileId, RecordedBy = actor, RecordedAt = DateTime.UtcNow,
        };
        db.Add(record);
        db.Add(new LegalEvent { RecordId = record.Id, PropertyId = record.PropertyId, At = DateTime.UtcNow, Actor = actor, Action = "Recorded", Comment = "" });
        return (record, "");
    }

    [HttpPost("legal/{id}/{recordId}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.RecordLegal)]
    public async Task<IActionResult> Decide(string id, string recordId, FileDecision input)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        if (await Db.LegalRecords.FirstOrDefaultAsync(r => r.Id == recordId && r.PropertyId == p.Id) is not { } record) return Fail(404, "Record not found");
        var comment = Clean(input.Comment, 1000);
        switch (input.Decision)
        {
            case "Verified":
                if (!CanVerify) return Fail(403, "You do not have permission to do this");
                if (record.RecordedBy == Me) return Fail(400, "Someone other than the person who recorded it must verify it");
                if (record.Status != "Pending verification") return Fail(409, "This record has already been decided");
                // Verification means: checked against a document that has itself been checked.
                if (!await Db.DocumentFiles.AnyAsync(f => f.Id == record.FileId && f.Status == "Verified"))
                    return Fail(409, "Link a verified document before verifying this record");
                record.VerifiedBy = Me;
                break;
            case "Withdrawn":
                if (!CanVerify && record.RecordedBy != Me) return Fail(403, "You do not have permission to do this");
                if (record.Status == "Withdrawn") return Fail(409, "This record has already been decided");
                if (comment.Length == 0) return Fail(400, "Give the reason");
                break;
            default:
                return Fail(400, "Unknown action");
        }
        record.Status = input.Decision;
        Log(record, input.Decision, comment);
        await Db.SaveChangesAsync();
        return Ok(await View(p));
    }
}
