using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Data;

/// <summary>Puts the sample records into an empty database. Real records are never overwritten.</summary>
public static class Seeder
{
    public static string Folder => Path.Combine(AppContext.BaseDirectory, "Seed");

    private record Visit(string PropertyId, string Date, string Time, string Stage, string Occupancy, string Boundary, List<string> Photos, string Notes, bool Synced);
    private record Sample(List<Property> Properties, List<VerificationRequest> Requests, List<Partner> Partners,
        List<ServiceRequest> ServiceRequests, JsonObject Reference, List<Visit> Visits);

    private record Service(string Category, string Name, string Description, string DocumentType, string ProjectType);
    private record Connection(string Key, string Name, string Category);

    private static async Task<T> Load<T>(string folder, string name) =>
        JsonSerializer.Deserialize<T>(await File.ReadAllTextAsync(Path.Combine(folder, name)), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    /// <summary>Settings that a database may be missing even when it already holds records.</summary>
    public static async Task Settings(AppDb db, string folder)
    {
        if (!await db.Services.AnyAsync())
            foreach (var x in await Load<List<Service>>(folder, "services.json"))
                db.Add(new ServiceItem { Category = x.Category, Name = x.Name, Description = x.Description, DocumentType = x.DocumentType, ProjectType = x.ProjectType });
        if (!await db.Integrations.AnyAsync())
            foreach (var (key, name, category) in new[] { ("ocr", "OCR and extraction", "OCR and extraction"), ("maps", "Map provider", "Map provider"), ("land-records", "Land records (Patta, EC)", "Land records"), ("court-records", "Court records", "Court records"), ("email", "Email", "Email"), ("sms", "SMS", "SMS"), ("payments", "Payment gateway", "Payment gateway"), ("storage", "Document storage", "Document storage") })
                db.Add(new Integration { Key = key, Name = name, Category = category });
        await db.SaveChangesAsync();
    }

    public static async Task Accounts(UserManager<AppUser> users, RoleManager<IdentityRole> roles, IConfiguration config, ILogger log)
    {
        foreach (var role in Roles.All)
            if (!await roles.RoleExistsAsync(role)) await roles.CreateAsync(new IdentityRole(role));
        // The one who adds organizations. An installation for a single organization does not need this account.
        if (config["Platform:Password"] is { Length: > 0 } secret && (await users.GetUsersInRoleAsync(Roles.Platform)).Count == 0)
        {
            var address = config["Platform:Email"] ?? "platform@propintel.local";
            var platform = new AppUser { UserName = address, Email = address, DisplayName = Roles.Platform, NameKey = TitleChain.NameKey(Roles.Platform), LockoutEnabled = true };
            var made = await users.CreateAsync(platform, secret);
            if (!made.Succeeded) throw new InvalidOperationException("Platform:Password or Platform:Email cannot be used: " + string.Join(" ", made.Errors.Select(e => e.Description)));
            await users.AddToRoleAsync(platform, Roles.Platform);
        }
        if (users.Users.Any(u => u.TenantId != null)) return;
        var (email, password) = (config["Admin:Email"] ?? "admin@propintel.local", config["Admin:Password"]);
        if (string.IsNullOrEmpty(password))
        {
            log.LogWarning("No account exists. Set Admin:Password (see README.md) and start again.");
            return;
        }
        var admin = new AppUser { UserName = email, Email = email, DisplayName = "Administrator", TenantId = Tenant.First, NameKey = TitleChain.NameKey("Administrator"), LockoutEnabled = true };
        var result = await users.CreateAsync(admin, password);
        if (!result.Succeeded) throw new InvalidOperationException("Admin:Password is too weak: " + string.Join(" ", result.Errors.Select(e => e.Description)));
        await users.AddToRoleAsync(admin, Roles.Administrator);
    }

    public static async Task Run(AppDb db, string folder)
    {
        if (await db.Reference.AnyAsync()) return;
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        var sample = JsonSerializer.Deserialize<Sample>(await File.ReadAllTextAsync(Path.Combine(folder, "sample-data.json")), options)!;

        sample.Properties.ForEach(p => p.IsSample = true);
        db.AddRange(sample.Properties);
        db.AddRange(sample.Requests);
        db.AddRange(sample.Partners);
        db.AddRange(sample.ServiceRequests);
        db.AddRange(sample.Visits.Select(v => new FieldVisit
        {
            PropertyId = v.PropertyId, Date = v.Date, Time = v.Time, Stage = v.Stage, Occupancy = v.Occupancy,
            Boundary = v.Boundary, Photos = v.Photos, Notes = v.Notes, Synced = v.Synced,
        }));
        db.AddRange(sample.Reference.Select(r => new ReferenceItem { Key = r.Key, Json = r.Value!.ToJsonString() }));
        await db.SaveChangesAsync();
    }
}
