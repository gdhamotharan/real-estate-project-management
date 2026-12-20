using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record TemplateInput(string? Type, string? Name, string? Body, JsonElement? Remove);

/// <summary>Deed and document drafting: templates, and the details saved for each property and document type.</summary>
public partial class DocumentsController(AppDb db, Catalog catalog) : ApiControllerBase(db)
{
    private const string Sample = "PROP-2026-00245";
    // Property and boundary details that carry over to any document about the sample property.
    private static readonly string[] PropertyKeys = ["siteType", "plotNo", "street", "locality", "city", "landArea", "building", "surveyNo", "newSurveyNo", "pattaNo", "village", "taluk", "district", "north", "south", "east", "west", "northFt", "southFt", "eastFt", "westFt"];

    [GeneratedRegex("^[A-Za-z][A-Za-z0-9_]{0,40}$")]
    private static partial Regex FieldName();
    [GeneratedRegex("^has[A-Z]")]
    private static partial Regex Toggle();

    private static JsonObject BlankFor(Property p) => new()
    {
        ["vendorTitle"] = "Mr.", ["vendorName"] = p.Owner, ["vendorRelation"] = "son of", ["vendorPronoun"] = "he",
        ["poaTitle"] = "Mr.", ["poaRelation"] = "son of", ["buyerTitle"] = "Mr.", ["buyerRelation"] = "son of",
        ["siteType"] = "vacant house site", ["city"] = "Chennai", ["locality"] = p.Village, ["village"] = p.Village, ["taluk"] = p.Taluk, ["district"] = p.District,
        ["newSurveyNo"] = p.Survey, ["deedSro"] = p.Sro, ["advanceMode"] = "cheque", ["hasPoa"] = false, ["hasBuilder"] = false, ["hasFlat"] = false,
    };

    private JsonObject Initial(Property p, Services.DocumentType type)
    {
        if (p.Id != Sample) return BlankFor(p);
        var scanned = new JsonObject(catalog.Agreement.Values.Select(v => KeyValuePair.Create(v.Key, JsonNode.Parse(v.Value.GetRawText()))));
        // The scanned agreement is between the earlier parties; other documents start from the current owner.
        if (type.Id == "sale-agreement") return scanned;
        var values = BlankFor(p);
        foreach (var key in PropertyKeys)
            if (scanned[key] is { } value) values[key] = value.DeepClone();
        return values;
    }

    [HttpGet("agreements/{id}")]
    public async Task<IActionResult> Get(string id, [FromQuery] string? type)
    {
        var property = await Find(id);
        var kind = catalog.FindType(string.IsNullOrEmpty(type) ? "sale-agreement" : type);
        if (property is null) return Fail(404, "Property not found");
        if (kind is null) return Fail(400, "Unknown document type");
        var saved = await Db.Drafts.FindAsync(property.Id, kind.Id);
        return Ok(new
        {
            values = saved is null ? Initial(property, kind) : JsonNode.Parse(saved.Values),
            templateId = saved?.TemplateId ?? "",
            note = saved is null && property.Id == Sample && kind.Id == "sale-agreement" ? catalog.Agreement.Note : "",
        });
    }

    // Only simple text and tick boxes are kept, so custom template fields are allowed too.
    private JsonObject CleanValues(JsonObject body) => new(body
        .Where(p => p.Key != "templateId" && FieldName().IsMatch(p.Key))
        .Take(200)
        .Select(p =>
        {
            var kind = p.Value?.GetValueKind();
            JsonNode value = catalog.Toggles.Contains(p.Key) || Toggle().IsMatch(p.Key)
                ? JsonValue.Create(kind == JsonValueKind.True)
                : JsonValue.Create(kind == JsonValueKind.String ? Cut((string)p.Value!, 2000) : "")!;
            return KeyValuePair.Create(p.Key, (JsonNode?)value);
        }));

    private static string Cut(string s, int max) => s.Length > max ? s[..max] : s;

    [HttpPost("agreements/{id}")]
    [Authorize(Roles = Roles.DraftDocuments)]
    public async Task<IActionResult> Save(string id, [FromQuery] string? type, [FromBody] JsonObject body)
    {
        var property = await Find(id);
        var kind = catalog.FindType(string.IsNullOrEmpty(type) ? "sale-agreement" : type);
        if (property is null) return Fail(404, "Property not found");
        if (kind is null) return Fail(400, "Unknown document type");

        var wanted = body["templateId"]?.GetValueKind() == JsonValueKind.String ? (string)body["templateId"]! : "";
        var known = catalog.BuiltInTemplates.Any(t => t.Id == wanted && t.Type == kind.Id)
            || await Db.DocTemplates.AnyAsync(t => t.Id == wanted && t.Type == kind.Id);
        var values = CleanValues(body);

        var draft = await Db.Drafts.FindAsync(property.Id, kind.Id);
        if (draft is null) Db.Add(draft = new Draft { PropertyId = property.Id, TypeId = kind.Id });
        draft.TemplateId = known ? wanted : "";
        draft.Values = values.ToJsonString();
        await Db.SaveChangesAsync();
        return Ok(new { values, templateId = draft.TemplateId });
    }

    [HttpGet("doc-templates")]
    public async Task<IActionResult> Templates()
    {
        var own = await Db.DocTemplates.AsNoTracking().OrderBy(t => t.Number).ToListAsync();
        var hidden = (await Db.TemplateSettings.Where(s => s.Hidden).Select(s => s.TemplateId).ToListAsync()).ToHashSet();
        return Ok(new
        {
            types = catalog.DocumentTypes,
            templates = catalog.BuiltInTemplates.Where(t => !hidden.Contains(t.Id)).Cast<object>().Concat(own.Where(t => !hidden.Contains(t.Id))),
            defaults = await Db.TemplateDefaults.ToDictionaryAsync(d => d.TypeId, d => d.TemplateId),
        });
    }

    private (string? Error, string Name, string Body) Read(string? type, TemplateInput input)
    {
        var (name, body) = (Clean(input.Name, 100), input.Body?.Trim() ?? "");
        var error = catalog.FindType(type) is null ? "Unknown document type"
            : name.Length == 0 ? "Name the template"
            : body.Length == 0 ? "The template is empty"
            : body.Length > 30000 ? "The template is too long" : null;
        return (error, name, body);
    }

    [HttpPost("doc-templates")]
    [Authorize(Roles = Roles.WriteTemplates)]
    public async Task<IActionResult> Create(TemplateInput input)
    {
        var (error, name, body) = Read(input.Type, input);
        if (error is not null) return Fail(400, error);
        var number = await Db.Next("template_number");
        var created = new DocTemplate { Id = $"custom-{number}", Number = number, Type = input.Type!, Name = name, Body = body };
        Db.Add(created);
        await Db.SaveChangesAsync();
        return Created201(created);
    }

    // Built-in templates cannot be changed or removed; copy them instead.
    [HttpPost("doc-templates/{id}")]
    [Authorize(Roles = Roles.WriteTemplates)]
    public async Task<IActionResult> Change(string id, TemplateInput input)
    {
        if (await Db.DocTemplates.FindAsync(id) is not { } existing) return Fail(404, "Only your own templates can be changed");
        if (input.Remove?.ValueKind == JsonValueKind.True)
        {
            Db.Remove(existing);
            await Db.SaveChangesAsync();
            return Ok(new { removed = id });
        }
        var (error, name, body) = Read(existing.Type, input);
        if (error is not null) return Fail(400, error);
        (existing.Name, existing.Body) = (name, body);
        await Db.SaveChangesAsync();
        return Ok(existing);
    }
}
