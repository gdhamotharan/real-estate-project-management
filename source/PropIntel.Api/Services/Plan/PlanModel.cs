using System.Text.Json;
using System.Text.Json.Nodes;

namespace PropIntel.Api.Services.Plan;

// The plan of a project: its charter, the land being put together, the work, the schedule, people, money, risks,
// changes and handover. It belongs to a project that already exists and never replaces it: the project keeps its
// team, its properties and its approval workflow, and the plan adds project management and land aggregation.
// The mock API keeps the same record and the same rules in portal-react/server/plan.
// Kept whole as JSON (table project_plans), with every change written to plan_log.

public class PlanDoc
{
    public string ProjectId { get; set; } = "";
    public int Rev { get; set; }
    public Dictionary<string, double> Counters { get; set; } = [];
    /// <summary>The last request keys, so a request sent twice on a poor connection counts once.</summary>
    public List<string> Keys { get; set; } = [];
    public Charter Charter { get; set; } = new();
    public BusinessCase BusinessCase { get; set; } = new();
    public Governance Governance { get; set; } = new();
    public PlanCalendar Calendar { get; set; } = new();
    public Dictionary<string, double> Thresholds { get; set; } = [];
    public PlanRules Rules { get; set; } = new();
    public Dictionary<string, bool> HandoverRules { get; set; } = [];
    public List<Parcel> Parcels { get; set; } = [];
    public List<Activity> Activities { get; set; } = [];
    public List<Link> Links { get; set; } = [];
    public List<Baseline> Baselines { get; set; } = [];
    /// <summary>Risks, issues, change requests, deliverables, stakeholders, responsibilities, meetings, decisions,
    /// budget lines, allocations and resources, each by the fields in PlanRegisters.</summary>
    public Dictionary<string, List<JsonObject>> Lists { get; set; } = [];
    public Handover? Handover { get; set; }
    /// <summary>Approval steps for "changes", "deliverables" and "businessCase"; none means the project manager decides.</summary>
    public Dictionary<string, List<RouteStep>> Routes { get; set; } = [];
    public List<Delegation> Delegations { get; set; } = [];
    /// <summary>People who see only some parcels of the project.</summary>
    public List<Scope> Scopes { get; set; } = [];
    /// <summary>Work added to every new parcel, after its site inspection.</summary>
    public List<ExtraLine> ExtraWork { get; set; } = [];
    public List<string> Photos { get; set; } = [.. PlanExtra.DefaultPhotos];
    /// <summary>One line a day of the figures that matter, for trends.</summary>
    public List<JsonObject> Snapshots { get; set; } = [];
    /// <summary>Site visits from the field app; their photos are kept apart (field_photos and the file store).</summary>
    public List<Visit> Visits { get; set; } = [];
    /// <summary>How far from a parcel's pin, in metres, a check-in may be without a reason.</summary>
    public int SiteRadius { get; set; } = PlanField.SiteRadius;

    public List<JsonObject> List(string name) => Lists.TryGetValue(name, out var list) ? list : Lists[name] = [];
    public string NextId(string prefix)
    {
        Counters[prefix] = Counters.GetValueOrDefault(prefix) + 1;
        return $"{prefix}-{(int)Counters[prefix]:000}";
    }
    public double NextOrder() => Counters["order"] = Counters.GetValueOrDefault("order") + 1;

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    public PlanDoc Copy() => JsonSerializer.Deserialize<PlanDoc>(JsonSerializer.Serialize(this, Json), Json)!;
}

