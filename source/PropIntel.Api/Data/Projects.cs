using System.ComponentModel.DataAnnotations.Schema;

namespace PropIntel.Api.Data;

/// <summary>Property work managed as one job, with its own team, workflow and history.</summary>
public class Project
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Client { get; set; } = "";
    public string Description { get; set; } = "";
    /// <summary>Decides the steps a project starts with: general, valuation, due-diligence, patta or loan.</summary>
    public string Type { get; set; } = "general";
    /// <summary>What a new property of this project gets, as JSON, so later changes to the type do not alter it. Empty for older projects.</summary>
    public string Shape { get; set; } = "";
    public List<string> PropertyIds { get; set; } = [];
    /// <summary>The request that this project answers; empty if none.</summary>
    public string RequestId { get; set; } = "";
    public string CreatedBy { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public List<ProjectMember> Members { get; set; } = [];
    public List<ProjectStep> Steps { get; set; } = [];
}

/// <summary>A role a person holds on one project. It gives nothing on any other project.</summary>
public class ProjectMember
{
    public string ProjectId { get; set; } = "";
    /// <summary>The account's display name, which is unique and never changed.</summary>
    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
}

public class ProjectStep
{
    public string ProjectId { get; set; } = "";
    /// <summary>Never used twice, so history can never attach to a different step.</summary>
    public string Key { get; set; } = "";
    public string Title { get; set; } = "";
    /// <summary>The property this step is for; empty for a step of the whole project.</summary>
    public string PropertyId { get; set; } = "";
    /// <summary>The project roles that can do this step, in order. Kept in project_step_roles.</summary>
    [NotMapped]
    public List<string> Roles
    {
        get => StepRoles.OrderBy(r => r.Position).Select(r => r.Role).ToList();
        set => Sync(StepRoles, value.Select((role, i) => new ProjectStepRole { ProjectId = ProjectId, StepKey = Key, Role = role, Position = i }).ToList(), r => r.Role, (old, next) => old.Position = next.Position);
    }
    public List<ProjectStepRole> StepRoles { get; set; } = [];
    /// <summary>The skills and certificates that a person must hold to do this step in a role.</summary>
    public List<ProjectStepSkill> Skills { get; set; } = [];
    /// <summary>The records of the assigned person that meet those needs.</summary>
    public List<ProjectStepSkillMatch> Matches { get; set; } = [];
    /// <summary>What must be done before the step is submitted, in order.</summary>
    public List<ProjectStepCheck> Checks { get; set; } = [];
    /// <summary>The project role that approves the step; empty means the project manager.</summary>
    public string ApproverRole { get; set; } = "";
    /// <summary>While the status is "Waiting outside": the office, its reference, when it was filed and when an answer is expected.</summary>
    public string OutsideOffice { get; set; } = "";
    public string OutsideReference { get; set; } = "";
    public string OutsideFiledOn { get; set; } = "";
    public string OutsideExpectedOn { get; set; } = "";

    /// <summary>Changes the rows in place, because a row with the same key cannot be removed and added again in one save.</summary>
    public static void Sync<T>(List<T> rows, List<T> wanted, Func<T, object> key, Action<T, T> change)
    {
        rows.RemoveAll(r => !wanted.Any(w => key(w).Equals(key(r))));
        foreach (var w in wanted)
            if (rows.FirstOrDefault(r => key(r).Equals(key(w))) is { } old) change(old, w); else rows.Add(w);
    }
    /// <summary>A step begins when every step of an earlier stage is approved.</summary>
    public int Stage { get; set; }
    public bool Valuation { get; set; }
    /// <summary>Its documents are open to the whole team.</summary>
    public bool Shared { get; set; }
    public string Assignee { get; set; } = "";
    /// <summary>First day of the work; empty means it is done on the due date alone.</summary>
    public string StartOn { get; set; } = "";
    public string DueOn { get; set; } = "";
    /// <summary>Working days for the step, from which the app sets its dates when it can begin; 0 leaves them to the manager.</summary>
    public int Days { get; set; }
    /// <summary>Who set the dates: "auto" or "person"; "clash" if the person was not free then; empty if nobody yet.</summary>
    public string Dated { get; set; } = "";
    public string Status { get; set; } = "Not started";
    public string Note { get; set; } = "";
    public string Value { get; set; } = "";
    public string SubmittedBy { get; set; } = "";
    /// <summary>The manager who recorded the work for a person without an account; empty when they did it themselves.</summary>
    public string RecordedBy { get; set; } = "";
    /// <summary>A valuation's figures and boundaries, as JSON; empty for other steps.</summary>
    public string Details { get; set; } = "";
    /// <summary>"latitude,longitude" where the work was done, if the person added it.</summary>
    public string Location { get; set; } = "";
    /// <summary>The status to go back to after "On hold".</summary>
    public string Before { get; set; } = "";
    /// <summary>Stops two people changing a step at once without either knowing.</summary>
    public uint Version { get; set; }
}

