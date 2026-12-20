using System.Globalization;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>An item that must be done before a step is submitted.</summary>
public record Check(string Text, bool Required = true);
public record Outside(string? Office, string? Reference, string? FiledOn, string? ExpectedOn);

/// <summary>Checklists, approvers and outside offices of steps. The mock API has the same rules in server/checks.js.</summary>
public static class StepRules
{
    public const int MostChecks = 15;
    private static string Clean(string? v, int max) { var t = v?.Trim() ?? ""; return t.Length > max ? t[..max] : t; }

    public static (List<Check> Checks, string Error) ReadChecks(IEnumerable<CheckInput>? given)
    {
        var list = (given ?? []).ToList();
        if (list.Count > MostChecks) return ([], "A checklist can have 15 items");
        var checks = list.Select(c => new Check(Clean(c?.Text, 150), c?.Required != false)).ToList();
        if (checks.Any(c => c.Text.Length == 0)) return ([], "Write each checklist item");
        if (checks.Select(c => c.Text.ToLowerInvariant()).Distinct().Count() < checks.Count) return ([], "List each checklist item once");
        return (checks, "");
    }

    /// <summary>The role that approves a step; empty means the project manager.</summary>
    public static (string Approver, string Error) ReadApprover(string? given, IEnumerable<string> roles)
    {
        var role = Clean(given, 60);
        return role.Length == 0 || (roles.Contains(role) && role != "Project manager") ? (role, "") : ("", "Choose who approves this step");
    }

    /// <summary>Ticks the items whose positions are in `done`, when the step is submitted.</summary>
    public static string Tick(List<ProjectStepCheck> checks, IEnumerable<int>? done, string by, string day)
    {
        var set = (done ?? []).ToHashSet();
        if (set.Any(i => i < 0 || i >= checks.Count)) return "Choose items of the checklist";
        var ordered = checks.OrderBy(c => c.Position).ToList();
        if (ordered.Where((c, i) => c.Required && !set.Contains(i)).Any()) return "Tick every required item of the checklist first";
        for (var i = 0; i < ordered.Count; i++)
        {
            var c = ordered[i];
            if (!set.Contains(i)) (c.DoneBy, c.DoneOn) = ("", "");
            else if (c.DoneBy.Length == 0) (c.DoneBy, c.DoneOn) = (by, day);
        }
        return "";
    }

    private static bool Real(string v) => DateOnly.TryParseExact(v, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    public static (Outside? Value, string Error) ReadOutside(Outside? input, string day)
    {
        var (office, reference, filedOn, expectedOn) = (Clean(input?.Office, 150), Clean(input?.Reference, 80), Clean(input?.FiledOn, 10), Clean(input?.ExpectedOn, 10));
        if (office.Length == 0) return (null, "Name the office");
        if (!Real(filedOn) || string.CompareOrdinal(filedOn, day) > 0) return (null, "Enter the date it was filed; it cannot be in the future");
        if (expectedOn.Length > 0 && (!Real(expectedOn) || string.CompareOrdinal(expectedOn, filedOn) < 0)) return (null, "The expected date is before the filing date");
        return (new Outside(office, reference, filedOn, expectedOn), "");
    }

    public static bool OfficeLate(ProjectStep s, string day) => s.Status == "Waiting outside" && s.OutsideExpectedOn.Length > 0 && string.CompareOrdinal(s.OutsideExpectedOn, day) < 0;

    private static Check R(string text) => new(text);
    private static Check O(string text) => new(text, false);
    /// <summary>What the pre-defined types ask for. Kept short: what a careful advocate in Tamil Nadu would not skip.</summary>
    public static readonly Dictionary<string, Check[]> Standard = new()
    {
        ["Collect documents"] = [R("Sale deed and the parent documents for 30 years"), R("Encumbrance certificate for 30 years"), R("Patta, chitta and adangal extracts"), R("Identity proof of the owner"), O("Latest property tax receipt"), O("Approved plan or layout approval")],
        ["Legal check"] = [R("Every encumbrance entry matches the title chain"), R("No case found against the property or the owner"), O("Power of attorney and its registration checked")],
        ["File the patta application"] = [R("Application signed by the owner"), R("Copies of the sale deed and the encumbrance certificate attached"), R("Fee paid and receipt number noted")],
        ["Charge registration"] = [R("Memorandum of deposit of title deeds registered"), O("Charge shown in the encumbrance certificate")],
    };
}

public record CheckInput(string? Text, bool? Required);
