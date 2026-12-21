using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace PropIntel.Api.Data;

public class Property
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Type { get; set; } = "";
    public string Address { get; set; } = "";
    public string Owner { get; set; } = "";
    public string Survey { get; set; } = "";
    /// <summary>Of the survey number: 17 in 60/17. A plot or a flat is also on a survey number and sub-division.</summary>
    public string Subdivision { get; set; } = "";
    public string Plot { get; set; } = "";
    public string Flat { get; set; } = "";
    public string Building { get; set; } = "";
    public string Door { get; set; } = "";
    /// <summary>The land parcel (land register) this survey-number record belongs to; empty for records from before.</summary>
    public string ParcelId { get; set; } = "";
    /// <summary>"latitude,longitude" of the site, set by a person; empty if not known.</summary>
    public string Location { get; set; } = "";
    public string Area { get; set; } = "";
    public string Status { get; set; } = "";
    public string Risk { get; set; } = "";
    public string Stage { get; set; } = "";
    public string Docs { get; set; } = "";
    public string Village { get; set; } = "";
    public string Taluk { get; set; } = "";
    public string District { get; set; } = "";
    public string Sro { get; set; } = "";
    public string Pin { get; set; } = "";
    /// <summary>Seeded demonstration property: its workspace tabs carry illustrative findings.</summary>
    [JsonIgnore] public bool IsSample { get; set; }
}

/// <summary>A change to the particulars of a property: who, when, and the value before and after.</summary>
public class PropertyChange
{
    public long Seq { get; set; }
    public string PropertyId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Field { get; set; } = "";
    public string Before { get; set; } = "";
    public string After { get; set; } = "";
}

/// <summary>A row that names a property; the name is filled in when it is listed.</summary>
public abstract class PropertyRow
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    [NotMapped, JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] public string? PropertyName { get; set; }
}

/// <summary>A request is the start of work: it starts one project, and from then on its status is that of the project.</summary>
public abstract class RequestRow : PropertyRow
{
    public string Service { get; set; } = "";
    public string Assignee { get; set; } = "";
    public string Status { get; set; } = "";
    /// <summary>Why it was declined.</summary>
    public string Note { get; set; } = "";

    // Filled in when it is shown, see WorkView.Linked.
    /// <summary>The type of project that the service starts.</summary>
    [NotMapped] public string ProjectType { get; set; } = "";
    [NotMapped] public string ProjectId { get; set; } = "";
    [NotMapped] public string Project { get; set; } = "";
    [NotMapped] public bool CanStart { get; set; }
    [JsonIgnore] public bool Closed => Status is "Completed" or "Declined";
}

public class VerificationRequest : RequestRow
{
    public string RequestedOn { get; set; } = "";
    public string DueOn { get; set; } = "";
}

public class ServiceRequest : RequestRow
{
    public string Stage { get; set; } = "";
    public string NextAction { get; set; } = "";
}

public class Partner
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Segment { get; set; } = "";
    public string Contact { get; set; } = "";
    public int Users { get; set; }
    public string Status { get; set; } = "";
}

/// <summary>Fixed sample content (dashboard figures, tab templates and so on), kept as JSON.</summary>
public class ReferenceItem
{
    public string Key { get; set; } = "";
    public string Json { get; set; } = "";
}

public class FieldVisit
{
    [JsonIgnore] public string PropertyId { get; set; } = "";
    public string Date { get; set; } = "";
    public string Time { get; set; } = "";
    public string Stage { get; set; } = "";
    public string Occupancy { get; set; } = "";
    public string Boundary { get; set; } = "";
    public List<string> Photos { get; set; } = [];
    public string Notes { get; set; } = "";
    public bool Synced { get; set; }
}

public class Report
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Template { get; set; } = "";
    public string TemplateVersion { get; set; } = "";
    public string Title { get; set; } = "";
    public List<string> Sections { get; set; } = [];
    public List<string> Sources { get; set; } = [];
    public string Opinion { get; set; } = "";
    public string Assumptions { get; set; } = "";
    public string Limitations { get; set; } = "";
    public string RevisionNotes { get; set; } = "";
    public int Revision { get; set; }
    public string Status { get; set; } = "";
    public string CreatedBy { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public string? SubmittedBy { get; set; }
    public string? Reviewer { get; set; }
    public string? ReviewedBy { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public DateTime? FinalizedAt { get; set; }
    public string? PreviousId { get; set; }
    /// <summary>The content as it was submitted for review; null while the report can be edited.</summary>
    public string? Snapshot { get; set; }
}

public class ReportHistory
{
    [JsonIgnore] public long Seq { get; set; }
    public string ReportId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Comment { get; set; } = "";
}

public class DocTemplate
{
    public string Id { get; set; } = "";
    [JsonIgnore] public long Number { get; set; }
    public string Type { get; set; } = "";
    public string Name { get; set; } = "";
    public string Body { get; set; } = "";
    [NotMapped] public bool BuiltIn => false;
}

/// <summary>Details saved for one property and document type.</summary>
public class Draft
{
    public string PropertyId { get; set; } = "";
    public string TypeId { get; set; } = "";
    public string TemplateId { get; set; } = "";
    public string Values { get; set; } = "{}";
}

public class TitleInstrument
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Type { get; set; } = "";
    public List<string> From { get; set; } = [];
    public List<string> To { get; set; } = [];
    public string Date { get; set; } = "";
    public string DocumentNo { get; set; } = "";
    public string Office { get; set; } = "";
    public string Survey { get; set; } = "";
    public double? Extent { get; set; }
    public string Evidence { get; set; } = "";
    public string Status { get; set; } = "";
    public string RecordedBy { get; set; } = "";
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] public string? VerifiedBy { get; set; }
}

public class TitleHistory
{
    [JsonIgnore] public long Seq { get; set; }
    public string InstrumentId { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Comment { get; set; } = "";
}

public class DataRoom
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Purpose { get; set; } = "";
    public string Status { get; set; } = "";
    public string CreatedBy { get; set; } = "";
    public List<RoomParticipant> Participants { get; set; } = [];
    public List<RoomDocument> Documents { get; set; } = [];
    public List<RoomGrant> Grants { get; set; } = [];
    public List<RoomRequest> Requests { get; set; } = [];
    public List<RoomComment> Comments { get; set; } = [];
}

public class RoomParticipant
{
    [JsonIgnore] public string RoomId { get; set; } = "";
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
    public string Expires { get; set; } = "";
}

public class RoomDocument
{
    [JsonIgnore] public string RoomId { get; set; } = "";
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
}

public class RoomGrant
{
    public string RoomId { get; set; } = "";
    public string ParticipantId { get; set; } = "";
    public string DocumentId { get; set; } = "";
    public string Level { get; set; } = "";
}

public class RoomRequest
{
    [JsonIgnore] public string RoomId { get; set; } = "";
    public string Id { get; set; } = "";
    public string Text { get; set; } = "";
    public string DocumentId { get; set; } = "";
}

public class RoomComment
{
    [JsonIgnore] public long Seq { get; set; }
    [JsonIgnore] public string RoomId { get; set; } = "";
    public DateTime At { get; set; }
    public string By { get; set; } = "";
    public string Text { get; set; } = "";
    public string DocumentId { get; set; } = "";
}

public class RoomLog
{
    [JsonIgnore] public long Seq { get; set; }
    public string RoomId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
}
