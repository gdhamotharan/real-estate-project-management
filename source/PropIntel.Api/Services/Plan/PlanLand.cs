using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services.Plan;

/// <summary>
/// One copy of a parcel. The land register holds what a parcel IS: name, place, extent, kharab, location, boundary,
/// adjoining parcels, status, note, and its survey numbers (number, subdivision, village, extent, kharab, legal status,
/// note) with the ownership shares recorded on them. A project's plan keeps only its own work on the parcel, linked by
/// LandParcelId: deal type, technical assessment, evaluation dates, owner deals and payments, each survey number's
/// documents checklist and subdivisions, and the parcel's plan history.
///
/// Compose fills a stored plan's registered parcels from the register for the plan code to work on; Store writes a
/// plan: the parcel facts go to the register, the plan keeps the rest. A parcel stored whole by an older version (its
/// name in the plan) is shown as stored and moved on the next save, the plan's values winning: until then the plan was
/// the one place those facts changed. The mock API has the same rules in portal-react/server/plan/landLink.js.
/// </summary>
public static class PlanLand
{
    public static (string Number, string Subdivision) Split(string? n)
    {
        var s = (n ?? "").Trim();
        var i = s.IndexOf('/');
        return i < 0 ? (s, "") : (s[..i].Trim(), s[(i + 1)..].Trim());
    }
    private static string Joined(SurveyNumber s) => s.Subdivision.Length > 0 ? $"{s.Number}/{s.Subdivision}" : s.Number;
    /// <summary>A registered parcel stored thin: its facts are in the register.</summary>
    private static bool Thin(Parcel x) => x.LandParcelId.Length > 0 && x.Name.Length == 0;
    /// <summary>A parcel whose facts still sit in the plan and belong in the register: stored whole, or not yet registered.</summary>
    public static bool NeedsMoving(Parcel x, bool landKnown) => x.LandParcelId.Length > 0 ? x.Name.Length > 0 : landKnown;

    /// <summary>Fills each thin registered parcel of the plans from the register.</summary>
    public static async Task Compose(AppDb db, IReadOnlyList<PlanDoc> plans)
    {
        var ids = plans.SelectMany(p => p.Parcels).Where(Thin).Select(x => x.LandParcelId).Distinct().ToList();
        if (ids.Count == 0) return;
        var rows = await db.LandParcels.AsNoTracking().Where(r => ids.Contains(r.Id)).ToDictionaryAsync(r => r.Id);
        var surveys = (await db.SurveyNumbers.AsNoTracking().Where(s => ids.Contains(s.ParcelId)).ToListAsync()).OrderBy(s => s.Id, StringComparer.Ordinal).ToLookup(s => s.ParcelId);
        foreach (var plan in plans)
        {
            var planIdOf = plan.Parcels.Where(x => x.LandParcelId.Length > 0).GroupBy(x => x.LandParcelId).ToDictionary(g => g.Key, g => g.First().Id);
            foreach (var x in plan.Parcels.Where(Thin))
            {
                if (!rows.TryGetValue(x.LandParcelId, out var r)) continue;
                (x.Name, x.Village, x.Taluk, x.District, x.Claimed, x.Kharab, x.Location, x.Stage, x.Note) = (r.Name, r.Village, r.Taluk, r.District, r.Claimed, r.Kharab, r.Coordinates, r.Status, r.Note);
                x.Boundary = JsonSerializer.Deserialize<List<double[]>>(string.IsNullOrWhiteSpace(r.Boundary) ? "[]" : r.Boundary) ?? [];
                x.Adjoins = [.. r.Adjoins.Where(planIdOf.ContainsKey).Select(a => planIdOf[a])];
                var extras = x.Surveys.Where(s => s.LandSurveyId.Length > 0).GroupBy(s => s.LandSurveyId).ToDictionary(g => g.Key, g => g.First());
                x.Surveys = [.. surveys[r.Id].Select(s =>
                {
                    var e = extras.GetValueOrDefault(s.Id);
                    return new Survey
                    {
                        Id = e?.Id is { Length: > 0 } id ? id : s.Id, LandSurveyId = s.Id, Number = Joined(s), Village = s.Village.Length > 0 ? s.Village : r.Village,
                        Hobli = e?.Hobli is { Length: > 0 } h ? h : r.Hobli, Taluk = e?.Taluk is { Length: > 0 } t ? t : r.Taluk, Extent = s.Extent, Kharab = s.Kharab, Legal = s.Legal, LegalNote = s.Note,
                        Documents = e?.Documents ?? [], Subdivisions = e?.Subdivisions ?? [],
                    };
                })];
            }
        }
    }

