using System.Globalization;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>What a deed says lies on one side of the property: the plots named there, a road, and the words as printed.</summary>
public record Side(List<string> Plots, string Road, string Text);

/// <summary>
/// Reads the boundaries and sizes printed in a property description, in Tamil or English:
/// "வடக்கு: 20 அடி ரோடு, தெற்கு: மனை எண் 74, கிழக்கு: மனை எண் 52, மேற்கு: மனை எண் 50", or "North - 30 ft road, South - Plot 13".
/// Taken from PropDesk's layout reader (server/src/domain/layout.js and dims.js).
/// </summary>
public static partial class Boundaries
{
    static readonly Dictionary<string, char> Sides = new()
    {
        ["வ"] = 'N', ["தெ"] = 'S', ["கி"] = 'E', ["மே"] = 'W', ["வடக்"] = 'N', ["தெற்"] = 'S', ["கிழக்"] = 'E', ["மேற்"] = 'W',
        ["north"] = 'N', ["south"] = 'S', ["east"] = 'E', ["west"] = 'W',
    };
    public static readonly Dictionary<char, char> Opposite = new() { ['N'] = 'S', ['S'] = 'N', ['E'] = 'W', ['W'] = 'E' };
    public static readonly Dictionary<char, string> Named = new() { ['N'] = "north", ['S'] = "south", ['E'] = "east", ['W'] = "west" };

    static char? SideOf(Match m) =>
        m.Groups[1].Success ? Sides[m.Groups[1].Value]
        : m.Groups[2].Success ? Sides.Where(k => k.Key.Length > 2 && m.Groups[2].Value.StartsWith(k.Key, StringComparison.Ordinal)).Select(k => (char?)k.Value).FirstOrDefault()
        : m.Groups[3].Success ? Sides[m.Groups[3].Value.ToLowerInvariant()] : null;

    /// <summary>"88-A", "88 ஏ" and "88A" are one plot; "10PART" is part of plot 10.</summary>
    public static List<string> PlotIds(string? value) => PlotSplit().Split(value ?? "")
        .Select(x => Regex.Replace(Regex.Replace(Regex.Replace(Regex.Replace(x.ToUpperInvariant(), @"\(.*?\)", ""), @"PART.*|PT.*|பகுதி.*|பாகம்.*", ""), "[ஏஎ]", "A").Replace("பி", "B"), "[^0-9A-Z]", ""))
        .Where(x => PlotShape().IsMatch(x)).Distinct().ToList();

    /// <summary>"Street 2, 30 ft road", or "road", or empty when no road is named.</summary>
    public static string Road(string text)
    {
        if (!RoadWord().IsMatch(text)) return "";
        var ft = Feet().Match(text);
        var street = Street().Match(text);
        var main = MainRoad().Match(text);
        var parts = new[] { street.Success ? $"Street {street.Groups[1].Value}" : "", main.Success ? $"{main.Groups[1].Value} main road" : "", ft.Success ? $"{ft.Groups[1].Value} ft road" : "" }.Where(x => x.Length > 0).ToList();
        return parts.Count > 0 ? string.Join(", ", parts) : "road";
    }

    /// <summary>The four sides, or null when the text has none, or words them the other way round ("to the east of the land of ...").</summary>
    public static Dictionary<char, Side>? Parse(string? text)
    {
        var t = (text ?? "").Normalize(System.Text.NormalizationForm.FormC);
        var marks = Token().Matches(t).Select(m => (Side: SideOf(m), At: m.Index, End: m.Index + m.Length)).Where(m => m.Side is not null).Select(m => (Side: m.Side!.Value, m.At, m.End)).ToList();
        if (marks.Count == 0 || Reversed().IsMatch(t)) return null;
        // The same side printed twice with its opposite missing is a slip: the sides are listed starting with north.
        var ds = marks.Select(m => m.Side).ToList();
        var twice = ds.FindIndex(d => ds.Count(x => x == d) > 1 && !ds.Contains(Opposite[d]));
        if (twice >= 0) marks[twice] = marks[twice] with { Side = Opposite[marks[twice].Side] };
        var found = new Dictionary<char, (List<string> Plots, string Road, string Text)>();
        for (var i = 0; i < marks.Count; i++)
        {
            var m = marks[i];
            var segment = t[m.End..(i + 1 < marks.Count ? marks[i + 1].At : t.Length)];
            var o = found.TryGetValue(m.Side, out var had) ? had : ([], "", "");
            foreach (Match r in PlotRef().Matches(segment)) foreach (var p in PlotIds(r.Groups[1].Value)) if (!o.Plots.Contains(p)) o.Plots.Add(p);
            if (o.Road.Length == 0) o.Road = Road(segment);
            o.Text = Edge().Replace(Spaces().Replace($"{o.Text} {segment}", " "), "");
            found[m.Side] = o;
        }
        return found.ToDictionary(k => k.Key, k => new Side(k.Value.Plots, k.Value.Road, k.Value.Text));
    }

