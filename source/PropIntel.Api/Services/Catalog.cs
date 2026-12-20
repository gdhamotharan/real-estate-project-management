using System.Text.Json;
using System.Text.Json.Serialization;

namespace PropIntel.Api.Services;

public record DocumentType(string Id, string Name, string First, string Second);
public record BuiltInTemplate(string Id, string Type, string Name, string Body, bool BuiltIn);
public record ReportSection(string Id, string Title, bool Required);
public record ReportTemplate(string Id, string Name, string Version, List<ReportSection> Sections);
public record AgreementSample(Dictionary<string, JsonElement> Values, string Note);

/// <summary>Definitions that ship with the application: report and deed templates, document types.</summary>
public class Catalog
{
    private record File_(List<ReportTemplate> ReportTemplates, List<DocumentType> DocumentTypes, List<BuiltInTemplate> BuiltInTemplates, List<string> Toggles);

    public IReadOnlyList<ReportTemplate> ReportTemplates { get; }
    public IReadOnlyList<DocumentType> DocumentTypes { get; }
    public IReadOnlyList<BuiltInTemplate> BuiltInTemplates { get; }
    public IReadOnlySet<string> Toggles { get; }
    public AgreementSample Agreement { get; }

    public Catalog(string folder, bool useLocalSample)
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        T Load<T>(string name) => JsonSerializer.Deserialize<T>(System.IO.File.ReadAllText(Path.Combine(folder, name)), options)!;

        var file = Load<File_>("catalog.json");
        ReportTemplates = file.ReportTemplates;
        DocumentTypes = file.DocumentTypes;
        BuiltInTemplates = file.BuiltInTemplates;
        Toggles = file.Toggles.ToHashSet();
        // The local file holds values transcribed from real pages and is never committed.
        var local = Path.Combine(folder, "agreement-sample.local.json");
        Agreement = Load<AgreementSample>(useLocalSample && System.IO.File.Exists(local) ? "agreement-sample.local.json" : "agreement-sample.json");
    }

    public DocumentType? FindType(string? id) => DocumentTypes.FirstOrDefault(t => t.Id == id);
    public ReportTemplate? FindReportTemplate(string? id) => ReportTemplates.FirstOrDefault(t => t.Id == id);
}
