using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Security;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

[ApiController]
[Route("api")]
public abstract class ApiControllerBase(AppDb db) : ControllerBase
{
    protected AppDb Db { get; } = db;

    /// <summary>The signed-in person. Recorded on everything they do; a name sent by the browser is ignored.</summary>
    protected string Me => User.FindFirst(UserClaims.DisplayName)?.Value ?? "";

    protected Viewer Viewer => new(Me, User.IsInRole(Roles.Administrator));
    /// <summary>A property owner or project participant: outside the organization's staff; never shown land records.</summary>
    protected bool Outsider => User.IsInRole(Roles.Owner) || User.IsInRole(Roles.Participant);
    /// <summary>The land each project was made from: a project and its land are one record, shown under one header.</summary>
    protected async Task<Dictionary<string, object>> OpportunitiesOfProjects()
    {
        if (Outsider) return [];
        return (await Db.Opportunities.AsNoTracking().Where(o => o.ProjectId != null && o.ProjectId != "").Select(o => new { o.ProjectId, o.Id, o.Name }).ToListAsync())
            .GroupBy(o => o.ProjectId!).ToDictionary(g => g.Key, g => (object)new { id = g.First().Id, name = g.First().Name });
    }

    /// <summary>Trimmed and cut to length; null becomes empty.</summary>
    protected static string Clean(string? value, int max = 200)
    {
        var text = value?.Trim() ?? "";
        return text.Length > max ? text[..max] : text;
    }

    /// <summary>Errors have the shape the React app reads: { "error": "..." }.</summary>
    protected ObjectResult Fail(int code, string error) => StatusCode(code, new { error });

    protected ObjectResult Created201(object value) => StatusCode(StatusCodes.Status201Created, value);

    protected async Task<Property?> Find(string? id) => id is null ? null : await Db.Properties.FindAsync(id);

    protected async Task<List<T>> WithPropertyName<T>(List<T> rows) where T : PropertyRow
    {
        var names = await Db.Properties.ToDictionaryAsync(p => p.Id, p => p.Name);
        rows.ForEach(r => r.PropertyName = names.GetValueOrDefault(r.PropertyId, "—"));
        return rows;
    }
}
