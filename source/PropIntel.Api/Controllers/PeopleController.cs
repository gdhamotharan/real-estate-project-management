using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record PersonInput(string? Name, string? Email, string? Phone, string? Organization, bool? Active);

/// <summary>
/// People who work on projects without an account, such as an outside advocate or surveyor. Their names are unique among
/// accounts and people. An account made later with the same name takes the person over. The mock API has the same in server/projects.js.
/// </summary>
[Authorize(Roles = Roles.Administrator)]
public class PeopleController(AppDb db) : ApiControllerBase(db)
{
    internal static object Out(Person x, bool contact) => contact
        ? new { name = x.Name, id = x.Id, email = x.Email, phone = x.Phone, organization = x.Organization, active = x.Active }
        : new { name = x.Name };

    private static (string Email, string Phone, string Organization, string Error) Read(PersonInput input)
    {
        var (email, phone) = (Clean(input.Email, 150), Clean(input.Phone, 20));
        if (email.Length > 0 && !System.Text.RegularExpressions.Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$")) return ("", "", "", "Enter a valid email address");
        if (phone.Length > 0 && !System.Text.RegularExpressions.Regex.IsMatch(phone, @"^\+?[0-9 ]{6,20}$")) return ("", "", "", "Enter a phone number of digits");
        return (email, phone, Clean(input.Organization, 150), "");
    }

    [HttpPost("people"), OneAtATime("people", "none")]
    public async Task<IActionResult> Add(PersonInput input)
    {
        var name = Clean(input.Name, 100);
        var key = TitleChain.NameKey(name);
        if (key.Length == 0) return Fail(400, "Enter the person's name");
        var (email, phone, organization, error) = Read(input);
        if (error.Length > 0) return Fail(400, error);
        if (await Db.Users.AnyAsync(u => u.NameKey == key) || await Db.People.AnyAsync(p => p.NameKey == key)) return Fail(400, "That name is already used");
        var person = new Person { Name = name, NameKey = key, Email = email, Phone = phone, Organization = organization, CreatedAt = DateTime.UtcNow };
        Db.Add(person);
        await Db.SaveChangesAsync();
        return Created201(Out(person, true));
    }

    [HttpPost("people/{id}"), OneAtATime("people", "none")]
    public async Task<IActionResult> Change(string id, PersonInput input)
    {
        if (!long.TryParse(id, out var key) || await Db.People.FirstOrDefaultAsync(p => p.Id == key && p.UserId == null) is not { } person) return Fail(404, "Person not found");
        var (email, phone, organization, error) = Read(input);
        if (error.Length > 0) return Fail(400, error);
        (person.Email, person.Phone, person.Organization, person.Active) = (email, phone, organization, input.Active != false);
        await Db.SaveChangesAsync();
        return Ok(Out(person, true));
    }
}
