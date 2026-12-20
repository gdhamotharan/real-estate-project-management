using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record Notes(string? Opinion, string? Assumptions, string? Limitations);
public record ReportInput(string? PropertyId, string? Template, string? Title, List<string>? Sections, List<string>? Sources, Notes? Notes, string? RevisionNotes, string? Actor);
public record ReportStep(string? Actor, string? Reviewer, string? Comment);

/// <summary>
/// Report Builder and its approval workflow.
///   Draft → In review → Approved → Finalized (→ Superseded by a later revision)
///                    ↘ Changes requested → In review
/// The names in the workflow are those of the signed-in users.
/// </summary>
public class ReportsController(AppDb db, Catalog catalog, ReportContent content, Microsoft.AspNetCore.Identity.UserManager<AppUser> users) : ApiControllerBase(db)
{
    private static readonly string[] Editable = ["Draft", "Changes requested"];
    private static bool Same(string a, string b) => string.Equals(a.Trim(), b.Trim(), StringComparison.OrdinalIgnoreCase);

    private async Task<bool> CanReview(string name)
    {
        var user = await Db.Users.FirstOrDefaultAsync(u => u.Active && u.DisplayName.ToLower() == name.ToLower());
        return user is not null && (await users.GetRolesAsync(user)).Any(r => Roles.ReviewReports.Split(',').Contains(r));
    }

    // Validates what the author chose and copies it onto the report.
    private async Task<(string? Error, Property? Property, ReportTemplate? Template)> Read(ReportInput input, Report report, string propertyId, string templateId)
    {
        if (await Find(propertyId) is not { } property) return ("Choose a registered property", null, null);
        if (catalog.FindReportTemplate(templateId) is not { } template) return ("Choose a report template", null, null);
        var known = template.Sections.Select(s => s.Id).ToList();
        var available = (await content.Load(property)).SourceNames;
        report.PropertyId = property.Id;
        report.Template = template.Id;
        report.TemplateVersion = template.Version;
        report.Title = Clean(input.Title) is { Length: > 0 } title ? title : template.Name;
        report.Sections = input.Sections is null ? known : known.Where(input.Sections.Contains).ToList();
        report.Sources = input.Sources is null ? [] : available.Where(input.Sources.Contains).ToList();
        report.Opinion = Clean(input.Notes?.Opinion, 4000);
        report.Assumptions = Clean(input.Notes?.Assumptions, 4000);
        report.Limitations = Clean(input.Notes?.Limitations, 4000);
        report.RevisionNotes = Clean(input.RevisionNotes, 1000);
        return (null, property, template);
    }

    private void Log(string reportId, string actor, string action, string comment = "") =>
        Db.Add(new ReportHistory { ReportId = reportId, At = DateTime.UtcNow, Actor = actor, Action = action, Comment = comment });

    private async Task<string> NextId() => $"PRB-{Clock.Now.Year}-{await Db.Next("report_number"):0000}";

    // While a report can be edited its content follows the records; after submission it is frozen.
    private async Task<JsonObject> View(Report r)
    {
        var property = await Find(r.PropertyId);
        var body = r.Snapshot is { } snapshot ? JsonNode.Parse(snapshot)
            : property is null ? null : await content.Build(property, catalog.FindReportTemplate(r.Template)!, r);
        var view = new JsonObject
        {
            ["id"] = r.Id, ["propertyId"] = r.PropertyId, ["template"] = r.Template, ["templateVersion"] = r.TemplateVersion, ["title"] = r.Title,
            ["sections"] = Json(r.Sections), ["sources"] = Json(r.Sources),
            ["notes"] = new JsonObject { ["opinion"] = r.Opinion, ["assumptions"] = r.Assumptions, ["limitations"] = r.Limitations },
            ["revisionNotes"] = r.RevisionNotes, ["revision"] = r.Revision, ["status"] = r.Status, ["createdBy"] = r.CreatedBy, ["createdAt"] = Time(r.CreatedAt),
        };
        if (r.SubmittedBy is not null) view["submittedBy"] = r.SubmittedBy;
        if (r.Reviewer is not null) view["reviewer"] = r.Reviewer;
        if (r.ReviewedBy is not null) view["reviewedBy"] = r.ReviewedBy;
        if (r.ReviewedAt is { } reviewed) view["reviewedAt"] = Time(reviewed);
        if (r.FinalizedAt is { } finalized) view["finalizedAt"] = Time(finalized);
        if (r.PreviousId is not null) view["previousId"] = r.PreviousId;
        view["content"] = body;
        var history = await Db.ReportHistory.AsNoTracking().Where(h => h.ReportId == r.Id).OrderBy(h => h.Seq).ToListAsync();
        view["history"] = new JsonArray(history.Select(h => (JsonNode)new JsonObject { ["reportId"] = h.ReportId, ["at"] = Time(h.At), ["actor"] = h.Actor, ["action"] = h.Action, ["comment"] = h.Comment }).ToArray());
        return view;
    }

