using System.Text;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>
/// Joins spellings of one person's name in the deeds of one property: with and without initials, small spelling changes,
/// Tamil and English. Every word must agree, because a wrong join hides a person; two names in the same deed are never joined.
/// Taken from PropDesk (server/src/domain/same-name.js).
/// </summary>
public static partial class SameName
{
    static readonly Dictionary<char, string> Ta = new()
    {
        ['க'] = "k", ['ங'] = "n", ['ச'] = "s", ['ஞ'] = "n", ['ட'] = "t", ['ண'] = "n", ['த'] = "t", ['ந'] = "n", ['ப'] = "p", ['ம'] = "m", ['ய'] = "", ['ர'] = "r",
        ['ல'] = "l", ['வ'] = "v", ['ழ'] = "l", ['ள'] = "l", ['ற'] = "r", ['ன'] = "n", ['ஜ'] = "s", ['ஷ'] = "s", ['ஸ'] = "s", ['ஹ'] = "",
    };
    static readonly Dictionary<char, string> En = new() { ['b'] = "p", ['f'] = "p", ['d'] = "t", ['g'] = "k", ['c'] = "k", ['q'] = "k", ['j'] = "s", ['z'] = "s", ['x'] = "ks", ['w'] = "v" };
    // "K." and "கே." are the same initial; B/P and D/T are one letter in Tamil.
    static readonly Dictionary<string, string> Letter = new()
    {
        ["ஏ"] = "a", ["ஈ"] = "e", ["இ"] = "e", ["ஐ"] = "i", ["ஓ"] = "o", ["ஆர்"] = "r", ["எஸ்"] = "s", ["எம்"] = "m", ["எல்"] = "l", ["என்"] = "n", ["கே"] = "k", ["பி"] = "p",
        ["சி"] = "c", ["டி"] = "t", ["ஜி"] = "g", ["ஜே"] = "j", ["வி"] = "v", ["யு"] = "u", ["b"] = "p", ["d"] = "t",
    };

    static bool Tamil(string s) => s.Any(c => c is >= '\u0B80' and <= '\u0BFF');

    static string Sound(string w)
    {
        IEnumerable<string> letters = Tamil(w) ? w.Select(c => Ta.GetValueOrDefault(c, "")).Where(x => x.Length > 0)
            : Regex.Replace(Regex.Replace(Regex.Replace(Regex.Replace(Regex.Replace(Regex.Replace(w, "[^a-z]", ""), "sh|ch", "s"), "th", "t"), "zh", "l"), "ph", "p"), "[aeiouhy]", "")
                .Select(c => En.GetValueOrDefault(c, c.ToString()));
        var sound = new StringBuilder();
        string? before = null;
        foreach (var c in letters) { if (c.Length > 0 && c != before) sound.Append(c); before = c; }
        return sound.ToString();
    }

    static bool IsInitial(string w) => w.Length <= 2 || TamilInitial().IsMatch(w);

    record Parsed(bool Tamil, string Initials, string Exact, string Sound);

    static Parsed Parse(string key)
    {
        var text = key.Normalize(NormalizationForm.FormC).ToLowerInvariant();
        var firm = Company().IsMatch(text);
        var all = Regex.Split(Regex.Replace(text, @"\([^)]*\)", " "), @"[\s.,\-/]+").Where(w => w.Length > 0 && !(firm && Skip().IsMatch(w)) && !w.All(char.IsDigit))
            // "நீலாஅம்மாள்" is "நீலா" with a word of respect; "EK" is two initials.
            .Select(w => Respect().Replace(w, "")).Where(w => w.Length > 0)
            .SelectMany(w => w.Length == 2 && w.All(c => c is >= 'a' and <= 'z') ? w.Select(c => c.ToString()) : [w]).ToList();
        var words = all.Where(w => !IsInitial(w)).Order(StringComparer.Ordinal).ToList();
        return new(Tamil(string.Concat(words)), string.Join(' ', all.Where(IsInitial).Select(w => Letter.GetValueOrDefault(w, w)).Order(StringComparer.Ordinal)),
            string.Join(' ', words), string.Join(' ', words.Select(Sound).Order(StringComparer.Ordinal)));
    }

