using Microsoft.AspNetCore.Identity;

namespace PropIntel.Api.Data;

public class AppUser : IdentityUser
{
    /// <summary>Shown on approvals and history. Unique, and never changed, so old records stay attributable.</summary>
    public string DisplayName { get; set; } = "";
    public string NameKey { get; set; } = "";
    public bool Active { get; set; } = true;
    /// <summary>The organization; none for the platform administrator.</summary>
    public string? TenantId { get; set; }
    /// <summary>For property owners: the only properties they may see.</summary>
    public List<string> Properties { get; set; } = [];
}

public class SignInEvent
{
    public long Seq { get; set; }
    public DateTime At { get; set; }
    public string Email { get; set; } = "";
    public string Action { get; set; } = "";
    /// <summary>That of the account; none when the address is not known.</summary>
    public string? TenantId { get; set; }
}

/// <summary>A connection to an outside service.</summary>
public class Integration
{
    public string Key { get; set; } = "";
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public string BaseUrl { get; set; } = "";
    public string AuthType { get; set; } = "none";
    public string HeaderName { get; set; } = "";
    public string UserName { get; set; } = "";
    /// <summary>API key, token or password, encrypted. It is never sent back to the browser.</summary>
    public string Secret { get; set; } = "";
    public int TimeoutSeconds { get; set; } = 15;
    public bool Enabled { get; set; }
    public DateTime? TestedAt { get; set; }
    public string TestResult { get; set; } = "";
    public string UpdatedBy { get; set; } = "";
}

/// <summary>A service offered to customers.</summary>
public class ServiceItem
{
    public int Id { get; set; }
    public string Category { get; set; } = "";
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    /// <summary>For deed services: the document type the Draft button opens.</summary>
    public string DocumentType { get; set; } = "";
    /// <summary>The project type that a request for this service starts.</summary>
    public string ProjectType { get; set; } = "general";
    public decimal? Fee { get; set; }
    public int? TurnaroundDays { get; set; }
    public bool Active { get; set; } = true;
}

/// <summary>Which document templates are offered, and which is chosen first.</summary>
public class TemplateSetting
{
    public string TemplateId { get; set; } = "";
    public bool Hidden { get; set; }
}

public class TemplateDefault
{
    public string TypeId { get; set; } = "";
    public string TemplateId { get; set; } = "";
}

/// <summary>A request sent from the public website.</summary>
public class DemoRequest
{
    public long Id { get; set; }
    public DateTime At { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Organization { get; set; } = "";
    public string Role { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Interest { get; set; } = "";
    public string Message { get; set; } = "";
    public string HandledBy { get; set; } = "";
}
