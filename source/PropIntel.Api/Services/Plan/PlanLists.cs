using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace PropIntel.Api.Services.Plan;

/// <summary>Land extents, states, templates and the registers of a plan. The mock API has the same in server/plan.</summary>
public static class PlanLists
{
    // ---- Land extents: every extent is kept in square feet ----
    public const double Acre = 43560;
    public static readonly (string Code, string Label)[] Units = [("acre-gunta", "Acres and guntas"), ("acre-cent", "Acres and cents"), ("hectare", "Hectares"), ("sqm", "Square metres"), ("sqft", "Square feet")];
    public static readonly Dictionary<string, string[]> StateDocuments = new()
    {
        ["Karnataka"] = ["Record of rights (RTC)", "Mutation register extract", "Encumbrance certificate (30 years)", "Survey sketch (tippani)", "11E sketch", "Parent deeds", "Family tree", "Tax paid receipts"],
        ["Tamil Nadu"] = ["Patta", "Chitta and adangal", "A-register extract", "Encumbrance certificate (30 years)", "Field measurement book sketch", "Parent deeds", "Legal heir certificate", "Tax paid receipts"],
        ["Other"] = ["Record of rights", "Encumbrance certificate (30 years)", "Survey sketch", "Parent deeds", "Tax paid receipts"],
    };
    public static string[] DocumentsOf(string state) => StateDocuments.GetValueOrDefault(state) ?? StateDocuments["Other"];
    public static double Acres(double sqft) => sqft / Acre;

    // ---- States of the land and the work ----
    public static readonly string[] Pipeline = ["Lead", "Initial evaluation", "Field inspection", "Commercial negotiation", "Legal due diligence", "Approved for pursuit", "Term sheet", "Agreement pending", "Agreement executed", "Registration pending", "Registered", "Legally cleared", "On hold", "Dropped"];
    public static readonly string[] TechnicalStates = ["Not assessed", "Feasible", "Feasible with conditions", "Not feasible"];
    public static readonly string[] LegalStates = ["Not started", "In review", "Cleared", "Cleared with conditions", "Not clear"];
    public static readonly string[] CommercialStates = ["Not approached", "In negotiation", "Agreed", "Withdrawn"];
    public static readonly string[] DealTypes = ["Outright purchase", "Joint venture", "Joint development", "Redevelopment"];
    public static readonly string[] LinkTypes = ["FS", "SS", "FF", "SF"];
    public static readonly Dictionary<string, string> EvmRules = new() { ["0-100"] = "Earned when finished", ["50-50"] = "Half at the start, half at the finish", ["percent"] = "By reported progress" };
    public static readonly string[] BudgetCategories = ["Land acquisition", "Legal", "Survey", "Consultants", "Government fees", "Registration and stamp duty", "Liaison", "Contingency", "Miscellaneous"];
    public static readonly string[] Workstreams = ["Land Sourcing", "Field Inspection", "Survey and Boundary", "Legal Due Diligence", "Technical Feasibility", "Market Intelligence", "Commercial Negotiation", "Finance and Acquisition", "Statutory Liaison", "Registration", "Land Consolidation", "Handover"];
    public static readonly (string Key, string Label)[] HandoverRules = [("registered", "The registered extent reaches the target"), ("cleared", "Every survey number of the land kept has a clear title"), ("technical", "Every parcel kept is technically feasible"), ("risks", "No high risk is open"), ("issues", "No high or critical issue is open"), ("deliverables", "Every mandatory deliverable is accepted"), ("activities", "Every activity before handover is completed"), ("payments", "No payment to an owner is overdue")];
    /// <summary>Project roles that see prices, payments and budgets, besides the project manager.</summary>
    public static readonly string[] MoneyRoles = ["Finance", "Project sponsor", "Programme manager", "PMO", "Management"];

