using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record NewProperty(string? Name, string? Type, string? Address, string? Owner, string? Survey, string? Area, string? Village, string? Taluk, string? District, string? Sro, string? Pin,
    string? Subdivision = null, string? Plot = null, string? Flat = null, string? Building = null, string? Door = null, string? Location = null, string? ParcelId = null);

public class PropertiesController(AppDb db, Records records, WorkView work, Microsoft.AspNetCore.Identity.UserManager<AppUser> users) : ApiControllerBase(db)
{
    [HttpGet("properties"), OwnerAllowed]
    public async Task<IActionResult> List([FromQuery] string? q, [FromQuery] string? status)
    {
        var search = Clean(q).ToLowerInvariant();
        var wanted = Clean(status);
        var items = (await work.Live(await Db.Properties.AsNoTracking().OrderByDescending(p => p.Id).ToListAsync())).Where(p =>
            (wanted.Length == 0 || p.Status == wanted) &&
            (search.Length == 0 || string.Join(' ', p.Id, p.Name, p.Owner, p.Survey, $"{p.Survey}/{p.Subdivision}", p.Plot, p.Flat, p.Building, p.Door, p.Address).ToLowerInvariant().Contains(search)));
        // An owner sees only the properties assigned to their account.
        if (User.IsInRole(Roles.Owner) || User.IsInRole(Roles.Participant))
        {
            var mine = User.IsInRole(Roles.Participant) ? [] : (await users.GetUserAsync(User))?.Properties ?? [];
            items = items.Where(p => mine.Contains(p.Id));
        }
        return Ok(new { states = StatusRules.PropertyStates, items });
    }

    [HttpGet("properties/{id}"), OwnerAllowed]
    public async Task<IActionResult> Get(string id) => await Find(id) is { } p ? Ok((await work.Live([p]))[0]) : Fail(404, "Property not found");

