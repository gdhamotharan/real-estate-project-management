using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Npgsql;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record NewProject(string? Name, string? Client, string? Description, string? Manager, List<string>? PropertyIds, string? CopyFrom, string? Type, string? RequestId = null);
public record TypeStepInput(string? Title, int? Stage, string? Scope, List<string>? Roles, List<string>? Kinds, bool? Valuation, bool? Shared, List<Need>? Requires = null, int? Days = null, string? Approver = null, List<CheckInput>? Checks = null);
public record AttributeInput(string? Code, string? Name, string? Kind, string? ValueType, List<string>? Choices, bool? HasExpiry);
public record GrantInput(string? Person, string? Definition, string? Value, string? ValidFrom, string? ValidTo, string? Reference);
public record TypeInput(string? Code, string? Name, string? Description, List<TypeStepInput>? Steps, string? BasedOn = null);
public record WorkflowChange(string? Action, string? Key, string? Title, List<string>? Roles, int? Stage, bool? Valuation, bool? Shared, string? PropertyId, List<Need>? Requires = null, string? Run = null, int? At = null, int? Days = null, string? Approver = null, List<CheckInput>? Checks = null);
public record ProjectProperty(string? PropertyId, bool? Remove);
public record ProjectPerson(string? Name, string? Role, bool? Remove);
public record ProjectAction(string? Action, string? Assignee, string? DueOn, string? Note, ValuationInput? Valuation, string? Location, string? StartOn = null, List<int>? Done = null, string? Office = null, string? Reference = null, string? FiledOn = null, string? ExpectedOn = null);
public record ValuationInput(string? LandArea, string? LandRate, string? GuidelineRate, string? BuildingArea, string? BuildingRate, string? Depreciation,
    string? ForcedPercent, string? InspectedOn, string? North, string? South, string? East, string? West);
public record LoanInput(string? Id, string? PropertyId, string? Financier, string? Reference, string? Amount, string? Date, string? ReleasedOn);
public record Appraisal(decimal LandArea, decimal LandRate, decimal GuidelineRate, decimal BuildingArea, decimal BuildingRate, decimal Depreciation, decimal ForcedPercent,
    decimal LandValue, decimal BuildingValue, decimal MarketValue, decimal GuidelineValue, decimal ForcedValue,
    string InspectedOn, string North, string South, string East, string West);

/// <summary>
/// Projects and their workflow. Access comes from the role a person holds on the project (administrators see all),
/// so every action is open to any signed-in account here and checked against the project's members.
/// The mock API has the same rules in server/projects.js.
/// </summary>
public partial class ProjectsController(AppDb db, FileStore store) : ApiControllerBase(db)
{
    const string Manager = "Project manager";
    static readonly string[] ProjectRoles = [Manager, "Owner", "Field worker", "Advocate", "Surveyor", "Property valuer", "Bank valuer", "Other worker"];
    static readonly string[] Valuers = ["Property valuer", "Bank valuer"];

    /// <summary>
    /// A step a project type starts with. A "property" step is made once for each property in the project, so each property goes
    /// through the workflow on its own; a "project" step exists once for the whole project.
    /// </summary>
    record Definition(string Title, string[] Roles, int Stage, bool Valuation = false, bool Shared = false, string Scope = "property", string[]? Kinds = null, List<Need>? Requires = null, int Days = 0, string Approver = "", List<Check>? Checks = null);
    record ProjectType(string Code, string Name, string Description, Definition[] Steps, string BasedOn = "");

    static Definition D(string title, string[] roles, int stage, int days, bool valuation = false, bool shared = false, string scope = "property") => new(title, roles, stage, valuation, shared, scope, Days: days, Checks: StepRules.Standard.TryGetValue(title, out var checks) ? [.. checks] : null);
    static readonly string[] Papers = ["Field worker", "Owner"];

    static readonly ProjectType[] Types =
    [
        new("general", "General", "The standard steps, once for the whole project.",
        [
            D("Collect documents", Papers, 1, 5, shared: true, scope: "project"), D("Legal check", ["Advocate"], 2, 7, scope: "project"),
            D("Survey and site visit", ["Surveyor"], 2, 5, scope: "project"), D("Property valuation", ["Property valuer"], 3, 5, valuation: true, scope: "project"),
            D("Bank valuation", ["Bank valuer"], 3, 7, valuation: true, scope: "project"), D("Owner review and close", ["Owner"], 4, 3, scope: "project"),
        ]),
        new("valuation", "Valuation", "A market value for each property, with an independent bank valuation.",
        [
            D("Collect documents", Papers, 1, 5, shared: true), D("Survey and site visit", ["Surveyor"], 2, 5), D("Property valuation", ["Property valuer"], 3, 5, valuation: true),
            D("Bank valuation", ["Bank valuer"], 3, 7, valuation: true), D("Owner review and close", ["Owner"], 4, 3, scope: "project"),
        ]),
        new("due-diligence", "Due diligence", "Legal and title checks on each property before a purchase.",
        [
            D("Collect documents", Papers, 1, 5, shared: true), D("Legal check", ["Advocate"], 2, 7), D("Survey and site visit", ["Surveyor"], 2, 5),
            D("EC and title chain review", ["Advocate"], 3, 7), D("Owner review and close", ["Owner"], 4, 3, scope: "project"),
        ]),
        new("patta", "Patta and revenue records", "Getting or correcting the patta of each property.",
        [
            D("Collect documents", Papers, 1, 5, shared: true), D("Check online records and A-register", ["Field worker", "Advocate"], 2, 2),
            D("File the patta application", ["Owner", "Advocate"], 3, 3), D("Follow up the field inspection", ["Field worker"], 4, 15), D("Patta received and close", ["Owner"], 5, 15),
        ]),
        new("loan", "Loan and mortgage", "Checks and charge registration for each property offered as security.",
        [
            D("Collect documents", Papers, 1, 5, shared: true), D("Legal check", ["Advocate"], 2, 7), D("Bank valuation", ["Bank valuer"], 3, 7, valuation: true),
            D("Charge registration", ["Advocate"], 4, 5), D("Release and close", ["Owner"], 5, 5, scope: "project"),
        ]),
    ];
    // Codes are unique in the whole database, so those of another organization start with its own code.
    private string Prefix => Db.Tenant == Tenant.First ? "" : $"{Db.Tenant}.";
    internal static bool IsStandard(string code) => Types.Any(t => t.Code == code);
    static readonly System.Text.Json.JsonSerializerOptions Json = System.Text.Json.JsonSerializerOptions.Web;
    record SavedStep(string Title, string[] Roles, int Stage, string Scope, bool Valuation, bool Shared, string[]? Kinds, List<Need>? Requires = null, int Days = 0, string? Approver = null, List<Check>? Checks = null);
    record SavedType(string Code, string Name, string Description, List<SavedStep> Steps, string? BasedOn = null);
    static Definition ToDefinition(SavedStep x) => new(x.Title, x.Roles, x.Stage, x.Valuation, x.Shared, x.Scope, x.Kinds ?? [], SkillRules.Needs(x.Requires, x.Roles), x.Days, x.Approver ?? "", x.Checks ?? []);
    static SavedStep ToSaved(Definition d) => new(d.Title, d.Roles, d.Stage, d.Scope, d.Valuation, d.Shared && !d.Valuation, d.Scope == "property" ? d.Kinds ?? [] : [], d.Requires ?? [], d.Days, d.Approver, d.Checks ?? []);

    /// <summary>The pre-defined types, which are fixed, and the custom types an administrator has added.</summary>
    private async Task<List<ProjectType>> AllTypes()
    {
        var saved = (await Db.ProjectTypes.AsNoTracking().ToListAsync())
            .Select(r => System.Text.Json.JsonSerializer.Deserialize<SavedType>(r.Data, Json)!);
        ProjectType From(SavedType t) => new(t.Code, t.Name, t.Description, t.Steps.Select(ToDefinition).ToArray(), t.BasedOn ?? "");
        // Pre-defined types are fixed: an old saved row with a pre-defined code is ignored.
        return [.. Types, .. saved.Where(t => !IsStandard(t.Code)).Select(From)];
    }
    private static string TypeName(List<ProjectType> types, string code) => types.FirstOrDefault(t => t.Code == code)?.Name ?? "General";

    // A property step can be limited to some kinds of property: the first part of the property's type, such as "Residential".
    private static string Kind(string type) => type.Split('·')[0].Trim().ToLowerInvariant();
    private static bool Fits(Definition d, string propertyId, Func<string, string> kindOf) => d.Kinds is not { Length: > 0 } || d.Kinds.Contains(kindOf(propertyId));
    private async Task<Func<string, string>> KindsOf()
    {
        var kinds = await Db.Properties.AsNoTracking().Select(x => new { x.Id, x.Type }).ToDictionaryAsync(x => x.Id, x => Kind(x.Type));
        return id => kinds.GetValueOrDefault(id, "");
    }
    private static List<Definition>? ShapeOf(Project p) =>
        p.Shape.Length == 0 ? null : System.Text.Json.JsonSerializer.Deserialize<List<SavedStep>>(p.Shape, Json)!.Select(ToDefinition).ToList();
    private static string KeepShape(IEnumerable<Definition> shape) => System.Text.Json.JsonSerializer.Serialize(shape.Select(ToSaved), Json);
    const int MaxSteps = 99;

    // The number keeps steps of one stage in the order they were made.
    static string NewKey(int order) => $"S-{order:00}-{Guid.NewGuid():N}"[..13];

    static ProjectStep NewStep(string projectId, int order, Definition d, string propertyId = "")
    {
        var step = new ProjectStep { ProjectId = projectId, Key = NewKey(order), Title = d.Title, PropertyId = propertyId, Stage = d.Stage, Valuation = d.Valuation, Shared = d.Shared && !d.Valuation, Days = d.Days, ApproverRole = d.Approver };
        step.Roles = [.. d.Roles];
        SetChecks(step, d.Checks);
        SetNeeds(step, d.Requires);
        return step;
    }

    static void SetChecks(ProjectStep step, IEnumerable<Check>? checks)
    {
        step.Checks.Clear();
        step.Checks.AddRange((checks ?? []).Select((c, i) => new ProjectStepCheck { ProjectId = step.ProjectId, StepKey = step.Key, Position = i, Text = c.Text, Required = c.Required }));
    }
    static List<Check> ChecksOf(ProjectStep s) => s.Checks.OrderBy(c => c.Position).Select(c => new Check(c.Text, c.Required)).ToList();
    static List<Need> NeedsOf(ProjectStep s) => SkillRules.Needs(s.Skills.Select(x => new Need(x.Role, x.Skill, x.Minimum)), s.Roles);
    static bool Asks(Definition d, string skill) => (d.Requires ?? []).Any(n => n.Skill == skill);
    static void SetNeeds(ProjectStep step, IEnumerable<Need>? requires) => ProjectStep.Sync(step.Skills,
        SkillRules.Needs(requires, step.Roles).Select(n => new ProjectStepSkill { ProjectId = step.ProjectId, StepKey = step.Key, Role = n.Role, Skill = n.Skill, Minimum = n.Minimum }).ToList(),
        x => (x.Role, x.Skill), (old, next) => old.Minimum = next.Minimum);
    /// <summary>Keeps the records on which the assignment rests; none when nobody is assigned.</summary>
    static void SetMatches(ProjectStep step, SkillMatch? match) => ProjectStep.Sync(step.Matches,
        (match?.Found ?? []).Select(f => new ProjectStepSkillMatch { ProjectId = step.ProjectId, StepKey = step.Key, Role = f.Need.Role, Skill = f.Need.Skill, PersonAttributeId = f.Record.Id, Person = f.Record.Person, Day = DayOf(step) }).ToList(),
        x => (x.Role, x.Skill), (old, next) => (old.PersonAttributeId, old.Person, old.Day) = (next.PersonAttributeId, next.Person, next.Day));
    /// <summary>Skills are judged on the day of the work: the due date, or today for a step without one.</summary>
    static string DayOf(ProjectStep step) => step.DueOn.Length > 0 ? step.DueOn : Today;
    private static string Label(Need n, IEnumerable<AttributeDefinition> defs) =>
        (defs.FirstOrDefault(d => d.Code == n.Skill)?.Name ?? n.Skill) + (n.Minimum.Length > 0 ? $" (at least {n.Minimum})" : "");

