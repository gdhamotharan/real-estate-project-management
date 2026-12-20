using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

/// <summary>Accounts are disabled, never deleted, so history keeps pointing at a real person.</summary>
[Authorize(Roles = Roles.Administrator)]
public class UsersController(AppDb db, UserManager<AppUser> users) : ApiControllerBase(db)
{
    private async Task<object> View()
    {
        var list = await Db.Users.AsNoTracking().OrderBy(u => u.DisplayName).ToListAsync();
        var roles = await (from link in Db.UserRoles join role in Db.Roles on link.RoleId equals role.Id select new { link.UserId, role.Name }).ToListAsync();
        var signIns = await Db.SignIns.AsNoTracking().OrderByDescending(s => s.Seq).Take(30).ToListAsync();
        return new
        {
            roles = Roles.InOrganization,
            users = list.Select(u => new { id = u.Id, name = u.DisplayName, email = u.Email, role = roles.FirstOrDefault(r => r.UserId == u.Id)?.Name ?? "", active = u.Active, properties = u.Properties }),
            signIns = signIns.Select(s => new { at = s.At, email = s.Email, action = s.Action }),
        };
    }

    private async Task<List<string>> Existing(List<string> ids) => await Db.Properties.Where(p => ids.Contains(p.Id)).Select(p => p.Id).ToListAsync();

    [HttpGet("users")]
    public async Task<IActionResult> List() => Ok(await View());

    [HttpPost("users")]
    public async Task<IActionResult> Create(UserInput input)
    {
        var (name, email) = (Clean(input.Name, 100), Clean(input.Email));
        var nameKey = TitleChain.NameKey(name);
        if (nameKey.Length == 0) return Fail(400, "Enter the person's name");
        if (await Db.Users.AnyAsync(u => u.NameKey == nameKey)) return Fail(400, "That name is already used");
        if (email.Length < 5 || !email.Contains('@')) return Fail(400, "Enter a valid email address");
        var address = users.NormalizeEmail(email);
        if (await Db.Users.IgnoreQueryFilters().AnyAsync(u => u.NormalizedEmail == address)) return Fail(400, "That email address is already used");
        if (!Roles.InOrganization.Contains(input.Role)) return Fail(400, "Choose a role");

        var user = new AppUser { UserName = email, Email = email, DisplayName = name, NameKey = nameKey, TenantId = Db.Tenant, Properties = await Existing(input.Properties ?? []), LockoutEnabled = true };
        var result = await users.CreateAsync(user, input.Password ?? "");
        if (!result.Succeeded) return Fail(400, AccountController.PasswordRule);
        await users.AddToRoleAsync(user, input.Role!);
        // Someone who worked without an account now has one: the account takes the person over.
        if (await Db.People.FirstOrDefaultAsync(p => p.NameKey == nameKey && p.UserId == null) is { } person)
        {
            person.UserId = user.Id;
            await Db.SaveChangesAsync();
        }
        return Created201(await View());
    }

    [HttpPost("users/{id}")]
    public async Task<IActionResult> Change(string id, UserInput input)
    {
        if (await users.FindByIdAsync(id) is not { } user) return Fail(404, "Account not found");
        var self = user.Id == users.GetUserId(User);
        var current = (await users.GetRolesAsync(user)).FirstOrDefault();
        if (input.Role is not null && !Roles.InOrganization.Contains(input.Role)) return Fail(400, "Choose a role");
        // Stops the last administrator locking everyone out.
        if (self && (input.Active == false || (input.Role is not null && input.Role != current))) return Fail(400, "You cannot disable your own account or change your own role");

        if (!string.IsNullOrEmpty(input.Password))
        {
            foreach (var validator in users.PasswordValidators)
                if (!(await validator.ValidateAsync(users, user, input.Password)).Succeeded) return Fail(400, AccountController.PasswordRule);
            user.PasswordHash = users.PasswordHasher.HashPassword(user, input.Password);
            await users.SetLockoutEndDateAsync(user, null);
        }
        if (input.Active is { } active) user.Active = active;
        if (input.Properties is not null) user.Properties = await Existing(input.Properties);
        if (input.Role is not null && input.Role != current)
        {
            if (current is not null) await users.RemoveFromRoleAsync(user, current);
            await users.AddToRoleAsync(user, input.Role);
        }
        // Signs the person out everywhere, so a change takes effect at once.
        await users.UpdateSecurityStampAsync(user);
        return Ok(await View());
    }
}