public class Charter
{
    public string Code { get; set; } = "";
    /// <summary>The programme the project belongs to; projects of one programme are grouped in the portfolio.</summary>
    public string Programme { get; set; } = "";
    public string Sponsor { get; set; } = "";
    public string Manager { get; set; } = "";
    public string BusinessUnit { get; set; } = "";
    public string Region { get; set; } = "";
    public string State { get; set; } = "Karnataka";
    public string City { get; set; } = "";
    public string MicroMarket { get; set; } = "";
    public string Location { get; set; } = "";
    public string DevelopmentType { get; set; } = "";
    public string ProductType { get; set; } = "";
    public string Unit { get; set; } = "acre-gunta";
    /// <summary>Square feet, as every extent.</summary>
    public double TargetExtent { get; set; }
    public double MinContiguous { get; set; }
    public long? MaxBudget { get; set; } = 0;
    public long? TargetCostPerAcre { get; set; } = 0;
    public string StartOn { get; set; } = "";
    public string FinishOn { get; set; } = "";
    public string Objectives { get; set; } = "";
    public string Justification { get; set; } = "";
    public string Benefits { get; set; } = "";
    public string Constraints { get; set; } = "";
    public string Assumptions { get; set; } = "";
    public string Dependencies { get; set; } = "";
    public string SuccessCriteria { get; set; } = "";
}

public class BusinessCase
{
    public string Alignment { get; set; } = "";
    public string Acquisition { get; set; } = "";
    public string Demand { get; set; } = "";
    public string Potential { get; set; } = "";
    public string Revenue { get; set; } = "";
    public string LandCost { get; set; } = "";
    public string DevelopmentCost { get; set; } = "";
    public string Feasibility { get; set; } = "";
    public string Alternatives { get; set; } = "";
    public string Recommendation { get; set; } = "";
    public string Status { get; set; } = "Draft";
    public string SubmittedBy { get; set; } = "";
    public string SubmittedOn { get; set; } = "";
    public string DecidedBy { get; set; } = "";
    public string DecidedOn { get; set; } = "";
    public string Note { get; set; } = "";
    public bool Restricted { get; set; }
    /// <summary>The step of its approval route it waits at, and each decision taken.</summary>
    public int Step { get; set; }
    public List<ApprovalEntry> Approvals { get; set; } = [];
}
public class ApprovalEntry { public string Step { get; set; } = ""; public string By { get; set; } = ""; public string On { get; set; } = ""; public string Decision { get; set; } = ""; public string Note { get; set; } = ""; }

public class Governance
{
    public string Steering { get; set; } = "";
    public string Escalation { get; set; } = "";
    public string Approvals { get; set; } = "";
    public string Reviews { get; set; } = "";
}

public class PlanCalendar
{
    public List<int> Weekend { get; set; } = [];
    /// <summary>The project's own days off, besides the organization's.</summary>
    public List<PlanHoliday> Holidays { get; set; } = [];
}
public class PlanHoliday { public string Day { get; set; } = ""; public string Name { get; set; } = ""; }
public class RouteStep { public string Name { get; set; } = ""; public string Person { get; set; } = ""; public string Role { get; set; } = ""; }
public class Delegation { public string From { get; set; } = ""; public string To { get; set; } = ""; public string FromDay { get; set; } = ""; public string ToDay { get; set; } = ""; }
public class Scope { public string Person { get; set; } = ""; public List<string> ParcelIds { get; set; } = []; }
public class ExtraLine { public string Name { get; set; } = ""; public int Days { get; set; } = 1; public string Stream { get; set; } = ""; }

public class PlanRules
{
    public bool DocumentsBeforeClearance { get; set; } = true;
    public bool RiskEvidence { get; set; } = true;
    public bool AutoWork { get; set; } = true;
}