    [HttpGet("properties/{id}/{tab}")]
    public async Task<IActionResult> Tab(string id, string tab)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        if (tab is "overview" or "activity")
        {
            // What was done and what is next, from the records themselves.
            var seen = await work.Seen(Viewer);
            return tab == "activity" ? Ok(new { activity = await work.Activity(seen, p.Id, 200) })
                : Ok(new { facts = (await records.Tabs(p))["overview"]!["facts"]!.DeepClone(), steps = WorkView.Open(seen, p.Id), activity = await work.Activity(seen, p.Id, 8) });
        }
        return await records.Tab(p, tab, Viewer) is { } data ? Ok(data) : Fail(404, "Unknown section");
    }

    const string BadSpot = "Enter the location as latitude, longitude, for example 12.916500, 80.092100";
    /// <summary>"12.9165, 80.0921" as "12.9165,80.0921"; empty stays empty; null when it is not a place in the world.</summary>
    internal static string? Spot(string? value)
    {
        var text = Clean(value, 60);
        if (text.Length == 0) return "";
        var m = System.Text.RegularExpressions.Regex.Match(text, @"^\s*(-?\d{1,2}(?:\.\d{1,8})?)\s*,\s*(-?\d{1,3}(?:\.\d{1,8})?)\s*$");
        if (!m.Success) return null;
        double lat = double.Parse(m.Groups[1].Value, System.Globalization.CultureInfo.InvariantCulture), lng = double.Parse(m.Groups[2].Value, System.Globalization.CultureInfo.InvariantCulture);
        return Math.Abs(lat) <= 90 && Math.Abs(lng) <= 180 ? $"{m.Groups[1].Value},{m.Groups[2].Value}" : null;
    }

    /// <summary>Corrects the particulars of a property. Each changed field is kept in property_log with its old value.</summary>
    [HttpPost("properties/{id}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.RegisterProperty)]
    public async Task<IActionResult> Change(string id, NewProperty input)
    {
        if (await Db.Properties.FirstOrDefaultAsync(x => x.Id == id) is not { } p) return Fail(404, "Property not found");
        var next = new (string Field, string Value, Action<string> Set, string Now, bool Required)[]
        {
            ("Name", Clean(input.Name), v => p.Name = v, p.Name, true), ("Type", Clean(input.Type), v => p.Type = v, p.Type, true),
            ("Address", Clean(input.Address), v => p.Address = v, p.Address, true), ("Owner", Clean(input.Owner), v => p.Owner = v, p.Owner, true),
            ("Survey", Clean(input.Survey), v => p.Survey = v, p.Survey, true), ("Subdivision", Clean(input.Subdivision, 40), v => p.Subdivision = v, p.Subdivision, false),
            ("Plot", Clean(input.Plot, 40), v => p.Plot = v, p.Plot, false), ("Flat", Clean(input.Flat, 40), v => p.Flat = v, p.Flat, false),
            ("Building", Clean(input.Building), v => p.Building = v, p.Building, false), ("Door", Clean(input.Door, 40), v => p.Door = v, p.Door, false),
            ("Area", Clean(input.Area), v => p.Area = v, p.Area, false), ("Village", Clean(input.Village), v => p.Village = v, p.Village, false),
            ("Taluk", Clean(input.Taluk), v => p.Taluk = v, p.Taluk, false), ("District", Clean(input.District), v => p.District = v, p.District, false),
            ("Sro", Clean(input.Sro), v => p.Sro = v, p.Sro, false), ("Pin", Clean(input.Pin), v => p.Pin = v, p.Pin, false),
        };
        if (Spot(input.Location) is not { } spot) return Fail(400, BadSpot);
        if (await BadParcel(input.ParcelId)) return Fail(400, "Choose a parcel of a land");
        next = [.. next, ("Location", spot, v => p.Location = v, p.Location, false), ("ParcelId", Clean(input.ParcelId, 20), v => p.ParcelId = v, p.ParcelId, false)];
        var missing = next.Where(f => f.Required && f.Value.Length == 0).Select(f => f.Field.ToLowerInvariant()).ToList();
        if (missing.Count > 0) return Fail(400, $"Required: {string.Join(", ", missing)}");
        foreach (var f in next.Where(f => f.Value != f.Now))
        {
            Db.Add(new PropertyChange { PropertyId = p.Id, At = DateTime.UtcNow, Actor = Me, Field = f.Field, Before = f.Now, After = f.Value });
            f.Set(f.Value);
        }
        await Db.SaveChangesAsync();
        return Ok((await work.Live([p]))[0]);
    }

    /// <summary>A survey-number record may name the land parcel it belongs to; the parcel must exist.</summary>
    private async Task<bool> BadParcel(string? parcelId) => Clean(parcelId, 20) is { Length: > 0 } id && !await Db.LandParcels.AnyAsync(x => x.Id == id);

    [HttpPost("properties")]
    [Authorize(Roles = Roles.RegisterProperty)]
    public async Task<IActionResult> Create(NewProperty input)
    {
        var p = new Property
        {
            Name = Clean(input.Name), Type = Clean(input.Type), Address = Clean(input.Address), Owner = Clean(input.Owner),
            Survey = Clean(input.Survey), Area = Clean(input.Area), Village = Clean(input.Village), Taluk = Clean(input.Taluk),
            District = Clean(input.District), Sro = Clean(input.Sro), Pin = Clean(input.Pin),
            Subdivision = Clean(input.Subdivision, 40), Plot = Clean(input.Plot, 40), Flat = Clean(input.Flat, 40), Building = Clean(input.Building), Door = Clean(input.Door, 40),
        };
        if (Spot(input.Location) is not { } spot) return Fail(400, BadSpot);
        if (await BadParcel(input.ParcelId)) return Fail(400, "Choose a parcel of a land");
        (p.Location, p.ParcelId) = (spot, Clean(input.ParcelId, 20));
        var missing = new (string Field, string Value)[] { ("name", p.Name), ("type", p.Type), ("address", p.Address), ("owner", p.Owner), ("survey", p.Survey) }
            .Where(f => f.Value.Length == 0).Select(f => f.Field).ToList();
        if (missing.Count > 0) return Fail(400, $"Required: {string.Join(", ", missing)}");
        p.Id = $"PROP-{Clock.Now.Year}-{await Db.Next("property_number"):00000}";
        Db.Add(p);
        await Db.SaveChangesAsync();
        return Created201((await work.Live([p]))[0]);
    }
}
