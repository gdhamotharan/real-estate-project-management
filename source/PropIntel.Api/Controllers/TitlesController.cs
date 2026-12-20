using System.Globalization;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record TitleInput(string? Type, string? From, string? To, string? Date, string? DocumentNo, string? Office, string? Survey, string? Extent, string? Evidence, string? Actor);
public record TitleDecision(string? Decision, string? Actor, string? Comment);

/// <summary>
/// Ownership transfers for a property.
///   Pending verification → Verified or Disputed (by someone other than the recorder) → Withdrawn
/// There is no sign-in yet, so the names are typed, not authenticated.
/// </summary>
public class TitlesController(AppDb db) : ApiControllerBase(db)
{
    private static List<string> People(string? value) =>
        Clean(value, 600).Split([';', '\n']).Select(n => n.Trim()).Where(n => TitleChain.NameKey(n).Length > 0).Distinct().Take(20).ToList();

    private async Task<object> View(Property property)
    {
        var all = await Db.TitleInstruments.AsNoTracking().OrderBy(t => t.Id).ToListAsync();
        var own = all.Where(t => t.PropertyId == property.Id).ToList();
        var result = TitleChain.Analyse(property, own);
        return new
        {
            types = TitleChain.InstrumentTypes,
            chain = result.Chain,
            withdrawn = own.Where(t => t.Status == "Withdrawn"),
            observations = result.Observations,
            holders = result.Holders,
            parties = TitleChain.Relationships(result, all.Where(t => t.PropertyId != property.Id)),
            history = await Db.TitleHistory.AsNoTracking().Where(h => h.PropertyId == property.Id).OrderBy(h => h.Seq).ToListAsync(),
            persistent = true,
        };
    }

    private void Log(TitleInstrument record, string actor, string action, string comment = "") =>
        Db.Add(new TitleHistory { InstrumentId = record.Id, PropertyId = record.PropertyId, At = DateTime.UtcNow, Actor = actor, Action = action, Comment = comment });

    [HttpGet("titles/{id}")]
    public async Task<IActionResult> Get(string id) => await Find(id) is { } p ? Ok(await View(p)) : Fail(404, "Property not found");

    [HttpPost("titles/{id}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.RecordTitle)]
    public async Task<IActionResult> Record(string id, TitleInput input)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        var (record, error) = await Make(Db, p, input, Me);
        if (record is null) return Fail(400, error);
        await Db.SaveChangesAsync();
        return Created201(await View(p));
    }

    /// <summary>Checks an entry and adds it with its history, unsaved. Typed entries and those read from a certificate go through here.</summary>
    internal static async Task<(TitleInstrument? Record, string Error)> Make(AppDb db, Property p, TitleInput input, string actor)
    {
        var (from, to, date, extentText) = (People(input.From), People(input.To), Clean(input.Date, 10), Clean(input.Extent, 20));
        double? extent = null;
        if (double.TryParse(extentText, NumberStyles.Float, CultureInfo.InvariantCulture, out var number) && number > 0 && double.IsFinite(number)) extent = number;

        if (!TitleChain.InstrumentTypes.Contains(input.Type)) return (null, "Choose the type of instrument");
        if (from.Count == 0 || to.Count == 0) return (null, "Name both the previous owner and the new owner");
        if (!DateOnly.TryParseExact(date, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) || day > Clock.Today)
            return (null, "Enter the date of the transfer; it cannot be in the future");
        if (Clean(input.Evidence).Length == 0) return (null, "Name the supporting document");
        if (extentText.Length > 0 && extent is null) return (null, "The extent must be a number above zero");

        var record = new TitleInstrument
        {
            Id = $"TTL-{await db.Next("title_number"):0000}", PropertyId = p.Id, Type = input.Type!, From = from, To = to, Date = date,
            DocumentNo = Clean(input.DocumentNo, 60), Office = Clean(input.Office), Survey = Clean(input.Survey, 40), Extent = extent,
            Evidence = Clean(input.Evidence), Status = "Pending verification", RecordedBy = actor,
        };
        db.Add(record);
        db.Add(new TitleHistory { InstrumentId = record.Id, PropertyId = record.PropertyId, At = DateTime.UtcNow, Actor = actor, Action = "Recorded", Comment = "" });
        return (record, "");
    }

    [HttpPost("titles/{id}/{instrument}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.CheckTitle)]
    public async Task<IActionResult> Decide(string id, string instrument, TitleDecision input)
    {
        var p = await Find(id);
        var record = p is null ? null : await Db.TitleInstruments.SingleOrDefaultAsync(t => t.Id == instrument && t.PropertyId == p.Id);
        if (p is null || record is null) return Fail(404, "Ownership entry not found");
        var (decision, actor, comment) = (input.Decision, Me, Clean(input.Comment, 1000));
        if (decision is not ("Verified" or "Disputed" or "Withdrawn")) return Fail(400, "Choose a decision");
        if (record.Status == "Withdrawn" || (decision != "Withdrawn" && record.Status != "Pending verification")) return Fail(409, "That step is not allowed for this entry's status");
        if (decision != "Withdrawn" && TitleChain.NameKey(actor) == TitleChain.NameKey(record.RecordedBy)) return Fail(400, "Someone other than the person who recorded the entry must check it");
        if (decision != "Verified" && comment.Length == 0) return Fail(400, "Give the reason");

        record.Status = decision;
        if (decision == "Verified") record.VerifiedBy = actor;
        Log(record, actor, decision, comment);
        await Db.SaveChangesAsync();
        return Ok(await View(p));
    }
}