    // ---- Templates ----
    // An entry: key, name, working days, workstream, the keys it waits for, milestone, gate, deliverable.
    public record Entry(string Key, string Name, int Days, string Stream, string[]? After = null, bool Milestone = false, string Gate = "", string Deliverable = "");
    private static Entry M(string key, string name, string stream, params string[] after) => new(key, name, 0, stream, after, Milestone: true);

    public const string ProgrammeCode = "land-aggregation", ProgrammeName = "Land aggregation programme",
        ProgrammeDescription = "Sixteen stages from initiation to handover. Work on each parcel and survey number is added when they are recorded.";
    public static readonly (string Name, Entry[] Entries)[] Programme =
    [
        ("Project initiation", [new("charter", "Approve the project charter", 5, "Land Sourcing"), new("team", "Name the team and workstream owners", 3, "Land Sourcing", ["charter"]), M("target", "Land target approved", "Land Sourcing", "team")]),
        ("Land sourcing", [new("sourcing", "Source land leads in the micro-market", 15, "Land Sourcing", ["target"])]),
        ("Land identification", [new("identify", "Identify parcels and record owners", 10, "Land Sourcing", ["sourcing"]), M("identified", "Initial parcel identification completed", "Land Sourcing", "identify")]),
        ("Preliminary site evaluation", [new("preliminary", "Preliminary evaluation of the identified land", 7, "Field Inspection", ["identified"]), M("viable", "Minimum viable land extent identified", "Land Sourcing", "preliminary")]),
        ("Field investigation", [new("field", "Programme-level site investigation", 7, "Field Inspection", ["preliminary"], Deliverable: "Site visit report")]),
        ("Landowner negotiations", [new("approach", "Agree the negotiation approach and price band", 5, "Commercial Negotiation", ["pricing"])]),
        ("Market intelligence", [new("competition", "Competition analysis", 10, "Market Intelligence", ["identified"], Deliverable: "Competition analysis"), new("pricing", "Pricing recommendation approved", 5, "Market Intelligence", ["competition"], Deliverable: "Pricing recommendation")]),
        ("Technical feasibility", [new("feasibility", "Technical feasibility study", 15, "Technical Feasibility", ["field"], Deliverable: "Technical feasibility report"), M("feasible", "Preliminary feasibility approved", "Technical Feasibility", "feasibility")]),
        ("Legal due diligence", [new("legalplan", "Agree the legal due diligence scope", 3, "Legal Due Diligence", ["identified"])]),
        ("Commercial evaluation", [new("commercial", "Commercial evaluation of the aggregation", 7, "Finance and Acquisition", ["pricing", "feasibility"], Deliverable: "Commercial proposal")]),
        ("Management approval", [new("approval", "Management approval to acquire", 5, "Finance and Acquisition", ["commercial"])]),
        ("Agreement execution", [M("agreements", "All definitive agreements executed", "Finance and Acquisition", "approval")]),
        ("Statutory approvals", [new("conversion", "Land conversion and statutory approvals", 45, "Statutory Liaison", ["agreements"]), M("converted", "Statutory conversion completed", "Statutory Liaison", "conversion")]),
        ("Registration", [M("registered", "All registrations completed", "Registration", "agreements")]),
        ("Land consolidation", [new("consolidate", "Reconcile survey numbers and consolidate the holding", 10, "Land Consolidation", ["registered"], Deliverable: "Land consolidation report"), M("verified", "Consolidated land legally verified", "Land Consolidation", "consolidate")]),
        ("Final handover", [new("handoverreport", "Prepare the handover report", 5, "Handover", ["verified", "converted"], Deliverable: "Final handover report"), M("handover", "Final project handover approved", "Handover", "handoverreport")]),
    ];
    public static readonly Entry[] ParcelWork =
    [
        new("inspection", "Site inspection", 3, "Field Inspection", Deliverable: "Site visit report"),
        new("boundary", "Boundary survey", 5, "Survey and Boundary", ["inspection"], Deliverable: "Boundary survey report"),
        new("negotiation", "Owner negotiation", 15, "Commercial Negotiation", ["inspection"]),
        new("termsheet", "Term sheet signed", 0, "Commercial Negotiation", ["negotiation"], Milestone: true),
        new("agreement", "Agreement execution", 5, "Finance and Acquisition", ["termsheet"], Gate: "legal", Deliverable: "Sale agreement"),
        new("registration", "Registration", 7, "Registration", ["agreement"], Deliverable: "Registration document"),
    ];
    public static readonly Entry[] SurveyWork =
    [
        new("records", "collect revenue records and encumbrance certificate", 5, "Legal Due Diligence"),
        new("opinion", "title opinion", 7, "Legal Due Diligence", ["records"], Deliverable: "Legal opinion"),
    ];

