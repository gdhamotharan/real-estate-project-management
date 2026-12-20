using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record TenantInput(string? Name, string? AdminName, string? AdminEmail, string? AdminPassword, bool? Active);

/// <summary>Organizations. The platform administrator adds them and their first administrator, and sees none of their records.</summary>
public class TenantsController(AppDb db, CurrentTenant tenant, UserManager<AppUser> users) : ApiControllerBase(db)
{
    private bool Platform => User.IsInRole(Roles.Platform);

    private async Task<object> View()
    {
        var all = await Db.Tenants.AsNoTracking().OrderBy(t => t.Name).ToListAsync();
        if (!Platform) return new { items = all.Where(t => t.Code == Db.Tenant).Select(t => new { code = t.Code, name = t.Name }) };
        var people = await (from u in Db.Users.AsNoTracking() join l in Db.UserRoles on u.Id equals l.UserId join r in Db.Roles on l.RoleId equals r.Id
            where u.TenantId != null select new { u.TenantId, u.DisplayName, u.Email, u.Active, Role = r.Name }).ToListAsync();
        return new
        {
            items = all.Select(t => new
            {
                code = t.Code, name = t.Name, active = t.Active, createdAt = t.CreatedAt, accounts = people.Count(p => p.TenantId == t.Code),
                administrators = people.Where(p => p.TenantId == t.Code && p.Role == Roles.Administrator).OrderBy(p => p.DisplayName).Select(p => new { name = p.DisplayName, email = p.Email, active = p.Active }),
            }),
        };
    }

    // An administrator of that organization, made or given a new password. Returns what is wrong, if anything.
    private async Task<string?> Administrator(string code, TenantInput input, bool checkOnly = false)
    {
        var (name, email, password) = (Clean(input.AdminName, 100), Clean(input.AdminEmail), input.AdminPassword ?? "");
        var nameKey = TitleChain.NameKey(name);
        if (email.Length < 5 || !email.Contains('@')) return "Enter a valid email address";
        foreach (var validator in users.PasswordValidators)
            if (!(await validator.ValidateAsync(users, new AppUser(), password)).Succeeded) return AccountController.PasswordRule;
        if (await users.FindByEmailAsync(email) is { } known)
        {
            if (known.TenantId != code || !await users.IsInRoleAsync(known, Roles.Administrator)) return "That email address is already used";
            (known.PasswordHash, known.Active) = (users.PasswordHasher.HashPassword(known, password), true);
            await users.SetLockoutEndDateAsync(known, null);
            await users.UpdateSecurityStampAsync(known);
            return null;
        }
        if (nameKey.Length == 0) return "Enter the person's name";
        if (await Db.Users.AnyAsync(u => u.TenantId == code && u.NameKey == nameKey)) return "That name is already used";
        if (checkOnly) return null;
        var user = new AppUser { UserName = email, Email = email, DisplayName = name, NameKey = nameKey, TenantId = code, LockoutEnabled = true };
        if (!(await users.CreateAsync(user, password)).Succeeded) return "Enter a valid email address";
        await users.AddToRoleAsync(user, Roles.Administrator);
        return null;
    }

    [HttpGet("tenants"), OwnerAllowed, PlatformAllowed]
    public async Task<IActionResult> List() => Ok(await View());

    [HttpPost("tenants"), PlatformAllowed, Authorize(Roles = Roles.Platform)]
    public async Task<IActionResult> Create(TenantInput input)
    {
        var name = Clean(input.Name, 80);
        if (name.Length == 0) return Fail(400, "Name the organization");
        if (await Db.Tenants.AnyAsync(t => t.Name.ToLower() == name.ToLower())) return Fail(400, "That name is already used");
        if (await Administrator("", input, checkOnly: true) is { } problem) return Fail(400, problem);
        var slug = System.Text.RegularExpressions.Regex.Replace(name.ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
        var (@base, code) = (slug.Length > 0 ? slug : "org", slug.Length > 0 ? slug : "org");
        for (var n = 2; await Db.Tenants.AnyAsync(t => t.Code == code); n++) code = $"{@base}-{n}";
        Db.Add(new Tenant { Code = code, Name = name, CreatedAt = DateTime.UtcNow });
        await Db.SaveChangesAsync();
        if (await Administrator(code, input) is { } error) return Fail(400, error);
        var view = await View();
        // Its services and connections are its own from the start.
        tenant.Use(code);
        await Seeder.Settings(Db, Seeder.Folder);
        return Created201(view);
    }

    /// <summary>Rename it, switch it off or on, or give it an administrator (a known address gets a new password).</summary>
    [HttpPost("tenants/{code}"), PlatformAllowed, Authorize(Roles = Roles.Platform)]
    public async Task<IActionResult> Change(string code, TenantInput input)
    {
        if (await Db.Tenants.FindAsync(code) is not { } found) return Fail(404, "Organization not found");
        var name = Clean(input.Name, 80);
        if (name.Length > 0 && await Db.Tenants.AnyAsync(t => t.Code != code && t.Name.ToLower() == name.ToLower())) return Fail(400, "That name is already used");
        if (Clean(input.AdminEmail).Length > 0 && await Administrator(code, input) is { } error) return Fail(400, error);
        if (name.Length > 0) found.Name = name;
        if (input.Active is { } active && active != found.Active)
        {
            found.Active = active;
            // Everyone is signed out at once.
            if (!active) foreach (var user in await Db.Users.Where(u => u.TenantId == code).ToListAsync()) user.SecurityStamp = Guid.NewGuid().ToString();
        }
        await Db.SaveChangesAsync();
        return Ok(await View());
    }
}
