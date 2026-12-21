using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services.Plan;

namespace PropIntel.Api.Controllers;

/// <summary>The land register and project plans: registering parcels made in plans, and seeding a new project's plan.</summary>
public partial class LandRegisterController
{
    /// <summary>Plans with parcels made before the register: each is registered under an opportunity of its project, linked both ways.</summary>
    [NonAction]
    public async Task RegisterPlans()
    {
        var plans = await Db.Plans.AsNoTracking().Select(p => new { p.ProjectId, p.Data }).ToListAsync();
        foreach (var rec in plans)
        {
            if (!JsonSerializer.Deserialize<PlanDoc>(rec.Data, PlanDoc.Json)!.Parcels.Any(p => p.LandParcelId.Length == 0)) continue;
            await using var tx = await Db.Database.BeginTransactionAsync();
            await Db.Lock($"plan:{rec.ProjectId}");
            var row = await Db.Plans.FirstAsync(p => p.ProjectId == rec.ProjectId);
            var plan = JsonSerializer.Deserialize<PlanDoc>(row.Data, PlanDoc.Json)!;
            var fresh = plan.Parcels.Where(p => p.LandParcelId.Length == 0).ToList();
            if (fresh.Count == 0) continue;
            var o = await Db.Opportunities.FirstOrDefaultAsync(x => x.ProjectId == rec.ProjectId);
            if (o is null)
            {
                var name = await Db.Projects.Where(p => p.Id == rec.ProjectId).Select(p => p.Name).FirstAsync();
                o = new LandOpportunity { Id = $"OPP-{await Db.Next("opportunity_number"):00000}", Name = name, Source = "Other", Status = "Approved for pursuit", Notes = "Made for a project that existed before land opportunities.", ProjectId = rec.ProjectId, CreatedAt = DateTime.UtcNow, CreatedBy = "LandIntel" };
                Db.Opportunities.Add(o);
                Db.OpportunityLogs.Add(new OpportunityLog { OpportunityId = o.Id, At = DateTime.UtcNow, Actor = "LandIntel", Action = "Opportunity made for an existing project", Detail = rec.ProjectId });
            }
            foreach (var pp in fresh)
            {
                var id = $"LP-{await Db.Next("land_parcel_number"):00000}";
                Db.LandParcels.Add(new LandParcel { Id = id, OpportunityId = o.Id, Name = pp.Name, Village = pp.Village, Taluk = pp.Taluk, District = pp.District, Claimed = pp.Claimed, Coordinates = pp.Location, Boundary = JsonSerializer.Serialize(pp.Boundary), Status = pp.Stage, PlanProjectId = rec.ProjectId, PlanParcelId = pp.Id, CreatedAt = DateTime.UtcNow, CreatedBy = "LandIntel" });
                Db.OpportunityParcels.Add(new OpportunityParcel { OpportunityId = o.Id, ParcelId = id, From = DateTime.UtcNow });
                var n = 0;
                foreach (var s in pp.Surveys) Db.SurveyNumbers.Add(new SurveyNumber { Id = $"{id}-S{++n}", ParcelId = id, Number = s.Number, Village = s.Village, Extent = s.Extent, Kharab = s.Kharab, Legal = s.Legal, Note = s.LegalNote });
                foreach (var w in pp.Owners)
                {
                    var owner = new LandOwner { Id = $"LO-{await Db.Next("land_owner_number"):00000}", Name = w.Name, CreatedAt = DateTime.UtcNow, CreatedBy = "LandIntel" };
                    Db.LandOwners.Add(owner); Db.OwnerShares.Add(new OwnerShare { ParcelId = id, OwnerId = owner.Id, Extent = w.Extent });
                }
                Db.LandLogs.Add(new LandLog { ParcelId = id, At = DateTime.UtcNow, Actor = "LandIntel", Action = "Registered from the project plan", Detail = $"{rec.ProjectId} · {pp.Id}" });
                pp.LandParcelId = id;
            }
            row.Data = JsonSerializer.Serialize(plan, PlanDoc.Json);
            Db.PlanLogs.Add(new PlanLog { ProjectId = rec.ProjectId, At = DateTime.UtcNow, Actor = "LandIntel", Area = "Land", Action = "Parcels registered", Detail = $"{fresh.Count} parcels" });
            await Db.SaveChangesAsync();
            await tx.CommitAsync();
        }
    }