    // ---- Registers ----
    public record Field(string Name, string Label, string Type = "text", bool Required = false, string[]? Options = null, double Min = 0, double Max = 1e9, bool Today = false, bool Optional = false);
    public record Register(string Prefix, string Label, Field[] Fields, bool MembersRaise = false, bool Kept = false, bool Money = false, string Unique = "");

    private static readonly string[] Levels = ["Low", "Medium", "High"];
    public static readonly string[] RiskCategories = ["Land title risk", "Ownership dispute", "Litigation", "Encroachment", "Boundary mismatch", "Landowner withdrawal", "Commercial negotiation failure", "Acquisition delay", "Funding risk", "Regulatory restriction", "Environmental restriction", "Lake buffer", "HT line", "Road access", "Zoning restrictions", "Government acquisition", "Documentation gaps", "Project scheduling", "Resource shortage", "Market risk", "Reputational risk"];
    public static readonly Dictionary<string, Register> Registers = new()
    {
        ["risks"] = new("RSK", "Risk", [
            new("title", "Title", Required: true), new("category", "Category", "pick", true, RiskCategories), new("description", "Description", "long"), new("parcelId", "Land parcel", "parcel"), new("surveyNumber", "Survey number"),
            new("owner", "Risk owner", "person", true), new("identifiedOn", "Identified on", "day", Today: true), new("probability", "Probability (1 to 5)", "score", true), new("impact", "Impact (1 to 5)", "score", true),
            new("mitigation", "Mitigation", "long"), new("contingency", "Contingency plan", "long"), new("residualProbability", "Probability after mitigation", "score"), new("residualImpact", "Impact after mitigation", "score"),
            new("targetOn", "Target resolution date", "day"), new("status", "Status", "pick", Options: ["Open", "Mitigating", "Accepted", "Closed"]), new("evidence", "Evidence of resolution", "long")], MembersRaise: true, Kept: true),
        ["issues"] = new("ISS", "Issue", [
            new("kind", "Kind", "pick", Options: ["Issue", "Query"]), new("title", "Title", Required: true), new("description", "Impact", "long"), new("rootCause", "Root cause", "long"),
            new("severity", "Severity", "pick", true, ["Low", "Medium", "High", "Critical"]), new("priority", "Priority", "pick", Options: Levels), new("owner", "Owner", "person", true), new("activityId", "Activity", "activity"), new("parcelId", "Land parcel", "parcel"),
            new("targetOn", "Target resolution date", "day"), new("plan", "Resolution plan", "long"), new("responder", "Who must answer (a query)"), new("sentOn", "Query sent on", "day"), new("answeredOn", "Answer received on", "day"),
            new("status", "Status", "pick", Options: ["Open", "In progress", "Resolved", "Closed"]), new("resolution", "Resolution", "long")], MembersRaise: true, Kept: true),
        ["changes"] = new("CR", "Change request", [
            new("category", "Category", "pick", true, ["Scope change", "Schedule change", "Budget change", "Resource change", "Land parcel change", "Acquisition strategy change", "Commercial term change", "Regulatory requirement change", "Deliverable change"]),
            new("title", "Title", Required: true), new("reason", "Reason", "long", true), new("justification", "Business justification", "long"), new("activityId", "Activity or milestone to move", "activity"), new("newStart", "New start (not before)", "day"),
            new("newDuration", "New duration in working days", "number", Max: 1000), new("budgetLineId", "Budget line to change", "line"), new("budgetDelta", "Change to its approved budget", "signed"), new("extentDelta", "Change to the target extent", "signed"), new("riskImpact", "Effect on risk", "long")], Kept: true),
        ["deliverables"] = new("DLV", "Deliverable", [
            new("name", "Deliverable", Required: true), new("activityId", "Activity", "activity"), new("parcelId", "Land parcel", "parcel"), new("owner", "Owner", "person", true), new("reviewer", "Reviewer", "person"), new("dueOn", "Due date", "day"),
            new("criteria", "Acceptance criteria", "long"), new("mandatory", "The activity cannot close until this is accepted", "bool")]),
        ["stakeholders"] = new("STK", "Stakeholder", [
            new("name", "Name", Required: true), new("organization", "Organization"), new("role", "Role"), new("interest", "Interest", "pick", Options: Levels), new("influence", "Influence", "pick", Options: Levels),
            new("preference", "Preferred contact", "pick", Options: ["Email", "Phone", "Meeting", "Messaging"]), new("engagement", "Engagement plan", "long")]),
        ["raci"] = new("RACI", "Responsibility", [new("outcome", "Outcome", Required: true), new("responsible", "Responsible", "person", true), new("accountable", "Accountable (one person)", "person", true), new("consulted", "Consulted"), new("informed", "Informed")]),
        ["meetings"] = new("MTG", "Meeting", [new("kind", "Kind", "pick", true, ["Project meeting", "Steering committee", "Site review", "Legal review", "Commercial negotiation"]), new("title", "Title", Required: true), new("on", "Date", "day", true, Today: true), new("attendees", "Attendance", "long"), new("agenda", "Agenda", "long"), new("minutes", "Minutes", "long")], Kept: true),
        ["decisions"] = new("DEC", "Decision", [new("title", "Decision", Required: true), new("on", "Date", "day", true, Today: true), new("by", "Decided by", Required: true), new("detail", "Detail", "long"), new("reference", "Approval or meeting reference"), new("confidential", "Confidential: only those who see the budget may read it", "bool")], Kept: true),
        ["budget"] = new("BUD", "Budget line", [
            new("category", "Head", "pick", true, BudgetCategories), new("name", "Line", Required: true), new("parcelId", "Land parcel", "parcel"), new("original", "Original budget", "money"), new("approved", "Approved budget", "money"),
            new("committed", "Committed, not yet paid", "money"), new("actual", "Actual cost", "money"), new("accrued", "Accrued", "money"), new("toComplete", "Estimate to complete", "money", Optional: true)], Money: true),
        ["allocations"] = new("ALC", "Allocation", [
            new("person", "Person", "person", true), new("workstream", "Workstream", "pick", Options: Workstreams), new("activityId", "Activity", "activity"), new("parcelId", "Land parcel", "parcel"),
            new("percent", "Share of their time (%)", "number", true, Min: 1, Max: 200), new("from", "From", "day", true), new("to", "To", "day", true), new("plannedHours", "Planned effort (hours)", "number", Max: 100000), new("actualHours", "Actual effort (hours)", "number", Max: 100000)]),
        ["leave"] = new("LV", "Leave", [new("person", "Person", "person", true), new("from", "From", "day", true), new("to", "To", "day", true), new("reason", "Reason")]),
        ["profiles"] = new("RES", "Resource", [
            new("person", "Person", "person", true), new("category", "Category", "pick", Options: ["Internal", "External consultant"]), new("department", "Department"), new("designation", "Designation"), new("skill", "Skills"),
            new("location", "Location"), new("reportsTo", "Reports to", "person"), new("capacity", "Working hours a day", "number", Min: 1, Max: 24), new("costRate", "Cost rate per day", "money")], Unique: "person"),
    };

