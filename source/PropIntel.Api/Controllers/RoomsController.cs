using System.Globalization;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record NewRoom(string? PropertyId, string? Name, string? Purpose, string? Actor);
public record RoomCommand(string? Actor, string? Name, string? Role, string? Expires, string? Participant, string? Category, string? Document, string? Level, string? Text, string? Request);

/// <summary>
/// Transaction data rooms: who may see which document, until when, and what they did.
/// There is no sign-in or file storage yet, so this shows the rules; it does not secure anything.
/// </summary>
public partial class RoomsController(AppDb db) : ApiControllerBase(db)
{
    private static readonly string[] Roles = ["Property owner", "Buyer", "Seller", "Advocate", "Valuer", "Bank", "Authorized representative"];
    private static readonly string[] Purposes = ["Sale", "Purchase", "Mortgage", "Lease", "Development", "Land acquisition"];
    private static readonly string[] Levels = ["none", "view", "download"];
    private static readonly string[] Commands = ["participant", "remove", "document", "access", "request", "fulfil", "comment", "open", "close"];

    [GeneratedRegex(@"^\d{4}-\d{2}-\d{2}$")]
    private static partial Regex IsoDate();

    private static string NextId(IEnumerable<string> ids, string prefix) => $"{prefix}{ids.Select(i => int.Parse(i[prefix.Length..])).DefaultIfEmpty(0).Max() + 1}";
    private static bool Expired(RoomParticipant p) => p.Expires.Length > 0 && string.CompareOrdinal(p.Expires, Clock.Day) < 0;

    private Task<DataRoom?> Load(string id) => Db.DataRooms
        .Include(r => r.Participants).Include(r => r.Documents).Include(r => r.Grants).Include(r => r.Requests).Include(r => r.Comments)
        .AsSplitQuery().SingleOrDefaultAsync(r => r.Id == id);

    // Ids sort by their number, so that P10 follows P9.
    private static IEnumerable<T> InOrder<T>(IEnumerable<T> items, Func<T, string> id) => items.OrderBy(x => int.Parse(id(x)[1..]));

    private static Dictionary<string, Dictionary<string, string>> Access(IEnumerable<RoomGrant> grants) =>
        grants.GroupBy(g => g.ParticipantId).ToDictionary(g => g.Key, g => g.ToDictionary(x => x.DocumentId, x => x.Level));

    private async Task<object> View(DataRoom room) => new
    {
        id = room.Id, propertyId = room.PropertyId, name = room.Name, purpose = room.Purpose, status = room.Status, createdBy = room.CreatedBy,
        participants = InOrder(room.Participants, p => p.Id).Select(p => new { id = p.Id, name = p.Name, role = p.Role, expires = p.Expires, expired = Expired(p) }),
        documents = InOrder(room.Documents, d => d.Id),
        access = Access(room.Grants),
        requests = InOrder(room.Requests, r => r.Id),
        comments = room.Comments.OrderBy(c => c.Seq),
        log = await Db.RoomLog.AsNoTracking().Where(h => h.RoomId == room.Id).OrderBy(h => h.Seq).ToListAsync(),
        persistent = true,
    };

    private void Log(DataRoom room, string actor, string action, string detail) =>
        Db.Add(new RoomLog { RoomId = room.Id, At = DateTime.UtcNow, Actor = actor, Action = action, Detail = detail });

    [HttpGet("rooms")]
    public async Task<IActionResult> List([FromQuery] string? propertyId)
    {
        var wanted = Clean(propertyId);
        var items = await Db.DataRooms.AsNoTracking().Where(r => wanted == "" || r.PropertyId == wanted).OrderBy(r => r.Id)
            .Select(r => new { id = r.Id, propertyId = r.PropertyId, name = r.Name, purpose = r.Purpose, status = r.Status }).ToListAsync();
        return Ok(new { roles = Roles, purposes = Purposes, items });
    }

    [HttpPost("rooms")]
    [Authorize(Roles = PropIntel.Api.Security.Roles.DataRooms)]
    public async Task<IActionResult> Create(NewRoom input)
    {
        var property = await Find(Clean(input.PropertyId));
        var (name, actor) = (Clean(input.Name, 100), Me);
        if (property is null) return Fail(400, "Choose a registered property");
        if (name.Length == 0) return Fail(400, "Name the data room");
        if (!Purposes.Contains(input.Purpose)) return Fail(400, "Choose the purpose");
        var room = new DataRoom { Id = $"ROOM-{await Db.Next("room_number"):0000}", PropertyId = property.Id, Name = name, Purpose = input.Purpose!, Status = "Open", CreatedBy = actor };
        Db.Add(room);
        Log(room, actor, "Data room created", name);
        await Db.SaveChangesAsync();
        return Created201(await View(room));
    }

    [HttpGet("rooms/{id}")]
    public async Task<IActionResult> Get(string id) => await Load(id) is { } room ? Ok(await View(room)) : Fail(404, "Data room not found");

    // Why this participant cannot enter, or their record.
    private static (RoomParticipant? Person, string? Error, int Code) Admit(DataRoom room, string? id)
    {
        var person = room.Participants.FirstOrDefault(p => p.Id == id);
        if (person is null) return (null, "Participant not found", 404);
        if (room.Status == "Closed") return (null, "The data room is closed", 403);
        if (Expired(person)) return (null, "This participant's access has expired", 403);
        return (person, null, 200);
    }

