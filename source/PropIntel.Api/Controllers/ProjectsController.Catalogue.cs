using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record RoleInput(string? Name, string? Description, List<Need>? Needs);
public record TaskInput(string? Code, string? Title, List<string>? Roles, int? Days, bool? Valuation, bool? Shared, string? Approver, List<CheckInput>? Checks, List<Need>? Requires);

/// <summary>
/// The organization's catalogue: its own roles, what each role must hold, and the tasks steps are chosen from.
/// The mock API has the same in server/projects.js.
/// </summary>
public partial class ProjectsController
{
    record RoleNeed(string Skill, string Minimum);
    record SavedRole(string? Description, List<RoleNeed>? Needs);
    record SavedTask(string Title, string[] Roles, int Days, bool Valuation, bool Shared, string? Approver, List<Check>? Checks, List<Need>? Requires);
    record TaskRow(string Code, SavedTask Task, bool Standard);

    private List<CatalogueEntry>? _entries;
    private async Task<List<CatalogueEntry>> Entries() => _entries ??= await Db.Catalogue.AsNoTracking().ToListAsync();
    private async Task<Dictionary<string, SavedRole>> SavedRoles() =>
        (await Entries()).Where(e => e.Kind == "role").ToDictionary(e => e.Code, e => JsonSerializer.Deserialize<SavedRole>(e.Data, Json)!);

    /// <summary>The pre-defined roles first, then the organization's own by name.</summary>
    private async Task<string[]> RolesNow() =>
        [.. ProjectRoles, .. (await Entries()).Where(e => e.Kind == "role" && !ProjectRoles.Contains(e.Code)).Select(e => e.Code).Order(StringComparer.Ordinal)];

