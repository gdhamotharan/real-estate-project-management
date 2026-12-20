using System.Text.Json.Serialization;

namespace PropIntel.Api.Data;

/// <summary>An uploaded document. The file itself is on disk, named after the id; it is never changed or deleted.</summary>
public class DocumentFile
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    /// <summary>For a certificate uploaded for a whole project, the project; its PropertyId is then empty. Every property of the project reads it.</summary>
    public string ProjectId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public string FileName { get; set; } = "";
    public string ContentType { get; set; } = "";
    public long Size { get; set; }
    /// <summary>Fingerprint of the content: finds repeat uploads and shows the file has not changed.</summary>
    public string Sha256 { get; set; } = "";
    public int Version { get; set; } = 1;
    public string? PreviousId { get; set; }
    public string Status { get; set; } = "Uploaded";
    public string UploadedBy { get; set; } = "";
    public DateTime UploadedAt { get; set; }
    public string ReviewedBy { get; set; } = "";
    public DateTime? ReviewedAt { get; set; }
}

public class FileEvent
{
    [JsonIgnore] public long Seq { get; set; }
    public string FileId { get; set; } = "";
    [JsonIgnore] public string PropertyId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Comment { get; set; } = "";
}