    /// <summary>What lies on a side when it is neither a plot nor a road: the land or house of a named person, shortened.</summary>
    public static string Near(string text)
    {
        var s = OwnedLand().Replace(text, "");
        return s.Length > 60 ? s[..60] : s;
    }

    // ---- Sizes: "கி மே வடக்கில் 40 அடி தெற்கில் 40 அடி, வ தெ கிழக்கில் 60 அடி" or "North South 40 ft East West 60 ft" ----
    // In the full form the first pair is the direction measured; in the short form the pair names the sides.
    static readonly Dictionary<string, string> Axis = new() { ["EW"] = "ew", ["WE"] = "ew", ["NS"] = "ns", ["SN"] = "ns" };

    static string SideWord(string w) =>
        Regex.IsMatch(w, "^(கிழ|கீழ்|கி$|east)", RegexOptions.IgnoreCase) ? "E" : Regex.IsMatch(w, "^(மேற்|மேல்|மே$|west)", RegexOptions.IgnoreCase) ? "W"
        : Regex.IsMatch(w, "^(வட|வ$|north)", RegexOptions.IgnoreCase) ? "N" : "S";

    /// <summary>One length read from the text: along east–west ("ew") or north–south ("ns"), in feet.</summary>
    public record Length(string Axis, double Feet, bool Full);

    public static List<Length> Lengths(string? text)
    {
        var t = Regex.Replace(Regex.Replace((text ?? "").Normalize(System.Text.NormalizationForm.FormC), "கிமே", "கி மே").Replace("வதெ", "வ தெ"), @"இருபுறமும்|இ\s*\.\s*பு\s*\.?", " BOTH ");
        t = Regex.Replace(t, "ஆகிய|பக்கம்|அளவு", " ");
        var words = new List<string>();
        string? last = null;
        var found = new List<Length>();
        foreach (var w in Regex.Split(t, @"[\s.,:;\-–]+").Where(x => x.Length > 0))
        {
            if (DirectionWord().IsMatch(w)) { words.Add(SideWord(w)); continue; }
            if (w == "BOTH") { words.Add("BOTH"); continue; }
            var n = Number().Match(w);
            if (n.Success)
            {
                var feet = double.Parse(n.Groups[1].Value, CultureInfo.InvariantCulture);
                var pair = words.Count >= 2 ? Axis.GetValueOrDefault(words[0] + words[1]) : null;
                var rest = words.Skip(2).Where(x => x != "BOTH").ToList();
                if (pair is not null && (rest.Count > 0 || words.Contains("BOTH"))) { found.Add(new(pair, feet, true)); last = pair; }
                else if (pair is not null) { found.Add(new(pair == "ew" ? "ns" : "ew", feet, false)); last = null; }
                else if (words.Count == 1 && last is not null && words[0] != "BOTH") found.Add(new(last, feet, true));
                words = [];
                continue;
            }
            if (!Regex.IsMatch(w, "^(அடி|ft|feet|விஸ்|விஸ்தீரணம்|ஆக)$", RegexOptions.IgnoreCase)) { words = []; last = null; }
        }
        return found.Where(d => d.Feet is >= 5 and <= 600).ToList();
    }

    /// <summary>A plot's size from all its descriptions: east to west and north to south in feet. `Short` when only the short form gave it.</summary>
    public record Size(double? Ew, double? Ns, List<string> Docs, bool Short);