/// <summary>Someone who works on projects without an account. Taken over by an account made later with the same name.</summary>
public class Person
{
    public long Id { get; set; }
    public string Name { get; set; } = "";
    public string NameKey { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Organization { get; set; } = "";
    public bool Active { get; set; } = true;
    /// <summary>The account that took the person over; none while they have no account.</summary>
    public string? UserId { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>A day without work in this organization, besides Sundays and the national holidays.</summary>
public class Holiday
{
    public long Id { get; set; }
    public string Day { get; set; } = "";
    public string Name { get; set; } = "";
}

/// <summary>An item of a step's checklist, and who ticked it when the step was submitted.</summary>
public class ProjectStepCheck
{
    public string ProjectId { get; set; } = "";
    public string StepKey { get; set; } = "";
    public int Position { get; set; }
    public string Text { get; set; } = "";
    public bool Required { get; set; } = true;
    public string DoneBy { get; set; } = "";
    public string DoneOn { get; set; } = "";
}

/// <summary>A role that can do a step.</summary>
public class ProjectStepRole
{
    public string ProjectId { get; set; } = "";
    public string StepKey { get; set; } = "";
    public string Role { get; set; } = "";
    public int Position { get; set; }
}

/// <summary>A skill or certificate that a person must hold to do a step in one of its roles.</summary>
public class ProjectStepSkill
{
    public string ProjectId { get; set; } = "";
    public string StepKey { get; set; } = "";
    public string Role { get; set; } = "";
    /// <summary>Code of the attribute definition.</summary>
    public string Skill { get; set; } = "";
    /// <summary>The lowest level accepted, for a number or a choice; empty if holding it is enough.</summary>
    public string Minimum { get; set; } = "";
}

/// <summary>The record of the assigned person that met one need, so it stays known why the assignment was allowed.</summary>
public class ProjectStepSkillMatch
{
    public string ProjectId { get; set; } = "";
    public string StepKey { get; set; } = "";
    public string Role { get; set; } = "";
    public string Skill { get; set; } = "";
    public long PersonAttributeId { get; set; }
    public string Person { get; set; } = "";
    /// <summary>The day of the work, on which the record was valid.</summary>
    public string Day { get; set; } = "";
}

public class ProjectFile
{
    public string Id { get; set; } = "";
    public string ProjectId { get; set; } = "";
    public string Step { get; set; } = "";
    public string FileName { get; set; } = "";
    public string ContentType { get; set; } = "";
    public long Size { get; set; }
    public string Sha256 { get; set; } = "";
    public string UploadedBy { get; set; } = "";
    public DateTime UploadedAt { get; set; }
    public bool Withdrawn { get; set; }
}

/// <summary>A loan or charge on a property of the project. It is marked released, never deleted.</summary>
public class ProjectLoan
{
    public string Id { get; set; } = "";
    public string ProjectId { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Financier { get; set; } = "";
    public string Reference { get; set; } = "";
    public decimal Amount { get; set; }
    public string Date { get; set; } = "";
    public string ReleasedOn { get; set; } = "";
}

public class ProjectLog
{
    public long Seq { get; set; }
    public string ProjectId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Step { get; set; } = "";
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
}

/// <summary>A project type an administrator has added or changed. The pre-defined types live in code and are fixed.</summary>
/// <summary>The organization's own roles and tasks: kind "role" or "task", its name or code, and the rest as JSON.</summary>
public class CatalogueEntry
{
    public string Kind { get; set; } = "";
    public string Code { get; set; } = "";
    public string Data { get; set; } = "";
}

public class ProjectTypeRow
{
    public string Code { get; set; } = "";
    /// <summary>The name, description and steps, as JSON.</summary>
    public string Data { get; set; } = "";
}

/// <summary>What can be recorded about a person: a skill, a certification or a special feature (entity-attribute-value).</summary>
public class AttributeDefinition
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    /// <summary>skill, certification, experience or feature.</summary>
    public string Kind { get; set; } = "skill";
    /// <summary>flag, number, text, date or choice.</summary>
    public string ValueType { get; set; } = "flag";
    public List<string> Choices { get; set; } = [];
    public bool HasExpiry { get; set; }
}

/// <summary>One fact about a person: they hold this attribute, with a value and the days it is valid.</summary>
public class PersonAttribute
{
    public long Id { get; set; }
    public string Person { get; set; } = "";
    public string Definition { get; set; } = "";
    public string Value { get; set; } = "";
    public string ValidFrom { get; set; } = "";
    public string ValidTo { get; set; } = "";
    public string Reference { get; set; } = "";
}

/// <summary>The plan of a project (Services/Plan), kept whole as JSON: one row for each project.</summary>
public class PlanRecord
{
    public string ProjectId { get; set; } = "";
    public string Data { get; set; } = "{}";
    /// <summary>Goes up with every change, so a page that read an older plan is told to reload.</summary>
    public int Rev { get; set; }
}

/// <summary>Who changed what in a plan. Added to and never changed.</summary>
public class PlanLog
{
    public long Seq { get; set; }
    public string ProjectId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Area { get; set; } = "";
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
}

/// <summary>A photo from a site visit. The file is in the file store; it was checked against the fingerprint the phone took.</summary>
public class FieldPhoto
{
    public string Id { get; set; } = "";
    public string ProjectId { get; set; } = "";
    public string VisitId { get; set; } = "";
    public string Label { get; set; } = "";
    public string ContentType { get; set; } = "";
    public long Size { get; set; }
    public string Sha256 { get; set; } = "";
    public string By { get; set; } = "";
    public DateTime ReceivedAt { get; set; }
}

/// <summary>
/// A competing project, held once for the organization, with every dated survey of it inside Data (see Services/Market.cs).
/// NameKey is the name and micro-market in lower case: the same project is not entered twice. Never deleted.
/// </summary>
public class CompetitorRecord
{
    public string Id { get; set; } = "";
    public string NameKey { get; set; } = "";
    public string Data { get; set; } = "{}";
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// A land parcel sent by a land head to the pricing team, and what came back: evaluator, visit, recommendation, price,
/// dates. Its turnaround and outcome are worked out (Services/PricingRules.cs), never typed. Never deleted.
/// A row brought in from the team's workbook keeps its key, the cells it came from and the problems found in it.
/// </summary>
public class PricingRequest
{
    public string Id { get; set; } = "";
    public string Land { get; set; } = "";
    public string Location { get; set; } = "";
    /// <summary>"latitude,longitude", or empty.</summary>
    public string Coordinates { get; set; } = "";
    public double? ExtentAcres { get; set; }
    public string ExtentText { get; set; } = "";
    public string RoadWidth { get; set; } = "";
    public string DealType { get; set; } = "";
    public string Product { get; set; } = "";
    /// <summary>The recommended first-year base price, rupees a square foot.</summary>
    public double? Price { get; set; }
    /// <summary>A price the workbook held as words or several figures, for a person to read.</summary>
    public string PriceText { get; set; } = "";
    public string LandHead { get; set; } = "";
    public string Evaluator { get; set; } = "";
    public string VisitStatus { get; set; } = "Not specified";
    public string Recommendation { get; set; } = "";
    public string ReceivedOn { get; set; } = "";
    public string RevertOn { get; set; } = "";
    public string QueryReplyOn { get; set; } = "";
    public string Comments { get; set; } = "";
    public string Source { get; set; } = "";
    public List<string> Problems { get; set; } = [];
    public string ImportKey { get; set; } = "";
    public string ImportSig { get; set; } = "";
    public string Raw { get; set; } = "{}";
    /// <summary>The land opportunity this evaluation belongs to (an opportunity can have several).</summary>
    public string? OpportunityId { get; set; }
    /// <summary>What the land assessment report shows: chosen competitors in order, resale lines, photos, title.</summary>
    public string Report { get; set; } = "{}";
    /// <summary>Queries raised by the pricing team and the land head's answers, oldest first (JSON list; see PricingRules.RaiseQuery).</summary>
    public string Queries { get; set; } = "[]";
    /// <summary>The parcels of its opportunity (land register) this request covered; none for an imported row until named.</summary>
    public List<string> ParcelIds { get; set; } = [];
    public DateTime? ImportedAt { get; set; }
    public DateTime? EditedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = "";
    public uint Version { get; set; }
}

/// <summary>What happened to a pricing request, newest last. Added to and never changed.</summary>
public class PricingLog
{
    public long Seq { get; set; }
    public string RequestId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
}

/// <summary>A setting of the pricing desk for an organization, as JSON (key "statusMap": recommendation wording → status).</summary>
public class PricingSetting
{
    public string Key { get; set; } = "";
    public string Data { get; set; } = "{}";
    public string ChangedBy { get; set; } = "";
    public DateTime ChangedAt { get; set; }
}

/// <summary>One import of the team's workbook: when, by whom, from which file, and what happened to its rows. Kept.</summary>
public class PricingImport
{
    public string Id { get; set; } = "";
    public DateTime At { get; set; }
    public string By { get; set; } = "";
    public string Source { get; set; } = "";
    public int Rows { get; set; }
    public string Summary { get; set; } = "{}";
}

/// <summary>A site photo of a pricing request, kept as sent in the file store (PRICING-{Id}); the same file twice is refused.</summary>
public class PricingPhoto
{
    public string Id { get; set; } = "";
    public string RequestId { get; set; } = "";
    public string Label { get; set; } = "";
    public string ContentType { get; set; } = "";
    public long Size { get; set; }
    public string Sha256 { get; set; } = "";
    public string By { get; set; } = "";
    public DateTime At { get; set; }
}

/// <summary>An issued land assessment report: the data it was made from, as version n. Never changed.</summary>
public class PricingReport
{
    public long Seq { get; set; }
    public string RequestId { get; set; } = "";
    public int Version { get; set; }
    public DateTime At { get; set; }
    public string By { get; set; } = "";
    public string Data { get; set; } = "{}";
}

/// <summary>
/// A land opportunity: land offered or found, the central object of acquisition (review §1). It has pricing evaluations
/// (pricing requests), brokers, history, and later parcels, owners, investigations and assessments. A project is made
/// from it once it is approved for pursuit. Never deleted.
/// </summary>
public class LandOpportunity
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Village { get; set; } = "";
    public string Taluk { get; set; } = "";
    public string District { get; set; } = "";
    public string State { get; set; } = "Karnataka";
    public string PinCode { get; set; } = "";
    public string Coordinates { get; set; } = "";
    public double? ExtentAcres { get; set; }
    public string RoadWidth { get; set; } = "";
    public string RoadAccess { get; set; } = "";
    public string LandClassification { get; set; } = "";
    public string DealType { get; set; } = "";
    public string Source { get; set; } = "Land head";
    public string LandHead { get; set; } = "";
    public string Manager { get; set; } = "";
    public string Priority { get; set; } = "Medium";
    public string Status { get; set; } = "Lead";
    public double? ExpectedPrice { get; set; }
    public string IdentifiedOn { get; set; } = "";
    public string Recommendation { get; set; } = "";
    public string Notes { get; set; } = "";
    /// <summary>The project made from it, once approved for pursuit.</summary>
    public string? ProjectId { get; set; }
    /// <summary>The pricing request it was made from, when it was made from one.</summary>
    public string MadeFrom { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = "";
    public uint Version { get; set; }
}

/// <summary>A broker of an opportunity (an opportunity can have several).</summary>
public class OpportunityBroker
{
    public long Id { get; set; }
    public string OpportunityId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Firm { get; set; } = "";
    public string Contact { get; set; } = "";
    public string Terms { get; set; } = "";
    public string AddedBy { get; set; } = "";
    public string AddedOn { get; set; } = "";
}

/// <summary>What happened to an opportunity. Added to and never changed.</summary>
public class OpportunityLog
{
    public long Seq { get; set; }
    public string OpportunityId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
}

/// <summary>
/// A parcel of the land register: land of an opportunity, before a project. Once in a project's plan (PlanProjectId),
/// it is changed there and the register shows its status from the plan. Never deleted.
/// </summary>
public class LandParcel
{
    public string Id { get; set; } = "";
    public string OpportunityId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Village { get; set; } = "";
    public string Hobli { get; set; } = "";
    public string Taluk { get; set; } = "";
    public string District { get; set; } = "";
    /// <summary>Square feet.</summary>
    public double Claimed { get; set; }
    public double Kharab { get; set; }
    public string Coordinates { get; set; } = "";
    /// <summary>Corners as [[lat, lng], ...], JSON.</summary>
    public string Boundary { get; set; } = "[]";
    public List<string> Adjoins { get; set; } = [];
    public string Status { get; set; } = "Lead";
    public string Note { get; set; } = "";
    public string? PlanProjectId { get; set; }
    public string PlanParcelId { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = "";
    public uint Version { get; set; }
}

/// <summary>Which opportunity a parcel belonged to, and when: a parcel can move between opportunities.</summary>
public class OpportunityParcel
{
    public long Id { get; set; }
    public string OpportunityId { get; set; } = "";
    public string ParcelId { get; set; } = "";
    public DateTime From { get; set; }
    public DateTime? To { get; set; }
}

/// <summary>A survey number of a register parcel, with its subdivision (hissa). Its id is the parcel's with -S n.</summary>
public class SurveyNumber
{
    public string Id { get; set; } = "";
    public string ParcelId { get; set; } = "";
    public string Number { get; set; } = "";
    public string Subdivision { get; set; } = "";
    public string Village { get; set; } = "";
    public double Extent { get; set; }
    public double Kharab { get; set; }
    public string Legal { get; set; } = "Not started";
    public string Note { get; set; } = "";
}

/// <summary>A landowner, recorded once and joined to the survey numbers (or parcels) they own a share of.</summary>
public class LandOwner
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Relation { get; set; } = "";
    public string Contact { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = "";
}

/// <summary>An owner's share of a survey number, or of the parcel when the survey number is not known.</summary>
public class OwnerShare
{
    public long Id { get; set; }
    public string ParcelId { get; set; } = "";
    public string? SurveyNumberId { get; set; }
    public string OwnerId { get; set; } = "";
    public string Share { get; set; } = "";
    public double Extent { get; set; }
}

/// <summary>What happened to a register parcel. Added to and never changed.</summary>
public class LandLog
{
    public long Seq { get; set; }
    public string ParcelId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
}

/// <summary>A setting of the land register for an organization, as JSON (key "rules": duplicate rules).</summary>
public class LandSetting
{
    public string Key { get; set; } = "";
    public string Data { get; set; } = "{}";
    public string ChangedBy { get; set; } = "";
    public DateTime ChangedAt { get; set; }
}

/// <summary>A site visit of a land, as the tracker's visit sheets keep them (Services/SiteVisitRules.cs).</summary>
public class SiteVisit
{
    public string Id { get; set; } = "";
    public string OpportunityId { get; set; } = "";
    public string PricingRequestId { get; set; } = "";
    public string Assignee { get; set; } = "";
    public string PlannedOn { get; set; } = "";
    public string Note { get; set; } = "";
    public string Status { get; set; } = "Planned";
    public string VisitedOn { get; set; } = "";
    public string Comments { get; set; } = "";
    public string Reason { get; set; } = "";
    public bool Critical { get; set; }
    public string CriticalNote { get; set; } = "";
    public string Source { get; set; } = "Entered";
    public string ImportKey { get; set; } = "";
    /// <summary>What happened to the visit, oldest first, JSON: [{at, by, text}].</summary>
    public string History { get; set; } = "[]";
    public string CreatedBy { get; set; } = "";
    public DateTime CreatedAt { get; set; }
}
