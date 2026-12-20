using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record AssessmentInput(string? Kind, Dictionary<string, string?>? Values, string? FileId);

/// <summary>Valuations, comparable sales and survey results. Who may act depends on the kind of record.</summary>
public class AssessmentsController(AppDb db) : ApiControllerBase(db)
{
    private bool May(string kind) => Assessments.Kinds[kind].Roles.Split(',').Any(User.IsInRole);

    private void Log(Assessment a, string action, string comment = "") =>
        Db.Add(new AssessmentEvent { AssessmentId = a.Id, PropertyId = a.PropertyId, At = DateTime.UtcNow, Actor = Me, Action = action, Comment = comment });

    private async Task<object> View(Property p)
    {
        var items = await Db.Assessments.AsNoTracking().Where(a => a.PropertyId == p.Id).OrderByDescending(a => a.Id).ToListAsync();
        var history = await Db.AssessmentEvents.AsNoTracking().Where(h => h.PropertyId == p.Id).OrderBy(h => h.Seq).ToListAsync();
        var files = await Db.DocumentFiles.AsNoTracking().Where(f => f.PropertyId == p.Id).OrderBy(f => f.Id).ToListAsync();
        var instruments = await Db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == p.Id).ToListAsync();
        return new
        {
            kinds = Assessments.Kinds.ToDictionary(k => k.Key, k => new { title = k.Value.Title, fields = k.Value.Fields, needsDocument = k.Value.NeedsDocument, mayRecord = May(k.Key) }),
            documents = files.Where(f => f.Status is "Uploaded" or "Verified").Select(f => new { id = f.Id, name = f.Name, status = f.Status }),
            items = items.Select(a => new
            {
                record = a,
                values = a.Values(),
                document = files.Where(f => f.Id == a.FileId).Select(f => new { id = f.Id, name = f.Name, status = f.Status }).FirstOrDefault(),
                history = history.Where(h => h.AssessmentId == a.Id),
            }),
            observations = Assessments.SurveyObservations(instruments, items),
        };
    }

    [HttpGet("assessments/{id}")]
    public async Task<IActionResult> Get(string id) => await Find(id) is { } p ? Ok(await View(p)) : Fail(404, "Property not found");

    [HttpPost("assessments/{id}"), OneAtATime("property", "id")]
    public async Task<IActionResult> Record(string id, AssessmentInput input)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        var kind = Clean(input.Kind);
        if (!Assessments.Kinds.TryGetValue(kind, out var definition)) return Fail(400, "Choose the type of record");
        if (!May(kind)) return Fail(403, "You do not have permission to do this");

        var values = new Dictionary<string, string>();
        foreach (var field in definition.Fields)
        {
            var value = Clean(input.Values?.GetValueOrDefault(field.Key), field.Type == "long" ? 2000 : 200);
            if (Assessments.Check(field, value) is { } error) return Fail(400, error);
            if (value.Length > 0) values[field.Key] = value;
        }
        var fileId = Clean(input.FileId);
        if (fileId.Length > 0 && !await Db.DocumentFiles.AnyAsync(f => f.Id == fileId && f.PropertyId == p.Id && (f.Status == "Uploaded" || f.Status == "Verified")))
            return Fail(400, "Choose a current document of this property");

        var record = new Assessment
        {
            Id = $"AS-{await Db.Next("assessment_number"):0000}", PropertyId = p.Id, Kind = kind, Data = JsonSerializer.Serialize(values),
            FileId = fileId, RecordedBy = Me, RecordedAt = DateTime.UtcNow,
        };
        Db.Add(record);
        Log(record, "Recorded");
        await Db.SaveChangesAsync();
        return Created201(await View(p));
    }

    [HttpPost("assessments/{id}/{recordId}"), OneAtATime("property", "id")]
    public async Task<IActionResult> Decide(string id, string recordId, FileDecision input)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        if (await Db.Assessments.FirstOrDefaultAsync(a => a.Id == recordId && a.PropertyId == p.Id) is not { } record) return Fail(404, "Record not found");
        var comment = Clean(input.Comment, 1000);
        switch (input.Decision)
        {
            case "Verified":
                if (!May(record.Kind)) return Fail(403, "You do not have permission to do this");
                if (record.RecordedBy == Me) return Fail(400, "Someone other than the person who recorded it must verify it");
                if (record.Status != "Pending verification") return Fail(409, "This record has already been decided");
                if (Assessments.Kinds[record.Kind].NeedsDocument && !await Db.DocumentFiles.AnyAsync(f => f.Id == record.FileId && f.Status == "Verified"))
                    return Fail(409, "Link a verified document before verifying this record");
                record.VerifiedBy = Me;
                break;
            case "Withdrawn":
                if (!May(record.Kind) && record.RecordedBy != Me) return Fail(403, "You do not have permission to do this");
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
