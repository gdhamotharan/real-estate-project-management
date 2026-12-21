using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;
using static PropIntel.Api.Services.OpportunityRules;

namespace PropIntel.Api.Controllers;

/// <summary>
/// Land opportunities, the central object of acquisition (review §1). Anyone of the organization reads and records
/// them; a project is made from one, by those who may make projects, once it is approved for pursuit. Opportunities and
/// their history are never deleted. The mock API has the same routes in server/opportunityRoutes.js.
/// </summary>
public class OpportunitiesController(AppDb db, FileStore files) : ApiControllerBase(db)
{
    private string Actor => Me.Length > 0 ? Me : "Administrator";
    private void Log(string id, string action, string detail = "") => Db.OpportunityLogs.Add(new OpportunityLog { OpportunityId = id, At = DateTime.UtcNow, Actor = Actor, Action = action, Detail = detail.Length > 500 ? detail[..500] : detail });

    /// <summary>A new opportunity for a pricing request that has none (used by the pricing desk).</summary>
    public static async Task<LandOpportunity> ForRequest(AppDb db, PricingRequest r, string actor)
    {
        var o = new LandOpportunity
        {
            Id = $"OPP-{await db.Next("opportunity_number"):00000}", Name = r.Land, Coordinates = r.Coordinates, ExtentAcres = r.ExtentAcres, RoadWidth = r.RoadWidth, DealType = r.DealType,
            LandHead = r.LandHead, Status = "Pricing", IdentifiedOn = r.ReceivedOn, MadeFrom = r.Id, CreatedAt = DateTime.UtcNow, CreatedBy = actor,
        };
        db.Opportunities.Add(o);
        db.OpportunityLogs.Add(new OpportunityLog { OpportunityId = o.Id, At = o.CreatedAt, Actor = actor, Action = "Opportunity made from pricing request", Detail = r.Id });
        return o;
    }

    private static object Out(LandOpportunity o) => new
    {
        id = o.Id, name = o.Name, village = o.Village, taluk = o.Taluk, district = o.District, state = o.State, pinCode = o.PinCode, coordinates = o.Coordinates, extentAcres = o.ExtentAcres,
        roadWidth = o.RoadWidth, roadAccess = o.RoadAccess, landClassification = o.LandClassification, dealType = o.DealType, source = o.Source, landHead = o.LandHead, manager = o.Manager,
        priority = o.Priority, status = o.Status, expectedPrice = o.ExpectedPrice, identifiedOn = o.IdentifiedOn, recommendation = o.Recommendation, notes = o.Notes, projectId = o.ProjectId ?? "",
        madeFrom = o.MadeFrom, createdBy = o.CreatedBy, createdAt = o.CreatedAt,
    };

    /// <summary>The land portfolio of Reports & Analytics (OpportunityRules.LandPortfolio).</summary>
    [HttpGet("land-portfolio")]
    public async Task<IActionResult> Portfolio() => Ok(OpportunityRules.LandPortfolio(await Db.Opportunities.AsNoTracking().ToListAsync()));

    [HttpGet("opportunities")]
    public async Task<IActionResult> List(string? status, string? landHead, string? manager, string? q, string? project = null)
    {
        // Plans with parcels made before the register get registered under an opportunity of their project.
        await new LandRegisterController(Db) { ControllerContext = ControllerContext }.RegisterPlans();
        var all = await Db.Opportunities.AsNoTracking().ToListAsync();
        var words = Clean(q, 100).ToLowerInvariant();
        // `status` may name several statuses, comma-separated: the stage views of the Lands menu.
        var statuses = Clean(status, 300).Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        // `project=yes` lists lands whose acquisition project has started; `project=no` the others.
        var list = all.Where(o => (statuses.Length == 0 || statuses.Contains(o.Status)) && (project != "yes" || o.ProjectId != null) && (project != "no" || o.ProjectId == null) && (string.IsNullOrEmpty(landHead) || o.LandHead == landHead) && (string.IsNullOrEmpty(manager) || o.Manager == manager)
            && (words.Length == 0 || $"{o.Id} {o.Name} {o.Village} {o.LandHead} {o.Manager}".ToLowerInvariant().Contains(words))).OrderByDescending(o => o.Id, StringComparer.Ordinal).ToList();
        var page = list.Take(500).Select(o => o.Id).ToHashSet();
        var map = await PricingMap();
        var evals = (await Db.PricingRequests.AsNoTracking().Where(r => r.OpportunityId != null).Select(r => new { r.OpportunityId, r.ReceivedOn, r.Recommendation, r.Price }).ToListAsync())
            .Where(r => page.Contains(r.OpportunityId!)).GroupBy(r => r.OpportunityId!).ToDictionary(g => g.Key, g => (n: g.Count(), latest: g.OrderByDescending(x => x.ReceivedOn, StringComparer.Ordinal).First()));
        return Ok(new
        {
            items = list.Take(500).Select(o => { var e = evals.GetValueOrDefault(o.Id); return new Dictionary<string, object?>(JsonSerializer.SerializeToElement(Out(o)).EnumerateObject().ToDictionary(p => p.Name, p => (object?)p.Value)) { ["evaluations"] = e.n, ["latestOutcome"] = e.latest is null ? "" : PricingRules.OutcomeOf(e.latest.Recommendation, map), ["latestPrice"] = e.latest?.Price }; }),
            total = list.Count, counts = States.ToDictionary(s => s, s => all.Count(o => o.Status == s)), statuses = States, priorities = Priorities, sources = Sources,
            landHeads = all.Select(o => o.LandHead).Where(x => x.Length > 0).Distinct().Order(StringComparer.Ordinal), managers = all.Select(o => o.Manager).Where(x => x.Length > 0).Distinct().Order(StringComparer.Ordinal),
        });
    }

