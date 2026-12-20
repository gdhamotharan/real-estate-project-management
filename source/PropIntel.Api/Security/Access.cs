using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Options;
using PropIntel.Api.Data;

namespace PropIntel.Api.Security;

/// <summary>Who may do what. Reading is open to all staff; these name who may change things.</summary>
public static class Roles
{
    public const string Administrator = "Administrator";
    public const string Operations = "Operations";
    public const string Advocate = "Advocate";
    public const string Valuer = "Valuer";
    public const string Surveyor = "Surveyor";
    public const string DeedWriter = "Deed writer";
    public const string Owner = "Property owner";
    /// <summary>An outside person, such as a bank valuer: sees only the projects they are a member of.</summary>
    public const string Participant = "Project participant";

    /// <summary>Runs the installation: adds organizations. Belongs to none and sees no records.</summary>
    public const string Platform = "Platform administrator";

    /// <summary>The roles an organization gives to its own accounts.</summary>
    public static readonly string[] InOrganization = [Administrator, Operations, Advocate, Valuer, Surveyor, DeedWriter, Owner, Participant];
    public static readonly string[] All = [Platform, .. InOrganization];

    public const string RegisterProperty = $"{Administrator},{Operations}";
    public const string RecordTitle = $"{Administrator},{Operations},{Advocate},{Surveyor},{DeedWriter}";
    public const string CheckTitle = $"{Administrator},{Advocate}";
    public const string PrepareReports = $"{Administrator},{Operations},{Advocate},{Valuer},{Surveyor}";
    public const string ReviewReports = $"{Administrator},{Advocate},{Valuer}";
    public const string DraftDocuments = $"{Administrator},{Operations},{Advocate},{DeedWriter}";
    public const string WriteTemplates = $"{Administrator},{Advocate},{DeedWriter}";
    public const string DataRooms = $"{Administrator},{Operations},{Advocate}";
    public const string UploadDocuments = $"{Administrator},{Operations},{Advocate},{DeedWriter},{Surveyor},{Valuer}";
    public const string RecordLegal = $"{Administrator},{Operations},{Advocate}";
    public const string FieldVisits = $"{Administrator},{Operations},{Surveyor},{Valuer}";
}

/// <summary>Marks the few actions a property owner may use. Everything else is refused to them.</summary>
[AttributeUsage(AttributeTargets.Method)]
public sealed class OwnerAllowedAttribute : Attribute;

/// <summary>Marks the few actions for the platform administrator. Everything else belongs to an organization and is refused to them.</summary>
[AttributeUsage(AttributeTargets.Method)]
public sealed class PlatformAllowedAttribute : Attribute;

public class OwnerScope(UserManager<AppUser> users) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var user = context.HttpContext.User;
        var anonymous = context.ActionDescriptor.EndpointMetadata.OfType<Microsoft.AspNetCore.Authorization.AllowAnonymousAttribute>().Any();
        if (!anonymous && user.IsInRole(Roles.Platform) && !context.ActionDescriptor.EndpointMetadata.OfType<PlatformAllowedAttribute>().Any())
        {
            context.Result = Refused(403, "You do not have permission to do this");
            return;
        }
        if (!anonymous && (user.IsInRole(Roles.Owner) || user.IsInRole(Roles.Participant)))
        {
            if (!context.ActionDescriptor.EndpointMetadata.OfType<OwnerAllowedAttribute>().Any()) { context.Result = Refused(403, "You do not have permission to do this"); return; }
            // An owner is told nothing about other people's properties, not even that they exist.
            if (context.RouteData.Values["id"] is string id && (user.IsInRole(Roles.Participant) || (await users.GetUserAsync(user))?.Properties.Contains(id) != true)) { context.Result = Refused(404, "Property not found"); return; }
        }
        await next();
    }

    private static ObjectResult Refused(int code, string error) => new(new { error }) { StatusCode = code };
}

/// <summary>Adds the display name and the organization to the sign-in cookie.</summary>
public class UserClaims(UserManager<AppUser> users, RoleManager<IdentityRole> roles, IOptions<IdentityOptions> options)
    : UserClaimsPrincipalFactory<AppUser, IdentityRole>(users, roles, options)
{
    public const string DisplayName = "display_name";

    protected override async Task<ClaimsIdentity> GenerateClaimsAsync(AppUser user)
    {
        var identity = await base.GenerateClaimsAsync(user);
        identity.AddClaim(new Claim(DisplayName, user.DisplayName));
        if (user.TenantId is { } tenant) identity.AddClaim(new Claim(CurrentTenant.Claim, tenant));
        return identity;
    }
}
