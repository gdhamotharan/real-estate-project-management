using System.Globalization;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;
using PropIntel.Api.Services.Plan;
using static PropIntel.Api.Services.LandRegisterRules;

namespace PropIntel.Api.Controllers;

/// <summary>
/// The land register of opportunities (review §1, §7): parcels, survey numbers with subdivisions, owners and their
/// shares, before a project. A parcel in a project's plan is changed there; the register shows its status from the plan
/// and refuses to change it. Duplicates are refused by the organization's rules unless overridden with a reason.
/// The mock API has the same routes in server/landRegisterRoutes.js.
/// </summary>
public partial class LandRegisterController(AppDb db) : ApiControllerBase(db)
{
    private string Actor => Me.Length > 0 ? Me : "Administrator";
    private static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);
    private void Log(string parcelId, string action, string detail = "") => Db.LandLogs.Add(new LandLog { ParcelId = parcelId, At = DateTime.UtcNow, Actor = Actor, Action = action, Detail = detail.Length > 500 ? detail[..500] : detail });

    private async Task<Rules> RulesNow() =>
        await Db.LandSettings.AsNoTracking().FirstOrDefaultAsync(x => x.Key == "rules") is { } s ? JsonSerializer.Deserialize<Rules>(s.Data, Web) ?? new() : new();

    private static List<double[]> Points(string json) { try { return JsonSerializer.Deserialize<List<double[]>>(json) ?? []; } catch (JsonException) { return []; } }

    /// <summary>Register parcels with their survey numbers and owners, as the pages and the rules read them.</summary>
    private async Task<List<(LandParcel Row, Reg Reg)>> Load(Func<IQueryable<LandParcel>, IQueryable<LandParcel>>? filter = null)
    {
        var rows = await (filter ?? (q => q))(Db.LandParcels.AsNoTracking()).ToListAsync();
        var ids = rows.Select(r => r.Id).ToList();
        var surveys = await Db.SurveyNumbers.AsNoTracking().Where(s => ids.Contains(s.ParcelId)).ToListAsync();
        var shares = await Db.OwnerShares.AsNoTracking().Where(s => ids.Contains(s.ParcelId)).OrderBy(s => s.Id).ToListAsync();
        var ownerIds = shares.Select(s => s.OwnerId).Distinct().ToList();
        var owners = await Db.LandOwners.AsNoTracking().Where(o => ownerIds.Contains(o.Id)).ToDictionaryAsync(o => o.Id);
        Share ShareOf(OwnerShare s) { var o = owners.GetValueOrDefault(s.OwnerId); return new(s.OwnerId, o?.Name ?? "", o?.Relation ?? "", o?.Contact ?? "", s.Share, s.Extent); }
        return [.. rows.Select(r => (r, new Reg
        {
            Id = r.Id, OpportunityId = r.OpportunityId, Name = r.Name, Village = r.Village, Status = r.Status, Coordinates = r.Coordinates, Claimed = r.Claimed, Boundary = Points(r.Boundary), Adjoins = r.Adjoins,
            Surveys = [.. surveys.Where(s => s.ParcelId == r.Id).OrderBy(s => s.Id, StringComparer.Ordinal).Select(s => new Svy { Id = s.Id, Number = s.Number, Subdivision = s.Subdivision, Village = s.Village, Extent = s.Extent, Kharab = s.Kharab, Legal = s.Legal, Note = s.Note, Owners = [.. shares.Where(x => x.SurveyNumberId == s.Id).Select(ShareOf)] })],
            Owners = [.. shares.Where(x => x.ParcelId == r.Id && x.SurveyNumberId == null).Select(ShareOf)],
        }))];
    }

    // A parcel in a project is held once, here (Services/Plan/PlanLand.cs): what the plan changes is written to the
    // register, so nothing is read back from the plan.
    private static Task Live(List<(LandParcel Row, Reg Reg)> list) => Task.CompletedTask;

    private static object ShareOut(Share o) => new { ownerId = o.OwnerId, name = o.Name, relation = o.Relation, contact = o.Contact, share = o.Share_, extent = o.Extent };
    private static object Out(LandParcel r, Reg g, IEnumerable<OpportunityParcel> links) => new
    {
        id = r.Id, opportunityId = r.OpportunityId, name = r.Name, village = r.Village, hobli = r.Hobli, taluk = r.Taluk, district = r.District, claimed = g.Claimed, kharab = r.Kharab,
        coordinates = r.Coordinates, boundary = g.Boundary, adjoins = r.Adjoins, status = g.Status, note = r.Note, planProjectId = r.PlanProjectId ?? "", planParcelId = r.PlanParcelId, managedIn = r.PlanProjectId ?? "",
        surveys = g.Surveys.Select(s => new { id = s.Id, number = s.Number, subdivision = s.Subdivision, village = s.Village, extent = s.Extent, kharab = s.Kharab, legal = s.Legal, note = s.Note, owners = s.Owners.Select(ShareOut) }),
        owners = g.Owners.Select(ShareOut), links = links.Where(l => l.ParcelId == r.Id).OrderBy(l => l.From).Select(l => new { opportunityId = l.OpportunityId, from = l.From, to = l.To }),
    };
    private static object DupOut(Reason d) => new { parcelId = d.ParcelId, parcel = d.Parcel, opportunityId = d.OpportunityId, reason = d.Text };

    [HttpGet("opportunities/{id}/land")]
    public async Task<IActionResult> Land(string id)
    {
        await RegisterPlans();
        if (!await Db.Opportunities.AnyAsync(o => o.Id == id)) return Fail(404, "Opportunity not found");
        var list = await Load(q => q.Where(p => p.OpportunityId == id).OrderBy(p => p.Id));
        await Live(list);
        var everyone = (await Load()).Select(x => x.Reg).ToList();
        var rules = await RulesNow();
        var ids = list.Select(x => x.Row.Id).ToList();
        var links = await Db.OpportunityParcels.AsNoTracking().Where(l => ids.Contains(l.ParcelId)).ToListAsync();
        var history = (await Db.LandLogs.AsNoTracking().Where(h => ids.Contains(h.ParcelId)).OrderByDescending(h => h.Seq).ToListAsync())
            .GroupBy(h => h.ParcelId).ToDictionary(g => g.Key, g => g.Take(30).Select(h => new { at = h.At, actor = h.Actor, action = h.Action, detail = h.Detail }).ToList());
        // Each parcel with the pricing requests that named it.
        var map = await PricingController.MapOf(Db);
        var requests = await Db.PricingRequests.AsNoTracking().Where(r => r.ParcelIds.Any(x => ids.Contains(x))).OrderBy(r => r.Id).ToListAsync();
        object PricingOf(string pid) => requests.Where(r => r.ParcelIds.Contains(pid)).Select(r => new { id = r.Id, outcome = PricingRules.OutcomeOf(r.Recommendation, map), recommendation = r.Recommendation, price = r.Price, revertOn = r.RevertOn, receivedOn = r.ReceivedOn }).ToList();
        return Ok(new
        {
            parcels = list.Select(x => new Dictionary<string, object?>(JsonSerializer.SerializeToElement(Out(x.Row, x.Reg, links), Web).EnumerateObject().ToDictionary(p => p.Name, p => (object?)p.Value))
            {
                ["duplicates"] = Duplicates(x.Reg, null, everyone, rules).Select(DupOut),
                ["history"] = history.GetValueOrDefault(x.Row.Id) ?? [],
                ["pricing"] = PricingOf(x.Row.Id),
            }),
            summary = Assembly([.. list.Select(x => x.Reg)]), statuses = PlanLists.Pipeline, acquiredStates = AcquiredStates, legalStates = LegalStates, rules,
            owners = await Db.LandOwners.AsNoTracking().OrderBy(o => o.Name).Select(o => new { id = o.Id, name = o.Name, relation = o.Relation }).ToListAsync(),
        });
    }

    // ---- Reading what a page sent ----
    private static bool Has(JsonElement b, string k) => b.ValueKind == JsonValueKind.Object && b.TryGetProperty(k, out _);
    private static string T(JsonElement b, string k, int max)
    {
        if (b.ValueKind != JsonValueKind.Object || !b.TryGetProperty(k, out var v)) return "";
        var s = v.ValueKind == JsonValueKind.String ? (v.GetString() ?? "").Trim() : v.ValueKind == JsonValueKind.Number ? v.GetRawText() : "";
        return s.Length > max ? s[..max] : s;
    }
    private static double? Extent(JsonElement b, string k) { var s = T(b, k, 30); return s.Length == 0 ? 0 : double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) && double.IsFinite(d) && d >= 0 ? Math.Round(d * 100) / 100 : null; }
    private static string Why(JsonElement b) => b.ValueKind == JsonValueKind.Object && b.TryGetProperty("allowDuplicate", out var a) && a.ValueKind == JsonValueKind.True ? T(b, "reason", 300) : "";
    private ObjectResult Dup(string error, List<Reason> d) => StatusCode(409, new { error, code = "DUPLICATE", duplicates = d.Select(DupOut) });
    private static string Snapshot(LandParcel r) => JsonSerializer.Serialize(new { r.Name, r.Village, r.Hobli, r.Taluk, r.District, r.Claimed, r.Kharab, r.Coordinates, r.Boundary, r.Adjoins, r.Status, r.Note });

    [HttpPost("opportunities/{id}/parcels")]
    public async Task<IActionResult> SaveParcel(string id, [FromBody] JsonElement body)
    {
        if (!await Db.Opportunities.AnyAsync(o => o.Id == id)) return Fail(404, "Opportunity not found");
        var pid = T(body, "id", 20);
        var row = pid.Length > 0 ? await Db.LandParcels.FirstOrDefaultAsync(p => p.Id == pid && p.OpportunityId == id) : null;
        if (pid.Length > 0 && row is null) return Fail(404, "Parcel not found");
        if (row?.PlanProjectId is { } inProject) return Fail(409, $"This parcel is in project {inProject}: change it in the project's plan");
        var isNew = row is null; row ??= new LandParcel { OpportunityId = id };
        var before = Snapshot(row); var statusBefore = row.Status;
        foreach (var (k, max) in new[] { ("name", 150), ("village", 100), ("hobli", 100), ("taluk", 100), ("district", 100), ("note", 2000) })
        {
            if (!Has(body, k)) continue;
            var t = T(body, k, max);
            switch (k) { case "name": row.Name = t; break; case "village": row.Village = t; break; case "hobli": row.Hobli = t; break; case "taluk": row.Taluk = t; break; case "district": row.District = t; break; default: row.Note = t; break; }
        }
        if (row.Name.Length == 0) return Fail(400, "Name the parcel");
        foreach (var k in new[] { "claimed", "kharab" })
        {
            if (!Has(body, k)) continue;
            if (Extent(body, k) is not { } v) return Fail(400, "Enter the extent as a number");
            if (k == "claimed") row.Claimed = v; else row.Kharab = v;
        }
        if (row.Kharab > row.Claimed && row.Claimed > 0) return Fail(400, "The kharab extent is more than the parcel");
        if (Has(body, "coordinates"))
        {
            var c = T(body, "coordinates", 80);
            if (c.Length == 0) row.Coordinates = "";
            else if (Market.Place(c) is { } pl && Market.PinOf(pl) is { } at) row.Coordinates = string.Create(CultureInfo.InvariantCulture, $"{at[0]},{at[1]}");
            else return Fail(400, "Enter the coordinates as latitude, longitude");
        }
        if (Has(body, "status")) { var s = T(body, "status", 40); if (!PlanLists.Pipeline.Contains(s)) return Fail(400, "Choose the status"); row.Status = s; }
        if (body.TryGetProperty("boundary", out var bnd) && bnd.ValueKind == JsonValueKind.Array)
        {
            var pts = bnd.EnumerateArray().Where(q => q.ValueKind == JsonValueKind.Array && q.GetArrayLength() == 2).Select(q => new[] { q[0].GetDouble(), q[1].GetDouble() }).Take(500).ToList();
            if (pts.Count is > 0 and < 3) return Fail(400, "A boundary needs at least three corners");
            row.Boundary = JsonSerializer.Serialize(pts);
        }
        if (body.TryGetProperty("adjoins", out var adj) && adj.ValueKind == JsonValueKind.Array)
        {
            var want = adj.EnumerateArray().Select(x => x.GetString() ?? "").Where(x => x.Length > 0).Distinct().ToList();
            var mine = await Db.LandParcels.AsNoTracking().Where(p => p.OpportunityId == id && p.Id != row.Id).Select(p => p.Id).ToListAsync();
            if (want.Any(x => !mine.Contains(x))) return Fail(400, "An adjoining parcel must be a parcel of this opportunity");
            row.Adjoins = want;
        }
        var reg = new Reg { Id = row.Id, OpportunityId = id, Name = row.Name, Village = row.Village, Coordinates = row.Coordinates, Boundary = Points(row.Boundary) };
        var dups = Duplicates(reg, null, (await Load()).Select(x => x.Reg), await RulesNow()); var why = Why(body);
        if (dups.Count > 0 && why.Length == 0) return Dup("This parcel may already be recorded", dups);
        if (isNew)
        {
            (row.Id, row.CreatedAt, row.CreatedBy) = ($"LP-{await Db.Next("land_parcel_number"):00000}", DateTime.UtcNow, Actor);
            Db.LandParcels.Add(row); Db.OpportunityParcels.Add(new OpportunityParcel { OpportunityId = id, ParcelId = row.Id, From = row.CreatedAt });
            Log(row.Id, "Parcel recorded", row.Name + (why.Length > 0 ? $" · Not a duplicate: {why}" : ""));
        }
        else if (Snapshot(row) != before) Log(row.Id, statusBefore != row.Status ? $"Status: {statusBefore} → {row.Status}" : "Parcel changed", why.Length > 0 ? $"Not a duplicate: {why}" : "");
        await Db.SaveChangesAsync();
        var shown = (await Load(q => q.Where(p => p.Id == row.Id))).Single();
        var links = await Db.OpportunityParcels.AsNoTracking().Where(l => l.ParcelId == row.Id).ToListAsync();
        return isNew ? Created201(Out(shown.Row, shown.Reg, links)) : Ok(Out(shown.Row, shown.Reg, links));
    }

    private async Task<(LandParcel? Row, IActionResult? Error)> Editable(string pid)
    {
        if (await Db.LandParcels.FirstOrDefaultAsync(p => p.Id == pid) is not { } row) return (null, Fail(404, "Parcel not found"));
        if (row.PlanProjectId is { } inProject) return (null, Fail(409, $"This parcel is in project {inProject}: change it in the project's plan"));
        return (row, null);
    }

    [HttpPost("land-parcels/{pid}/surveys")]
    public async Task<IActionResult> SaveSurvey(string pid, [FromBody] JsonElement body)
    {
        var (row, error) = await Editable(pid); if (row is null) return error!;
        var sid = T(body, "id", 40);
        var s = sid.Length > 0 ? await Db.SurveyNumbers.FirstOrDefaultAsync(x => x.Id == sid && x.ParcelId == pid) : null;
        if (sid.Length > 0 && s is null) return Fail(404, "Survey number not found");
        var isNew = s is null; s ??= new SurveyNumber { ParcelId = pid }; var legalBefore = s.Legal;
        foreach (var (k, max) in new[] { ("number", 40), ("subdivision", 30), ("village", 100), ("note", 1000) })
        {
            if (!Has(body, k)) continue;
            var t = T(body, k, max);
            switch (k) { case "number": s.Number = t; break; case "subdivision": s.Subdivision = t; break; case "village": s.Village = t; break; default: s.Note = t; break; }
        }
        if (s.Number.Length == 0) return Fail(400, "Enter the survey number");
        foreach (var k in new[] { "extent", "kharab" })
        {
            if (!Has(body, k)) continue;
            if (Extent(body, k) is not { } v) return Fail(400, "Enter the extent as a number");
            if (k == "extent") s.Extent = v; else s.Kharab = v;
        }
        if (s.Extent <= 0) return Fail(400, "Enter the extent of the survey number");
        if (s.Kharab > s.Extent) return Fail(400, "The kharab extent is more than the survey number");
        if (Has(body, "legal")) { var l = T(body, "legal", 40); if (!LegalStates.Contains(l)) return Fail(400, "Choose the legal status"); s.Legal = l; }
        var mine = await Db.SurveyNumbers.AsNoTracking().Where(x => x.ParcelId == pid && x.Id != s.Id).ToListAsync();
        if (mine.Any(x => string.Equals(x.Number, s.Number, StringComparison.OrdinalIgnoreCase) && string.Equals(x.Subdivision, s.Subdivision, StringComparison.OrdinalIgnoreCase))) return Fail(400, "This parcel already has that survey number");
        var reg = new Reg { Id = pid, OpportunityId = row.OpportunityId, Name = row.Name, Village = row.Village };
        var dups = Duplicates(reg, new Svy { Number = s.Number, Subdivision = s.Subdivision, Village = s.Village }, (await Load()).Select(x => x.Reg), await RulesNow()); var why = Why(body);
        if (dups.Count > 0 && why.Length == 0) return Dup("This survey number may already be recorded", dups);
        if (isNew)
        {
            var n = (await Db.SurveyNumbers.AsNoTracking().Where(x => x.ParcelId == pid).Select(x => x.Id).ToListAsync()).Select(x => int.TryParse(x.Split("-S").Last(), out var i) ? i : 0).DefaultIfEmpty(0).Max();
            s.Id = $"{pid}-S{n + 1}"; Db.SurveyNumbers.Add(s);
        }
        Log(pid, isNew ? "Survey number added" : "Survey number changed", string.Join(" · ", new[] { s.Number + (s.Subdivision.Length > 0 ? "/" + s.Subdivision : ""), !isNew && legalBefore != s.Legal ? $"{legalBefore} → {s.Legal}" : "", why.Length > 0 ? $"Not a duplicate: {why}" : "" }.Where(x => x.Length > 0)));
        await Db.SaveChangesAsync();
        var outS = new { id = s.Id, number = s.Number, subdivision = s.Subdivision, village = s.Village, extent = s.Extent, kharab = s.Kharab, legal = s.Legal, note = s.Note, owners = Array.Empty<object>() };
        return isNew ? Created201(outS) : Ok(outS);
    }

    [HttpPost("land-parcels/{pid}/owners")]
    public async Task<IActionResult> AddOwner(string pid, [FromBody] JsonElement body)
    {
        var (row, error) = await Editable(pid); if (row is null) return error!;
        var (name, ownerId, surveyId) = (T(body, "name", 150), T(body, "ownerId", 20), T(body, "surveyId", 40));
        if (name.Length == 0 && ownerId.Length == 0) return Fail(400, "Name the owner");
        if (Extent(body, "extent") is not { } extent) return Fail(400, "Enter the owner's extent as a number");
        var survey = surveyId.Length > 0 ? await Db.SurveyNumbers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == surveyId && s.ParcelId == pid) : null;
        if (surveyId.Length > 0 && survey is null) return Fail(404, "Survey number not found");
        var owner = ownerId.Length > 0 ? await Db.LandOwners.FirstOrDefaultAsync(o => o.Id == ownerId) : null;
        if (ownerId.Length > 0 && owner is null) return Fail(404, "Owner not found");
        var sidFilter = survey?.Id;
        var on = await Db.OwnerShares.AsNoTracking().Where(x => x.ParcelId == pid && x.SurveyNumberId == sidFilter).ToListAsync();
        if (owner is not null && on.Any(x => x.OwnerId == owner.Id)) return Fail(400, "This owner is already on it");
        if (survey is not null && on.Sum(x => x.Extent) + extent > survey.Extent) return Fail(400, "The owners' extents add up to more than the survey number");
        if (owner is null)
        {
            owner = new LandOwner { Id = $"LO-{await Db.Next("land_owner_number"):00000}", Name = name, Relation = T(body, "relation", 150), Contact = T(body, "contact", 100), CreatedAt = DateTime.UtcNow, CreatedBy = Actor };
            Db.LandOwners.Add(owner);
        }
        var share = new OwnerShare { ParcelId = pid, SurveyNumberId = survey?.Id, OwnerId = owner.Id, Share = T(body, "share", 30), Extent = extent };
        Db.OwnerShares.Add(share);
        Log(pid, "Owner added", string.Join(" · ", new[] { owner.Name, survey is null ? "" : survey.Number + (survey.Subdivision.Length > 0 ? "/" + survey.Subdivision : ""), share.Share }.Where(x => x.Length > 0)));
        await Db.SaveChangesAsync();
        return Created201(new { ownerId = owner.Id, name = owner.Name, relation = owner.Relation, contact = owner.Contact, share = share.Share, extent = share.Extent });
    }

    [HttpPost("land-parcels/{pid}/move")]
    public async Task<IActionResult> Move(string pid, [FromBody] JsonElement body)
    {
        var (row, error) = await Editable(pid); if (row is null) return error!;
        var to = T(body, "opportunityId", 20);
        if (!await Db.Opportunities.AnyAsync(o => o.Id == to)) return Fail(400, "Choose the opportunity to move it to");
        if (to == row.OpportunityId) return Fail(400, "It is already in that opportunity");
        var now = DateTime.UtcNow; var from = row.OpportunityId;
        foreach (var l in await Db.OpportunityParcels.Where(l => l.ParcelId == pid && l.To == null).ToListAsync()) l.To = now;
        Db.OpportunityParcels.Add(new OpportunityParcel { OpportunityId = to, ParcelId = pid, From = now });
        (row.OpportunityId, row.Adjoins) = (to, []);
        Log(pid, "Moved to another opportunity", $"{from} → {to}" + (T(body, "reason", 300) is { Length: > 0 } r ? $" · {r}" : ""));
        await Db.SaveChangesAsync();
        var shown = (await Load(q => q.Where(p => p.Id == pid))).Single();
        return Ok(Out(shown.Row, shown.Reg, await Db.OpportunityParcels.AsNoTracking().Where(l => l.ParcelId == pid).ToListAsync()));
    }

    /// <summary>Every parcel of the organization with its land, to choose the parcel a survey-number record belongs to.</summary>
    /// <summary>Every landowner once, with the lands, survey numbers and extent (square feet) they hold. Contact details
    /// are restricted and are not part of the list. The mock API has the same route in server/landRegisterRoutes.js.</summary>
    [HttpGet("land-owners")]
    public async Task<IActionResult> AllOwners()
    {
        var lands = await Db.Opportunities.AsNoTracking().ToDictionaryAsync(o => o.Id, o => o.Name);
        var parcels = await Db.LandParcels.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.OpportunityId);
        var surveys = await Db.SurveyNumbers.AsNoTracking().ToDictionaryAsync(s => s.Id, s => s.Subdivision.Length > 0 ? $"{s.Number}/{s.Subdivision}" : s.Number);
        var shares = await Db.OwnerShares.AsNoTracking().OrderBy(s => s.Id).ToListAsync();
        var items = (await Db.LandOwners.AsNoTracking().ToListAsync()).Select(w =>
        {
            var mine = shares.Where(s => s.OwnerId == w.Id).ToList();
            var landIds = mine.Select(s => parcels.GetValueOrDefault(s.ParcelId, "")).Where(x => x.Length > 0).Distinct().ToList();
            return new
            {
                id = w.Id, name = w.Name, relation = w.Relation, lands = landIds.Select(l => new { id = l, name = lands.GetValueOrDefault(l, l) }).ToList(),
                surveys = mine.Where(s => s.SurveyNumberId is not null).Select(s => surveys.GetValueOrDefault(s.SurveyNumberId!, "")).Where(x => x.Length > 0).ToList(), extent = mine.Sum(s => s.Extent),
            };
        }).OrderBy(x => x.name, StringComparer.CurrentCulture).ToList();
        return Ok(new { items });
    }

    [HttpGet("land-parcels")]
    public async Task<IActionResult> AllParcels()
    {
        var names = await Db.Opportunities.AsNoTracking().ToDictionaryAsync(o => o.Id, o => o.Name);
        var items = (await Db.LandParcels.AsNoTracking().OrderBy(p => p.Id).ToListAsync())
            .Select(p => new { id = p.Id, name = p.Name, village = p.Village, opportunityId = p.OpportunityId, opportunity = names.GetValueOrDefault(p.OpportunityId, "") }).ToList();
        return Ok(new { items });
    }

    [HttpGet("land-settings")]
    public async Task<IActionResult> Settings() => Ok(new { rules = await RulesNow(), canChange = User.IsInRole(Roles.Administrator) });

    [HttpPost("land-settings")]
    [Microsoft.AspNetCore.Authorization.Authorize(Roles = Roles.Administrator)]
    public async Task<IActionResult> SaveSettings([FromBody] JsonElement body)
    {
        if (!double.TryParse(T(body, "withinMetres", 10), NumberStyles.Float, CultureInfo.InvariantCulture, out var metres) || metres < 0 || metres > 5000) return Fail(400, "The distance is from 0 to 5,000 metres");
        bool B(string k) => body.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.True;
        var rules = new Rules(B("sameSurveyNumber"), (int)Math.Round(metres), B("boundaryOverlap"));
        var row = await Db.LandSettings.FirstOrDefaultAsync(x => x.Key == "rules");
        if (row is null) Db.LandSettings.Add(row = new LandSetting { Key = "rules" });
        (row.Data, row.ChangedBy, row.ChangedAt) = (JsonSerializer.Serialize(rules, Web), Actor, DateTime.UtcNow);
        await Db.SaveChangesAsync();
        return Ok(new { rules });
    }
}