    private async Task<Dictionary<string, string>> PricingMap() =>
        await Db.PricingSettings.AsNoTracking().FirstOrDefaultAsync(x => x.Key == "statusMap") is { } s ? JsonSerializer.Deserialize<Dictionary<string, string>>(s.Data) ?? PricingRules.DefaultMap() : PricingRules.DefaultMap();

    [HttpGet("opportunities/{id}")]
    public async Task<IActionResult> One(string id)
    {
        var all = await Db.Opportunities.AsNoTracking().ToListAsync();
        if (all.FirstOrDefault(o => o.Id == id) is not { } o) return Fail(404, "Opportunity not found");
        // The evaluations as the pricing desk shows them, with turnaround and status worked out.
        var pricing = new PricingController(Db, files) { ControllerContext = ControllerContext };
        var evaluations = new List<object>();
        foreach (var rid in await Db.PricingRequests.AsNoTracking().Where(r => r.OpportunityId == id).OrderBy(r => r.ReceivedOn).Select(r => r.Id).ToListAsync())
            if (await pricing.One(rid) is OkObjectResult { Value: { } v }) evaluations.Add(v);
        var project = o.ProjectId is null ? null : await Db.Projects.AsNoTracking().Where(p => p.Id == o.ProjectId).Select(p => new { id = p.Id, name = p.Name }).FirstOrDefaultAsync();
        return Ok(new
        {
            opportunity = Out(o), evaluations, project, duplicates = Duplicates(o, all),
            brokers = await Db.OpportunityBrokers.AsNoTracking().Where(b => b.OpportunityId == id).OrderBy(b => b.Id).Select(b => new { id = b.Id, name = b.Name, firm = b.Firm, contact = b.Contact, terms = b.Terms, addedBy = b.AddedBy, addedOn = b.AddedOn }).ToListAsync(),
            history = await Db.OpportunityLogs.AsNoTracking().Where(h => h.OpportunityId == id).OrderByDescending(h => h.Seq).Select(h => new { at = h.At, actor = h.Actor, action = h.Action, detail = h.Detail }).ToListAsync(),
            canMakeProject = ProjectReady.Contains(o.Status) && o.ProjectId is null, statuses = States, priorities = Priorities, sources = Sources,
        });
    }

    private static readonly string[] Watched = ["Name", "Village", "Taluk", "District", "State", "PinCode", "Coordinates", "ExtentAcres", "RoadWidth", "RoadAccess", "LandClassification", "DealType", "Source", "LandHead", "Manager", "Priority", "Status", "ExpectedPrice", "IdentifiedOn", "Recommendation", "Notes"];
    private static Dictionary<string, string> Snap(LandOpportunity o) => Watched.ToDictionary(k => k, k => Convert.ToString(typeof(LandOpportunity).GetProperty(k)!.GetValue(o), System.Globalization.CultureInfo.InvariantCulture) ?? "");

