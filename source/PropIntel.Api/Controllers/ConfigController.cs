using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record IntegrationInput(string? Name, string? Category, string? BaseUrl, string? AuthType, string? HeaderName, string? UserName, string? Secret, bool? ClearSecret, int? TimeoutSeconds, bool? Enabled);
public record ServiceInput(string? Category, string? Name, string? Description, string? DocumentType, decimal? Fee, int? TurnaroundDays, bool? Active, string? ProjectType = null);
public record TemplateChoice(string? TemplateId, bool? Offered, bool? Default);

/// <summary>Settings an administrator changes without a new release: outside connections, services and templates.</summary>
[Authorize(Roles = Roles.Administrator)]
public partial class ConfigController(AppDb db, Catalog catalog, ExternalApi external) : ApiControllerBase(db)
{
    public static readonly string[] IntegrationCategories = ["OCR and extraction", "Map provider", "Land records", "Court records", "Email", "SMS", "Payment gateway", "Document storage", "Identity provider", "Other"];
    public static readonly string[] ServiceCategories = ["Verification", "Patta", "Deed drafting", "Report"];
    private static readonly string[] AuthTypes = ["none", "apiKey", "bearer", "basic"];

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NotSlug();
    [GeneratedRegex("^[A-Za-z0-9-]{1,64}$")]
    private static partial Regex HeaderPattern();

    // ---- Outside connections ----

    private static object View(Integration i) => new
    {
        key = i.Key, name = i.Name, category = i.Category, baseUrl = i.BaseUrl, authType = i.AuthType, headerName = i.HeaderName, userName = i.UserName,
        hasSecret = i.Secret.Length > 0, timeoutSeconds = i.TimeoutSeconds, enabled = i.Enabled, testedAt = i.TestedAt, testResult = i.TestResult, updatedBy = i.UpdatedBy,
    };

    [HttpGet("config/integrations")]
    public async Task<IActionResult> Integrations() =>
        Ok(new { categories = IntegrationCategories, authTypes = AuthTypes, items = (await Db.Integrations.AsNoTracking().OrderBy(i => i.Name).ToListAsync()).Select(View) });

    // Copies the input onto the record; returns what is wrong, if anything.
    private string? Apply(IntegrationInput input, Integration item)
    {
        var (name, url, auth) = (Clean(input.Name, 100), Clean(input.BaseUrl, 500), Clean(input.AuthType) is { Length: > 0 } a ? a : "none");
        if (name.Length == 0) return "Name the connection";
        if (!IntegrationCategories.Contains(input.Category)) return "Choose a category";
        if (!AuthTypes.Contains(auth)) return "Choose how to sign in to the service";
        Uri? address = null;
        if (url.Length > 0 && (!Uri.TryCreate(url, UriKind.Absolute, out address) || address.Scheme is not ("http" or "https") || address.UserInfo.Length > 0))
            return "Enter a web address starting with https://";
        // A key sent over plain http could be read on the way.
        if (address is { Scheme: "http", IsLoopback: false } && auth != "none") return "Use https so the key is not sent in clear text";
        var header = Clean(input.HeaderName, 64);
        if (auth == "apiKey" && !HeaderPattern().IsMatch(header)) return "Give the header name that carries the key";

        var secret = input.ClearSecret == true ? "" : string.IsNullOrEmpty(input.Secret) ? item.Secret : external.Protect(input.Secret.Trim());
        // A stored key is not reused for a different address: it must be typed again.
        if (item.Secret.Length > 0 && secret == item.Secret && url != item.BaseUrl) return "The address changed, so enter the key again";
        if (input.Enabled == true && url.Length == 0) return "Give the address before switching the connection on";
        if (input.Enabled == true && auth != "none" && secret.Length == 0) return "Enter the key before switching the connection on";

        if (url != item.BaseUrl || auth != item.AuthType || secret != item.Secret) (item.TestedAt, item.TestResult) = (null, "");
        (item.Name, item.Category, item.BaseUrl, item.AuthType, item.HeaderName, item.UserName, item.Secret) = (name, input.Category!, url, auth, header, Clean(input.UserName, 100), secret);
        item.TimeoutSeconds = Math.Clamp(input.TimeoutSeconds ?? 15, 1, 120);
        item.Enabled = input.Enabled ?? false;
        item.UpdatedBy = Me;
        return null;
    }

    [HttpPost("config/integrations")]
    public async Task<IActionResult> AddIntegration(IntegrationInput input)
    {
        var key = NotSlug().Replace(Clean(input.Name, 60).ToLowerInvariant(), "-").Trim('-');
        if (key.Length == 0) return Fail(400, "Name the connection");
        if (await Db.Integrations.AnyAsync(i => i.Key == key)) return Fail(400, "That name is already used");
        var item = new Integration { Key = key };
        if (Apply(input, item) is { } error) return Fail(400, error);
        Db.Add(item);
        await Db.SaveChangesAsync();
        return Created201(View(item));
    }

    [HttpPost("config/integrations/{key}")]
    public async Task<IActionResult> ChangeIntegration(string key, IntegrationInput input)
    {
        if (await Db.Integrations.FindAsync(Db.Tenant, key) is not { } item) return Fail(404, "Connection not found");
        if (Apply(input, item) is { } error) return Fail(400, error);
        await Db.SaveChangesAsync();
        return Ok(View(item));
    }