    /// <summary>
    /// Writes a plan: registers new parcels (when the land is known), puts each parcel's facts in the register, and
    /// returns the plan to store, thin. The plan given keeps its facts, so the page can be shown from it afterwards.
    /// The caller saves the changes. `opportunityId` names the land when it is not saved yet.
    /// </summary>
    public static async Task<string> Store(AppDb db, PlanDoc plan, string actor, string? opportunityId = null)
    {
        var now = DateTime.UtcNow;
        opportunityId ??= await db.Opportunities.Where(o => o.ProjectId == plan.ProjectId).Select(o => o.Id).FirstOrDefaultAsync();
        // New plan parcels are registered first, so links between parcels can be written as register ids.
        var created = new HashSet<string>();
        foreach (var x in plan.Parcels.Where(x => x.LandParcelId.Length == 0))
        {
            if (opportunityId is null) break;
            var id = $"LP-{await db.Next("land_parcel_number"):00000}";
            db.LandParcels.Add(new LandParcel { Id = id, OpportunityId = opportunityId, Name = x.Name, Status = x.Stage, PlanProjectId = plan.ProjectId, PlanParcelId = x.Id, CreatedAt = now, CreatedBy = actor });
            db.OpportunityParcels.Add(new OpportunityParcel { OpportunityId = opportunityId, ParcelId = id, From = now });
            // The owners the plan dealt with, as the register's first record of who holds the parcel.
            foreach (var w in x.Owners)
            {
                var owner = new LandOwner { Id = $"LO-{await db.Next("land_owner_number"):00000}", Name = w.Name, CreatedAt = now, CreatedBy = actor };
                db.LandOwners.Add(owner); db.OwnerShares.Add(new OwnerShare { ParcelId = id, OwnerId = owner.Id, Extent = w.Extent });
            }
            x.LandParcelId = id; created.Add(id);
        }
        await db.SaveChangesAsync();
        var landIdOf = plan.Parcels.Where(x => x.LandParcelId.Length > 0).ToDictionary(x => x.Id, x => x.LandParcelId);
        var ids = landIdOf.Values.Distinct().ToList();
        var named = plan.Parcels.SelectMany(x => x.Surveys).Where(s => s.LandSurveyId.Length > 0).Select(s => s.LandSurveyId).ToList();
        var rows = await db.LandParcels.Where(r => ids.Contains(r.Id)).ToDictionaryAsync(r => r.Id);
        var surveys = await db.SurveyNumbers.Where(s => ids.Contains(s.ParcelId) || named.Contains(s.Id)).ToListAsync();
        var kept = new HashSet<string>();
        foreach (var x in plan.Parcels)
        {
            if (!rows.TryGetValue(x.LandParcelId, out var r)) continue;
            var before = Snapshot(r, surveys);
            (r.Name, r.Village, r.Taluk, r.District, r.Claimed, r.Kharab, r.Coordinates, r.Status, r.Note) = (x.Name, x.Village, x.Taluk, x.District, x.Claimed, x.Kharab, x.Location, x.Stage, x.Note);
            r.Boundary = JsonSerializer.Serialize(x.Boundary);
            r.Adjoins = [.. x.Adjoins.Where(landIdOf.ContainsKey).Select(a => landIdOf[a])];
            r.PlanProjectId ??= plan.ProjectId;
            if (r.PlanParcelId.Length == 0) r.PlanParcelId = x.Id;
            var n = surveys.Where(s => s.Id.StartsWith(r.Id + "-S", StringComparison.Ordinal)).Select(s => int.TryParse(s.Id[(r.Id.Length + 2)..], out var k) ? k : 0).DefaultIfEmpty(0).Max();
            foreach (var s in x.Surveys)
            {
                var (number, sub) = Split(s.Number);
                // A survey number written before the register held it: the register's own record of that number, if there is one.
                var row = s.LandSurveyId.Length > 0 ? surveys.FirstOrDefault(y => y.Id == s.LandSurveyId)
                    : surveys.FirstOrDefault(y => y.ParcelId == r.Id && y.Number == number && y.Subdivision == sub && !kept.Contains(y.Id));
                if (row is null) { row = new SurveyNumber { Id = s.LandSurveyId.Length > 0 ? s.LandSurveyId : $"{r.Id}-S{++n}" }; db.SurveyNumbers.Add(row); surveys.Add(row); }
                if (row.ParcelId.Length > 0 && row.ParcelId != r.Id)
                    foreach (var share in await db.OwnerShares.Where(o => o.SurveyNumberId == row.Id).ToListAsync()) share.ParcelId = r.Id;
                (row.ParcelId, row.Number, row.Subdivision, row.Village, row.Extent, row.Kharab, row.Legal, row.Note) = (r.Id, number, sub, s.Village, s.Extent, s.Kharab, s.Legal, s.LegalNote);
                s.LandSurveyId = row.Id; kept.Add(row.Id);
            }
            var after = Snapshot(r, surveys);
            if (created.Contains(r.Id) || after != before)
                db.LandLogs.Add(new LandLog { ParcelId = r.Id, At = now, Actor = actor, Action = created.Contains(r.Id) ? "Registered from the project plan" : "Changed in the project plan", Detail = Clip($"{plan.ProjectId} · {r.Name}") });
        }
        // A survey number taken out of the plan is taken out of the register too, with its shares; the parcel's history keeps the change.
        foreach (var gone in surveys.Where(s => ids.Contains(s.ParcelId) && !kept.Contains(s.Id)).ToList())
        {
            db.OwnerShares.RemoveRange(await db.OwnerShares.Where(o => o.SurveyNumberId == gone.Id).ToListAsync());
            db.SurveyNumbers.Remove(gone);
            db.LandLogs.Add(new LandLog { ParcelId = gone.ParcelId, At = now, Actor = actor, Action = "Survey number removed in the project plan", Detail = Clip($"{plan.ProjectId} · {Joined(gone)}") });
        }
        // The plan to store: registered parcels without their facts.
        var thin = plan.Copy();
        foreach (var x in thin.Parcels.Where(x => rows.ContainsKey(x.LandParcelId)))
        {
            (x.Name, x.Village, x.Taluk, x.District, x.Claimed, x.Kharab, x.Location, x.Stage, x.Note, x.Boundary, x.Adjoins) = ("", "", "", "", 0, 0, "", "", "", [], []);
            foreach (var s in x.Surveys) (s.Number, s.Village, s.Extent, s.Kharab, s.Legal, s.LegalNote) = ("", "", 0, 0, "", "");
        }
        return JsonSerializer.Serialize(thin, PlanDoc.Json);
    }

    private static string Snapshot(LandParcel r, List<SurveyNumber> surveys) => JsonSerializer.Serialize(new
    {
        r.Name, r.Village, r.Taluk, r.District, r.Claimed, r.Kharab, r.Coordinates, r.Boundary, r.Adjoins, r.Status, r.Note,
        Surveys = surveys.Where(s => s.ParcelId == r.Id).OrderBy(s => s.Id, StringComparer.Ordinal).Select(s => new { s.Id, s.Number, s.Subdivision, s.Village, s.Extent, s.Kharab, s.Legal, s.Note }),
    });
    private static string Clip(string s) => s.Length > 500 ? s[..500] : s;
}
