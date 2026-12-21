using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;
using static PropIntel.Api.Services.SearchRules;

namespace PropIntel.Api.Controllers;

/// <summary>
/// Global search over what this person may see: the organization's land records (row-level security keeps each
/// organization to its own), and the projects they are on. A landowner's contact is restricted and never searched or
/// shown. Project participants and property owners are refused by the base controller, as for the land pages.
/// The mock API has the same route in server/routes.js.
/// </summary>
public class SearchController(AppDb db) : ApiControllerBase(db)
{
    private bool Admin => User.IsInRole(Roles.Administrator);

    [HttpGet("search")]
    public async Task<IActionResult> Search(string? q)
    {
        q = Clean(q, 100);
        if (!Searchable(q)) return Ok(new { query = q, groups = Array.Empty<object>(), total = 0 });
        var hits = new List<Hit>();
        void Add(string type, string id, string title, string detail, string link, string text) { if (Matches(text, q)) hits.Add(new(type, id, title, detail, link)); }

        foreach (var o in await Db.Opportunities.AsNoTracking().OrderBy(o => o.Id).ToListAsync())
            Add("Land opportunity", o.Id, o.Name, Detail(o.Id, o.Village, o.Status), $"/land/{o.Id}", $"{o.Id} {o.Name} {o.Village} {o.Taluk} {o.LandHead} {o.Manager}");

        var parcels = await Db.LandParcels.AsNoTracking().OrderBy(p => p.Id).ToListAsync();
        var surveys = (await Db.SurveyNumbers.AsNoTracking().OrderBy(s => s.Id).ToListAsync()).ToLookup(s => s.ParcelId);
        var shares = await Db.OwnerShares.AsNoTracking().OrderBy(s => s.Id).ToListAsync();
        var owners = await Db.LandOwners.AsNoTracking().ToDictionaryAsync(w => w.Id);
        var opportunityOf = parcels.ToDictionary(p => p.Id, p => p.OpportunityId);
        foreach (var p in parcels)
        {
            Add("Land parcel", p.Id, p.Name, Detail(p.Id, p.Village, p.OpportunityId), $"/land/{p.OpportunityId}/land", $"{p.Id} {p.Name} {p.Village} {p.Hobli} {p.Taluk}");
            foreach (var s in surveys[p.Id])
            {
                var label = SurveyLabel(s.Number, s.Subdivision);
                Add("Survey number", $"{p.Id}:{s.Id}", $"Sy. No. {label}", Detail(s.Village.Length > 0 ? s.Village : p.Village, p.Name, p.OpportunityId), $"/land/{p.OpportunityId}/land", $"{label} sy {(s.Village.Length > 0 ? s.Village : p.Village)}");
            }
        }
        // Each landowner once, opening the first opportunity they hold land in.
        foreach (var g in shares.Where(s => owners.ContainsKey(s.OwnerId)).GroupBy(s => s.OwnerId))
        {
            var (w, opp) = (owners[g.Key], opportunityOf.GetValueOrDefault(g.First().ParcelId, ""));
            Add("Landowner", w.Id, w.Name, Detail(w.Id, w.Relation, opp), $"/land/{opp}/land", $"{w.Id} {w.Name} {w.Relation}");
        }

        foreach (var r in await Db.PricingRequests.AsNoTracking().OrderBy(r => r.Id).ToListAsync())
            Add("Pricing request", r.Id, r.Land.Length > 0 ? r.Land : r.Id, Detail(r.Id, r.Location, r.LandHead), $"/land/pricing?request={Uri.EscapeDataString(r.Id)}", $"{r.Id} {r.Land} {r.Location} {r.LandHead} {r.Evaluator}");

        foreach (var c in (await Db.Competitors.AsNoTracking().OrderBy(c => c.Id).ToListAsync()).Select(MarketController.Read))
            Add("Competitor project", c.Id, c.Name, Detail(c.Developer, c.MicroMarket), $"/market?competitor={Uri.EscapeDataString(c.Id)}", $"{c.Id} {c.Name} {c.Developer} {c.MicroMarket} {c.ReraNo}");

        var projects = await Db.Projects.AsNoTracking().Include(p => p.Members).OrderBy(p => p.Id).ToListAsync();
        foreach (var p in projects.Where(p => Admin || p.Members.Any(m => m.Name == Me)))
            Add("Project", p.Id, p.Name, Detail(p.Id, p.Client), $"/projects/{p.Id}", $"{p.Id} {p.Name} {p.Client}");

        foreach (var p in await Db.Properties.AsNoTracking().OrderByDescending(p => p.Id).ToListAsync())
            Add("Property", p.Id, p.Name, Detail(p.Id, p.Village, p.Survey.Length > 0 ? $"Sy. No. {p.Survey}" : ""), $"/properties/{p.Id}", $"{p.Id} {p.Name} {p.Address} {p.Village} {p.Taluk} {p.Survey} {p.Owner}");

        return Ok(Grouped(q, hits));
    }
}
