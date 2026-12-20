using System.Globalization;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>A record proposed from one entry of a certificate. `Target` is "title", "legal" or "none" (shown, never recorded).</summary>
public record Proposal(string Target, string Type, string From, string To, string Date, string DateTo, string DocumentNo, string Office,
    string Survey, string Extent, string Finding, string Amount, string Notes);

/// <summary>
/// What the entries of an Encumbrance Certificate suggest for the registers of a property. Only a suggestion: a person
/// corrects, accepts or rejects each one, and what is accepted still waits for a second person to verify it.
/// </summary>
public static partial class EcExtraction
{
    public const string Reader = "TNREGINET encumbrance certificate", Version = "1";

    /// <summary>"02-Feb-2012" as "2012-02-02"; empty if it is not a date.</summary>
    public static string Iso(string day) =>
        DateOnly.TryParseExact(day.Trim(), "dd-MMM-yyyy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d) ? d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) : "";

    /// <summary>The two ends of "01-Jan-2010 - 01-Jan-2026".</summary>
    public static (string From, string To) Period(string period)
    {
        var days = DayPattern().Matches(period).Select(m => Iso(m.Value)).Where(d => d.Length > 0).ToList();
        return days.Count >= 2 ? (days[0], days[^1]) : ("", days.FirstOrDefault() ?? "");
    }

    // The nature of a document as the certificate words it, from the most particular.
    static readonly (string Pattern, string Target, string Type, string Finding)[] Kinds =
    [
        (@"sale\s*agreement|agreement\s*(for|of)\s*sale", "legal", "Other charge", "Open"),
        (@"receipt|discharge|re-?conveyance|release\s*of\s*mortgage|cancellation\s*of\s*mortgage", "legal", "Release or discharge", "Closed"),
        (@"mortgage|deposit\s*of\s*title|hypothecation", "legal", "Mortgage", "Open"),
        (@"lease", "legal", "Lease", "Open"),
        (@"attachment|court|decree", "legal", "Court attachment", "Open"),
        (@"power\s*of\s*attorney|cancellation|agreement", "none", "", ""),
        (@"conveyance|sale", "title", "Sale deed", ""),
        (@"settlement", "title", "Settlement deed", ""),
        (@"gift", "title", "Gift deed", ""),
        (@"partition", "title", "Partition deed", ""),
        (@"release", "title", "Release deed", ""),
        (@"rectification", "title", "Rectification deed", ""),
        (@"exchange", "title", "Other instrument", ""),
    ];

    public static Proposal Propose(EcEntry e, string sro, string searchedTo)
    {
        var kind = Kinds.FirstOrDefault(k => Regex.IsMatch(e.Type, k.Pattern, RegexOptions.IgnoreCase));
        var (target, type, finding) = kind.Pattern is null ? ("none", "", "") : (kind.Target, kind.Type, kind.Finding);
        // In square feet for the register; the wording of the certificate stays in the notes.
        var size = Extents.Parse(e.Extent);
        var extent = size.InSquareFeet is { } sqft ? sqft.ToString("0.##", CultureInfo.InvariantCulture) : "";
        var amount = Digits().Replace(e.Value, "");
        var notes = string.Join(" · ", new[] { $"Entry {e.Serial}: {e.Type}", e.Previous.Length > 0 ? $"previous document {e.Previous}" : "", e.Extent.Length > 0 ? $"extent {e.Extent}" : "", size.Total is { } whole ? $"undivided share of {whole.ToString(CultureInfo.InvariantCulture)} {size.Unit}" : "" }.Where(x => x.Length > 0));
        return new(target, type, string.Join("; ", e.Sellers), string.Join("; ", e.Buyers), Iso(e.Date), target == "legal" ? searchedTo : "",
            e.Number, sro, e.Survey, extent, finding, amount, notes);
    }

    // "88-A", "88 ஏ" and "88A" are one plot; "10PART" is part of plot 10. Taken from PropDesk's layout reader.
    static IEnumerable<string> Ids(string value) => Regex.Split(value ?? "", @"&|,|;|\band\b|மற்றும்", RegexOptions.IgnoreCase)
        .Select(x => Regex.Replace(Regex.Replace(Regex.Replace(x.ToUpperInvariant(), @"\(.*?\)", ""), @"PART.*|PT.*|பகுதி.*|பாகம்.*", ""), "[ஏஎ]", "A"))
        .Select(x => Regex.Replace(x.Replace("பி", "B"), "[^0-9A-Z]", "")).Where(x => x.Length > 0).Distinct();
    static string SurveyKey(string s) => Regex.Replace(s ?? "", @"\s+", "").ToUpperInvariant();

    /// <summary>
    /// Whether an entry is about this property: its plot or flat, or for land its survey and sub-division. An entry that names
    /// no plot or flat on the same survey number may be about it ("related"); one that names another, or another
    /// sub-division, is "other".
    /// </summary>
    public static string Relation(EcEntry e, Data.Property p)
    {
        bool Same(string a, string b) => Ids(a).Intersect(Ids(b)).Any();
        if (p.Flat.Length > 0) return e.Flat.Length > 0 ? (Same(e.Flat.Split('-')[0], p.Flat) ? "mine" : "other")
            : p.Plot.Length > 0 && e.Plot.Length > 0 && !Same(e.Plot, p.Plot) ? "other" : SurveyFits(e, p) ? "related" : "other";
        if (p.Plot.Length > 0) return e.Plot.Length > 0 ? (Same(e.Plot, p.Plot) ? "mine" : "other") : SurveyFits(e, p) ? "related" : "other";
        var (whole, base_) = (SurveyKey(p.Subdivision.Length > 0 ? $"{p.Survey}/{p.Subdivision}" : p.Survey), SurveyKey(p.Survey));
        var entry = SurveyKey(e.Survey);
        if (entry.Length == 0 || base_.Length == 0) return "related";
        if (entry == whole || (p.Subdivision.Length == 0 && entry.Split('/')[0] == base_)) return "mine";
        return entry.Split('/')[0] == base_ && !entry.Contains('/') ? "related" : "other";
    }

    static List<string> Surveys(string value) => Regex.Split(value ?? "", @"[,;&]|\band\b|மற்றும்", RegexOptions.IgnoreCase).Select(SurveyKey).Where(x => x.Length > 0).ToList();

    /// <summary>
    /// For an entry that names no plot: whether its survey numbers can cover this property. "60" or a list holding "60/18"
    /// can cover survey 60/18; "60/16" and "60, 60/9" cannot. Unknown either side, it can.
    /// </summary>
    static bool SurveyFits(EcEntry e, Data.Property p)
    {
        var mine = Surveys(p.Survey);
        if (p.Subdivision.Length > 0) mine = [.. mine.Where(s => !s.Contains('/')).Select(s => $"{s}/{SurveyKey(p.Subdivision)}"), .. mine];
        var entry = Surveys(e.Survey);
        if (entry.Count == 0 || mine.Count == 0) return true;
        var wholes = mine.Where(s => s.Contains('/')).ToHashSet();
        var bases = mine.Select(s => s.Split('/')[0]).ToHashSet();
        // "60, 60/9" is about sub-division 9: a sub-division named settles it.
        var parts = entry.Where(s => s.Contains('/')).ToList();
        if (parts.Count > 0) return wholes.Count == 0 ? parts.Any(s => bases.Contains(s.Split('/')[0])) : parts.Any(wholes.Contains);
        return entry.Any(bases.Contains);
    }

    // A part of a plot: an undivided share, or a flat in a building on it.
    [GeneratedRegex(@"பிரிபடாத|பிரிக்கப்படாத|undivided|\bUDS\b|flat", RegexOptions.IgnoreCase)] private static partial Regex SharePattern();
    internal static bool IsShare(EcEntry e) => e.Flat.Length > 0 || SharePattern().IsMatch($"{e.PropertyType} {e.Extent}");
    internal static List<string> DocNumbers(string text) => [.. Regex.Matches(text ?? "", @"(\d+)\s*/\s*(\d{2,4})").Select(m => $"{m.Groups[1].Value}/{(m.Groups[2].Value.Length == 2 ? (int.Parse(m.Groups[2].Value) > 50 ? "19" : "20") + m.Groups[2].Value : m.Groups[2].Value)}")];

    /// <summary>Whether the property is a part of a plot: a flat, or an undivided share.</summary>
    public static bool IsShareProperty(Data.Property p) => p.Flat.Length > 0 || Regex.IsMatch($"{p.Type} {p.Area}", @"apartment|flat|undivided|\bUDS\b|பிரிபடாத", RegexOptions.IgnoreCase);

    /// <summary>
    /// The relation of every entry. When the plot is held in undivided shares, as under a building of flats, the deeds of
    /// other people's shares are "share" (another share of the same plot), not this property: this property's share is the
    /// one the owner bought, sold or pledged, and the deeds that follow from it. `ownDocs` are document numbers already known
    /// to be this property's, such as those in its ownership register. Deeds of the whole plot stay "mine". Without an owner
    /// who appears in the deeds, nothing can be told apart.
    /// </summary>
    public static List<string> Relations(IReadOnlyList<EcEntry> entries, Data.Property p, IEnumerable<string>? ownDocs = null)
    {
        var result = entries.Select(e => Relation(e, p)).ToList();
        Shares(entries, p, ownDocs, result);
        // An entry that names no plot is this property's when a deed of this property names it as the deed before:
        // the older deeds of a layout often name only the survey number.
        var before = new HashSet<string>();
        for (var more = true; more;)
        {
            more = false;
            foreach (var i in Enumerable.Range(0, entries.Count).Where(i => result[i] == "mine")) before.UnionWith(DocNumbers(entries[i].Previous));
            foreach (var i in Enumerable.Range(0, entries.Count).Where(i => result[i] == "related" && DocNumbers(entries[i].Number).Any(before.Contains)))
            { result[i] = "mine"; more = true; }
        }
        return result;
    }

    static void Shares(IReadOnlyList<EcEntry> entries, Data.Property p, IEnumerable<string>? ownDocs, List<string> result)
    {
        if (p.Owner.Length == 0) return;
        var shares = Enumerable.Range(0, entries.Count).Where(i => result[i] == "mine" && IsShare(entries[i])).ToList();
        var owners = Regex.Split(p.Owner, @"\s*(?:;|&|,|\band\b|மற்றும்)\s*").Where(o => o.Length > 0).ToList();
        bool Owner(string name) => owners.Any(o => SameName.Same(o, name));
        var own = shares.Where(i => entries[i].Sellers.Concat(entries[i].Buyers).Any(Owner)).ToHashSet();
        var docs = (ownDocs ?? []).SelectMany(DocNumbers).Concat(own.Select(i => DocNumbers(entries[i].Number).FirstOrDefault() ?? "")).Where(d => d.Length > 0).ToHashSet();
        own.UnionWith(shares.Where(i => DocNumbers(entries[i].Number).Any(docs.Contains)));
        // A property known to be a share: every share not the owner's is someone else's. Otherwise only once the owner's own share is seen.
        if (own.Count == 0 && !IsShareProperty(p)) return;
        // What follows from the owner's share: a later sale, pledge or release names its deed as the one before.
        for (var more = true; more;)
        {
            more = false;
            foreach (var i in shares.Where(i => !own.Contains(i) && DocNumbers(entries[i].Previous).Any(docs.Contains)))
            {
                own.Add(i); more = true;
                if (DocNumbers(entries[i].Number).FirstOrDefault() is { } d) docs.Add(d);
            }
        }
        foreach (var i in shares.Where(i => !own.Contains(i))) result[i] = "share";
    }

    /// <summary>A certificate without entries still says that nothing was registered in its period.</summary>
    public static Proposal Search(string sro, string from, string to) =>
        new("legal", "Search with no encumbrance", "", "", from, to, "", sro, "", "", "Nothing adverse", "", "No entry in the search period");

    [GeneratedRegex(@"\d\d-\w{3}-\d{4}")] private static partial Regex DayPattern();
    [GeneratedRegex(@"[^\d]")] private static partial Regex Digits();
}
