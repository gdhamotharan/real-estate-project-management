using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record HolidayInput(string? Day, string? Name);

/// <summary>Days without work, besides Sundays and the national holidays. Dates already set do not move.</summary>
public class CalendarController(AppDb db) : ApiControllerBase(db)
{
    [HttpGet("holidays")]
    public async Task<IActionResult> Get() => Ok(new
    {
        items = await Db.Holidays.AsNoTracking().OrderBy(h => h.Day).Select(h => new { day = h.Day, name = h.Name }).ToListAsync(),
        national = WorkDays.National.Select(h => new { day = h.Day, name = h.Name }), canEdit = Viewer.Admin,
    });

    [HttpPost("holidays"), Authorize(Roles = Roles.Administrator)]
    public async Task<IActionResult> Add(HolidayInput input)
    {
        var (day, name) = (Clean(input.Day, 10), Clean(input.Name, 80));
        if (!DateOnly.TryParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)) return Fail(400, "Enter a real date");
        if (name.Length == 0) return Fail(400, "Name the holiday");
        const string known = "This day is off already";
        if (WorkDays.IsOff(date, await Db.Holidays.Select(h => h.Day).ToListAsync())) return Fail(409, known);
        Db.Add(new Holiday { Day = day, Name = name });
        try { await Db.SaveChangesAsync(); }
        catch (DbUpdateException) { return Fail(409, known); }
        return Created201(new { day, name });
    }

    [HttpPost("holidays/{day}/remove"), Authorize(Roles = Roles.Administrator)]
    public async Task<IActionResult> Remove(string day)
    {
        if (await Db.Holidays.FirstOrDefaultAsync(h => h.Day == day) is not { } found) return Fail(404, "Holiday not found");
        Db.Remove(found);
        await Db.SaveChangesAsync();
        return Ok(new { day });
    }
}
