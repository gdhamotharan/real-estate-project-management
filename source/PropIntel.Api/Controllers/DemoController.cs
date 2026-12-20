using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;

namespace PropIntel.Api.Controllers;

public record DemoInput(string? Name, string? Email, string? Organization, string? Role, string? Phone, string? Interest, string? Message, string? Website);

/// <summary>The public website's request form, and the administrator's list of what arrived.</summary>
public partial class DemoController(AppDb db) : ApiControllerBase(db)
{
    public const string RateLimit = "demo";

    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]+$")]
    private static partial Regex EmailPattern();
    [GeneratedRegex(@"^[0-9+() -]{7,20}$")]
    private static partial Regex PhonePattern();

    [HttpPost("demo-requests"), AllowAnonymous, EnableRateLimiting(RateLimit)]
    public async Task<IActionResult> Create(DemoInput input)
    {
        // A field people never see; only automated form fillers complete it.
        if (!string.IsNullOrEmpty(input.Website)) return Fail(400, "The request could not be accepted");
        var record = new DemoRequest
        {
            At = DateTime.UtcNow, Name = Clean(input.Name, 100), Email = Clean(input.Email), Organization = Clean(input.Organization),
            Role = Clean(input.Role, 60), Phone = Clean(input.Phone, 20), Interest = Clean(input.Interest, 60), Message = Clean(input.Message, 2000),
        };
        if (record.Name.Length == 0) return Fail(400, "Enter your full name");
        if (!EmailPattern().IsMatch(record.Email)) return Fail(400, "Enter a valid email address");
        if (record.Organization.Length == 0) return Fail(400, "Enter your organization");
        if (record.Role.Length == 0) return Fail(400, "Choose your role");
        if (record.Phone.Length > 0 && !PhonePattern().IsMatch(record.Phone)) return Fail(400, "Enter a valid contact number");
        Db.Add(record);
        await Db.SaveChangesAsync();
        // Nothing about other requests is ever returned to the public.
        return Created201(new { received = true });
    }

    // They are sent to whoever runs this installation, not to an organization that uses it.
    private bool Receives => User.IsInRole(Roles.Platform) || (User.IsInRole(Roles.Administrator) && Db.Tenant == Tenant.First);

    [HttpGet("demo-requests"), PlatformAllowed]
    public async Task<IActionResult> List() =>
        !Receives ? Fail(403, "You do not have permission to do this") : Ok(await Db.DemoRequests.AsNoTracking().OrderByDescending(r => r.Id).Take(200).ToListAsync());

    [HttpPost("demo-requests/{number:long}/handled"), PlatformAllowed]
    public async Task<IActionResult> Handled(long number)
    {
        if (!Receives) return Fail(403, "You do not have permission to do this");
        if (await Db.DemoRequests.FindAsync(number) is not { } record) return Fail(404, "Request not found");
        record.HandledBy = Me;
        await Db.SaveChangesAsync();
        return await List();
    }
}
