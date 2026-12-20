using System.Text.Json;
using System.Text.Json.Serialization;

namespace PropIntel.Api.Data;

public record PattaOwner(string? Name, string? Relation, string? Relative);
public record PattaLine(string? Survey, string? Subdivision, string? LandType, string? Extent, string? Tax);

/// <summary>The particulars of a Patta of a property, as a person entered them from the government page or a copy.</summary>
public class PattaRecord
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string District { get; set; } = "";
    public string Taluk { get; set; } = "";
    public string Village { get; set; } = "";
    public string PattaNo { get; set; } = "";
    public string Reference { get; set; } = "";
    public string SignedBy { get; set; } = "";
    public string SignedOn { get; set; } = "";
    public string Unit { get; set; } = "";
    /// <summary>"TN Patta page", "Scanned copy" or "Manual entry".</summary>
    public string Source { get; set; } = "";
    [JsonIgnore] public string OwnersJson { get; set; } = "[]";
    [JsonIgnore] public string LinesJson { get; set; } = "[]";
    public string Status { get; set; } = "Pending verification";
    public string RecordedBy { get; set; } = "";
    public DateTime RecordedAt { get; set; }
    public string VerifiedBy { get; set; } = "";

    static readonly JsonSerializerOptions Json = JsonSerializerOptions.Web;
    [System.ComponentModel.DataAnnotations.Schema.NotMapped] public List<PattaOwner> Owners => JsonSerializer.Deserialize<List<PattaOwner>>(OwnersJson, Json) ?? [];
    [System.ComponentModel.DataAnnotations.Schema.NotMapped] public List<PattaLine> Lines => JsonSerializer.Deserialize<List<PattaLine>>(LinesJson, Json) ?? [];
    public void Set(List<PattaOwner> owners, List<PattaLine> lines) => (OwnersJson, LinesJson) = (JsonSerializer.Serialize(owners, Json), JsonSerializer.Serialize(lines, Json));
}

public class PattaEvent
{
    [JsonIgnore] public long Seq { get; set; }
    public string PattaId { get; set; } = "";
    [JsonIgnore] public string PropertyId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Comment { get; set; } = "";
}