    [HttpPost("opportunities")]
    public async Task<IActionResult> Save([FromBody] JsonElement body)
    {
        if (Db.Tenant is null) return Fail(403, "Choose an organization first");
        var id = body.TryGetProperty("id", out var i) && i.ValueKind == JsonValueKind.String ? i.GetString()!.Trim() : "";
        var o = id.Length > 0 ? await Db.Opportunities.FirstOrDefaultAsync(x => x.Id == id) : null;
        if (id.Length > 0 && o is null) return Fail(404, "Opportunity not found");
        var isNew = o is null; o ??= new LandOpportunity();
        var before = Snap(o);
        if (Read(body, o) is { Length: > 0 } error) return Fail(400, error);
        // A land is approved for pursuit (or taken further) only with its survey numbers on record: the acquisition project
        // has to know exactly what it is buying. Early pricing needs none; this step does.
        if (Pursued.Contains(o.Status) && (isNew || !Pursued.Contains(before["Status"])) && (isNew || !await HasSurveys(o.Id)))
            return Fail(400, "Record the land's survey numbers first: a land is approved for pursuit only with its survey numbers on record");
        if (isNew)
        {
            (o.Id, o.CreatedAt, o.CreatedBy) = ($"OPP-{await Db.Next("opportunity_number"):00000}", DateTime.UtcNow, Actor);
            Db.Opportunities.Add(o); Log(o.Id, "Opportunity recorded", o.Name);
        }
        else
        {
            var after = Snap(o); var changed = Watched.Where(k => before[k] != after[k]).ToList();
            if (changed.Count == 0) return Ok(Out(o));
            Log(o.Id, changed.Contains("Status") ? $"Status: {before["Status"]} → {after["Status"]}" : "Opportunity updated", string.Join(" · ", changed.Select(k => $"{char.ToLowerInvariant(k[0])}{k[1..]}: {before[k]} → {after[k]}")));
        }
        try { await Db.SaveChangesAsync(); }
        catch (DbUpdateConcurrencyException) { return Fail(409, "Someone else changed this opportunity. Reload and try again."); }
        // A possible duplicate is shown, never refused.
        var dups = Duplicates(o, await Db.Opportunities.AsNoTracking().ToListAsync());
        var outBody = new Dictionary<string, object?>(JsonSerializer.SerializeToElement(Out(o)).EnumerateObject().ToDictionary(p => p.Name, p => (object?)p.Value)) { ["duplicates"] = dups };
        return isNew ? Created201(outBody) : Ok(outBody);
    }

    private Task<bool> HasSurveys(string id) =>
        Db.SurveyNumbers.AsNoTracking().AnyAsync(s => Db.LandParcels.Any(p => p.Id == s.ParcelId && p.OpportunityId == id && p.Status != "Dropped"));

    [HttpPost("opportunities/{id}/brokers")]
    public async Task<IActionResult> AddBroker(string id, [FromBody] JsonElement body)
    {
        if (!await Db.Opportunities.AnyAsync(o => o.Id == id)) return Fail(404, "Opportunity not found");
        string T(string k, int max) => body.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? Clean(v.GetString(), max) : "";
        var b = new OpportunityBroker { OpportunityId = id, Name = T("name", 100), Firm = T("firm", 100), Contact = T("contact", 100), Terms = T("terms", 300), AddedBy = Actor, AddedOn = Clock.Day };
        if (b.Name.Length == 0) return Fail(400, "Name the broker");
        Db.OpportunityBrokers.Add(b); Log(id, "Broker added", b.Name);
        await Db.SaveChangesAsync();
        return Created201(new { id = b.Id, name = b.Name, firm = b.Firm, contact = b.Contact, terms = b.Terms, addedBy = b.AddedBy, addedOn = b.AddedOn });
    }

    /// <summary>A project from the opportunity once approved for pursuit, with the same checks as any new project.</summary>
    [HttpPost("opportunities/{id}/project")]
    public async Task<IActionResult> MakeProject(string id, [FromBody] JsonElement body)
    {
        await using var tx = await Db.Database.BeginTransactionAsync();
        await Db.Lock($"opportunity:{id}");
        if (await Db.Opportunities.FirstOrDefaultAsync(o => o.Id == id) is not { } o) return Fail(404, "Opportunity not found");
        if (o.ProjectId is not null) return Fail(409, "A project was already made from this opportunity");
        if (!ProjectReady.Contains(o.Status)) return Fail(409, "Approve the land for pursuit first");
        string T(string k, int max) => body.ValueKind == JsonValueKind.Object && body.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? Clean(v.GetString(), max) : "";
        var projects = new ProjectsController(Db, files) { ControllerContext = ControllerContext };
        var made = await projects.Create(new NewProject(T("name", 150) is { Length: > 0 } n ? n : $"Acquisition of {o.Name}", null, $"From land opportunity {o.Id}", T("manager", 100) is { Length: > 0 } m ? m : o.Manager, [], null, T("type", 40) is { Length: > 0 } t ? t : null));
        if (made is not ObjectResult { StatusCode: 201, Value: { } value }) return made;
        var projectId = JsonSerializer.SerializeToElement(value).GetProperty("id").GetString()!;
        o.ProjectId = projectId; Log(id, "Project made", projectId);
        await Db.SaveChangesAsync();
        // The project's plan starts from the opportunity's parcels in the land register; from then on they change there.
        var parcels = await new LandRegisterController(Db) { ControllerContext = ControllerContext }.Seed(id, o.DealType, projectId);
        await tx.CommitAsync();
        return Created201(new { projectId, parcels });
    }
}