    private static JsonArray Json(List<string> list) => new(list.Select(x => (JsonNode?)JsonValue.Create(x)).ToArray());
    private static string Time(DateTime t) => t.ToUniversalTime().ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'");

    [HttpGet("report-templates")]
    public IActionResult Templates() => Ok(catalog.ReportTemplates);

    [HttpGet("property-reports")]
    public async Task<IActionResult> List([FromQuery] string? propertyId, [FromQuery] string? status)
    {
        var (wantedProperty, wantedStatus) = (Clean(propertyId), Clean(status));
        var reports = await Db.Reports.AsNoTracking()
            .Where(r => (wantedProperty == "" || r.PropertyId == wantedProperty) && (wantedStatus == "" || r.Status == wantedStatus))
            .OrderByDescending(r => r.Id).ToListAsync();
        var names = await Db.Properties.ToDictionaryAsync(p => p.Id, p => p.Name);
        return Ok(new
        {
            items = reports.Select(r =>
            {
                var item = new JsonObject
                {
                    ["id"] = r.Id, ["propertyId"] = r.PropertyId,
                    ["propertyName"] = r.Snapshot is { } s ? (string?)JsonNode.Parse(s)!["propertyName"] : names.GetValueOrDefault(r.PropertyId, "—"),
                    ["template"] = r.Template, ["title"] = r.Title, ["revision"] = r.Revision, ["status"] = r.Status, ["createdBy"] = r.CreatedBy, ["createdAt"] = Time(r.CreatedAt),
                };
                if (r.FinalizedAt is { } finalized) item["finalizedAt"] = Time(finalized);
                return item;
            }),
            persistent = true,
        });
    }

    [HttpGet("property-reports/{id}")]
    public async Task<IActionResult> Get(string id) => await Db.Reports.FindAsync(id) is { } r ? Ok(await View(r)) : Fail(404, "Report not found");

    [HttpPost("report-preview")]
    [Authorize(Roles = Roles.PrepareReports)]
    public async Task<IActionResult> Preview(ReportInput input)
    {
        var draft = new Report();
        var (error, property, template) = await Read(input, draft, Clean(input.PropertyId), Clean(input.Template));
        if (error is not null) return Fail(400, error);
        return Ok(new { content = await content.Build(property!, template!, draft), documents = (await content.Load(property!)).SourceNames });
    }

    [HttpPost("property-reports")]
    [Authorize(Roles = Roles.PrepareReports)]
    public async Task<IActionResult> Create(ReportInput input)
    {
        var report = new Report();
        var (error, _, _) = await Read(input, report, Clean(input.PropertyId), Clean(input.Template));
        var actor = Me;
        if (error is not null) return Fail(400, error);
        report.Id = await NextId();
        (report.Revision, report.Status, report.CreatedBy, report.CreatedAt) = (1, "Draft", actor, DateTime.UtcNow);
        Db.Add(report);
        Log(report.Id, actor, "Created");
        await Db.SaveChangesAsync();
        return Created201(await View(report));
    }

    [HttpPost("property-reports/{id}"), OneAtATime("report", "id")]
    [Authorize(Roles = Roles.PrepareReports)]
    public async Task<IActionResult> Update(string id, ReportInput input)
    {
        if (await Db.Reports.FindAsync(id) is not { } report) return Fail(404, "Report not found");
        var actor = Me;
        if (!Editable.Contains(report.Status)) return Fail(409, "This report can no longer be edited");
        var (error, _, _) = await Read(input, report, report.PropertyId, report.Template);
        if (error is not null) return Fail(400, error);
        Log(report.Id, actor, "Edited");
        await Db.SaveChangesAsync();
        return Ok(await View(report));
    }