    [HttpPost("config/integrations/{key}/test")]
    public async Task<IActionResult> TestIntegration(string key)
    {
        if (await Db.Integrations.FindAsync(Db.Tenant, key) is not { } item) return Fail(404, "Connection not found");
        if (item.BaseUrl.Length == 0) return Fail(400, "Give the address before testing");
        var (ok, result) = await external.Test(item);
        (item.TestedAt, item.TestResult) = (DateTime.UtcNow, result);
        await Db.SaveChangesAsync();
        return Ok(new { ok, result });
    }

    // ---- Services ----

    [HttpGet("config/services")]
    public async Task<IActionResult> Services() => Ok(new
    {
        categories = ServiceCategories,
        documentTypes = catalog.DocumentTypes.Select(t => new { id = t.Id, name = t.Name }),
        items = await Db.Services.AsNoTracking().OrderBy(s => s.Category).ThenBy(s => s.Id).ToListAsync(),
    });

    private async Task<string?> Apply(ServiceInput input, ServiceItem item)
    {
        var name = Clean(input.Name, 150);
        if (name.Length == 0) return "Name the service";
        if (!ServiceCategories.Contains(input.Category)) return "Choose a category";
        if (await Db.Services.AnyAsync(s => s.Name == name && s.Id != item.Id)) return "That name is already used";
        if (input.Fee is < 0 or > 100_000_000) return "The fee cannot be negative";
        if (input.TurnaroundDays is < 0 or > 3650) return "Enter the number of days";
        var type = Clean(input.DocumentType);
        if (input.Category == "Deed drafting" && catalog.FindType(type) is null) return "Choose the document type";
        var starts = Clean(input.ProjectType) is { Length: > 0 } chosen ? chosen : "general";
        if (!ProjectsController.IsStandard(starts) && !await Db.ProjectTypes.AnyAsync(t => t.Code == starts)) return "Choose a project type";
        item.ProjectType = starts;
        (item.Category, item.Name, item.Description) = (input.Category!, name, Clean(input.Description, 300));
        item.DocumentType = input.Category == "Deed drafting" ? type : "";
        (item.Fee, item.TurnaroundDays, item.Active) = (input.Fee, input.TurnaroundDays, input.Active ?? true);
        return null;
    }

    [HttpPost("config/services")]
    public async Task<IActionResult> AddService(ServiceInput input)
    {
        var item = new ServiceItem();
        if (await Apply(input, item) is { } error) return Fail(400, error);
        Db.Add(item);
        await Db.SaveChangesAsync();
        return Created201(item);
    }

    [HttpPost("config/services/{id:int}")]
    public async Task<IActionResult> ChangeService([FromRoute(Name = "id")] int serviceId, ServiceInput input)
    {
        if (await Db.Services.FindAsync(serviceId) is not { } item) return Fail(404, "Service not found");
        if (await Apply(input, item) is { } error) return Fail(400, error);
        await Db.SaveChangesAsync();
        return Ok(item);
    }

    // ---- Document templates ----

    [HttpGet("config/templates")]
    public async Task<IActionResult> Templates()
    {
        var hidden = await Db.TemplateSettings.Where(s => s.Hidden).Select(s => s.TemplateId).ToListAsync();
        var defaults = await Db.TemplateDefaults.ToDictionaryAsync(d => d.TypeId, d => d.TemplateId);
        var own = await Db.DocTemplates.AsNoTracking().OrderBy(t => t.Number).ToListAsync();
        var all = catalog.BuiltInTemplates.Select(t => (t.Id, t.Type, t.Name, BuiltIn: true)).Concat(own.Select(t => (t.Id, t.Type, t.Name, BuiltIn: false)));
        return Ok(new
        {
            types = catalog.DocumentTypes,
            items = all.Select(t => new { id = t.Id, type = t.Type, name = t.Name, builtIn = t.BuiltIn, offered = !hidden.Contains(t.Id), isDefault = defaults.GetValueOrDefault(t.Type) == t.Id }),
        });
    }

    [HttpPost("config/templates")]
    public async Task<IActionResult> ChooseTemplate(TemplateChoice input)
    {
        var id = Clean(input.TemplateId);
        var type = catalog.BuiltInTemplates.FirstOrDefault(t => t.Id == id)?.Type ?? (await Db.DocTemplates.FindAsync(id))?.Type;
        if (type is null) return Fail(404, "Template not found");
        var setting = await Db.TemplateSettings.FindAsync(Db.Tenant, id);
        var preferred = await Db.TemplateDefaults.FindAsync(Db.Tenant, type);

        if (input.Offered == false)
        {
            var hidden = await Db.TemplateSettings.Where(s => s.Hidden).Select(s => s.TemplateId).ToListAsync();
            var others = catalog.BuiltInTemplates.Where(t => t.Type == type).Select(t => t.Id).Concat(await Db.DocTemplates.Where(t => t.Type == type).Select(t => t.Id).ToListAsync());
            if (!others.Any(x => x != id && !hidden.Contains(x))) return Fail(400, "Keep at least one template for each document type");
            if (preferred?.TemplateId == id) Db.Remove(preferred);
        }
        if (input.Offered is { } offered)
        {
            if (setting is null) Db.Add(setting = new TemplateSetting { TemplateId = id });
            setting.Hidden = !offered;
        }
        if (input.Default == true)
        {
            if (setting?.Hidden == true) return Fail(400, "Offer the template before making it the default");
            if (preferred is null) Db.Add(new TemplateDefault { TypeId = type, TemplateId = id });
            else preferred.TemplateId = id;
        }
        await Db.SaveChangesAsync();
        return await Templates();
    }
}