    static string Slug(string words, string fallback)
    {
        var slug = System.Text.RegularExpressions.Regex.Replace(words.ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
        return slug.Length > 0 ? slug : fallback;
    }

    // Made on first use: static fields of the two files of this class are not set in a known order.
    static readonly Lazy<TaskRow[]> Standard = new(() => Types.SelectMany(t => t.Steps).DistinctBy(d => d.Title)
        .Select(d => new TaskRow(Slug(d.Title, "task"), new SavedTask(d.Title, d.Roles, d.Days, d.Valuation, d.Shared && !d.Valuation, "", d.Checks ?? [], []), true)).ToArray());
    static TaskRow[] StandardTasks => Standard.Value;

    private async Task<List<TaskRow>> TasksNow() =>
        [.. StandardTasks, .. (await Entries()).Where(e => e.Kind == "task").Select(e => new TaskRow(e.Code, JsonSerializer.Deserialize<SavedTask>(e.Data, Json)!, false)).OrderBy(t => t.Task.Title, StringComparer.Ordinal)];

    static object TaskOut(TaskRow t) => new
    {
        code = t.Code, title = t.Task.Title, roles = t.Task.Roles, days = t.Task.Days, valuation = t.Task.Valuation, shared = t.Task.Shared, approver = t.Task.Approver ?? "",
        checks = (t.Task.Checks ?? []).Select(c => new { text = c.Text, required = c.Required }), requires = SkillRules.Needs(t.Task.Requires, t.Task.Roles), standard = t.Standard,
    };
    private async Task<IEnumerable<object>> TasksOut() => (await TasksNow()).Select(TaskOut);

    /// <summary>What a role asks of whoever holds it goes onto every step made for that role; a step may ask for more.</summary>
    private async Task<List<Need>> WithRoleNeeds(IEnumerable<Need>? requires, IReadOnlyList<string> roles)
    {
        var saved = await SavedRoles();
        var own = SkillRules.Needs(requires, roles);
        var added = roles.SelectMany(role => (saved.GetValueOrDefault(role)?.Needs ?? []).Where(n => !own.Any(x => x.Role == role && x.Skill == n.Skill)).Select(n => new Need(role, n.Skill, n.Minimum ?? "")));
        return SkillRules.Needs([.. own, .. added], roles);
    }
    private async Task RoleNeeded(IEnumerable<ProjectStep> steps)
    {
        foreach (var step in steps) SetNeeds(step, await WithRoleNeeds(NeedsOf(step), step.Roles));
    }
    private async Task<Dictionary<string, List<RoleNeed>>> RoleNeedsOut() =>
        (await SavedRoles()).Where(r => r.Value.Needs is { Count: > 0 }).ToDictionary(r => r.Key, r => r.Value.Needs!.Select(n => n with { Minimum = n.Minimum ?? "" }).ToList());
    private async Task<bool> CatalogueAsks(string skill) =>
        (await SavedRoles()).Values.Any(r => (r.Needs ?? []).Any(n => n.Skill == skill)) || (await TasksNow()).Any(t => (t.Task.Requires ?? []).Any(n => n.Skill == skill));

    private async Task<bool> RoleUsed(string name)
    {
        bool In(Definition d) => d.Roles.Contains(name) || d.Approver == name;
        if ((await Whole().AsNoTracking().ToListAsync()).Any(p => p.Members.Any(m => m.Role == name) || p.Steps.Any(s => s.Roles.Contains(name) || s.ApproverRole == name) || (ShapeOf(p) ?? []).Any(In))) return true;
        return (await AllTypes()).Any(t => t.Steps.Any(In)) || (await TasksNow()).Any(t => t.Task.Roles.Contains(name) || t.Task.Approver == name);
    }

    private async Task<object> CatalogueOut()
    {
        _entries = null;
        var (saved, members) = (await SavedRoles(), await Db.Set<ProjectMember>().AsNoTracking().Select(m => new { m.Role, m.Name }).Distinct().ToListAsync());
        return new
        {
            roles = (await RolesNow()).Select(name => new
            {
                name, description = saved.GetValueOrDefault(name)?.Description ?? "", standard = ProjectRoles.Contains(name),
                needs = (saved.GetValueOrDefault(name)?.Needs ?? []).Select(n => new { skill = n.Skill, minimum = n.Minimum ?? "" }),
                people = members.Count(m => m.Role == name),
            }),
            tasks = await TasksOut(),
            skills = (await Db.AttributeDefinitions.AsNoTracking().OrderBy(d => d.Name).ToListAsync()).Select(d => new { code = d.Code, name = d.Name, valueType = d.ValueType, choices = d.Choices }),
        };
    }

    private async Task Keep(string kind, string code, object data)
    {
        var text = JsonSerializer.Serialize(data, Json);
        var row = await Db.Catalogue.FirstOrDefaultAsync(e => e.Kind == kind && e.Code == code);
        if (row is null) Db.Catalogue.Add(new CatalogueEntry { Kind = kind, Code = code, Data = text }); else row.Data = text;
        await Db.SaveChangesAsync();
    }
    private async Task Drop(string kind, string code)
    {
        Db.Catalogue.Remove(await Db.Catalogue.FirstAsync(e => e.Kind == kind && e.Code == code));
        await Db.SaveChangesAsync();
    }

    [HttpGet("catalogue")]
    public async Task<IActionResult> Catalogue() => Admin ? Ok(await CatalogueOut()) : Fail(403, "Only an administrator can do this");

    /// <summary>An administrator adds a role, or says what a role must hold. The pre-defined roles keep their names.</summary>
    [HttpPost("catalogue/roles"), OneAtATime("catalogue", "none")]
    public async Task<IActionResult> SaveRole(RoleInput input)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var (name, description, given) = (Clean(input.Name, 60), Clean(input.Description, 200), input.Needs ?? []);
        if (name.Length == 0) return Fail(400, "Name the role");
        var known = (await RolesNow()).FirstOrDefault(r => string.Equals(r, name, StringComparison.OrdinalIgnoreCase));
        if (known is not null && known != name) return Fail(400, "That role is already in the list");
        if (name == Manager && given.Count > 0) return Fail(400, "The project manager is chosen by an administrator; ask skills of the other roles");
        var defs = await Db.AttributeDefinitions.AsNoTracking().ToListAsync();
        var (needs, error) = SkillRules.Read([.. given.Select(n => n with { Role = name })], [name], defs);
        if (error.Length > 0) return Fail(400, error);
        await Keep("role", name, new SavedRole(description, [.. needs.Select(n => new RoleNeed(n.Skill, n.Minimum))]));
        return known is null ? Created201(await CatalogueOut()) : Ok(await CatalogueOut());
    }