public class Parcel
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Village { get; set; } = "";
    public string Taluk { get; set; } = "";
    public string District { get; set; } = "";
    public string Stage { get; set; } = "Lead";
    public string DealType { get; set; } = "Outright purchase";
    public double Claimed { get; set; }
    public double Verified { get; set; }
    public double Kharab { get; set; }
    public string Location { get; set; } = "";
    public List<string> Adjoins { get; set; } = [];
    public string EvaluatedOn { get; set; } = "";
    public string ApprovedOn { get; set; } = "";
    public string Technical { get; set; } = "Not assessed";
    public string TechnicalNote { get; set; } = "";
    public string AreaShare { get; set; } = "";
    public string RevenueShare { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Note { get; set; } = "";
    public string MergedInto { get; set; } = "";
    /// <summary>Corners walked or read off a map, as [latitude, longitude]. Not the legal boundary: the survey sketch is.</summary>
    public List<double[]> Boundary { get; set; } = [];
    public List<Survey> Surveys { get; set; } = [];
    public List<Owner> Owners { get; set; } = [];
    public List<ParcelEvent> History { get; set; } = [];
    /// <summary>The parcel of the land register this plan parcel is, when it came from or was registered there.</summary>
    public string LandParcelId { get; set; } = "";
    /// <summary>The first-year base price recommended for each product, every revision kept with its basis.</summary>
    public List<PriceAdvice> Pricing { get; set; } = [];
}
public record ParcelEvent(string At, string By, string Text);
public record PriceAdvice(string Id, string Product, long Price, string Basis, List<string> Competitors, string On, string By, string Revises);

public class Survey
{
    public string Id { get; set; } = "";
    public string Number { get; set; } = "";
    public string Village { get; set; } = "";
    public string Hobli { get; set; } = "";
    public string Taluk { get; set; } = "";
    public double Extent { get; set; }
    public double Kharab { get; set; }
    public string Legal { get; set; } = "Not started";
    public string LegalNote { get; set; } = "";
    public List<SurveyDocument> Documents { get; set; } = [];
    public List<Subdivision> Subdivisions { get; set; } = [];
    /// <summary>The survey number of the land register this is (PlanLand): its facts are read from there.</summary>
    public string LandSurveyId { get; set; } = "";
}
public class SurveyDocument { public string Name { get; set; } = ""; public bool Received { get; set; } }
public class Subdivision { public string Id { get; set; } = ""; public string Hissa { get; set; } = ""; public double Extent { get; set; } }

public class Owner
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Contact { get; set; } = "";
    public double Extent { get; set; }
    public string Commercial { get; set; } = "Not approached";
    public long Asking { get; set; }
    public long Negotiated { get; set; }
    public long Approved { get; set; }
    public long Agreement { get; set; }
    public long Advance { get; set; }
    public string AgreementOn { get; set; } = "";
    public string RegisteredOn { get; set; } = "";
    public string RegistrationNo { get; set; } = "";
    public List<Payment> Payments { get; set; } = [];
    public string Note { get; set; } = "";
}
public class Payment
{
    public string Id { get; set; } = "";
    public string Label { get; set; } = "";
    public long Amount { get; set; }
    public string DueOn { get; set; } = "";
    public string PaidOn { get; set; } = "";
}

public class Activity
{
    public string Id { get; set; } = "";
    public string Parent { get; set; } = "";
    public double Order { get; set; }
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string Workstream { get; set; } = "";
    public string Owner { get; set; } = "";
    /// <summary>Not before this day; empty lets the links decide.</summary>
    public string Start { get; set; } = "";
    /// <summary>Working days; 0 for a milestone.</summary>
    public int Duration { get; set; } = 1;
    public bool Milestone { get; set; }
    /// <summary>"legal": held until every survey number of its parcels has a clear title opinion.</summary>
    public string Gate { get; set; } = "";
    public string Priority { get; set; } = "Medium";
    public double Effort { get; set; }
    public long Budget { get; set; }
    public long ActualCost { get; set; }
    public string ActualStart { get; set; } = "";
    public string ActualFinish { get; set; } = "";
    public int Progress { get; set; }
    public List<Criterion> Criteria { get; set; } = [];
    public string Approver { get; set; } = "";
    public List<string> ParcelIds { get; set; } = [];
    public List<string> SurveyIds { get; set; } = [];
    /// <summary>The template entry it was made from, so later work can be tied to it.</summary>
    public string Tkey { get; set; } = "";
    public string DelayReason { get; set; } = "";
    public string Note { get; set; } = "";
    // For an activity that is a step of the project (see PlanSteps): which step, and how it stands there.
    public string StepKey { get; set; } = "";
    public string StepGroup { get; set; } = "";
    public string StepStatus { get; set; } = "";
    public int StepStage { get; set; }
    public string PropertyId { get; set; } = "";
    public List<string> StepChecks { get; set; } = [];
}
public class Criterion { public string Text { get; set; } = ""; public bool Met { get; set; } }

