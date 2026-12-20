using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;

namespace PropIntel.Api.Controllers;

public record Credentials(string? Email, string? Password);
public record PasswordChange(string? Current, string? Next);
public record UserInput(string? Name, string? Email, string? Role, string? Password, bool? Active, List<string>? Properties);

public class AccountController(AppDb db, SignInManager<AppUser> signIn, UserManager<AppUser> users) : ApiControllerBase(db)
{
    public const string PasswordRule = "The password needs at least 10 characters, with a capital letter, a small letter and a number";

    private void Log(string email, string action, string? tenant) => Db.Add(new SignInEvent { At = DateTime.UtcNow, Email = Clean(email), Action = action, TenantId = tenant });

    private async Task<object> Describe(AppUser user) => new
    {
        name = user.DisplayName, email = user.Email, role = (await users.GetRolesAsync(user)).FirstOrDefault() ?? "",
        organization = await Db.Tenants.Where(t => t.Code == user.TenantId).Select(t => t.Name).FirstOrDefaultAsync() ?? "",
        receivesRequests = await users.IsInRoleAsync(user, Roles.Platform) || (user.TenantId == Tenant.First && await users.IsInRoleAsync(user, Roles.Administrator)),
    };

    [HttpGet("me"), AllowAnonymous]
    public async Task<IActionResult> Who()
    {
        var user = User.Identity?.IsAuthenticated == true ? await users.GetUserAsync(User) : null;
        return Ok(new { signInRequired = true, user = user is null ? null : await Describe(user) });
    }

    [HttpPost("login"), AllowAnonymous]
    public async Task<IActionResult> Login(Credentials input)
    {
        var email = Clean(input.Email);
        // Looked up in all organizations, also when the browser is still signed in to another one.
        var address = users.NormalizeEmail(email);
        var user = await Db.Users.IgnoreQueryFilters().FirstOrDefaultAsync(u => u.NormalizedEmail == address);
        var result = user is { Active: true } ? await signIn.CheckPasswordSignInAsync(user, input.Password ?? "", lockoutOnFailure: true) : Microsoft.AspNetCore.Identity.SignInResult.Failed;
        if (result.IsLockedOut)
        {
            Log(email, "Locked out", user?.TenantId);
            await Db.SaveChangesAsync();
            return Fail(429, "Too many attempts. Try again in a few minutes.");
        }
        if (!result.Succeeded)
        {
            Log(email, "Sign-in refused", user?.TenantId);
            await Db.SaveChangesAsync();
            // The same answer for a wrong password, an unknown address and a disabled account.
            return Fail(401, "The email or password is not right");
        }
        // Said only to someone who knows the password.
        if (user!.TenantId is { } code && !await Db.Tenants.AnyAsync(t => t.Code == code && t.Active)) return Fail(403, "Your organization is switched off. Ask the platform administrator.");
        await signIn.SignInAsync(user, isPersistent: false);
        Log(email, "Signed in", user.TenantId);
        await Db.SaveChangesAsync();
        return Ok(new { signInRequired = true, user = await Describe(user) });
    }

    [HttpPost("logout"), OwnerAllowed, PlatformAllowed]
    public async Task<IActionResult> Logout()
    {
        Log(User.Identity?.Name ?? "", "Signed out", Db.Tenant);
        await Db.SaveChangesAsync();
        await signIn.SignOutAsync();
        return Ok(new { });
    }

    [HttpPost("password"), OwnerAllowed, PlatformAllowed]
    public async Task<IActionResult> Password(PasswordChange input)
    {
        var user = (await users.GetUserAsync(User))!;
        var result = await users.ChangePasswordAsync(user, input.Current ?? "", input.Next ?? "");
        if (!result.Succeeded) return Fail(400, result.Errors.Any(e => e.Code == "PasswordMismatch") ? "The current password is not right" : PasswordRule);
        await signIn.RefreshSignInAsync(user);
        Log(user.Email!, "Password changed", user.TenantId);
        await Db.SaveChangesAsync();
        return Ok(new { });
    }

    /// <summary>People who can be asked to approve a report.</summary>
    [HttpGet("reviewers")]
    public async Task<IActionResult> Reviewers()
    {
        var names = new List<string>();
        foreach (var role in Roles.ReviewReports.Split(','))
            names.AddRange((await users.GetUsersInRoleAsync(role)).Where(u => u.Active).Select(u => u.DisplayName));
        return Ok(names.Order());
    }
}