    // Only what this participant has been given; nothing else about the room's documents.
    [HttpGet("rooms/{id}/as/{participant}")]
    public async Task<IActionResult> As(string id, string participant)
    {
        if (await Load(id) is not { } room) return Fail(404, "Data room not found");
        var (person, error, code) = Admit(room, participant);
        if (error is not null) return Fail(code, error);
        var granted = room.Grants.Where(g => g.ParticipantId == person!.Id).ToDictionary(g => g.DocumentId, g => g.Level);
        return Ok(new
        {
            id = room.Id, name = room.Name, participant = person,
            documents = InOrder(room.Documents, d => d.Id).Where(d => granted.ContainsKey(d.Id)).Select(d => new { id = d.Id, name = d.Name, category = d.Category, level = granted[d.Id] }),
            requests = InOrder(room.Requests, r => r.Id).Select(r => new { id = r.Id, text = r.Text, done = r.DocumentId.Length > 0 }),
            comments = room.Comments.OrderBy(c => c.Seq).Where(c => c.DocumentId.Length == 0 || granted.ContainsKey(c.DocumentId)),
        });
    }

    [HttpPost("rooms/{id}/{command}"), OneAtATime("room", "id")]
    [Authorize(Roles = PropIntel.Api.Security.Roles.DataRooms)]
    public async Task<IActionResult> Run(string id, string command, RoomCommand input)
    {
        if (await Load(id) is not { } room) return Fail(404, "Data room not found");
        if (!Commands.Contains(command)) return Fail(404, "Unknown action");
        if (room.Status == "Closed") return Fail(409, "The data room is closed");
        var actor = Me;

        var person = room.Participants.FirstOrDefault(p => p.Id == input.Participant);
        var document = room.Documents.FirstOrDefault(d => d.Id == input.Document);
        switch (command)
        {
            case "participant":
                var (name, expires) = (Clean(input.Name, 100), Clean(input.Expires, 10));
                if (name.Length == 0) return Fail(400, "Enter the participant's name");
                if (!Roles.Contains(input.Role)) return Fail(400, "Choose a role");
                if (expires.Length > 0 && !IsoDate().IsMatch(expires)) return Fail(400, "Enter a valid expiry date");
                room.Participants.Add(new() { RoomId = room.Id, Id = NextId(room.Participants.Select(p => p.Id), "P"), Name = name, Role = input.Role!, Expires = expires });
                Log(room, actor, "Participant added", $"{name} · {input.Role}");
                break;
            case "remove":
                if (person is null) return Fail(400, "Participant not found");
                room.Participants.Remove(person);
                room.Grants.RemoveAll(g => g.ParticipantId == person.Id);
                Log(room, actor, "Participant removed", person.Name);
                break;
            case "document":
                var title = Clean(input.Name, 150);
                if (title.Length == 0) return Fail(400, "Name the document");
                room.Documents.Add(new() { RoomId = room.Id, Id = NextId(room.Documents.Select(d => d.Id), "D"), Name = title, Category = Clean(input.Category, 60) });
                Log(room, actor, "Document listed", title);
                break;
            case "access":
                if (person is null || document is null) return Fail(400, "Choose a participant and a document");
                if (!Levels.Contains(input.Level)) return Fail(400, "Choose the permission");
                var grant = room.Grants.FirstOrDefault(g => g.ParticipantId == person.Id && g.DocumentId == document.Id);
                if (input.Level == "none") { if (grant is not null) room.Grants.Remove(grant); }
                else if (grant is not null) grant.Level = input.Level!;
                else room.Grants.Add(new() { RoomId = room.Id, ParticipantId = person.Id, DocumentId = document.Id, Level = input.Level! });
                Log(room, actor, "Permission changed", $"{person.Name} · {document.Name} · {input.Level}");
                break;
            case "request":
                var item = Clean(input.Text);
                if (item.Length == 0) return Fail(400, "Say which document is needed");
                room.Requests.Add(new() { RoomId = room.Id, Id = NextId(room.Requests.Select(r => r.Id), "Q"), Text = item });
                Log(room, actor, "Document requested", item);
                break;
            case "fulfil":
                var request = room.Requests.FirstOrDefault(r => r.Id == input.Request);
                if (request is null || document is null) return Fail(400, "Choose the document that answers the request");
                request.DocumentId = document.Id;
                Log(room, actor, "Request answered", $"{request.Text} · {document.Name}");
                break;
            case "comment":
                var comment = Clean(input.Text, 1000);
                if (comment.Length == 0) return Fail(400, "Write a comment");
                if (!string.IsNullOrEmpty(input.Document) && document is null) return Fail(400, "Name the document");
                room.Comments.Add(new() { RoomId = room.Id, At = DateTime.UtcNow, By = actor, Text = comment, DocumentId = input.Document ?? "" });
                Log(room, actor, "Comment added", comment);
                break;
            case "open":
                var (viewer, error, _) = Admit(room, input.Participant);
                if (error is not null) return Fail(400, error);
                if (document is null || !room.Grants.Any(g => g.ParticipantId == viewer!.Id && g.DocumentId == document.Id))
                    return Fail(400, "This document is not shared with this participant");
                Log(room, actor, "Document previewed", $"{document.Name} · as {viewer!.Name}");
                break;
            case "close":
                room.Status = "Closed";
                Log(room, actor, "Transaction closed", "Participant access ended");
                break;
        }
        await Db.SaveChangesAsync();
        return Ok(await View(room));
    }
}