public class Link
{
    public string Id { get; set; } = "";
    public string From { get; set; } = "";
    public string To { get; set; } = "";
    public string Type { get; set; } = "FS";
    public int Lag { get; set; }
    /// <summary>Made from the stages of the project's steps; changed there, not in the plan.</summary>
    public bool FromSteps { get; set; }
}

public class Baseline
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string At { get; set; } = "";
    public string By { get; set; } = "";
    public string ChangeId { get; set; } = "";
    public string Rule { get; set; } = "0-100";
    public string Finish { get; set; } = "";
    public double TargetExtent { get; set; }
    public string FinishOn { get; set; } = "";
    public List<BaselineActivity> Activities { get; set; } = [];
}
public class BaselineActivity
{
    public string Id { get; set; } = "";
    public string Start { get; set; } = "";
    public string Finish { get; set; } = "";
    public long Budget { get; set; }
    public bool Summary { get; set; }
}

public class Handover
{
    public string On { get; set; } = "";
    public string By { get; set; } = "";
    public string To { get; set; } = "";
    public string Note { get; set; } = "";
    public LandTotals? Totals { get; set; }
}

/// <summary>Reads a JSON value leniently: a value of the wrong kind counts as not given.</summary>
public static class J
{
    // A value made in memory holds an int or a long, one read from the database a JSON element: both are read the same way.
    private static string? Raw(JsonObject o, string key) => o[key] is JsonValue v ? v.GetValueKind() switch
    {
        JsonValueKind.String => v.GetValue<string>(),
        JsonValueKind.Number => v.ToJsonString(),
        JsonValueKind.True => "true",
        JsonValueKind.False => "false",
        _ => null,
    } : null;
    public static string S(JsonObject o, string key) => Raw(o, key) ?? "";
    public static double N(JsonObject o, string key) => double.TryParse(Raw(o, key), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var d) ? d : 0;
    public static bool B(JsonObject o, string key) => Raw(o, key) == "true";
}

public class Visit
{
    public string Id { get; set; } = "";
    public string ActivityId { get; set; } = "";
    public string ParcelId { get; set; } = "";
    public string By { get; set; } = "";
    public string ReceivedAt { get; set; } = "";
    public string UpdatedAt { get; set; } = "";
    public CheckIn CheckIn { get; set; } = new();
    public CheckOut? CheckOut { get; set; }
    public VisitForm Form { get; set; } = new();
    public List<double[]> Boundary { get; set; } = [];
    public double BoundaryArea { get; set; }
    public List<VisitPhoto> Photos { get; set; } = [];
    public string Device { get; set; } = "";
    public Completeness Completeness { get; set; } = new();
}
public class CheckIn
{
    public string At { get; set; } = "";
    public double[]? Position { get; set; }
    public double? Accuracy { get; set; }
    public int? Distance { get; set; }
    public bool Outside { get; set; }
    public string Reason { get; set; } = "";
    public bool MockLocation { get; set; }
}
public class CheckOut { public string At { get; set; } = ""; public double[]? Position { get; set; } }
public class VisitForm
{
    public double? RoadWidth { get; set; }
    public string Access { get; set; } = "";
    public List<string> Hazards { get; set; } = [];
    public string Observations { get; set; } = "";
}
public class VisitPhoto
{
    public string Id { get; set; } = "";
    public string Label { get; set; } = "";
    public string At { get; set; } = "";
    public double[]? Position { get; set; }
    public double? Accuracy { get; set; }
    public double? Heading { get; set; }
    public string Hash { get; set; } = "";
    public double? Size { get; set; }
    public bool Uploaded { get; set; }
}
public class Completeness { public int Score { get; set; } public List<string> Missing { get; set; } = []; }
