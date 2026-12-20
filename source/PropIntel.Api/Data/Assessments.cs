using System.Text.Json;
using System.Text.Json.Serialization;

namespace PropIntel.Api.Data;

/// <summary>A valuation, a comparable sale or a survey result. Not edited: withdrawn and entered again.</summary>
public class Assessment
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Kind { get; set; } = "";
    /// <summary>The entered fields, as JSON.</summary>
    [JsonIgnore] public string Data { get; set; } = "{}";
    public string FileId { get; set; } = "";
    public string Status { get; set; } = "Pending verification";
    public string RecordedBy { get; set; } = "";
    public DateTime RecordedAt { get; set; }
    public string VerifiedBy { get; set; } = "";

    public Dictionary<string, string> Values() => JsonSerializer.Deserialize<Dictionary<string, string>>(Data)!;
    public string Get(string key) => Values().GetValueOrDefault(key, "");
}

public class AssessmentEvent
{
    [JsonIgnore] public long Seq { get; set; }
    public string AssessmentId { get; set; } = "";
    [JsonIgnore] public string PropertyId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Comment { get; set; } = "";
}
