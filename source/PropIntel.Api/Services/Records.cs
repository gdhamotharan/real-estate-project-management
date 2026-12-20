using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>The workspace tabs of a property, built from the stored sample content.</summary>
public partial class Records(AppDb db, WorkView work)
{
    public async Task<JsonObject> Reference(string key) =>
        JsonNode.Parse((await db.Reference.AsNoTracking().SingleAsync(r => r.Key == key)).Json)!.AsObject();

    public async Task<JsonNode> ReferenceNode(string key) =>
        JsonNode.Parse((await db.Reference.AsNoTracking().SingleAsync(r => r.Key == key)).Json)!;

    [GeneratedRegex(@"\{\{(\w+)\}\}")]
    private static partial Regex Mark();

    // Puts the property's own values where the template has {{owner}}, {{survey}} and so on.
    private static JsonNode? Fill(JsonNode? node, Dictionary<string, string> values) => node switch
    {
        JsonObject o => new JsonObject(o.Select(p => KeyValuePair.Create(p.Key, Fill(p.Value, values)))),
        JsonArray a => new JsonArray(a.Select(x => Fill(x, values)).ToArray()),
        JsonValue v when v.TryGetValue<string>(out var s) => JsonValue.Create(Mark().Replace(s, m => values.GetValueOrDefault(m.Groups[1].Value, m.Value))),
        _ => node?.DeepClone(),
    };

    private static Dictionary<string, string> Values(Property p) => new()
    {
        ["id"] = p.Id, ["name"] = p.Name, ["type"] = p.Type, ["address"] = p.Address, ["owner"] = p.Owner, ["survey"] = p.Survey,
        ["area"] = p.Area, ["status"] = p.Status, ["risk"] = p.Risk, ["stage"] = p.Stage, ["docs"] = p.Docs, ["village"] = p.Village,
        ["taluk"] = p.Taluk, ["district"] = p.District, ["sro"] = p.Sro, ["pin"] = p.Pin,
        ["subdivision"] = p.Subdivision, ["location"] = p.Location, ["plot"] = p.Plot, ["flat"] = p.Flat, ["building"] = p.Building, ["door"] = p.Door,
    };

    /// <summary>All tab templates, filled in for one property.</summary>
    public async Task<JsonObject> Tabs(Property p) => Fill(await Reference("tabs"), Values(p))!.AsObject();

    /// <summary>The Reports &amp; Services tab. A newly registered property has no evidence yet.</summary>
    public async Task<JsonObject> ReportsAndServices(Property p, bool hasEvidence, Viewer viewer)
    {
        var services = await Reference("services");
        var offered = await db.Services.AsNoTracking().Where(s => s.Active).OrderBy(s => s.Id).ToListAsync();
        var requests = await work.Linked(await db.ServiceRequests.AsNoTracking().OrderByDescending(r => r.Id).ToListAsync(), viewer);
        // The demo property shows the same sample requests as the wireframe.
        var sample = p.Id == "PROP-2026-00245";
        var shown = requests.Where(r => r.PropertyId == p.Id || (sample && r.Id is "DOC-2026-0017" or "DOC-2026-0016")).ToList();
        var own = requests.Where(r => r.PropertyId == p.Id).ToList();
        string[][] vault = hasEvidence
            ? [["Property Intelligence Report", "v1.0", "Awaiting approval", "—", "Draft"],
               ["Legal Due Diligence Report", "v0.3", "Advocate review pending", "—", "Draft"],
               ["Registered Sale Deed – source", "Original scan", "Source document", "2012", "Archived"]]
            : [];

        var reportTypes = new JsonArray(services["reportTypes"]!.AsArray().Select(row =>
        {
            var copy = row!.DeepClone().AsArray();
            if (!hasEvidence) copy[2] = "Data required";
            return (JsonNode)copy;
        }).ToArray());

        JsonNode Stat(string label, int value, string foot, string icon) => new JsonArray(label, value, foot, icon);
        return new JsonObject
        {
            ["stats"] = new JsonArray(
                Stat("Finalized reports", sample ? 2 : vault.Count(v => v[4] == "Issued"), "Available for issue", "▤"),
                Stat("Draft reports", sample ? 1 : vault.Count(v => v[4] == "Draft"), "Awaiting reviewer approval", "✎"),
                Stat("Service requests", sample ? own.Count + 1 : own.Count, "Patta / deed preparation", "§"),
                Stat("Pending customer inputs", own.Count(r => r.Status == "Awaiting documents"), "Required to proceed", "◷")),
            ["reportTypes"] = reportTypes,
            ["pattaServices"] = new JsonArray(offered.Where(s => s.Category == "Patta").Select(s => (JsonNode)new JsonArray(s.Name, s.Description)).ToArray()),
            ["deedServices"] = new JsonArray(offered.Where(s => s.Category == "Deed drafting").Select(s => (JsonNode?)JsonValue.Create(s.Name)).ToArray()),
            ["deedTypes"] = new JsonArray(offered.Where(s => s.Category == "Deed drafting").Select(s => (JsonNode?)JsonValue.Create(s.DocumentType)).ToArray()),
            ["requests"] = System.Text.Json.JsonSerializer.SerializeToNode(shown, System.Text.Json.JsonSerializerOptions.Web),
            ["checklist"] = new JsonArray(services["checklist"]!.AsArray().Select((x, i) => (JsonNode)new JsonArray(x!.DeepClone(), hasEvidence && i < 3 ? "In progress" : "Pending")).ToArray()),
            ["vault"] = System.Text.Json.JsonSerializer.SerializeToNode(vault),
        };
    }

    public async Task<JsonNode?> Tab(Property p, string tab, Viewer viewer)
    {
        if (tab == "reports-services") return await ReportsAndServices(p, p.IsSample, viewer);
        var tabs = await Tabs(p);
        if (!tabs.ContainsKey(tab)) return null;
        var data = tabs[tab]!.DeepClone().AsObject();
        if (p.IsSample || tab == "gis") return data;
        if (tab != "overview") return new JsonObject { ["empty"] = true };
        data["readiness"] = new JsonObject { ["legal"] = "Not started", ["valuation"] = "Not started", ["updated"] = "Just registered", ["completeness"] = 0 };
        data["actions"] = new JsonArray();
        data["milestones"] = new JsonArray(new JsonArray("Property registered", "Registry profile created", "Today"));
        return data;
    }
}
