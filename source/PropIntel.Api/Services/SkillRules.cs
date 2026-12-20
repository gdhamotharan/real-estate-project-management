using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>Whoever does the step in this role holds the skill, at this level or above. Role "" is every role of the step.</summary>
[JsonConverter(typeof(NeedReader))]
public record Need(string Role, string Skill, string Minimum);

/// <summary>Reads a need leniently, and reads the earlier form, a plain skill code that applies to every role.</summary>
public class NeedReader : JsonConverter<Need>
{
    public override Need Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        using var json = JsonDocument.ParseValue(ref reader);
        var value = json.RootElement;
        string Text(string name) => value.ValueKind == JsonValueKind.Object && value.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString()!.Trim() : "";
        return value.ValueKind == JsonValueKind.String ? new("", value.GetString()!.Trim(), "") : new(Text("role"), Text("skill"), Text("minimum"));
    }

    public override void Write(Utf8JsonWriter writer, Need value, JsonSerializerOptions options)
    {
        writer.WriteStartObject();
        writer.WriteString("role", value.Role);
        writer.WriteString("skill", value.Skill);
        writer.WriteString("minimum", value.Minimum);
        writer.WriteEndObject();
    }
}

/// <summary>The role in which a person can do a step, the record that meets each need, and what is missing.</summary>
public record SkillMatch(string Role, List<(Need Need, PersonAttribute Record)> Found, List<Need> Missing);

/// <summary>What a role of a step needs, and whether a person has it. The mock API has the same rules in server/skills.js.</summary>
public static class SkillRules
{
    public const int MaxNeeds = 5;

    /// <summary>One need for each role, in the order of the roles.</summary>
    public static List<Need> Needs(IEnumerable<Need>? requires, IReadOnlyList<string> roles)
    {
        var order = roles.ToList();
        return (requires ?? []).SelectMany(n => n.Role.Length > 0 ? [n] : order.Select(r => n with { Role = r }))
            .Where(n => order.Contains(n.Role)).OrderBy(n => order.IndexOf(n.Role)).ThenBy(n => n.Skill, StringComparer.Ordinal).ToList();
    }

    private static bool Number(string v, out double n) => double.TryParse(v, NumberStyles.Float, CultureInfo.InvariantCulture, out n) && double.IsFinite(n);

    /// <summary>Checks what was entered.</summary>
    public static (List<Need> Needs, string Error) Read(List<Need>? given, IReadOnlyList<string> roles, IReadOnlyCollection<AttributeDefinition> definitions)
    {
        foreach (var n in given ?? [])
        {
            if (definitions.FirstOrDefault(d => d.Code == n.Skill) is not { } d) return ([], "Choose a skill or certificate that is defined");
            if (n.Role.Length > 0 && !roles.Contains(n.Role)) return ([], "A skill can be asked only of a role of its step");
            if (n.Minimum.Length == 0) continue;
            if (!(d.ValueType switch { "number" => Number(n.Minimum, out _), "choice" => d.Choices.Contains(n.Minimum), _ => false }))
                return ([], "Choose a lowest level that this skill has");
        }
        var needs = Needs(given, roles);
        if (needs.DistinctBy(n => (n.Role, n.Skill)).Count() < needs.Count) return ([], "List each skill once for a role");
        if (needs.GroupBy(n => n.Role).Any(g => g.Count() > MaxNeeds)) return ([], "A role can need five skills");
        return (needs, "");
    }

    /// <summary>Whether a record is valid on that day. An expired certificate does not count.</summary>
    public static bool Holds(PersonAttribute g, string day) =>
        (g.ValidFrom.Length == 0 || string.CompareOrdinal(g.ValidFrom, day) <= 0) && (g.ValidTo.Length == 0 || string.CompareOrdinal(g.ValidTo, day) >= 0);

    private static bool Meets(PersonAttribute g, Need need, AttributeDefinition? d, string day) => g.Definition == need.Skill && Holds(g, day) && (need.Minimum.Length == 0 || d?.ValueType switch
    {
        "number" => Number(g.Value, out var has) && Number(need.Minimum, out var least) && has >= least,
        "choice" => d.Choices.IndexOf(g.Value) >= d.Choices.IndexOf(need.Minimum),
        _ => false,
    });

    /// <summary>The first role with nothing missing, else the one that misses least. Null when the person holds none of the step's roles.</summary>
    public static SkillMatch? Match(string person, IEnumerable<string> held, IReadOnlyList<string> roles, IEnumerable<Need> requires, string day,
        IEnumerable<PersonAttribute> records, IReadOnlyCollection<AttributeDefinition> definitions)
    {
        var (needs, own, mine) = (Needs(requires, roles), records.Where(g => g.Person == person).ToList(), held.ToHashSet());
        return roles.Where(mine.Contains).Select(role =>
        {
            var match = new SkillMatch(role, [], []);
            foreach (var need in needs.Where(n => n.Role == role))
            {
                var d = definitions.FirstOrDefault(x => x.Code == need.Skill);
                // The record that lasts longest.
                var best = own.Where(g => Meets(g, need, d, day)).OrderByDescending(g => g.ValidTo.Length > 0 ? g.ValidTo : "9999", StringComparer.Ordinal).ThenBy(g => g.Id).FirstOrDefault();
                if (best is null) match.Missing.Add(need); else match.Found.Add((need, best));
            }
            return match;
        }).MinBy(m => m.Missing.Count);
    }
}