    static bool Alike(Parsed a, Parsed b)
    {
        if (a.Exact.Length == 0 || b.Exact.Length == 0) return false;
        var size = a.Sound.Replace(" ", "").Length;
        if (a.Tamil != b.Tamil) return a.Sound == b.Sound && (size >= 5 ? a.Initials.Length == 0 || b.Initials.Length == 0 || a.Initials == b.Initials : size >= 3 && a.Initials.Length > 0 && a.Initials == b.Initials);
        if (a.Initials.Length > 0 && b.Initials.Length > 0 && a.Initials != b.Initials) return false;
        // A short name sounds like many others; the same initials make it one person: "EK. அரிதாஸ்" and "ஈ.கே. ஹரிதாஸ்".
        return a.Exact == b.Exact || (a.Sound == b.Sound && (size >= 5 || (size >= 3 && a.Initials.Length > 0 && a.Initials == b.Initials)));
    }

    /// <summary>For each name, the first name of the group of spellings it belongs to. `deeds` lists the names of each deed.</summary>
    public static Dictionary<string, string> Join(IReadOnlyList<string> names, IEnumerable<IReadOnlyCollection<string>> deeds)
    {
        var info = names.Distinct().ToDictionary(k => k, Parse);
        var keys = info.Keys.ToList();
        var group = keys.ToDictionary(k => k, k => new List<string> { k });
        var together = new HashSet<(string, string)>(deeds.SelectMany(d => d.SelectMany(a => d.Where(b => b != a).Select(b => (a, b)))));
        bool Fits(List<string> a, List<string> b) => a.All(x => b.All(y => !together.Contains((x, y)) && Alike(info[x], info[y])));
        // Two names can be one person only when they sound alike, so only names of the same sound are compared.
        var bySound = keys.GroupBy(k => info[k].Sound).ToDictionary(g => g.Key, g => g.ToList());
        // "Meena" beside both "A. Meena" and "B. Meena" could be either, so it stays alone.
        var unsure = keys.Where(k => info[k].Initials.Length == 0 && bySound[info[k].Sound].Where(o => o != k && info[o].Initials.Length > 0 && Alike(info[k], info[o])).Select(o => info[o].Initials).Distinct().Count() > 1).ToHashSet();
        foreach (var same in bySound.Values.Where(l => l.Count > 1))
            foreach (var a in same) foreach (var b in same)
            {
                var (ga, gb) = (group[a], group[b]);
                if (ga == gb || unsure.Contains(a) || unsure.Contains(b) || !Fits(ga, gb)) continue;
                ga.AddRange(gb);
                foreach (var k in gb) group[k] = ga;
            }
        return keys.ToDictionary(k => k, k => group[k][0]);
    }

    /// <summary>Whether two names are spellings of one person, by the rule of <see cref="Join"/>.</summary>
    public static bool Same(string a, string b) => Alike(Parse(a), Parse(b));

    /// <summary>A name typed in English finds the Tamil spelling, and the other way round.</summary>
    public static bool SoundsLike(string text, string query)
    {
        var q = Regex.Split(query.Normalize(NormalizationForm.FormC).ToLowerInvariant(), @"[^\p{L}\p{M}]+").Where(w => w.Length > 0 && !IsInitial(w)).ToList();
        var other = !Tamil(string.Concat(q));
        var want = q.Select(Sound).ToList();
        if (want.Count == 0 || want.Any(w => w.Length < 3)) return false;
        var have = Regex.Split(text.Normalize(NormalizationForm.FormC).ToLowerInvariant(), @"[^\p{L}\p{M}]+").Where(w => w.Length > 0 && Tamil(w) == other).Select(Sound).ToList();
        return want.All(w => have.Any(h => h.StartsWith(w, StringComparison.Ordinal)));
    }

    [GeneratedRegex(@"^[\u0B85-\u0B94][\u0B95-\u0BB9]\u0BCD$")] private static partial Regex TamilInitial();
    [GeneratedRegex(@"(?<=.)அம்மாள்$|^(?:ammal|ammaal|அம்மாள்)$")] private static partial Regex Respect();
    [GeneratedRegex(@"^(?:of|the|and|m|s|ஆப்|ஆஃப்|தி|private|pvt|limited|ltd)$")] private static partial Regex Skip();
    [GeneratedRegex(@"private|pvt|limited|\bltd\b|\bbank\b|வங்கி|பேங்க்|பாங்க்|லிமிடெட்")] private static partial Regex Company();
}