    [HttpPost("catalogue/roles/{name}/remove"), OneAtATime("catalogue", "none")]
    public async Task<IActionResult> RemoveRole(string name)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        if (ProjectRoles.Contains(name)) return Fail(409, "A pre-defined role cannot be removed");
        if (!(await SavedRoles()).ContainsKey(name)) return Fail(404, "Role not found");
        if (await RoleUsed(name)) return Fail(409, "This role is in use, so it cannot be removed");
        await Drop("role", name);
        return Ok(await CatalogueOut());
    }

    /// <summary>A task is what a workflow step is chosen from: its name, who can do it, how long it takes and what must be ticked.</summary>
    [HttpPost("catalogue/tasks"), OneAtATime("catalogue", "none")]
    public async Task<IActionResult> SaveTask(TaskInput input)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var (given, title, tasks, all) = (Clean(input.Code), Clean(input.Title, 100), await TasksNow(), await RolesNow());
        if (given.Length > 0 && StandardTasks.Any(t => t.Code == given)) return Fail(409, "A pre-defined task cannot be changed. Add a task of your own");
        if (given.Length > 0 && !tasks.Any(t => t.Code == given)) return Fail(404, "Task not found");
        if (title.Length == 0) return Fail(400, "Name the task");
        if (tasks.Any(t => t.Code != given && string.Equals(t.Task.Title, title, StringComparison.OrdinalIgnoreCase))) return Fail(400, "That task is already in the list");
        var roles = (input.Roles ?? []).Distinct().Where(r => all.Contains(r) && r != Manager).ToArray();
        if (roles.Length == 0) return Fail(400, "Choose who can do this step");
        if (input.Days is < 0 or > WorkDays.Most) return Fail(400, "Enter the working days from 0 to 250");
        var (approver, whoError) = StepRules.ReadApprover(input.Approver, all);
        var (checks, checkError) = StepRules.ReadChecks(input.Checks);
        if (whoError.Length > 0 || checkError.Length > 0) return Fail(400, whoError.Length > 0 ? whoError : checkError);
        var (requires, error) = SkillRules.Read(input.Requires, roles, await Db.AttributeDefinitions.AsNoTracking().ToListAsync());
        if (error.Length > 0) return Fail(400, error);
        var code = given;
        if (code.Length == 0)
        {
            var slug = Slug(title, "task");
            code = slug;
            for (var n = 2; tasks.Any(t => t.Code == code); n++) code = $"{slug}-{n}";
        }
        var valuation = input.Valuation == true;
        await Keep("task", code, new SavedTask(title, roles, input.Days ?? 0, valuation, input.Shared == true && !valuation, approver, checks, requires));
        return given.Length > 0 ? Ok(await CatalogueOut()) : Created201(await CatalogueOut());
    }

    [HttpPost("catalogue/tasks/{code}/remove"), OneAtATime("catalogue", "none")]
    public async Task<IActionResult> RemoveTask(string code)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        if (StandardTasks.Any(t => t.Code == code)) return Fail(409, "A pre-defined task cannot be removed");
        if (!(await TasksNow()).Any(t => t.Code == code)) return Fail(404, "Task not found");
        await Drop("task", code);
        return Ok(await CatalogueOut());
    }
}
