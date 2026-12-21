using System.Globalization;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record NewRequest(string? PropertyId, string? Service);
public record PartnerInput(string? Name, string? Segment, string? Contact, string? Status);
public record Refusal(string? Reason);

/// <summary>Dashboard, requests, partners, report centre and administration.</summary>
public class WorkspaceController(AppDb db, Records records, WorkView work) : ApiControllerBase(db)
{
    // The services offered come from the configuration.
    private Task<List<string>> Offered(params string[] categories) =>
        Db.Services.Where(s => s.Active && categories.Contains(s.Category)).OrderBy(s => s.Category == "Patta" ? 0 : s.Category == "Deed drafting" ? 1 : 2).ThenBy(s => s.Id).Select(s => s.Name).ToListAsync();

    [HttpGet("verification-services")]
    public async Task<IActionResult> VerificationServices() => Ok(await Offered("Verification"));
    private static object[] Stat(string label, object value, string foot, string icon) => [label, value, foot, icon];

    /// <summary>Where things stand: the organization's properties, and the steps of the projects this person may open.</summary>
    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard()
    {
        var all = await work.Live(await Db.Properties.AsNoTracking().OrderByDescending(p => p.Id).ToListAsync());
        var seen = await work.Seen(Viewer);
        return Ok(new
        {
            stats = new[]
            {
                Stat("Registered Properties", all.Count, "Records on file", "⌂"),
                Stat("Properties in work", all.Count(p => p.Status is "In progress" or "On hold" or "Delayed"), "By the steps of their projects", "◷"),
                Stat("Overdue steps", seen.SelectMany(p => p.Steps).Count(s => StatusRules.Overdue(s, Clock.Day)), "Due date has passed", "⚠"),
                Stat("Reports Completed", await Db.Reports.CountAsync(r => r.Status == "Finalized"), "Finalized reports", "✓"),
            },
            recent = all.Take(3),
            properties = StatusRules.PropertyStates.Select(x => new object[] { x, all.Count(p => p.Status == x) }),
            steps = WorkView.ByStatus(seen),
            activity = await work.Activity(seen, null, 12),
            land = OpportunityRules.LandByStage([.. (await Db.Opportunities.AsNoTracking().Select(o => new { o.Status, o.ExtentAcres }).ToListAsync()).Select(o => (o.Status, (double?)o.ExtentAcres))]),
        });
    }

    // ---- Requests, and the projects they start ----
    private async Task<List<T>> Shown<T>(List<T> rows) where T : RequestRow => await WithPropertyName(await work.Linked(rows, Viewer));

    // Days promised for the service, if the administrator has set them.
    private async Task<string> Due(string service) =>
        (await Db.Services.Where(s => s.Name == service).Select(s => s.TurnaroundDays).FirstOrDefaultAsync()) is { } days ? Clock.Now.AddDays(days).ToString("dd MMM yyyy", CultureInfo.InvariantCulture) : "—";

    [HttpGet("requests")]
    public async Task<IActionResult> Requests()
    {
        var items = await Shown(await Db.Requests.AsNoTracking().OrderByDescending(r => r.Id).ToListAsync());
        int Count(params string[] status) => items.Count(r => status.Contains(r.Status));
        return Ok(new
        {
            stats = new[] { Stat("Total requests", items.Count, "All requests", "▤"), Stat("Waiting for a decision", Count("Pending"), "Start a project or decline", "⚠"), Stat("In progress", Count("In progress", "Accepted"), "Being worked", "◷"), Stat("Completed", Count("Completed"), "Closed", "✓") },
            items,
        });
    }

    // An administrator says no, with a reason. One that has started a project is past that.
    private async Task<IActionResult> Decline<T>(IQueryable<T> rows, string id, Refusal input) where T : RequestRow
    {
        if (!Viewer.Admin) return Fail(403, "Only an administrator can do this");
        if (await rows.FirstOrDefaultAsync(r => r.Id == id) is not { } row) return Fail(404, "Request not found");
        if (row.Closed || await Db.Projects.AnyAsync(p => p.RequestId == id)) return Fail(409, "This request is no longer open");
        var reason = Clean(input.Reason);
        if (reason.Length == 0) return Fail(400, "Give the reason");
        (row.Status, row.Note) = ("Declined", reason);
        await Db.SaveChangesAsync();
        return Ok((await Shown([row]))[0]);
    }