    /// <summary>The definitions, and the records of these people.</summary>
    private async Task<(List<AttributeDefinition> Defs, List<PersonAttribute> Records)> SkillsOf(params string[] people) =>
        (await Db.AttributeDefinitions.AsNoTracking().OrderBy(d => d.Name).ToListAsync(), await Db.PersonAttributes.AsNoTracking().Where(g => people.Contains(g.Person)).OrderBy(g => g.Id).ToListAsync());

    /// <summary>The steps a list of definitions gives for these properties: property steps once for each, project steps once.</summary>
    static List<ProjectStep> StepsFor(string projectId, IEnumerable<Definition> definitions, IReadOnlyList<string> propertyIds, Func<string, string> kindOf, int start = 0)
    {
        var steps = new List<ProjectStep>();
        foreach (var d in definitions)
            if (d.Scope == "property") foreach (var id in propertyIds.Where(id => Fits(d, id, kindOf))) steps.Add(NewStep(projectId, start + steps.Count, d, id));
            else steps.Add(NewStep(projectId, start + steps.Count, d));
        return steps;
    }

    /// <summary>The shape of an existing project's steps, so another project can use it.</summary>
    static List<Definition> DefinitionsOf(IEnumerable<ProjectStep> steps)
    {
        var seen = new HashSet<string>();
        return Ordered(steps).Where(s => seen.Add(string.Join("|", s.PropertyId.Length > 0, s.Title, s.Stage, string.Join(",", s.Roles), s.Valuation, s.Shared, string.Join(",", NeedsOf(s)), s.Days, s.ApproverRole, string.Join(",", ChecksOf(s)))))
            .Select(s => new Definition(s.Title, [.. s.Roles], s.Stage, s.Valuation, s.Shared, s.PropertyId.Length > 0 ? "property" : "project", null, NeedsOf(s), s.Days, s.ApproverRole, ChecksOf(s))).ToList();
    }

    // One at a time: a database context does not allow two queries at once.
    private async Task<List<object>> TypesOut(IEnumerable<ProjectType> types)
    {
        var list = new List<object>();
        foreach (var t in types) list.Add(await TypeOut(t));
        return list;
    }

    private async Task<object> TypeOut(ProjectType t)
    {
        var all = await AllTypes();
        return new
        {
            code = t.Code, name = t.Name, description = t.Description,
            steps = t.Steps.Select(d => new { title = d.Title, roles = d.Roles, stage = d.Stage, scope = d.Scope, valuation = d.Valuation, shared = d.Shared, kinds = d.Kinds ?? [], requires = d.Requires ?? [], days = d.Days, approver = d.Approver, checks = (d.Checks ?? []).Select(c => new { text = c.Text, required = c.Required }) }),
            builtin = IsStandard(t.Code), basedOn = t.BasedOn, basedOnName = (t.BasedOn.Length > 0 ? all.FirstOrDefault(x => x.Code == t.BasedOn)?.Name : null) ?? "", inUse = await Db.Projects.CountAsync(p => p.Type == t.Code),
        };
    }

    private static bool PastDate(string v) =>
        DateOnly.TryParseExact(v, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) && day <= Clock.Today;

    // The valuer enters areas and rates; the totals are always worked out here, never taken from the page.
    private static (Appraisal? Result, string Error) Appraise(ValuationInput? input)
    {
        var bad = false;
        decimal Amount(string? value)
        {
            var raw = (value ?? "").Replace(",", "").Trim();
            if (raw.Length == 0) return 0;
            if (System.Text.RegularExpressions.Regex.IsMatch(raw, @"^\d{1,12}(\.\d{1,2})?$")) return decimal.Parse(raw, CultureInfo.InvariantCulture);
            bad = true;
            return 0;
        }
        var (landArea, landRate, guidelineRate) = (Amount(input?.LandArea), Amount(input?.LandRate), Amount(input?.GuidelineRate));
        var (buildingArea, buildingRate, depreciation, forcedPercent) = (Amount(input?.BuildingArea), Amount(input?.BuildingRate), Amount(input?.Depreciation), Amount(input?.ForcedPercent));
        if (bad) return (null, "Enter areas, rates and percentages as numbers");
        if (landArea == 0 && buildingArea == 0) return (null, "Enter the land area or the building area");
        if ((landArea > 0 && landRate == 0) || (buildingArea > 0 && buildingRate == 0)) return (null, "Enter a rate for each area");
        if (depreciation > 100 || forcedPercent > 100) return (null, "A percentage cannot be more than 100");
        var inspectedOn = Clean(input!.InspectedOn, 10);
        if (inspectedOn.Length > 0 && !PastDate(inspectedOn)) return (null, "Enter the inspection date; it cannot be in the future");
        decimal Round(decimal v) => Math.Round(v, MidpointRounding.AwayFromZero);
        var landValue = Round(landArea * landRate);
        var buildingValue = Round(buildingArea * buildingRate * (1 - depreciation / 100));
        var market = landValue + buildingValue;
        return (new Appraisal(landArea, landRate, guidelineRate, buildingArea, buildingRate, depreciation, forcedPercent,
            landValue, buildingValue, market, Round(landArea * guidelineRate), Round(market * forcedPercent / 100),
            inspectedOn, Clean(input.North), Clean(input.South), Clean(input.East), Clean(input.West)), "");
    }

