using System.Globalization;
using System.Text.RegularExpressions;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

public record Observation(string Severity, string Text, string Detail);
public record Party(string Name, bool Current, List<string> Acquired, List<string> Transferred, List<string> OtherProperties);
public record ChainResult(List<TitleInstrument> Chain, List<Observation> Observations, List<string> Holders, List<KeyValuePair<string, string>> Names);

/// <summary>
/// Reads recorded transfers into a chain and lists things a reviewer should look at.
/// It never decides that a title is good or bad.
/// </summary>
public static partial class TitleChain
{
    public static readonly string[] InstrumentTypes = ["Sale deed", "Settlement deed", "Gift deed", "Partition deed", "Inheritance", "Release deed", "Rectification deed", "Other instrument"];

    [GeneratedRegex(@"\b(mr|mrs|ms|thiru|tmt|selvi)\b\.?")]
    private static partial Regex Honorific();
    [GeneratedRegex(@"[^\p{L}\p{M}\p{N}]+")]
    private static partial Regex Punctuation();

    // "Mr. K. Balaji" and "k balaji" are the same person.
    public static string NameKey(string name) => Punctuation().Replace(Honorific().Replace(name.ToLowerInvariant(), " "), " ").Trim();

    // In a deed, a number standing alone is the party's number in an older certificate, not part of the name.
    // Only here: "Manager 6" and "Manager 8" are two accounts.
    private static string PartyKey(string name) => Regex.Replace(NameKey(name), @"(^| )\d{1,2}(?= |$)", "").Trim();