    [HttpPost("requests/{requestId}/decline"), OneAtATime("request", "requestId")]
    public Task<IActionResult> DeclineRequest(string requestId, Refusal input) => Decline(Db.Requests, requestId, input);

    [HttpPost("service-requests/{requestId}/decline"), OneAtATime("request", "requestId")]
    public Task<IActionResult> DeclineServiceRequest(string requestId, Refusal input) => Decline(Db.ServiceRequests, requestId, input);

    [HttpPost("requests")]
    public async Task<IActionResult> CreateRequest(NewRequest input)
    {
        if (await Find(Clean(input.PropertyId)) is not { } p) return Fail(400, "Choose a registered property");
        var service = Clean(input.Service);
        if (!(await Offered("Verification")).Contains(service)) return Fail(400, "Choose a service");
        var created = new VerificationRequest
        {
            Id = $"REQ-{await Db.Next("request_number"):0000}", PropertyId = p.Id, Service = service, Assignee = "Unassigned",
            RequestedOn = Clock.Now.ToString("dd MMM yyyy", CultureInfo.InvariantCulture), DueOn = await Due(service), Status = "Pending",
        };
        Db.Add(created);
        await Db.SaveChangesAsync();
        return Created201((await work.Linked([created], Viewer))[0]);
    }

    [HttpGet("partners")]
    public async Task<IActionResult> Partners()
    {
        var rows = await Db.Partners.AsNoTracking().OrderByDescending(p => p.Id).ToListAsync();
        int Count(string status) => rows.Count(p => p.Status == status);
        return Ok(new
        {
            stats = new[] { Stat("Organizations", rows.Count, "On record", "▣"), Stat("Active", Count("Active"), "Working with us", "✓"), Stat("Onboarding", Count("Onboarding"), "Setup in progress", "◷"), Stat("Segments", rows.Select(p => p.Segment).Distinct().Count(), "Kinds of organization", "▤") },
            items = rows, segments = Segments, states = PartnerStates,
        });
    }

    // The people and firms the company works with on land. The kinds of the old property product (customer, developer,
    // valuer) are no longer offered; an organization recorded with one keeps it.
    static readonly string[] Segments = ["Broker", "Advocate", "Surveyor", "Liaison agent", "Bank", "Other"], OldSegments = ["Customer", "Valuer", "Developer"], PartnerStates = ["Active", "Onboarding", "Inactive"];

    /// <summary>Adds a customer or partner organization, or changes one. Nothing is deleted: one that is no longer worked with is Inactive.</summary>
    [HttpPost("partners"), Authorize(Roles = Roles.RegisterProperty)]
    public Task<IActionResult> AddPartner(PartnerInput input) => SavePartner(null, input);

    [HttpPost("partners/{partnerId}"), Authorize(Roles = Roles.RegisterProperty)]
    public Task<IActionResult> ChangePartner(string partnerId, PartnerInput input) => SavePartner(partnerId, input);

    private async Task<IActionResult> SavePartner(string? id, PartnerInput input)
    {
        var row = id is null ? null : await Db.Partners.FirstOrDefaultAsync(p => p.Id == id);
        if (id is not null && row is null) return Fail(404, "Organization not found");
        var name = Clean(input.Name, 150);
        if (name.Length == 0) return Fail(400, "Name the organization");
        if (!Segments.Contains(input.Segment) && !(row is not null && OldSegments.Contains(input.Segment) && row.Segment == input.Segment)) return Fail(400, "Choose what kind of organization it is");
        if (!PartnerStates.Contains(input.Status ?? "Active")) return Fail(400, "Choose a status");
        if (await Db.Partners.AnyAsync(p => p.Name.ToLower() == name.ToLower() && p.Id != (id ?? ""))) return Fail(400, "That name is already used");
        if (row is null) Db.Add(row = new Partner { Id = $"ORG-{await Db.Next("partner_number"):0000}" });
        (row.Name, row.Segment, row.Contact, row.Status) = (name, input.Segment!, Clean(input.Contact), input.Status ?? "Active");
        await Db.SaveChangesAsync();
        return id is null ? Created201(row) : Ok(row);
    }