    // Where the work was done, as the person's device reported it.
    private static string Place(string? value)
    {
        var m = System.Text.RegularExpressions.Regex.Match(Clean(value, 40), @"^(-?\d{1,2}\.\d{3,7}),\s?(-?\d{1,3}\.\d{3,7})$");
        return m.Success && Math.Abs(double.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture)) <= 90 && Math.Abs(double.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture)) <= 180
            ? $"{m.Groups[1].Value},{m.Groups[2].Value}" : "";
    }

    private static int DaysLate(ProjectStep s) =>
        DateOnly.TryParseExact(s.DueOn, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var due)
            ? Math.Max(0, Clock.Today.DayNumber - due.DayNumber) : 0;

    // Loans and charges are financial: the manager and the bank valuer keep them, and the owner may read them.
    private bool SeesLoans(Project p) => Manages(p) || RolesOf(p, Me).Any(r => r is "Bank valuer" or "Owner");
    private bool KeepsLoans(Project p) => Manages(p) || RolesOf(p, Me).Contains("Bank valuer");

    private bool Admin => User.IsInRole(Roles.Administrator);
    // Only an administrator creates projects and appoints their managers.
    private bool CanCreate => Admin;
    private static string Today => Clock.Day;

    private static IEnumerable<string> RolesOf(Project p, string name) => p.Members.Where(m => m.Name == name).Select(m => m.Role);
    /// <summary>The first unfinished step of other work that holds this person on any of these days (whole days, both ends count).</summary>
    private async Task<(Project Project, ProjectStep Step)?> ClashFor(Project project, ProjectStep step, string assignee, string from, string to)
    {
        // This project as it is now, which may not be saved yet.
        var held = (await Db.Set<ProjectStep>().AsNoTracking().Where(s => s.ProjectId != project.Id && s.Assignee == assignee && s.Status != "Approved" && s.Status != "Waiting outside" && s.DueOn != "").ToListAsync())
            // Waiting for an outside office does not keep the person busy.
            .Concat(project.Steps.Where(s => s.Assignee == assignee && s.Status is not ("Approved" or "Waiting outside") && s.DueOn != ""))
            .Where(s => !(s.ProjectId == project.Id && s.Key == step.Key))
            .Where(s => !(s.ProjectId == project.Id && (s.PropertyId.Length == 0 || step.PropertyId.Length == 0 || s.PropertyId == step.PropertyId)))
            .Where(s => string.CompareOrdinal(s.StartOn.Length > 0 ? s.StartOn : s.DueOn, to) <= 0 && string.CompareOrdinal(s.DueOn, from) >= 0)
            .OrderBy(s => s.DueOn, StringComparer.Ordinal).ThenBy(s => s.ProjectId, StringComparer.Ordinal).ThenBy(s => s.Key, StringComparer.Ordinal).FirstOrDefault();
        if (held is null) return null;
        var other = await Db.Projects.AsNoTracking().Include(x => x.Members).FirstAsync(x => x.Id == held.ProjectId);
        return (other, held);
    }

    private IActionResult Clash((Project Project, ProjectStep Step) c)
    {
        var (other, held) = c;
        var when = $"{(held.StartOn.Length > 0 ? held.StartOn : held.DueOn)} – {held.DueOn}";
        var assignee = held.Assignee;
        if (!(Admin || RolesOf(other, Me).Any())) return Conflict(new { error = $"{assignee} is already booked on other work in that period ({when})", code = "OVERLAP" });
        var names = held.PropertyId.Length > 0 ? Db.Properties.AsNoTracking().Where(x => x.Id == held.PropertyId).Select(x => x.Name).FirstOrDefault() : null;
        var place = held.PropertyId.Length > 0 ? $" for {names ?? held.PropertyId}" : "";
        return Conflict(new { error = $"{assignee} is already on \"{held.Title}\"{place} in {other.Name} ({when}), which overlaps", code = "OVERLAP" });
    }

    private bool Manages(Project p) => Admin || RolesOf(p, Me).Contains(Manager);
    // A property step waits only for earlier steps of its own property and of the whole project;
    // a step of the whole project waits for every earlier step.
    private static bool Waiting(Project p, ProjectStep step) => p.Steps.Any(s => s.Stage < step.Stage && s.Status != "Approved" &&
        (step.PropertyId.Length == 0 || s.PropertyId.Length == 0 || s.PropertyId == step.PropertyId));
    private static bool Overdue(ProjectStep s) => StatusRules.Overdue(s, Today);

    // The source papers are open to the whole team. What a step produces is open to the person doing it and the
    // manager, and to the others once approved. A valuer never sees the other valuation, so each stays independent.
    private bool CanRead(Project p, ProjectStep step)
    {
        if (Manages(p) || step.Assignee == Me) return true;
        var roles = RolesOf(p, Me).ToList();
        if (roles.Count == 0) return false;
        if (step.Valuation && roles.Any(Valuers.Contains)) return false;
        if (step.Shared) return true;
        return step.Status == "Approved";
    }

    private bool CanUpload(Project p, ProjectStep step) =>
        Manages(p) || (step.Status != "Approved" &&
            (step.Assignee == Me || (step.Shared && RolesOf(p, Me).Any(step.Roles.Contains))));

    /// <summary>The names of people without an account, loaded once for the request.</summary>
    private HashSet<string>? outside;
    private async Task<HashSet<string>> Outside() => outside ??= (await Db.People.AsNoTracking().Where(x => x.UserId == null).Select(x => x.Name).ToListAsync()).ToHashSet();
    /// <summary>The manager does the work of a step for a person who has no account: records that it began, and what was done.</summary>
    private bool ForOther(Project p, ProjectStep step) => Manages(p) && step.Assignee.Length > 0 && step.Assignee != Me
        && (outside ?? throw new InvalidOperationException("Outside() was not loaded")).Contains(step.Assignee);
    private bool Does(Project p, ProjectStep step) => (Me.Length > 0 && step.Assignee == Me) || ForOther(p, step);

    private List<string> Actions(Project p, ProjectStep step)
    {
        var (manager, mine, waiting, list) = (Manages(p), Does(p, step), Waiting(p, step), new List<string>());
        if (manager && step.Status != "Approved") list.Add("assign");
        if (mine && !waiting && step.Status is "Not started" or "Returned") list.Add("start");
        if (mine && !waiting && step.Status is "In progress" or "Returned") list.Add("submit");
        if (mine && !waiting && step.Status == "In progress") list.Add("outside");
        if ((mine || manager) && step.Status == "Waiting outside") list.Add("back");
        // The approver role of the step approves; without one, the manager. Never the person who submitted or recorded it.
        var approves = step.ApproverRole.Length > 0 ? Admin || RolesOf(p, Me).Contains(step.ApproverRole) : manager;
        if ((approves || manager) && step.Status == "Submitted" && step.SubmittedBy != Me && step.RecordedBy != Me)
        {
            if (approves && !waiting) list.Add("approve");
            list.Add("return");
        }
        if (manager && step.Status == "Approved") list.Add("return");
        if (manager && step.Status is "Not started" or "In progress" or "Returned") list.Add("hold");
        if (manager && step.Status == "On hold") list.Add("resume");
        return list;
    }

    private static IEnumerable<ProjectStep> Ordered(Project p) => Ordered(p.Steps);
    private static IEnumerable<ProjectStep> Ordered(IEnumerable<ProjectStep> steps) => steps.OrderBy(s => s.Stage).ThenBy(s => s.Key, StringComparer.Ordinal);

    private static (string Status, int Approved, int Total, List<string> Current, int Overdue) Summary(Project p)
    {
        var open = Ordered(p).Where(s => s.Status != "Approved").ToList();
        var stage = open.Count > 0 ? open.Min(s => s.Stage) : 0;
        return (open.Count > 0 ? "Active" : "Completed", p.Steps.Count - open.Count, p.Steps.Count,
            open.Where(s => s.Stage == stage).Select(s => s.Title).Distinct().ToList(), p.Steps.Count(Overdue));
    }

    private IQueryable<Project> Whole() => Db.Projects.Include(p => p.Members).Include(p => p.Steps).ThenInclude(s => s.StepRoles)
        .Include(p => p.Steps).ThenInclude(s => s.Skills).Include(p => p.Steps).ThenInclude(s => s.Matches).Include(p => p.Steps).ThenInclude(s => s.Checks).AsSplitQuery();

    // Null when there is no such project, or this person has no part in it: the two look the same.
    private async Task<Project?> Mine(string projectId)
    {
        await Outside();
        return await Whole().FirstOrDefaultAsync(p => p.Id == projectId) is { } p && (Admin || RolesOf(p, Me).Any()) ? p : null;
    }

    /// <summary>Accounts and people without one, who can be on a team.</summary>
    private async Task<List<string>> Choosable() => [.. (await People()).Concat(await Db.People.AsNoTracking().Where(x => x.UserId == null && x.Active).Select(x => x.Name).ToListAsync()).Order(StringComparer.Ordinal)];
    /// <summary>For each role, who of the organization holds what the open steps of that role need, and what the others miss.</summary>
    private async Task<Dictionary<string, object>> Fit(Project p)
    {
        var people = await Choosable();
        var (defs, held) = await SkillsOf([.. people]);
        return (await RolesNow()).Where(r => r != Manager).ToDictionary(role => role, role =>
        {
            var steps = p.Steps.Where(s => s.Status != "Approved" && s.Roles.Contains(role)).ToList();
            return (object)people.Select(name => new
            {
                name,
                missing = steps.SelectMany(s => SkillRules.Match(name, [role], [role], NeedsOf(s), DayOf(s), held, defs)?.Missing.Select(n => Label(n, defs)) ?? []).Distinct().ToList(),
            }).ToList();
        });
    }

    /// <summary>Why a name cannot be put on a team, or empty.</summary>
    private async Task<string> Refused(string name, bool manager)
    {
        if (await Db.People.AsNoTracking().FirstOrDefaultAsync(x => x.Name == name && x.UserId == null) is { } person)
            return manager ? "The project manager needs an account" : person.Active ? "" : "Choose a person from the list";
        return (await People()).Contains(name) ? "" : manager ? "Choose a person who has an account" : "Choose a person from the list";
    }
    private Task<List<string>> People() => Db.Users.Where(u => u.Active).OrderBy(u => u.DisplayName).Select(u => u.DisplayName).ToListAsync();

    private void Log(Project p, string step, string action, string detail = "") =>
        Db.Add(new ProjectLog { ProjectId = p.Id, At = DateTime.UtcNow, Actor = Me, Step = step, Action = action, Detail = detail });

    private async Task<object> View(Project p)
    {
        var outsiders = await Db.People.AsNoTracking().Where(x => x.UserId == null).OrderBy(x => x.Name).ToListAsync();
        outside = outsiders.Select(x => x.Name).ToHashSet();
        var manages = Manages(p);
        var files = await Db.ProjectFiles.AsNoTracking().Where(f => f.ProjectId == p.Id && !f.Withdrawn).OrderBy(f => f.Id).ToListAsync();
        var history = await Db.ProjectLogs.AsNoTracking().Where(h => h.ProjectId == p.Id).OrderByDescending(h => h.Seq).ToListAsync();
        var properties = await Db.Properties.AsNoTracking().OrderByDescending(x => x.Id).Select(x => new { x.Id, x.Name, x.Address, x.Owner, x.Survey, x.Area }).ToListAsync();
        var seesLoans = SeesLoans(p);
        var loans = seesLoans ? await Db.ProjectLoans.AsNoTracking().Where(l => l.ProjectId == p.Id).OrderBy(l => l.Date).ThenBy(l => l.Id).ToListAsync() : [];
        var s = Summary(p);
        var names = p.Members.Select(m => m.Name).Concat(p.Steps.SelectMany(x => x.Matches).Select(m => m.Person)).Distinct().ToArray();
        var (defs, held) = await SkillsOf(names);
        var all = await RolesNow();
        return new
        {
            id = p.Id, name = p.Name, client = p.Client, description = p.Description, requestId = p.RequestId, type = p.Type, typeName = TypeName(await AllTypes(), p.Type),
            status = s.Status, approved = s.Approved, total = s.Total, current = s.Current, overdue = s.Overdue,
            canManage = manages, roles = all,
            tasks = manages ? await TasksOut() : [],
            roleNeeds = manages ? await RoleNeedsOut() : new Dictionary<string, List<RoleNeed>>(),
            // Account names are given only to those who choose the team.
            people = manages ? await Choosable() : [],
            fit = manages ? await Fit(p) : new Dictionary<string, object>(),
            // Team members without an account; their contact details only for those who manage the project.
            outside = outsiders.Where(x => p.Members.Any(m => m.Name == x.Name)).Select(x => PeopleController.Out(x, manages)),
            appoints = Admin,
            members = p.Members.OrderBy(m => Array.IndexOf(all, m.Role)).ThenBy(m => m.Name).Select(m => new { name = m.Name, role = m.Role }),
            properties = properties.Where(x => p.PropertyIds.Contains(x.Id)),
            loans = loans.Select(l => new { id = l.Id, propertyId = l.PropertyId, financier = l.Financier, reference = l.Reference, amount = l.Amount.ToString("0.##", CultureInfo.InvariantCulture), date = l.Date, releasedOn = l.ReleasedOn }),
            seesLoans, keepsLoans = KeepsLoans(p),
            choices = manages ? properties.Select(x => new { x.Id, x.Name }).ToList() : [],
            skills = manages ? defs.Select(d => new { code = d.Code, name = d.Name, valueType = d.ValueType, choices = d.Choices }).ToList() : [],
            // One line for the whole project and one for each property that has steps.
            progress = p.PropertyIds.Select(id => properties.FirstOrDefault(x => x.Id == id)).Where(x => x is not null).Select(x => new { propertyId = x!.Id, name = x.Name })
                .Concat(new[] { new { propertyId = "", name = "Whole project" } })
                .Select(g => new { g.propertyId, g.name, approved = p.Steps.Count(x => x.PropertyId == g.propertyId && x.Status == "Approved"), total = p.Steps.Count(x => x.PropertyId == g.propertyId) })
                .Where(g => g.total > 0).ToList(),
            steps = Ordered(p).Select(step =>
            {
                // Who on the team can be given the step, and what the others with one of its roles are missing.
                var matches = p.Members.OrderBy(m => Array.IndexOf(all, m.Role)).ThenBy(m => m.Name).Select(m => m.Name).Distinct()
                    .Select(name => (Name: name, Match: SkillRules.Match(name, RolesOf(p, name), step.Roles, NeedsOf(step), DayOf(step), held, defs))).Where(x => x.Match is not null).ToList();
                var read = CanRead(p, step);
                return new
                {
                    key = step.Key, title = step.Title, roles = step.Roles, stage = step.Stage, valuation = step.Valuation, shared = step.Shared, propertyId = step.PropertyId,
                    requires = NeedsOf(step).Select(n => new { role = n.Role, skill = n.Skill, minimum = n.Minimum, name = defs.FirstOrDefault(d => d.Code == n.Skill)?.Name ?? n.Skill }),
                    eligible = matches.Where(x => x.Match!.Missing.Count == 0).Select(x => x.Name),
                    lacking = matches.Where(x => x.Match!.Missing.Count > 0).Select(x => new { name = x.Name, role = x.Match!.Role, missing = x.Match.Missing.Select(n => Label(n, defs)) }),
                    // What was relied on when the person was assigned. It is about the person, so only the manager sees it.
                    matches = manages ? NeedsOf(step).SelectMany(n => step.Matches.Where(m => m.Role == n.Role && m.Skill == n.Skill)).Select(m =>
                    {
                        var record = held.FirstOrDefault(g => g.Id == m.PersonAttributeId);
                        return new { role = m.Role, skill = m.Skill, name = defs.FirstOrDefault(d => d.Code == m.Skill)?.Name ?? m.Skill, person = m.Person, value = record?.Value ?? "", reference = record?.Reference ?? "", validTo = record?.ValidTo ?? "", day = m.Day };
                    }).ToList() : [],
                    editable = manages && step.Status == "Not started" && !files.Any(f => f.Step == step.Key),
                    assignee = step.Assignee, startOn = step.StartOn, dueOn = step.DueOn, days = step.Days, dated = step.Dated, status = step.Status,
                    note = read ? step.Note : "", value = read ? step.Value : "", hidden = !read && (step.Note.Length > 0 || step.Value.Length > 0),
                    details = read && step.Details.Length > 0 ? System.Text.Json.Nodes.JsonNode.Parse(step.Details) : null,
                    location = read ? step.Location : "", submittedBy = read ? step.SubmittedBy : "", recordedBy = read ? step.RecordedBy : "",
                    onBehalf = step.Status != "Approved" && ForOther(p, step),
                    approver = step.ApproverRole, checks = step.Checks.OrderBy(c => c.Position).Select(c => new { text = c.Text, required = c.Required, doneBy = c.DoneBy, doneOn = c.DoneOn }),
                    outside = step.Status == "Waiting outside" ? new { office = step.OutsideOffice, reference = step.OutsideReference, filedOn = step.OutsideFiledOn, expectedOn = step.OutsideExpectedOn } : null,
                    officeLate = StepRules.OfficeLate(step, Today),
                    lateDays = step.Status == "Approved" ? 0 : DaysLate(step),
                    waiting = step.Status != "Approved" && Waiting(p, step), overdue = Overdue(step),
                    actions = Actions(p, step), canUpload = CanUpload(p, step),
                    files = files.Where(f => f.Step == step.Key && (read || f.UploadedBy == Me))
                        .Select(f => new { id = f.Id, fileName = f.FileName, size = f.Size, uploadedBy = f.UploadedBy, uploadedAt = f.UploadedAt, canWithdraw = manages || f.UploadedBy == Me }),
                };
            }),
            history = history.Select(h =>
            {
                var step = p.Steps.FirstOrDefault(x => x.Key == h.Step);
                var closed = (step is not null && !CanRead(p, step)) || (h.Step == "loans" && !seesLoans);
                return new { at = h.At, actor = h.Actor, action = h.Action, step = step?.Title ?? "", propertyId = step?.PropertyId ?? "", detail = closed ? "" : h.Detail };
            }),
            persistent = true,
        };
    }

    [HttpGet("projects"), OwnerAllowed]
    public async Task<IActionResult> List()
    {
        var mine = (await Whole().AsNoTracking().OrderBy(p => p.Id).ToListAsync()).Where(p => Admin || RolesOf(p, Me).Any()).ToList();
        await Outside();
        var allTypes = await AllTypes();
        var opportunities = await OpportunitiesOfProjects();
        var items = mine.Select(p =>
        {
            var s = Summary(p);
            return new { id = p.Id, name = p.Name, client = p.Client, type = p.Type, typeName = TypeName(allTypes, p.Type), status = s.Status, approved = s.Approved, total = s.Total, current = s.Current, overdue = s.Overdue, propertyIds = p.PropertyIds, canManage = Manages(p), opportunity = opportunities.GetValueOrDefault(p.Id) };
        });
        var names = await Db.Properties.AsNoTracking().Select(x => new { x.Id, x.Name }).ToDictionaryAsync(x => x.Id, x => x.Name);
        var work = mine.SelectMany(p => Ordered(p).SelectMany(step =>
        {
            var can = Actions(p, step);
            var todo = can.Contains("approve") ? "Approve" : can.Contains("submit") || can.Contains("start") ? "Do" : "";
            return todo.Length == 0 ? [] : new[] { new { projectId = p.Id, project = p.Name, step = step.Title, propertyId = step.PropertyId, property = names.GetValueOrDefault(step.PropertyId, ""), status = step.Status, dueOn = step.DueOn, overdue = Overdue(step), todo } };
        }));
        return Ok(new
        {
            items, work, canCreate = CanCreate, roles = await RolesNow(), types = await TypesOut(allTypes),
            people = CanCreate ? await People() : [],
            choices = CanCreate ? await Db.Properties.OrderByDescending(x => x.Id).Select(x => new { x.Id, x.Name }).ToListAsync() : [],
            persistent = true,
        });
    }

    /// <summary>The work list: every open step that this person has to do or approve, and those of the projects they manage.</summary>
    [HttpGet("tasks")]
    public async Task<IActionResult> Tasks()
    {
        var names = await Db.Properties.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name);
        await Outside();
        var rows = (await Whole().AsNoTracking().OrderBy(p => p.Id).ToListAsync()).Where(p => Admin || RolesOf(p, Me).Any())
            .SelectMany(p => Ordered(p).Where(s => s.Status != "Approved").Select(s =>
            {
                var (can, own) = (Actions(p, s), Does(p, s));
                var todo = can.Contains("approve") ? "Approve" : can.Contains("submit") || can.Contains("start") ? "Do"
                    : !own ? "" : s.Status == "Submitted" ? "With the manager" : s.Status == "On hold" ? "On hold" : s.Status == "Waiting outside" ? "Waiting for the office" : "Waits for the earlier steps";
                return (Own: own, Managed: Manages(p), Row: new
                {
                    projectId = p.Id, project = p.Name, key = s.Key, step = s.Title, propertyId = s.PropertyId, property = names.GetValueOrDefault(s.PropertyId, ""), status = s.Status,
                    assignee = s.Assignee, dueOn = s.DueOn, overdue = Overdue(s), waiting = Waiting(p, s), todo,
                });
            })).OrderBy(r => r.Row.dueOn.Length > 0 ? r.Row.dueOn : "9999", StringComparer.Ordinal).ToList();
        // One list: the steps of the projects and the work and decisions of their plans.
        var plans = new PlanController(Db, store) { ControllerContext = ControllerContext };
        var (planMine, planTeam) = await plans.Worklist();
        var web = new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web);
        static string Due(System.Text.Json.Nodes.JsonObject r) => r["dueOn"]?.GetValue<string>() is { Length: > 0 } d ? d : "9999";
        List<System.Text.Json.Nodes.JsonObject> Merge(IEnumerable<object> steps, List<System.Text.Json.Nodes.JsonObject> planned) =>
            [.. steps.Select(r => System.Text.Json.JsonSerializer.SerializeToNode(r, web)!.AsObject()).Concat(planned).OrderBy(Due, StringComparer.Ordinal)];
        // Pricing requests waiting for this person join the same list.
        planMine.AddRange(await new PricingController(Db, store) { ControllerContext = ControllerContext }.Work());
        planMine.AddRange(await new SiteVisitsController(Db) { ControllerContext = ControllerContext }.Work());
        var mine = Merge(rows.Where(r => r.Own || r.Row.todo == "Approve").Select(r => (object)r.Row), planMine);
        var team = Merge(rows.Where(r => r.Managed).Select(r => (object)r.Row), planTeam);
        static object[] Stat(string label, int value, string foot, string icon) => [label, value, foot, icon];
        return Ok(new
        {
            stats = new[]
            {
                Stat("My open work", mine.Count, "To do or to approve", "▤"), Stat("Overdue", mine.Count(r => r["overdue"]!.GetValue<bool>()), "Due date has passed", "⚠"),
                Stat("Due within a week", mine.Count(r => StatusRules.DueSoon(r["dueOn"]!.GetValue<string>())), "Including today", "◷"), Stat("To approve", mine.Count(r => r["todo"]!.GetValue<string>() == "Approve"), "Submitted by others", "✓"),
            },
            mine, team,
        });
    }

    [HttpPost("projects"), OwnerAllowed]
    public async Task<IActionResult> Create(NewProject input)
    {
        if (!CanCreate) return Fail(403, "You do not have permission to do this");
        var (name, manager) = (Clean(input.Name, 150), Clean(input.Manager, 100));
        if (name.Length == 0) return Fail(400, "Name the project");
        if (manager.Length == 0) return Fail(400, "Name the project manager");
        if (await Refused(manager, true) is { Length: > 0 } notManager) return Fail(400, notManager);
        var wanted = (input.PropertyIds ?? []).Distinct().ToList();
        if (await Db.Properties.CountAsync(x => wanted.Contains(x.Id)) != wanted.Count) return Fail(400, "Choose registered properties");
        // The steps of an earlier project can be used again; its people, results and documents are not copied.
        var copyFrom = Clean(input.CopyFrom);
        var source = copyFrom.Length > 0 ? await Mine(copyFrom) : null;
        if (copyFrom.Length > 0 && source is null) return Fail(400, "Choose a project to copy the steps from");
        var type = source is not null ? source.Type : Clean(input.Type).Length > 0 ? Clean(input.Type) : "general";
        var allTypes = await AllTypes();
        if (allTypes.FirstOrDefault(t => t.Code == type) is not { } chosen) return Fail(400, "Choose a project type");
        // A request starts one project, and that project is about its property.
        const string taken = "Choose a request that is still open";
        var requestId = Clean(input.RequestId);
        await using var turn = requestId.Length > 0 ? await Db.Database.BeginTransactionAsync() : null;
        if (requestId.Length > 0)
        {
            // Someone may be declining it at this moment.
            await Db.Lock($"request:{requestId}");
            RequestRow? request = await Db.Requests.AsNoTracking().FirstOrDefaultAsync(r => r.Id == requestId);
            request ??= await Db.ServiceRequests.AsNoTracking().FirstOrDefaultAsync(r => r.Id == requestId);
            if (request is null || request.Closed || await Db.Projects.AnyAsync(x => x.RequestId == requestId)) return Fail(400, taken);
            if (!wanted.Contains(request.PropertyId)) return Fail(400, "The project must include the property of the request");
        }
        var kindOf = await KindsOf();
        var project = new Project
        {
            Type = type, RequestId = requestId,
            Id = $"PRJ-{await Db.Next("project_number"):0000}", Name = name, Client = Clean(input.Client, 150), Description = Clean(input.Description, 1000),
            PropertyIds = wanted, CreatedBy = Me, CreatedAt = DateTime.UtcNow,
        };
        project.Members.Add(new ProjectMember { ProjectId = project.Id, Name = manager, Role = Manager });
        // What a new property of this project gets is kept with the project, so later changes to the type do not alter it.
        var wholeProject = (source is null ? chosen.Steps.ToList() : DefinitionsOf(source.Steps)).Where(d => d.Scope == "project").ToList();
        var shape = (source is null ? chosen.Steps.Where(d => d.Scope == "property").ToList() : ShapeOf(source) ?? DefinitionsOf(source.Steps).Where(d => d.Scope == "property").ToList()).Select(d => d with { Scope = "property" }).ToList();
        project.Shape = KeepShape(shape);
        project.Steps.AddRange(StepsFor(project.Id, shape.Concat(wholeProject).OrderBy(d => d.Stage), wanted, kindOf));
        await RoleNeeded(project.Steps);
        if (project.Steps.Count > MaxSteps) return Fail(409, $"A project can have {MaxSteps} steps");
        await SetDates(project);
        Db.Add(project);
        Log(project, "", "Project created", string.Join(" · ", new[] { name, requestId }.Where(x => x.Length > 0)));
        try { await Db.SaveChangesAsync(); if (turn is not null) await turn.CommitAsync(); }
        catch (DbUpdateException e) when (Broke(e, PostgresErrorCodes.UniqueViolation)) { return Fail(400, taken); }
        return Created201(await View(project));
    }

    /// <summary>The project types and the steps each one starts with.</summary>
    [HttpGet("project-types"), OwnerAllowed]
    public async Task<IActionResult> ProjectTypes() => Ok(new
    {
        items = await TypesOut(await AllTypes()),
        roles = (await RolesNow()).Where(r => r != Manager),
        tasks = await TasksOut(),
        roleNeeds = await RoleNeedsOut(),
        kinds = (await Db.Properties.AsNoTracking().Select(x => x.Type).ToListAsync()).Select(t => t.Split('·')[0].Trim()).Where(k => k.Length > 0).Distinct().Order(StringComparer.Ordinal),
    });

    /// <summary>An administrator adds a type or changes one. Projects already made keep the steps they have.</summary>
    [HttpPost("project-types"), OwnerAllowed]
    public async Task<IActionResult> SaveType(TypeInput input)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var (name, description, given) = (Clean(input.Name, 80), Clean(input.Description, 300), Clean(input.Code));
        if (name.Length == 0) return Fail(400, "Name the project type");
        var types = await AllTypes();
        var existing = given.Length > 0 ? types.FirstOrDefault(t => t.Code == given) : null;
        if (given.Length > 0 && existing is null) return Fail(404, "Project type not found");
        if (existing is not null && IsStandard(existing.Code)) return Fail(409, "A pre-defined type cannot be changed. Make a custom type based on it");
        var basis = existing is not null ? existing.BasedOn : Clean(input.BasedOn);
        var basedType = basis.Length > 0 ? types.FirstOrDefault(t => t.Code == basis) : null;
        if (basis.Length > 0 && basedType is null) return Fail(400, "Choose a type to base this on");
        // With no steps given, a type based on another starts with that type's steps.
        var raw = input.Steps is { Count: > 0 } ? input.Steps
            : existing is null && basedType is not null ? basedType.Steps.Select(d => new TypeStepInput(d.Title, d.Stage, d.Scope, d.Roles.ToList(), d.Kinds?.ToList(), d.Valuation, d.Shared, d.Requires, d.Days)).ToList() : [];
        if (raw.Count == 0) return Fail(400, "A project type needs at least one step");
        if (raw.Count > 30) return Fail(400, "A project type can have 30 steps");
        var defined = await Db.AttributeDefinitions.AsNoTracking().ToListAsync();
        var steps = new List<SavedStep>();
        var all = await RolesNow();
        foreach (var d in raw)
        {
            var (title, scope) = (Clean(d.Title, 100), d.Scope == "project" ? "project" : "property");
            var roles = (d.Roles ?? []).Distinct().Where(r => all.Contains(r) && r != Manager).ToArray();
            if (title.Length == 0) return Fail(400, "Name every step");
            if (roles.Length == 0) return Fail(400, "Choose who can do each step");
            if (d.Stage is not ({ } stage and >= 1 and <= 20)) return Fail(400, "Enter a stage from 1 to 20");
            if (d.Days is < 0 or > WorkDays.Most) return Fail(400, "Enter the working days from 0 to 250");
            var kinds = (d.Kinds ?? []).Select(k => Clean(k, 40).ToLowerInvariant()).Where(k => k.Length > 0).Distinct().Take(10).ToArray();
            var valuation = d.Valuation == true;
            var (approver, whoError) = StepRules.ReadApprover(d.Approver, all);
            var (checks, checkError) = StepRules.ReadChecks(d.Checks);
            if (whoError.Length > 0 || checkError.Length > 0) return Fail(400, whoError.Length > 0 ? whoError : checkError);
            var (requires, error) = SkillRules.Read(d.Requires, roles, defined);
            if (error.Length > 0) return Fail(400, error);
            steps.Add(new SavedStep(title, roles, stage, scope, valuation, d.Shared == true && !valuation, scope == "property" ? kinds : [], requires, d.Days ?? 0, approver, checks));
        }
        var code = given;
        if (code.Length == 0)
        {
            var slug = System.Text.RegularExpressions.Regex.Replace(name.ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
            var @base = Prefix + (slug.Length > 0 ? slug : "type");
            code = @base;
            for (var n = 2; types.Any(t => t.Code == code); n++) code = $"{@base}-{n}";
        }
        var data = System.Text.Json.JsonSerializer.Serialize(new SavedType(code, name, description, [.. steps.OrderBy(x => x.Stage)], basis), Json);
        var row = await Db.ProjectTypes.FindAsync(code);
        if (row is null) Db.ProjectTypes.Add(new ProjectTypeRow { Code = code, Data = data }); else row.Data = data;
        await Db.SaveChangesAsync();
        var saved = (await AllTypes()).First(t => t.Code == code);
        return given.Length > 0 ? Ok(await TypeOut(saved)) : Created201(await TypeOut(saved));
    }

    /// <summary>A custom type is removed if no project uses it and no other type is based on it.</summary>
    [HttpPost("project-types/{code}/remove"), OwnerAllowed]
    public async Task<IActionResult> RemoveType(string code)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        if (!(await AllTypes()).Any(t => t.Code == code)) return Fail(404, "Project type not found");
        if (IsStandard(code)) return Fail(409, "A pre-defined type cannot be removed");
        if (await Db.Projects.AnyAsync(p => p.Type == code)) return Fail(409, "Projects use this type, so it cannot be removed");
        if ((await AllTypes()).Any(t => t.BasedOn == code)) return Fail(409, "Another type is based on this one, so it cannot be removed");
        Db.ProjectTypes.Remove((await Db.ProjectTypes.FindAsync(code))!);
        await Db.SaveChangesAsync();
        return Ok(new { code });
    }

    // Skills, certificates and special features of people (entity-attribute-value). Only an administrator reads or changes them.
    private static readonly string[] AttributeKinds = ["skill", "certification", "experience", "feature"], ValueTypes = ["flag", "number", "text", "date", "choice"];
    private static bool RealDay(string v) => DateOnly.TryParseExact(v, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    private static bool Asks(Project p, string skill) => (ShapeOf(p) ?? []).Any(d => Asks(d, skill)) || p.Steps.Any(s => s.Skills.Any(x => x.Skill == skill));
    private async Task<bool> Asked(string skill) =>
        (await AllTypes()).Any(t => t.Steps.Any(d => Asks(d, skill))) || (await Whole().AsNoTracking().ToListAsync()).Any(p => Asks(p, skill));
    /// <summary>
    /// A step with a number of days gets its dates when it can begin. `Dated` says who set them: "auto", "person", or "clash"
    /// when its person is not free or not fit then, which leaves the dates to the manager. Dates set by a person are never changed.
    /// </summary>
    private async Task SetDates(Project p)
    {
        // An earlier step was opened again: the dates come back when this one can begin.
        foreach (var s in p.Steps.Where(s => s.Dated == "auto" && s.Status == "Not started" && Waiting(p, s))) (s.StartOn, s.DueOn, s.Dated) = ("", "", "");
        var ready = Ordered(p).Where(s => s.Days > 0 && s.Dated.Length == 0 && s.DueOn.Length == 0 && s.Status is not ("Approved" or "On hold") && !Waiting(p, s)).ToList();
        if (ready.Count == 0) return;
        var off = await Db.Holidays.AsNoTracking().Select(h => h.Day).ToListAsync();
        var (defs, held) = await SkillsOf(ready.Select(s => s.Assignee).Where(x => x.Length > 0).Distinct().ToArray());
        foreach (var s in ready)
        {
            var (startOn, dueOn) = WorkDays.Dates(Today, s.Days, off);
            if (s.Assignee.Length > 0)
            {
                // Someone is giving this person other work at this moment. The next change of the project sets the dates.
                if (!await Db.TryLock($"person:{s.Assignee}")) continue;
                var match = SkillRules.Match(s.Assignee, RolesOf(p, s.Assignee), s.Roles, NeedsOf(s), dueOn, held, defs);
                if (match is not { Missing.Count: 0 } || await ClashFor(p, s, s.Assignee, startOn, dueOn) is not null) { s.Dated = "clash"; continue; }
                (s.StartOn, s.DueOn, s.Dated) = (startOn, dueOn, "auto");
                SetMatches(s, match);
            }
            else (s.StartOn, s.DueOn, s.Dated) = (startOn, dueOn, "auto");
        }
    }

    /// <summary>Reminders: what wants this person's attention now. They come from the steps, so one disappears when the thing is done.</summary>
    [HttpGet("notices"), OwnerAllowed]
    public async Task<IActionResult> Notices()
    {
        var projects = (await Whole().AsNoTracking().OrderBy(p => p.Id).ToListAsync()).Where(p => Admin || RolesOf(p, Me).Any()).ToList();
        var names = await Db.Properties.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name);
        await Outside();
        var (defs, held) = await SkillsOf(projects.Where(Manages).SelectMany(p => p.Steps).Where(s => s.Status != "Approved" && s.Assignee.Length > 0).Select(s => s.Assignee).Distinct().ToArray());
        var items = projects.SelectMany(p => Ordered(p).Where(s => s.Status != "Approved").Select(s =>
        {
            var (own, manager, waiting) = (Does(p, s), Manages(p), Waiting(p, s));
            var working = own && s.Status != "Submitted";
            bool Is(string kind) => kind switch
            {
                "Waiting for your approval" => Actions(p, s).Contains("approve"),
                "Overdue" => Overdue(s) && (manager || working),
                "Returned to you" => own && s.Status == "Returned",
                "The office is late" => (manager || own) && StepRules.OfficeLate(s, Today),
                "The person no longer holds what is needed" => manager && s.Assignee.Length > 0 && SkillRules.Match(s.Assignee, RolesOf(p, s.Assignee), s.Roles, NeedsOf(s), DayOf(s), held, defs) is not { Missing.Count: 0 },
                "Due soon" => working && !waiting && WorkDays.IsSoon(s.DueOn, Today),
                "Nobody is assigned" => manager && s.Assignee.Length == 0 && !waiting && s.Status != "On hold",
                "No due date: the person has other work then" => manager && s.Dated == "clash",
                _ => own && !waiting && s.Status == "Not started",
            };
            return new { kind = WorkDays.Notices.FirstOrDefault(Is) ?? "", projectId = p.Id, project = p.Name, key = s.Key, step = s.Title, propertyId = s.PropertyId, property = names.GetValueOrDefault(s.PropertyId, ""), assignee = s.Assignee, dueOn = s.DueOn, overdue = Overdue(s) };
        })).Where(x => x.kind.Length > 0);
        return Ok(new { items = items.OrderBy(x => Array.IndexOf(WorkDays.Notices, x.kind)).ThenBy(x => x.dueOn.Length > 0 ? x.dueOn : "9999", StringComparer.Ordinal) });
    }

    /// <summary>False when something else was saved meanwhile that does not go with this change. The database checks that at the end.</summary>
    private async Task<bool> Saved()
    {
        static bool Clash(Exception? e) => e is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation or PostgresErrorCodes.CheckViolation };
        try
        {
            await Db.SaveChangesAsync();
            if (Db.Database.CurrentTransaction is { } turn) await turn.CommitAsync();
            return true;
        }
        catch (Exception e) when (e is DbUpdateConcurrencyException || Clash(e) || Clash(e.InnerException)) { return false; }
    }
    private static bool Broke(DbUpdateException e, string state) => e.InnerException is PostgresException p && p.SqlState == state;

    [HttpGet("attributes"), OwnerAllowed]
    public async Task<IActionResult> Attributes()
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var (defs, held) = (await Db.AttributeDefinitions.AsNoTracking().OrderBy(d => d.Name).ToListAsync(), await Db.PersonAttributes.AsNoTracking().OrderBy(g => g.Id).ToListAsync());
        var types = await AllTypes();
        var projects = await Whole().AsNoTracking().ToListAsync();
        var named = defs.ToDictionary(d => d.Code);
        object GrantOut(PersonAttribute g) => new { id = g.Id, definition = g.Definition, name = named.GetValueOrDefault(g.Definition)?.Name ?? g.Definition, kind = named.GetValueOrDefault(g.Definition)?.Kind ?? "", value = g.Value, validFrom = g.ValidFrom, validTo = g.ValidTo, reference = g.Reference, expired = !SkillRules.Holds(g, Today) };
        var members = await Db.Set<ProjectMember>().AsNoTracking().Select(m => m.Name).ToListAsync();
        var accounts = await (from u in Db.Users.AsNoTracking() join l in Db.UserRoles on u.Id equals l.UserId join r in Db.Roles on l.RoleId equals r.Id select new { u.DisplayName, u.Active, Role = r.Name }).ToListAsync();
        var outsiders = await Db.People.AsNoTracking().Where(x => x.UserId == null).ToListAsync();
        var people = held.Select(g => g.Person).Concat(members).Concat(accounts.Where(a => a.Active).Select(a => a.DisplayName)).Concat(outsiders.Select(x => x.Name)).Distinct().Order(StringComparer.Ordinal).ToList();
        var steps = projects.SelectMany(p => p.Steps).ToList();
        return Ok(new
        {
            definitions = defs.Select(d => new
            {
                code = d.Code, name = d.Name, kind = d.Kind, valueType = d.ValueType, choices = d.Choices, hasExpiry = d.HasExpiry,
                inUse = held.Count(g => g.Definition == d.Code) + types.Count(t => t.Steps.Any(x => Asks(x, d.Code))) + projects.Count(p => Asks(p, d.Code)),
            }),
            people = people.Select(person => new
            {
                person, account = accounts.FirstOrDefault(a => a.DisplayName == person)?.Role ?? "", active = accounts.FirstOrDefault(a => a.DisplayName == person)?.Active ?? outsiders.FirstOrDefault(x => x.Name == person)?.Active ?? true,
                outside = outsiders.FirstOrDefault(x => x.Name == person) is { } o ? PeopleController.Out(o, true) : null,
                // Their roles, the steps they have open, and the approved ones they did: their experience here.
                roles = projects.OrderBy(p => p.Id, StringComparer.Ordinal).SelectMany(p => RolesOf(p, person).Select(role => new { projectId = p.Id, project = p.Name, role })),
                open = steps.Count(s => s.Assignee == person && s.Status != "Approved"),
                done = steps.Where(s => s.Status == "Approved" && s.SubmittedBy == person).GroupBy(s => s.Title).Select(g => new { title = g.Key, count = g.Count() }).OrderByDescending(g => g.count).ThenBy(g => g.title, StringComparer.Ordinal),
                grants = held.Where(g => g.Person == person).Select(GrantOut),
            }),
            kinds = AttributeKinds, valueTypes = ValueTypes,
        });
    }

    [HttpPost("attributes"), OwnerAllowed]
    public async Task<IActionResult> SaveAttribute(AttributeInput input)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var (name, given, valueType) = (Clean(input.Name, 80), Clean(input.Code), input.ValueType ?? "flag");
        if (name.Length == 0) return Fail(400, "Name the skill or certificate");
        if (!AttributeKinds.Contains(input.Kind ?? "")) return Fail(400, "Choose skill, certification, experience or feature");
        if (!ValueTypes.Contains(valueType)) return Fail(400, "Choose how it is recorded");
        var choices = valueType == "choice" ? (input.Choices ?? []).Select(c => Clean(c, 60)).Where(c => c.Length > 0).Distinct().Take(30).ToList() : [];
        if (valueType == "choice" && choices.Count < 2) return Fail(400, "Give at least two choices");
        var row = given.Length > 0 ? await Db.AttributeDefinitions.FindAsync(given) : null;
        if (given.Length > 0 && row is null) return Fail(404, "Skill or certificate not found");
        var code = given;
        if (row is null)
        {
            var slug = System.Text.RegularExpressions.Regex.Replace(name.ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
            var @base = Prefix + (slug.Length > 0 ? slug : "attribute");
            code = @base;
            for (var n = 2; await Db.AttributeDefinitions.AnyAsync(d => d.Code == code); n++) code = $"{@base}-{n}";
            row = new AttributeDefinition { Code = code };
            Db.AttributeDefinitions.Add(row);
        }
        else
        {
            var held = await Db.PersonAttributes.AsNoTracking().Where(g => g.Definition == given).ToListAsync();
            if (held.Count > 0 || await Asked(given) || await CatalogueAsks(given))
            {
                // What is already recorded or asked for must keep its meaning.
                if (row.ValueType != valueType) return Fail(409, "This is in use, so how it is recorded cannot change");
                if (!choices.Where(row.Choices.Contains).SequenceEqual(row.Choices)) return Fail(409, "Choices in use cannot be removed or put in another order");
                if (input.HasExpiry == true && held.Any(g => g.ValidTo.Length == 0)) return Fail(409, "Some people hold this without an expiry date");
            }
        }
        (row.Name, row.Kind, row.ValueType, row.Choices, row.HasExpiry) = (name, input.Kind!, valueType, choices, input.HasExpiry == true);
        await Db.SaveChangesAsync();
        var body = new { code, name, kind = row.Kind, valueType, choices, hasExpiry = row.HasExpiry };
        return given.Length > 0 ? Ok(body) : Created201(body);
    }

    [HttpPost("attributes/people"), OwnerAllowed]
    public async Task<IActionResult> Grant(GrantInput input)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var person = Clean(input.Person, 100);
        if (person.Length == 0) return Fail(400, "Name the person");
        if (await Refused(person, false) is { Length: > 0 } notPerson) return Fail(400, notPerson);
        var d = await Db.AttributeDefinitions.AsNoTracking().FirstOrDefaultAsync(x => x.Code == Clean(input.Definition));
        if (d is null) return Fail(404, "Skill or certificate not found");
        var (value, from, to) = (Clean(input.Value, 200), Clean(input.ValidFrom, 10), Clean(input.ValidTo, 10));
        if (d.ValueType == "number" && (value.Length == 0 || !double.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out var number) || !double.IsFinite(number))) return Fail(400, "Enter a number");
        if (d.ValueType == "date" && !RealDay(value)) return Fail(400, "Enter a real date");
        if (d.ValueType == "choice" && !d.Choices.Contains(value)) return Fail(400, "Choose one of the listed values");
        if (d.ValueType == "text" && value.Length == 0) return Fail(400, "Enter a value");
        if (d.ValueType == "flag" && value.Length > 0 && value != "yes") return Fail(400, "A flag is recorded as yes, or left empty");
        if ((from.Length > 0 && !RealDay(from)) || (to.Length > 0 && !RealDay(to))) return Fail(400, "Enter real dates");
        if (d.HasExpiry && to.Length == 0) return Fail(400, "Enter the date it expires");
        if (from.Length > 0 && to.Length > 0 && string.CompareOrdinal(from, to) > 0) return Fail(400, "The start is after the expiry");
        var grant = new PersonAttribute { Person = person, Definition = d.Code, Value = d.ValueType == "flag" ? "yes" : value, ValidFrom = from, ValidTo = to, Reference = Clean(input.Reference, 200) };
        Db.PersonAttributes.Add(grant);
        await Db.SaveChangesAsync();
        return Created201(new { id = grant.Id, definition = d.Code, name = d.Name, kind = d.Kind, value = grant.Value, validFrom = from, validTo = to, reference = grant.Reference, expired = !SkillRules.Holds(grant, Today) });
    }

    [HttpPost("attributes/people/{id}/remove"), OwnerAllowed]
    public async Task<IActionResult> RemoveGrant(string id)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var grant = long.TryParse(id, out var key) ? await Db.PersonAttributes.FindAsync(key) : null;
        if (grant is null) return Fail(404, "Not found");
        // The record is the proof that an assignment was allowed, so it stays while a step relies on it.
        const string relied = "A step relies on this, so it cannot be removed";
        if (await Db.Set<ProjectStepSkillMatch>().AnyAsync(m => m.PersonAttributeId == key)) return Fail(409, relied);
        Db.PersonAttributes.Remove(grant);
        try { await Db.SaveChangesAsync(); }
        catch (DbUpdateException e) when (Broke(e, PostgresErrorCodes.ForeignKeyViolation)) { return Fail(409, relied); }
        return Ok(new { id = grant.Id });
    }

    [HttpPost("attributes/{code}/remove"), OwnerAllowed]
    public async Task<IActionResult> RemoveAttribute(string code)
    {
        if (!Admin) return Fail(403, "Only an administrator can do this");
        var d = await Db.AttributeDefinitions.FindAsync(code);
        if (d is null) return Fail(404, "Skill or certificate not found");
        if (await Db.PersonAttributes.AnyAsync(g => g.Definition == code)) return Fail(409, "People hold this, so it cannot be removed");
        if (await Asked(code)) return Fail(409, "A project type or project needs this, so it cannot be removed");
        if (await CatalogueAsks(code)) return Fail(409, "A role or a task needs this, so it cannot be removed");
        Db.AttributeDefinitions.Remove(d);
        await Db.SaveChangesAsync();
        return Ok(new { code });
    }

    [HttpGet("projects/{projectId}"), OwnerAllowed]
    public async Task<IActionResult> Get(string projectId)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        var web = new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web);
        var view = System.Text.Json.JsonSerializer.SerializeToNode(await View(p), web)!.AsObject();
        view["opportunity"] = System.Text.Json.JsonSerializer.SerializeToNode((await OpportunitiesOfProjects()).GetValueOrDefault(p.Id), web);
        return Ok(view);
    }

    [HttpPost("projects/{projectId}/properties"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> Properties(string projectId, ProjectProperty input)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!Manages(p)) return Fail(403, "Only the project manager can do this");
        var (propertyId, remove) = (Clean(input.PropertyId), input.Remove == true);
        if (await Find(propertyId) is not { } property) return Fail(400, "Choose registered properties");
        if (!remove && p.PropertyIds.Contains(propertyId)) return Fail(409, "This property is already in the project");
        if (remove)
        {
            // A property whose work has begun stays, so its history is never cut off from the project.
            var own = p.Steps.Where(s => s.PropertyId == propertyId).ToList();
            var files = await Db.ProjectFiles.Where(f => f.ProjectId == p.Id).Select(f => f.Step).ToListAsync();
            if (own.Any(s => s.Status != "Not started" || files.Contains(s.Key))) return Fail(409, "Work has begun on this property, so it cannot be removed");
            foreach (var s in own) p.Steps.Remove(s);
            p.PropertyIds = p.PropertyIds.Where(id => id != propertyId).ToList();
        }
        else
        {
            // The new property gets the project's property steps, as they stand now.
            var shape = ShapeOf(p) ?? DefinitionsOf(p.Steps.Where(s => s.PropertyId.Length > 0)).Where(d => d.Scope == "property").ToList();
            if (shape.Count == 0) shape = (await AllTypes()).FirstOrDefault(t => t.Code == p.Type)?.Steps.Where(d => d.Scope == "property").ToList() ?? [];
            var made = StepsFor(p.Id, shape.Where(d => d.Scope == "property"), [propertyId], await KindsOf(), p.Steps.Count);
            await RoleNeeded(made);
            p.Steps.AddRange(made);
            if (p.Steps.Count > MaxSteps) return Fail(409, $"A project can have {MaxSteps} steps");
            p.PropertyIds = [.. p.PropertyIds, propertyId];
        }
        Log(p, "", remove ? "Property removed" : "Property added", $"{propertyId} · {property.Name}");
        await SetDates(p);
        await Db.SaveChangesAsync();
        return Ok(await View(p));
    }

    [HttpPost("projects/{projectId}/members"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> Members(string projectId, ProjectPerson input)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!Manages(p)) return Fail(403, "Only the project manager can do this");
        var (name, role, remove) = (Clean(input.Name, 100), Clean(input.Role), input.Remove == true);
        if (name.Length == 0) return Fail(400, "Enter the person's name");
        if (!(await RolesNow()).Contains(role)) return Fail(400, "Choose a role");
        if (role == Manager && !Admin) return Fail(403, "Only an administrator appoints or removes a project manager");
        // The project is locked already; what this person does in other projects is not.
        if (remove) await Db.Lock($"person:{name}");
        // The two valuations are independent only if two people do them.
        var other = role == "Property valuer" ? "Bank valuer" : role == "Bank valuer" ? "Property valuer" : "";
        if (!remove && other.Length > 0 && RolesOf(p, name).Contains(other)) return Fail(409, "One person cannot be both the property valuer and the bank valuer");
        var has = p.Members.FirstOrDefault(m => m.Name == name && m.Role == role);
        if (remove)
        {
            if (has is null) return Fail(404, "This person does not have that role");
            if (role == Manager && p.Members.Count(m => m.Role == Manager) == 1) return Fail(409, "A project needs a manager");
            var left = RolesOf(p, name).Where(r => r != role).ToList();
            // With the roles that are left, they must still be able to do every open step they were given.
            var (defs, held) = await SkillsOf(name);
            var open = p.Steps.Where(s => s.Assignee == name && s.Status != "Approved")
                .Select(s => (Step: s, Match: SkillRules.Match(name, left, s.Roles, NeedsOf(s), DayOf(s), held, defs))).ToList();
            if (open.Any(x => x.Match is not { Missing.Count: 0 })) return Fail(409, "Give their open steps to someone else first");
            open.ForEach(x => SetMatches(x.Step, x.Match));
            p.Members.Remove(has);
        }
        else
        {
            if (has is not null) return Fail(409, "This person already has that role");
            if (await Refused(name, role == Manager) is { Length: > 0 } notMember) return Fail(400, notMember);
            p.Members.Add(new ProjectMember { ProjectId = p.Id, Name = name, Role = role });
        }
        Log(p, "", remove ? "Member removed" : "Member added", $"{name} · {role}");
        await SetDates(p);
        if (!await Saved()) return Fail(409, "Someone else changed this project. Reload and try again.");
        return Ok(await View(p));
    }

    /// <summary>The shape of this project's workflow: add, change or remove a step.</summary>
    [HttpPost("projects/{projectId}/workflow"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> ChangeWorkflow(string projectId, WorkflowChange input)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!Manages(p)) return Fail(403, "Only the project manager can do this");
        var action = Clean(input.Action);
        var step = p.Steps.FirstOrDefault(s => s.Key == Clean(input.Key));
        if (action is not ("add" or "edit" or "remove") || (action != "add" && step is null)) return Fail(400, "Choose the step");
        // A step may be changed or removed only while nothing has happened on it.
        if (action != "add" && (step!.Status != "Not started" || await Db.ProjectFiles.AnyAsync(f => f.ProjectId == p.Id && f.Step == step.Key)))
            return Fail(409, "Work has begun on this step, so it cannot be changed");
        if (action == "remove")
        {
            if (p.Steps.Count == 1) return Fail(409, "A project needs at least one step");
            p.Steps.Remove(step!);
            Log(p, "", "Step removed", step!.Title);
        }
        else
        {
            var title = Clean(input.Title, 100);
            var all = await RolesNow();
            var roles = (input.Roles ?? []).Distinct().Where(r => all.Contains(r) && r != Manager).ToList();
            if (title.Length == 0) return Fail(400, "Name the step");
            if (roles.Count == 0) return Fail(400, "Choose who can do this step");
            // Either a stage number, or where the step runs: "with" or "after" a stage, or "first".
            var run = Clean(input.Run);
            var others = p.Steps.Where(s => action == "add" || s != step).ToList();
            var placed = run.Length > 0 ? StageRules.Place(run, input.At ?? 0, others.Select(s => s.Stage).ToList()) : null;
            if (run.Length > 0 && placed is null) return Fail(400, "Choose when the step runs");
            if ((placed?.Stage ?? input.Stage) is not ({ } stage and >= 1 and <= 20)) return Fail(400, "Enter a stage from 1 to 20");
            if (input.Days is < 0 or > WorkDays.Most) return Fail(400, "Enter the working days from 0 to 250");
            var (approver, whoError) = StepRules.ReadApprover(input.Approver, all);
            var (checks, checkError) = StepRules.ReadChecks(input.Checks);
            if (whoError.Length > 0 || checkError.Length > 0) return Fail(400, whoError.Length > 0 ? whoError : checkError);
            var days = input.Days ?? 0;
            var (defs, held) = await SkillsOf(step?.Assignee ?? "");
            var (asked, error) = SkillRules.Read(input.Requires, roles, defs);
            if (error.Length > 0) return Fail(400, error);
            var requires = await WithRoleNeeds(asked, roles);
            if (requires.GroupBy(n => n.Role).Any(g => g.Count() > SkillRules.MaxNeeds)) return Fail(400, "A role can need five skills");
            var valuation = input.Valuation == true;
            var targets = new List<ProjectStep>();
            if (action == "add")
            {
                // The new step is for the whole project, for one property, or for every property.
                var where = Clean(input.PropertyId);
                if (where.Length > 0 && where != "all" && !p.PropertyIds.Contains(where)) return Fail(400, "Choose a property of this project");
                var ids = where == "all" ? p.PropertyIds : [where];
                if (ids.Count == 0) return Fail(400, "This project has no properties yet");
                if (p.Steps.Count + ids.Count > MaxSteps) return Fail(409, $"A project can have {MaxSteps} steps");
                foreach (var id in ids)
                {
                    var made = new ProjectStep { ProjectId = p.Id, Key = NewKey(p.Steps.Count), PropertyId = id };
                    p.Steps.Add(made);
                    targets.Add(made);
                }
            }
            else targets.Add(step!);
            if (placed is { } place)
            {
                others.ForEach(s => s.Stage = place.Move(s.Stage));
                if (ShapeOf(p) is { } shape) p.Shape = KeepShape(shape.Select(d => d with { Stage = place.Move(d.Stage) }));
            }
            if (action == "add" && Clean(input.PropertyId) == "all" && ShapeOf(p) is { } kept)
                p.Shape = KeepShape([.. kept, new Definition(title, [.. roles], stage, valuation, input.Shared == true && !valuation, Requires: requires, Days: days, Approver: approver, Checks: checks)]);
            foreach (var target in targets)
            {
                if (days != target.Days && target.Dated != "person") (target.StartOn, target.DueOn, target.Dated) = ("", "", "");
                target.Days = days;
                target.ApproverRole = approver;
                SetChecks(target, checks);
                (target.Title, target.Roles, target.Stage, target.Valuation, target.Shared) = (title, roles, stage, valuation, input.Shared == true && !valuation);
                // Someone who no longer fits the step is taken off it.
                SetNeeds(target, requires);
                var match = target.Assignee.Length > 0 ? SkillRules.Match(target.Assignee, RolesOf(p, target.Assignee), roles, requires, DayOf(target), held, defs) : null;
                if (match is not { Missing.Count: 0 }) (target.Assignee, match) = ("", null);
                SetMatches(target, match);
            }
            Log(p, "", action == "add" ? "Step added" : "Step changed", $"{title} · {string.Join(" / ", roles)} · {stage}");
        }
        await SetDates(p);
        if (!await Saved()) return Fail(409, "Someone else changed this step. Reload and try again.");
        return Ok(await View(p));
    }

    /// <summary>Record a loan or charge on a property of the project, or mark one released. Nothing is deleted.</summary>
    [HttpPost("projects/{projectId}/loans"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> Loans(string projectId, LoanInput input)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!KeepsLoans(p)) return Fail(403, "Your role on this project does not allow this");
        var id = Clean(input.Id);
        if (id.Length > 0)
        {
            var loan = await Db.ProjectLoans.FirstOrDefaultAsync(l => l.Id == id && l.ProjectId == p.Id);
            if (loan is null) return Fail(404, "Loan not found");
            if (loan.ReleasedOn.Length > 0) return Fail(409, "This loan is already released");
            var releasedOn = Clean(input.ReleasedOn, 10);
            if (!PastDate(releasedOn) || string.CompareOrdinal(releasedOn, loan.Date) < 0) return Fail(400, "Enter the release date");
            loan.ReleasedOn = releasedOn;
            Log(p, "loans", "Loan released", $"{loan.Financier} · {releasedOn}");
        }
        else
        {
            var (propertyId, financier, date) = (Clean(input.PropertyId), Clean(input.Financier, 150), Clean(input.Date, 10));
            if (!p.PropertyIds.Contains(propertyId)) return Fail(400, "Choose a property of this project");
            if (financier.Length == 0) return Fail(400, "Name the lender");
            if (!(decimal.TryParse(Clean(input.Amount, 20).Replace(",", ""), NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out var amount) && amount > 0))
                return Fail(400, "Enter the loan amount");
            if (!PastDate(date)) return Fail(400, "Enter the loan date; it cannot be in the future");
            Db.Add(new ProjectLoan { Id = $"L-{Guid.NewGuid():N}"[..10], ProjectId = p.Id, PropertyId = propertyId, Financier = financier, Reference = Clean(input.Reference, 80), Amount = amount, Date = date });
            Log(p, "loans", "Loan recorded", $"{propertyId} · {financier} · ₹{amount.ToString("0.##", CultureInfo.InvariantCulture)}");
        }
        await Db.SaveChangesAsync();
        return Ok(await View(p));
    }

    [HttpPost("projects/{projectId}/steps/{key}"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> Step(string projectId, string key, ProjectAction input)
    {
        if (await Mine(projectId) is not { } p || p.Steps.FirstOrDefault(s => s.Key == key) is not { } step) return Fail(404, "Project not found");
        var (action, note) = (Clean(input.Action), Clean(input.Note, 1000));
        if (!Actions(p, step).Contains(action)) return Fail(409, "This cannot be done now");
        var behalf = action is "start" or "submit" && ForOther(p, step);
        var detail = note;
        // Two managers may give one person work at the same moment. The second waits here, then sees what the first saved.
        var reopened = action == "return" && step.Status == "Approved";
        var person = action == "assign" ? Clean(input.Assignee, 100) : action is "start" or "back" || reopened ? step.Assignee : "";
        if (person.Length > 0) await Db.Lock($"person:{person}");
        var (defs, held) = person.Length > 0 ? await SkillsOf(person) : ([], []);
        SkillMatch? match = null;
        switch (action)
        {
            case "assign":
                var (assignee, dueOn, startOn) = (Clean(input.Assignee, 100), Clean(input.DueOn, 10), Clean(input.StartOn, 10));
                if (assignee.Length > 0 && !RolesOf(p, assignee).Any(step.Roles.Contains)) return Fail(400, "Choose a team member with the right role");
                if (dueOn.Length > 0 && !DateOnly.TryParseExact(dueOn, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _)) return Fail(400, "Enter a real due date");
                match = assignee.Length > 0 ? SkillRules.Match(assignee, RolesOf(p, assignee), step.Roles, NeedsOf(step), dueOn.Length > 0 ? dueOn : Today, held, defs) : null;
                if (match is { Missing.Count: > 0 }) return Fail(400, $"{assignee} does not hold: {string.Join(", ", match.Missing.Select(n => Label(n, defs)))}");
                if (startOn.Length > 0 && !DateOnly.TryParseExact(startOn, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _)) return Fail(400, "Enter a real start date");
                if (startOn.Length > 0 && dueOn.Length == 0) return Fail(400, "Enter the due date as well as the start date");
                if (dueOn.Length > 0 && string.CompareOrdinal(startOn, dueOn) > 0) return Fail(400, "The start date is after the due date");
                // A person does one piece of unrelated work at a time: a step of this project and property may share the days, nothing else may.
                if (assignee.Length > 0 && dueOn.Length > 0 && await ClashFor(p, step, assignee, startOn.Length > 0 ? startOn : dueOn, dueOn) is { } clash) return Clash(clash);
                // New hands start the step afresh.
                if (assignee != step.Assignee)
                {
                    if (step.Status == "On hold") step.Before = "Not started"; else step.Status = "Not started";
                    (step.Note, step.Value, step.SubmittedBy, step.RecordedBy, step.Details, step.Location) = ("", "", "", "", "", "");
                    (step.OutsideOffice, step.OutsideReference, step.OutsideFiledOn, step.OutsideExpectedOn) = ("", "", "", "");
                    step.Checks.ForEach(c => (c.DoneBy, c.DoneOn) = ("", ""));
                }
                // Dates left as they were stay the app's own; with none given, a step that has none yet still gets them.
                step.Dated = dueOn.Length > 0 ? dueOn == step.DueOn && startOn == step.StartOn ? step.Dated : "person" : step.DueOn.Length > 0 ? "person" : step.Dated == "clash" ? "" : step.Dated;
                (step.Assignee, step.StartOn, step.DueOn) = (assignee, startOn, dueOn);
                SetMatches(step, match);
                detail = string.Join(" · ", new[] { assignee.Length > 0 ? assignee : "Not assigned", dueOn }.Where(x => x.Length > 0));
                break;
            case "submit":
                if (note.Length == 0) return Fail(400, "Write what was done");
                if (StepRules.Tick(step.Checks, input.Done, Me, Today) is { Length: > 0 } unticked) return Fail(400, unticked);
                var (worked, error) = step.Valuation ? Appraise(input.Valuation) : (null, "");
                if (error.Length > 0) return Fail(400, error);
                var value = worked?.MarketValue.ToString("0.##", CultureInfo.InvariantCulture) ?? "";
                var late = DaysLate(step);
                (step.Status, step.Note, step.Value, step.SubmittedBy, step.RecordedBy) = ("Submitted", note, value, behalf ? step.Assignee : Me, behalf ? Me : "");
                step.Details = worked is null ? "" : System.Text.Json.JsonSerializer.Serialize(worked, System.Text.Json.JsonSerializerOptions.Web);
                step.Location = Place(input.Location);
                detail = string.Join(" · ", new[] { behalf ? $"For {step.Assignee}" : "", value.Length > 0 ? $"₹{value}" : "", note, late > 0 ? $"{late} days late" : "" }.Where(x => x.Length > 0));
                break;
            case "outside":
                var (office, officeError) = StepRules.ReadOutside(new Outside(input.Office, input.Reference, input.FiledOn, input.ExpectedOn), Today);
                if (office is null) return Fail(400, officeError);
                (step.Status, step.OutsideOffice, step.OutsideReference, step.OutsideFiledOn, step.OutsideExpectedOn) = ("Waiting outside", office.Office!, office.Reference!, office.FiledOn!, office.ExpectedOn!);
                detail = string.Join(" · ", new[] { office.Office!, office.Reference!, office.ExpectedOn!.Length > 0 ? $"expected {office.ExpectedOn}" : "", note }.Where(x => x.Length > 0));
                break;
            case "back":
                detail = string.Join(" · ", new[] { step.OutsideOffice, note }.Where(x => x.Length > 0));
                (step.Status, step.OutsideOffice, step.OutsideReference, step.OutsideFiledOn, step.OutsideExpectedOn) = ("In progress", "", "", "", "");
                // While the office had it, the person was free and may have taken other work on these days.
                if (step.DueOn.Length > 0 && step.Assignee.Length > 0 && await ClashFor(p, step, step.Assignee, step.StartOn.Length > 0 ? step.StartOn : step.DueOn, step.DueOn) is not null)
                {
                    (step.StartOn, step.DueOn, step.Dated) = ("", "", "person");
                    detail = string.Join(" · ", detail, "Dates removed: other work on those days");
                }
                break;
            case "return" or "hold":
                if (note.Length == 0) return Fail(400, "Give the reason");
                if (action == "hold") step.Before = step.Status;
                step.Status = action == "hold" ? "On hold" : "Returned";
                // The app's own dates are long past when a step is opened again, so it gets new ones.
                if (reopened && step.Dated == "auto") (step.StartOn, step.DueOn, step.Dated) = ("", "", "");
                if (!reopened || person.Length == 0) break;
                // While the step was approved its person may have left the role, or taken other work on these days.
                match = SkillRules.Match(person, RolesOf(p, person), step.Roles, NeedsOf(step), DayOf(step), held, defs);
                if (match is not { Missing.Count: 0 })
                {
                    (step.Assignee, detail, match) = ("", $"{note} · {person} no longer fits this step", null);
                }
                else if (step.DueOn.Length > 0 && await ClashFor(p, step, person, step.StartOn.Length > 0 ? step.StartOn : step.DueOn, step.DueOn) is not null)
                {
                    (step.StartOn, step.DueOn, step.Dated, detail) = ("", "", "person", $"{note} · Dates removed: other work on those days");
                }
                SetMatches(step, match);
                break;
            case "resume":
                step.Status = step.Before.Length > 0 ? step.Before : "Not started";
                if (step.Dated == "auto" && step.Status == "Not started") (step.StartOn, step.DueOn, step.Dated) = ("", "", "");
                break;
            case "start":
                // Work does not begin on a certificate that has run out since the step was given.
                match = SkillRules.Match(person, RolesOf(p, person), step.Roles, NeedsOf(step), DayOf(step), held, defs);
                if (match is not { Missing.Count: 0 }) return Fail(409, $"{person} no longer holds: {(match is null ? string.Join(" / ", step.Roles) : string.Join(", ", match.Missing.Select(n => Label(n, defs))))}");
                SetMatches(step, match);
                step.Status = "In progress";
                if (behalf) detail = string.Join(" · ", new[] { $"For {step.Assignee}", note }.Where(x => x.Length > 0));
                break;
            default:
                step.Status = "Approved";
                break;
        }
        var done = new Dictionary<string, string> { ["assign"] = "Assigned", ["start"] = "Started", ["submit"] = "Submitted", ["approve"] = "Approved", ["return"] = "Returned", ["hold"] = "Put on hold", ["resume"] = "Resumed", ["outside"] = "Filed with an office", ["back"] = "Back from the office" };
        Log(p, key, done[action], detail);
        await SetDates(p);
        if (!await Saved()) return Fail(409, "Someone else changed this step. Reload and try again.");
        return Ok(await View(p));
    }

    [HttpPost("projects/{projectId}/files"), OwnerAllowed]
    [RequestSizeLimit(FileStore.MaxBytes + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = FileStore.MaxBytes + 64 * 1024)]
    public async Task<IActionResult> Upload(string projectId, IFormFile? file, [FromForm] string? step)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (p.Steps.FirstOrDefault(s => s.Key == step) is not { } target) return Fail(400, "Choose the step");
        if (!CanUpload(p, target)) return Fail(403, "Your role on this project does not allow this");
        if (file is null || file.Length == 0) return Fail(400, "Choose a file");
        if (file.Length > FileStore.MaxBytes) return Fail(400, "The file is larger than 10 MB");
        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var content = memory.ToArray();
        if (FileStore.TypeOf(content) is not { } type) return Fail(400, "Only PDF, JPG and PNG files are accepted");
        var original = new string(Path.GetFileName(file.FileName).Where(c => !char.IsControl(c)).ToArray());
        var record = new ProjectFile
        {
            Id = $"PF-{await Db.Next("project_file_number"):00000}", ProjectId = p.Id, Step = target.Key, ContentType = type, Size = content.Length,
            FileName = Clean(original, 150) is { Length: > 0 } n ? n : "document", Sha256 = FileStore.Fingerprint(content), UploadedBy = Me, UploadedAt = DateTime.UtcNow,
        };
        await store.Save(record.Id, content);
        Db.Add(record);
        Log(p, target.Key, "Document added", record.FileName);
        await Db.SaveChangesAsync();
        return Created201(new { id = record.Id });
    }

    // A file is found only by someone who may read it, so its existence is not given away.
    private async Task<(Project?, ProjectFile?)> Readable(string projectId, string fileId)
    {
        if (await Mine(projectId) is not { } p) return (null, null);
        var file = await Db.ProjectFiles.FirstOrDefaultAsync(f => f.Id == fileId && f.ProjectId == p.Id && !f.Withdrawn);
        return file is not null && (file.UploadedBy == Me || CanRead(p, p.Steps.First(s => s.Key == file.Step))) ? (p, file) : (p, null);
    }

    [HttpGet("projects/{projectId}/files/{fileId}"), OwnerAllowed]
    public async Task<IActionResult> Download(string projectId, string fileId)
    {
        var (p, record) = await Readable(projectId, fileId);
        if (p is null || record is null) return Fail(404, "Document not found");
        var content = await store.Read(record.Id);
        if (content is null) return Fail(410, "The stored file is missing");
        if (FileStore.Fingerprint(content) != record.Sha256) return Fail(409, "The stored file has changed since it was uploaded");
        Log(p, record.Step, "Document downloaded", record.FileName);
        await Db.SaveChangesAsync();
        Response.Headers.XContentTypeOptions = "nosniff";
        Response.Headers.CacheControl = "no-store";
        return File(content, record.ContentType, record.FileName);
    }

    [HttpPost("projects/{projectId}/files/{fileId}/withdraw"), OwnerAllowed]
    public async Task<IActionResult> Withdraw(string projectId, string fileId)
    {
        var (p, record) = await Readable(projectId, fileId);
        if (p is null || record is null) return Fail(404, "Document not found");
        if (!Manages(p) && record.UploadedBy != Me) return Fail(403, "Your role on this project does not allow this");
        record.Withdrawn = true;
        Log(p, record.Step, "Document withdrawn", record.FileName);
        await Db.SaveChangesAsync();
        return Ok(new { id = record.Id });
    }
}