    /// <summary>A new project's plan gets the opportunity's parcels, with survey numbers and owners, linked both ways.</summary>
    [NonAction]
    public async Task<int> Seed(string opportunityId, string dealType, string projectId)
    {
        var list = await Load(q => q.Where(p => p.OpportunityId == opportunityId && p.PlanProjectId == null && p.Status != "Dropped").OrderBy(p => p.Id));
        if (list.Count == 0) return 0;
        await Db.Lock($"plan:{projectId}");
        var record = await Db.Plans.FirstOrDefaultAsync(p => p.ProjectId == projectId);
        var plan = record is null ? new PlanDoc { ProjectId = projectId, HandoverRules = PlanLists.HandoverRules.ToDictionary(r => r.Key, _ => true) } : JsonSerializer.Deserialize<PlanDoc>(record.Data, PlanDoc.Json)!;
        var deal = dealType.ToUpperInvariant() switch { "OR" => "Outright purchase", "JD" => "Joint development", "JV" => "Joint venture", "JD REDEVELOPMENT" => "Redevelopment", _ => PlanLists.DealTypes[0] };
        var made = new Dictionary<string, string>();
        foreach (var (row, reg) in list)
        {
            var p = new Parcel
            {
                Id = plan.NextId("PCL"), Name = row.Name, Village = row.Village, Taluk = row.Taluk, District = row.District, Stage = row.Status, DealType = deal, Claimed = row.Claimed, Kharab = row.Kharab,
                Location = row.Coordinates, Boundary = reg.Boundary, Note = row.Note, LandParcelId = row.Id, History = [new(DateTime.UtcNow.ToString("o"), Actor, $"From the land register ({row.Id})")],
            };
            foreach (var s in reg.Surveys)
                p.Surveys.Add(new Survey { Id = plan.NextId("SVY"), Number = s.Subdivision.Length > 0 ? $"{s.Number}/{s.Subdivision}" : s.Number, Village = s.Village.Length > 0 ? s.Village : row.Village, Hobli = row.Hobli, Taluk = row.Taluk, Extent = s.Extent, Kharab = s.Kharab, Legal = s.Legal, LegalNote = s.Note, Documents = PlanLists.DocumentsOf(plan.Charter.State).Select(n => new SurveyDocument { Name = n }).ToList() });
            foreach (var g in reg.Owners.Concat(reg.Surveys.SelectMany(s => s.Owners)).GroupBy(o => o.OwnerId.Length > 0 ? o.OwnerId : o.Name))
                p.Owners.Add(new Owner { Id = plan.NextId("OWN"), Name = g.First().Name, Contact = g.First().Contact, Extent = g.Sum(o => o.Extent), Note = string.Join(", ", g.Select(o => o.Share_).Where(x => x.Length > 0)) is { Length: > 0 } sh ? $"Share {sh}" : "" });
            plan.Parcels.Add(p); made[row.Id] = p.Id;
            if (plan.Rules.AutoWork) { PlanController.WorkForParcel(plan, p); foreach (var s in p.Surveys) PlanController.WorkForSurvey(plan, p, s); }
        }
        foreach (var (row, reg) in list) if (plan.Parcels.FirstOrDefault(p => p.LandParcelId == row.Id) is { } pp) pp.Adjoins = [.. reg.Adjoins.Where(made.ContainsKey).Select(a => made[a])];
        plan.Rev++;
        var data = JsonSerializer.Serialize(plan, PlanDoc.Json);
        if (record is null) Db.Plans.Add(new PlanRecord { ProjectId = projectId, Data = data, Rev = plan.Rev }); else { record.Data = data; record.Rev = plan.Rev; }
        Db.PlanLogs.Add(new PlanLog { ProjectId = projectId, At = DateTime.UtcNow, Actor = Actor, Area = "Land", Action = "Parcels from the land register", Detail = $"{list.Count} parcels" });
        foreach (var (row, _) in list)
        {
            var tracked = await Db.LandParcels.FirstAsync(p => p.Id == row.Id);
            (tracked.PlanProjectId, tracked.PlanParcelId) = (projectId, made[row.Id]);
            Log(row.Id, "Put into the project plan", $"{projectId} · {made[row.Id]}");
        }
        await Db.SaveChangesAsync();
        return list.Count;
    }
}