    private sealed class ReportRow : PropertyRow { public string Title { get; set; } = ""; public string Status { get; set; } = ""; public DateTime CreatedAt { get; set; } }

    [HttpGet("reports")]
    public async Task<IActionResult> Reports()
    {
        var reports = await Db.Reports.AsNoTracking().OrderByDescending(r => r.Id).Select(r => new { r.Id, r.PropertyId, r.Title, r.Status, r.CreatedAt, r.FinalizedAt }).ToListAsync();
        var days = reports.Where(r => r.Status is "Finalized" or "Superseded" && r.FinalizedAt is not null).Select(r => (r.FinalizedAt!.Value - r.CreatedAt).TotalDays).ToList();
        var performance = await work.Approved(await work.Seen(Viewer));
        return Ok(new
        {
            stats = new[]
            {
                Stat("Reports made", reports.Count, "All revisions", "▤"), Stat("Finalized reports", days.Count, "Including replaced ones", "✓"),
                Stat("Days to finalize", days.Count > 0 ? WorkView.Tenth(days.Average()) : "—", "Average, from first draft", "◷"), Stat("Steps approved", performance.Sum(r => r.Approved), "In your projects", "☑"),
            },
            recent = await WithPropertyName(reports.Take(10).Select(r => new ReportRow { Id = r.Id, PropertyId = r.PropertyId, Title = r.Title, Status = r.Status, CreatedAt = r.CreatedAt }).ToList()),
            performance,
        });
    }

    [HttpGet("report-center")]
    public async Task<IActionResult> ReportCenter()
    {
        var reports = await Db.Reports.AsNoTracking().Select(r => r.Status).ToListAsync();
        var services = await Shown(await Db.ServiceRequests.AsNoTracking().OrderByDescending(r => r.Id).ToListAsync());
        var open = services.Count(r => !r.Closed);
        return Ok(new
        {
            stats = new[]
            {
                Stat("Finalized reports", reports.Count(s => s == "Finalized"), "Ready to issue", "▤"), Stat("Reports in work", reports.Count(s => s is "Draft" or "In review" or "Changes requested" or "Approved"), "Draft to approved", "✎"),
                Stat("Open service requests", open, "Not yet completed", "§"), Stat("Completed service requests", services.Count(r => r.Status == "Completed"), "Closed", "✓"),
            },
            services,
        });
    }

    [HttpGet("service-types")]
    public async Task<IActionResult> ServiceTypes() => Ok(await Offered("Patta", "Deed drafting", "Report"));

    [HttpPost("service-requests")]
    public async Task<IActionResult> CreateServiceRequest(NewRequest input)
    {
        if (await Find(Clean(input.PropertyId)) is not { } p) return Fail(400, "Choose a registered property");
        var service = Clean(input.Service);
        if (!(await Offered("Patta", "Deed drafting", "Report")).Contains(service)) return Fail(400, "Choose a listed service");
        var created = new ServiceRequest
        {
            Id = $"DOC-{Clock.Now.Year}-{await Db.Next("service_number"):0000}", PropertyId = p.Id, Service = service, Assignee = "Unassigned",
            Stage = "Request received", NextAction = "Provide party and transaction details", Status = "Awaiting documents",
        };
        Db.Add(created);
        await Db.SaveChangesAsync();
        return Created201((await work.Linked([created], Viewer))[0]);
    }

    [HttpGet("admin")]
    [Authorize(Roles = Roles.Administrator)]
    public async Task<IActionResult> Admin() => Ok(await records.ReferenceNode("admin"));
}