    [HttpPost("property-reports/{id}/{step}"), OneAtATime("report", "id")]
    public async Task<IActionResult> Step(string id, string step, ReportStep input)
    {
        if (await Db.Reports.FindAsync(id) is not { } report) return Fail(404, "Report not found");
        var actor = Me;
        var comment = Clean(input.Comment, 1000);
        // Preparing and deciding are different rights.
        var allowed = step is "approve" or "reject" or "finalize" ? Roles.ReviewReports : Roles.PrepareReports;
        if (!allowed.Split(',').Any(User.IsInRole)) return Fail(403, "You do not have permission to do this");

        if (step == "revise")
        {
            if (report.Status != "Finalized") return Fail(409, "Only a finalized report can be revised");
            if (comment.Length == 0) return Fail(400, "Say why a revision is needed");
            if (await Db.Reports.AnyAsync(r => r.PreviousId == report.Id)) return Fail(409, "A revision of this report already exists");
            var next = new Report
            {
                Id = await NextId(), PropertyId = report.PropertyId, Template = report.Template, TemplateVersion = report.TemplateVersion, Title = report.Title,
                Sections = [.. report.Sections], Sources = [.. report.Sources], Opinion = report.Opinion, Assumptions = report.Assumptions, Limitations = report.Limitations,
                Revision = report.Revision + 1, PreviousId = report.Id, Status = "Draft", CreatedBy = actor, CreatedAt = DateTime.UtcNow, RevisionNotes = comment,
            };
            Db.Add(next);
            Log(next.Id, actor, "Created", $"Revision of {report.Id}: {comment}");
            await Db.SaveChangesAsync();
            return Created201(await View(next));
        }

        string[]? from = step switch { "submit" => Editable, "approve" or "reject" => ["In review"], "finalize" => ["Approved"], _ => null };
        if (from is null) return Fail(404, "Unknown action");
        if (!from.Contains(report.Status)) return Fail(409, "That step is not allowed for this report's status");

        switch (step)
        {
            case "submit":
                var reviewer = Clean(input.Reviewer);
                if (reviewer.Length == 0) return Fail(400, "Choose a reviewer");
                if (Same(reviewer, actor) || Same(reviewer, report.CreatedBy)) return Fail(400, "The reviewer must be someone other than the author");
                if (!await CanReview(reviewer)) return Fail(400, "Choose a reviewer");
                if (await Find(report.PropertyId) is not { } property) return Fail(400, "Property not found");
                report.Snapshot = (await content.Build(property, catalog.FindReportTemplate(report.Template)!, report)).ToJsonString();
                (report.Status, report.Reviewer, report.SubmittedBy) = ("In review", reviewer, actor);
                Log(report.Id, actor, "Submitted for review", $"Reviewer: {reviewer}");
                break;
            case "approve":
                if (!Same(actor, report.Reviewer!)) return Fail(400, "Only the assigned reviewer can decide");
                (report.Status, report.ReviewedBy, report.ReviewedAt) = ("Approved", actor, DateTime.UtcNow);
                Log(report.Id, actor, "Approved", comment);
                break;
            case "reject":
                if (!Same(actor, report.Reviewer!)) return Fail(400, "Only the assigned reviewer can decide");
                if (comment.Length == 0) return Fail(400, "Say what needs to change");
                (report.Status, report.Snapshot) = ("Changes requested", null);
                Log(report.Id, actor, "Changes requested", comment);
                break;
            case "finalize":
                (report.Status, report.FinalizedAt) = ("Finalized", DateTime.UtcNow);
                Log(report.Id, actor, "Finalized");
                if (report.PreviousId is { } previous && await Db.Reports.FindAsync(previous) is { } old)
                {
                    old.Status = "Superseded";
                    Log(old.Id, actor, "Superseded", $"Replaced by {report.Id}");
                }
                break;
        }
        // One SaveChanges is one transaction: the report and its history are saved together.
        await Db.SaveChangesAsync();
        return Ok(await View(report));
    }
}