    public record Known(List<string> People, List<string> Parcels, List<string> Activities, List<string> Lines, string Today);

    private static string Text(JsonElement body, string key, int max)
    {
        if (body.ValueKind != JsonValueKind.Object || !body.TryGetProperty(key, out var v)) return "";
        var s = v.ValueKind switch { JsonValueKind.String => v.GetString() ?? "", JsonValueKind.Number => v.GetRawText(), JsonValueKind.True => "true", JsonValueKind.False => "false", _ => "" };
        s = s.Trim();
        return s.Length > max ? s[..max] : s;
    }

    /// <summary>One item of a register from what was sent, or the reason it cannot be saved.</summary>
    public static (JsonObject? Item, string Error) ReadItem(string name, JsonElement body, Known known, bool isNew)
    {
        var item = new JsonObject();
        foreach (var f in Registers[name].Fields)
        {
            var raw = Text(body, f.Name, f.Type == "long" ? 4000 : 200);
            var empty = raw.Length == 0;
            double number = 0;
            bool Num() => double.TryParse(raw, NumberStyles.Float, CultureInfo.InvariantCulture, out number) && double.IsFinite(number);
            switch (f.Type)
            {
                case "day":
                    if (empty && f.Today && isNew) raw = known.Today;
                    if (raw.Length > 0 && !(raw.Length == 10 && DateOnly.TryParseExact(raw, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))) return (null, $"{f.Label}: enter a date");
                    item[f.Name] = raw; break;
                case "pick":
                    if (empty && !f.Required) raw = f.Options![0];
                    if (raw.Length > 0 && !f.Options!.Contains(raw)) return (null, $"{f.Label}: choose from the list");
                    item[f.Name] = raw; break;
                case "person": if (raw.Length > 0 && !known.People.Contains(raw)) return (null, $"{f.Label}: choose a person of the organization"); item[f.Name] = raw; break;
                case "parcel": if (raw.Length > 0 && !known.Parcels.Contains(raw)) return (null, $"{f.Label}: not a parcel of this project"); item[f.Name] = raw; break;
                case "activity": if (raw.Length > 0 && !known.Activities.Contains(raw)) return (null, $"{f.Label}: not an activity of this plan"); item[f.Name] = raw; break;
                case "line": if (raw.Length > 0 && !known.Lines.Contains(raw)) return (null, $"{f.Label}: not a budget line of this plan"); item[f.Name] = raw; break;
                case "score":
                    if (empty) number = 0; else if (!Num() || number != Math.Floor(number)) return (null, $"{f.Label}: a whole number from 1 to 5");
                    if (number < (f.Required ? 1 : 0) || number > 5) return (null, $"{f.Label}: a whole number from 1 to 5");
                    item[f.Name] = (int)number; break;
                case "number":
                    if (!empty && !Num()) return (null, $"{f.Label}: a number from {f.Min} to {f.Max}");
                    if (!empty && (number < f.Min || number > f.Max)) return (null, $"{f.Label}: a number from {f.Min} to {f.Max}");
                    item[f.Name] = number; break;
                case "money":
                    if (empty && f.Optional) { item[f.Name] = ""; break; }
                    if (!empty && (!Num() || number < 0 || number > 1e13)) return (null, $"{f.Label}: an amount in rupees");
                    item[f.Name] = (long)Math.Round(number); break;
                case "signed":
                    if (!empty && (!Num() || Math.Abs(number) > 1e13)) return (null, $"{f.Label}: a number");
                    item[f.Name] = Math.Round(number * 100) / 100; break;
                case "bool": item[f.Name] = raw is "true" or "on"; break;
                default: item[f.Name] = raw; break;
            }
            var value = item[f.Name];
            if (f.Required && (value is null || value.ToString() is "" or "0")) return (null, $"{f.Label} is needed");
        }
        return (item, "");
    }
}