    public static Size? PlotSize(IEnumerable<(string Text, string Doc)> descriptions)
    {
        var read = descriptions.Select(x => (x.Doc, D: Lengths(x.Text))).Where(x => x.D.Count > 0).ToList();
        if (read.Count == 0) return null;
        double? Median(List<double> a) => a.Count == 0 ? null : a.Order().ElementAt(a.Count / 2);
        (List<double> Ew, List<double> Ns) Pick(bool full) =>
            (read.SelectMany(x => x.D).Where(d => d.Full == full && d.Axis == "ew").Select(d => d.Feet).ToList(), read.SelectMany(x => x.D).Where(d => d.Full == full && d.Axis == "ns").Select(d => d.Feet).ToList());
        var full = Pick(true);
        var isShort = full.Ew.Count == 0 && full.Ns.Count == 0;
        var use = isShort ? Pick(false) : full;
        var size = new Size(Median(use.Ew), Median(use.Ns), read.Select(x => x.Doc).Distinct().ToList(), isShort);
        return size.Ew is null && size.Ns is null ? null : size;
    }

    [GeneratedRegex(@"\((வ|தெ|கி|மே)\)\s*(?:ல்|லில்|ில்)?|(வடக்கில்|வடக்கு|தெற்கில்|தெற்கு|கிழக்கில்|கிழக்கு|மேற்கில்|மேற்கு)|\b(north|south|east|west)(?:ern)?(?:\s+by)?\b", RegexOptions.IgnoreCase)]
    private static partial Regex Token();
    [GeneratedRegex(@"கு\s*\((?:வ|தெ|கி|மே)\)|கு\s+(?:வடக்கு|தெற்கு|கிழக்கு|மேற்கு)")] private static partial Regex Reversed();
    [GeneratedRegex(@"(?:பிளாட்|ப்ளாட்|மனை|நிலம்(?:\s+பி)?|plot)\s*(?:எண்|நெம்பர்|நம்பர்|நெ|no)?\s*[.:\-]*\s*(\d{1,3}(?:\s*-?\s*(?:[A-Za-z]|ஏ|பி)(?![A-Za-z\u0B80-\u0BFF])(?!\s+[A-Z]\b|\.\s?[A-Z]))?(?:\s*(?:&|,|மற்றும்)\s*\d{1,3}(?:\s*-?\s*[A-Za-z](?![A-Za-z]))?)*)", RegexOptions.IgnoreCase)]
    private static partial Regex PlotRef();
    [GeneratedRegex(@"&|,|;|\band\b|மற்றும்", RegexOptions.IgnoreCase)] private static partial Regex PlotSplit();
    [GeneratedRegex(@"^\d{1,3}[A-Z]?$")] private static partial Regex PlotShape();
    [GeneratedRegex(@"ரோடு|ரோடும்|தெரு|சாலை|\broad\b|\bstreet\b", RegexOptions.IgnoreCase)] private static partial Regex RoadWord();
    [GeneratedRegex(@"(\d{1,3})\s*(?:அடி|ft|feet|')", RegexOptions.IgnoreCase)] private static partial Regex Feet();
    [GeneratedRegex(@"(\d{1,2})\s*(?:வது|-?\s*(?:st|nd|rd|th))\s*(?:தெரு|street)", RegexOptions.IgnoreCase)] private static partial Regex Street();
    [GeneratedRegex(@"([\u0B80-\u0BFFA-Za-z]+)\s+(?:தார்|மெயின்|main)\s*(?:ரோடு|road)", RegexOptions.IgnoreCase)] private static partial Regex MainRoad();
    [GeneratedRegex(@"\s+")] private static partial Regex Spaces();
    [GeneratedRegex(@"^[\s,\-:]+|[\s,\-:]+$")] private static partial Regex Edge();
    [GeneratedRegex(@"\s*(அவர்களுக்கு|அவர்களின்|அவர்கள்)?\s*(சொந்தமான)?\s*(சொத்து|நிலம்|மனை)\s*(மற்றும்)?\s*$")] private static partial Regex OwnedLand();
    [GeneratedRegex(@"^(கிழக்கு|கிழக்கில்|கிழக்குபுறம்|கீழ்புரம்|கீழ்புறம்|கி|மேற்கு|மேற்கில்|மேல்புரம்|மேல்புறம்|மே|வடக்கு|வடக்கில்|வடபுரம்|வடபுறம்|வ|தெற்கு|தெற்கில்|தென்புரம்|தென்புறம்|தெ|north|south|east|west)$", RegexOptions.IgnoreCase)]
    private static partial Regex DirectionWord();
    [GeneratedRegex(@"^(\d{1,3}(?:\.\d+)?)(?:அடி|ft)?$", RegexOptions.IgnoreCase)] private static partial Regex Number();
}