    private static int Distance(string a, string b)
    {
        var row = Enumerable.Range(0, b.Length + 1).ToArray();
        for (var i = 1; i <= a.Length; i++)
        {
            var next = new int[b.Length + 1];
            next[0] = i;
            for (var j = 1; j <= b.Length; j++) next[j] = Math.Min(Math.Min(next[j - 1] + 1, row[j] + 1), row[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
            row = next;
        }
        return row[b.Length];
    }

    // Different keys that may still be one person: initials left out, or a small spelling change.
    private static bool Alike(string a, string b)
    {
        static string Full(string k) => string.Join(' ', k.Split(' ').Where(w => w.Length > 1));
        return a != b && ((Full(a).Length > 0 && Full(a) == Full(b)) || (Math.Min(a.Length, b.Length) > 4 && Distance(a, b) <= 2) || SameName.Same(a, b));
    }

    // "60, 60/18" is survey 60; the property may name a list too.
    private static HashSet<string> SurveyBases(string s) => s.Split([',', ';', '&']).Select(x => x.Split('/')[0].Trim()).Where(x => x.Length > 0).ToHashSet();
    private static bool SameSurvey(string a, string b) => SurveyBases(a).Overlaps(SurveyBases(b));

    // Withdrawn entries stay in the history but take no part in the chain.
    public static List<TitleInstrument> InChain(IEnumerable<TitleInstrument> list) =>
        list.Where(i => i.Status != "Withdrawn").OrderBy(i => i.Date, StringComparer.Ordinal).ThenBy(i => i.Id, StringComparer.Ordinal).ToList();

    public static ChainResult Analyse(Property property, IEnumerable<TitleInstrument> instruments)
    {
        var chain = InChain(instruments);
        var day = Clock.Day;
        var rootBefore = string.Create(CultureInfo.InvariantCulture, $"{int.Parse(day[..4], CultureInfo.InvariantCulture) - 30}{day[4..]}");
        var observations = new List<Observation>();
        void Note(string severity, string text, string detail = "") => observations.Add(new(severity, text, detail));
        var acquired = new List<KeyValuePair<string, TitleInstrument>>(); // insertion order matters for close matches
        var disposed = new HashSet<string>();
        var names = new List<KeyValuePair<string, string>>();
        TitleInstrument? Acquired(string key) => acquired.FirstOrDefault(a => a.Key == key).Value;
        string? Named(string key) => names.FirstOrDefault(n => n.Key == key).Value;

        foreach (var item in chain)
        {
            var reference = $"{item.Id} · {item.Type}";
            foreach (var name in item.From)
            {
                var key = PartyKey(name);
                var earlier = Acquired(key);
                if (earlier is null)
                {
                    var close = acquired.Select(a => a.Key).FirstOrDefault(k => Alike(k, key));
                    // Taken as the same person: what that person received is what is passed on here.
                    if (close is not null) { Note("Medium", "Names differ slightly between documents", $"{Named(close)} / {name}"); disposed.Add(close); }
                    else if (chain.Any(x => string.CompareOrdinal(x.Date, item.Date) > 0 && x.To.Any(n => PartyKey(n) == key))) Note("High", "A transfer is dated before the transferor acquired the property", $"{name} ({reference})");
                    // A title is searched for 30 years. Where the first deed on record is older, what came before it is not a gap.
                    else if (ReferenceEquals(item, chain[0]) && string.CompareOrdinal(item.Date, rootBefore) <= 0) Note("Low", "The chain starts with a deed more than 30 years old; earlier documents are not usually asked for", $"{name} ({reference})");
                    else Note("High", "No parent document shows how the transferor acquired the property", $"{name} ({reference})");
                }
                else
                {
                    if (disposed.Contains(key)) Note("Medium", "The same owner transfers again; check the shares", $"{name} ({reference})");
                    if (item.Extent is { } now && earlier.Extent is { } before && now > before)
                        Note("High", "The extent transferred is larger than the extent received", string.Create(CultureInfo.InvariantCulture, $"{now} > {before} sq.ft ({reference})"));
                }
            }
            foreach (var name in item.From.Concat(item.To))
                if (Named(PartyKey(name)) is null) names.Add(new(PartyKey(name), name));
            item.From.ForEach(n => disposed.Add(PartyKey(n)));
            item.To.ForEach(n =>
            {
                var key = PartyKey(n);
                var at = acquired.FindIndex(a => a.Key == key);
                if (at < 0) acquired.Add(new(key, item)); else acquired[at] = new(key, item);
                disposed.Remove(key);
            });
            if (item.Survey.Length > 0 && !SameSurvey(item.Survey, property.Survey)) Note("High", "Survey number differs from the property record", $"{item.Survey} / {property.Survey} ({reference})");
            if (item.Status == "Pending verification") Note("Medium", "Entry is not yet verified", reference);
            if (item.Status == "Disputed") Note("High", "Entry is disputed", reference);
        }

        var holders = acquired.Where(a => !disposed.Contains(a.Key)).Select(a => Named(a.Key)!).ToList();
        if (chain.Count > 0 && !holders.Any(n => PartyKey(n) == PartyKey(property.Owner)))
            Note("High", "The registered owner is not the latest holder in the recorded chain", $"{property.Owner} / {(holders.Count > 0 ? string.Join(", ", holders) : "—")}");
        return new(chain, observations, holders, names);
    }

    /// <summary>Each person in this property's chain, what they did, and where else they appear.</summary>
    public static List<Party> Relationships(ChainResult result, IEnumerable<TitleInstrument> others)
    {
        var elsewhere = InChain(others);
        return result.Names.Select(pair => new Party(
            pair.Value,
            result.Holders.Any(h => PartyKey(h) == pair.Key),
            result.Chain.Where(i => i.To.Any(n => PartyKey(n) == pair.Key)).Select(i => i.Id).ToList(),
            result.Chain.Where(i => i.From.Any(n => PartyKey(n) == pair.Key)).Select(i => i.Id).ToList(),
            elsewhere.Where(i => i.From.Concat(i.To).Any(n => PartyKey(n) == pair.Key)).Select(i => i.PropertyId).Distinct().ToList())).ToList();
    }
}
