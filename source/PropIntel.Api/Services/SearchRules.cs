using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>
/// Global search (docs/NAVIGATION-ARCHITECTURE.md §9): matching and grouping. The lists given are already those the
/// person may see; this only matches and shapes. The mock API has the same rule in server/search.js.
/// </summary>
public static partial class SearchRules
{
    public static readonly string[] Types = ["Land opportunity", "Land parcel", "Survey number", "Landowner", "Pricing request", "Competitor project", "Project", "Property"];
    public const int PerType = 8;

    public sealed record Hit(string Type, string Id, string Title, string Detail, string Link);

    [GeneratedRegex(@"\s+")] private static partial Regex Spaces();
    [GeneratedRegex(@"\s*/\s*")] private static partial Regex Slash();
    private static string Fold(string? v) => Slash().Replace(Spaces().Replace((v ?? "").ToLowerInvariant(), " ").Trim(), "/");

    /// <summary>Every word asked must appear in the text (any order). A survey number is matched as written: "45/2", "45 / 2".</summary>
    public static bool Matches(string text, string q)
    {
        var words = Fold(q).Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var hay = Fold(text);
        return words.Length > 0 && words.All(hay.Contains);
    }

    public static string SurveyLabel(string number, string subdivision) => subdivision.Length > 0 ? $"{number}/{subdivision}" : number;
    public static string Detail(params string?[] parts) => string.Join(" · ", parts.Where(p => !string.IsNullOrEmpty(p)));
    public static bool Searchable(string? q) => Fold(q).Length >= 2;

    /// <summary>Results grouped by type, at most eight of each, with the total found.</summary>
    public static object Grouped(string q, IEnumerable<Hit> hits)
    {
        var all = hits.ToList();
        var groups = Types.Select(type => { var of = all.Where(h => h.Type == type).ToList(); return new { type, total = of.Count, items = of.Take(PerType).Select(h => new { h.Type, h.Id, h.Title, h.Detail, h.Link }) }; })
            .Where(g => g.total > 0).ToList();
        return new { query = q, groups, total = all.Count };
    }
}
