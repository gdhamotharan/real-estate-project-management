// The registers of a plan: what each holds. The API reads a saved item by these fields and the pages draw their
// forms and tables from them, so the two cannot drift apart.
// Field types: text, long, day, pick, person, score (1 to 5), number, money, signed (money that may be negative),
// extent, signedExtent, parcel, activity, line (a budget line), bool.
import { budgetCategories } from "./measures.js";

export const riskCategories = ["Land title risk", "Ownership dispute", "Litigation", "Encroachment", "Boundary mismatch", "Landowner withdrawal", "Commercial negotiation failure", "Acquisition delay", "Funding risk", "Regulatory restriction", "Environmental restriction", "Lake buffer", "HT line", "Road access", "Zoning restrictions", "Government acquisition", "Documentation gaps", "Project scheduling", "Resource shortage", "Market risk", "Reputational risk"];
export const changeCategories = ["Scope change", "Schedule change", "Budget change", "Resource change", "Land parcel change", "Acquisition strategy change", "Commercial term change", "Regulatory requirement change", "Deliverable change"];
export const deliverableNames = ["Site visit report", "Boundary survey report", "Landowner list", "Survey-number reconciliation", "Encumbrance certificate", "Legal opinion", "Title verification report", "Technical feasibility report", "Competition analysis", "Pricing recommendation", "Commercial proposal", "Term sheet", "Sale agreement", "Registration document", "Land consolidation report", "Final handover report"];
export const meetingKinds = ["Project meeting", "Steering committee", "Site review", "Legal review", "Commercial negotiation"];
export const workstreams = ["Land Sourcing", "Field Inspection", "Survey and Boundary", "Legal Due Diligence", "Technical Feasibility", "Market Intelligence", "Commercial Negotiation", "Finance and Acquisition", "Statutory Liaison", "Registration", "Land Consolidation", "Handover"];
const levels = ["Low", "Medium", "High"];

const f = (name, label, type = "text", more = {}) => ({ name, label, type, ...more });
export const registers = {
  risks: {
    prefix: "RSK", label: "Risk", open: "members", never: "removed",
    fields: [
      f("title", "Title", "text", { required: true, list: true }), f("category", "Category", "pick", { options: riskCategories, required: true, list: true }),
      f("description", "Description", "long"), f("parcelId", "Land parcel", "parcel", { list: true }), f("surveyNumber", "Survey number"),
      f("owner", "Risk owner", "person", { required: true, list: true }), f("identifiedOn", "Identified on", "day", { today: true }),
      f("probability", "Probability (1 to 5)", "score", { required: true }), f("impact", "Impact (1 to 5)", "score", { required: true }),
      f("mitigation", "Mitigation", "long"), f("contingency", "Contingency plan", "long"),
      f("residualProbability", "Probability after mitigation", "score"), f("residualImpact", "Impact after mitigation", "score"),
      f("targetOn", "Target resolution date", "day", { list: true }), f("status", "Status", "pick", { options: ["Open", "Mitigating", "Accepted", "Closed"], list: true }),
      f("evidence", "Evidence of resolution", "long"),
    ],
  },
  issues: {
    prefix: "ISS", label: "Issue", open: "members", never: "removed",
    fields: [
      f("kind", "Kind", "pick", { options: ["Issue", "Query"], list: true }), f("title", "Title", "text", { required: true, list: true }),
      f("description", "Impact", "long"), f("rootCause", "Root cause", "long"),
      f("severity", "Severity", "pick", { options: ["Low", "Medium", "High", "Critical"], required: true, list: true }), f("priority", "Priority", "pick", { options: levels }),
      f("owner", "Owner", "person", { required: true, list: true }), f("activityId", "Activity", "activity"), f("parcelId", "Land parcel", "parcel"),
      f("targetOn", "Target resolution date", "day", { list: true }), f("plan", "Resolution plan", "long"),
      f("responder", "Who must answer (a query)"), f("sentOn", "Query sent on", "day"), f("answeredOn", "Answer received on", "day"),
      f("status", "Status", "pick", { options: ["Open", "In progress", "Resolved", "Closed"], list: true }), f("resolution", "Resolution", "long"),
    ],
  },
  changes: {
    prefix: "CR", label: "Change request", never: "removed", workflow: true,
    fields: [
      f("category", "Category", "pick", { options: changeCategories, required: true, list: true }), f("title", "Title", "text", { required: true, list: true }),
      f("reason", "Reason", "long", { required: true }), f("justification", "Business justification", "long"),
      f("activityId", "Activity or milestone to move", "activity"), f("newStart", "New start (not before)", "day"), f("newDuration", "New duration in working days", "number", { min: 0, max: 1000 }),
      f("budgetLineId", "Budget line to change", "line", { money: true }), f("budgetDelta", "Change to its approved budget", "signed", { money: true }),
      f("extentDelta", "Change to the target extent", "signedExtent"), f("riskImpact", "Effect on risk", "long"),
    ],
  },
  deliverables: {
    prefix: "DLV", label: "Deliverable", workflow: true,
    fields: [
      f("name", "Deliverable", "text", { required: true, list: true, suggestions: deliverableNames }), f("activityId", "Activity", "activity", { list: true }), f("parcelId", "Land parcel", "parcel"),
      f("owner", "Owner", "person", { required: true, list: true }), f("reviewer", "Reviewer", "person"), f("dueOn", "Due date", "day", { list: true }),
      f("criteria", "Acceptance criteria", "long"), f("mandatory", "The activity cannot close until this is accepted", "bool"),
    ],
  },
  stakeholders: {
    prefix: "STK", label: "Stakeholder",
    fields: [
      f("name", "Name", "text", { required: true, list: true }), f("organization", "Organization", "text", { list: true }), f("role", "Role", "text", { list: true }),
      f("interest", "Interest", "pick", { options: levels, list: true }), f("influence", "Influence", "pick", { options: levels, list: true }),
      f("preference", "Preferred contact", "pick", { options: ["Email", "Phone", "Meeting", "Messaging"] }), f("engagement", "Engagement plan", "long"),
    ],
  },
  raci: {
    prefix: "RACI", label: "Responsibility",
    fields: [
      f("outcome", "Outcome", "text", { required: true, list: true }), f("responsible", "Responsible", "person", { required: true, list: true }),
      f("accountable", "Accountable (one person)", "person", { required: true, list: true }), f("consulted", "Consulted", "text", { list: true }), f("informed", "Informed", "text", { list: true }),
    ],
  },
  meetings: {
    prefix: "MTG", label: "Meeting", never: "removed",
    fields: [
      f("kind", "Kind", "pick", { options: meetingKinds, required: true, list: true }), f("title", "Title", "text", { required: true, list: true }), f("on", "Date", "day", { required: true, list: true, today: true }),
      f("attendees", "Attendance", "long"), f("agenda", "Agenda", "long"), f("minutes", "Minutes", "long"),
    ],
  },
  decisions: {
    prefix: "DEC", label: "Decision", never: "removed",
    fields: [
      f("title", "Decision", "text", { required: true, list: true }), f("on", "Date", "day", { required: true, list: true, today: true }), f("by", "Decided by", "text", { required: true, list: true }),
      f("detail", "Detail", "long"), f("reference", "Approval or meeting reference", "text", { list: true }), f("confidential", "Confidential: only those who see the budget may read it", "bool"),
    ],
  },
  budget: {
    prefix: "BUD", label: "Budget line", money: true,
    fields: [
      f("category", "Head", "pick", { options: budgetCategories, required: true, list: true }), f("name", "Line", "text", { required: true, list: true }), f("parcelId", "Land parcel", "parcel"),
      f("original", "Original budget", "money"), f("approved", "Approved budget", "money"), f("committed", "Committed, not yet paid", "money"),
      f("actual", "Actual cost", "money"), f("accrued", "Accrued", "money"), f("toComplete", "Estimate to complete", "money", { optional: true }),
    ],
  },
  allocations: {
    prefix: "ALC", label: "Allocation",
    fields: [
      f("person", "Person", "person", { required: true, list: true }), f("workstream", "Workstream", "pick", { options: workstreams, list: true }), f("activityId", "Activity", "activity"), f("parcelId", "Land parcel", "parcel"),
      f("percent", "Share of their time (%)", "number", { required: true, min: 1, max: 200, list: true }), f("from", "From", "day", { required: true, list: true }), f("to", "To", "day", { required: true, list: true }),
      f("plannedHours", "Planned effort (hours)", "number", { min: 0, max: 100000 }), f("actualHours", "Actual effort (hours)", "number", { min: 0, max: 100000 }),
    ],
  },
  leave: {
    prefix: "LV", label: "Leave",
    fields: [f("person", "Person", "person", { required: true, list: true }), f("from", "From", "day", { required: true, list: true }), f("to", "To", "day", { required: true, list: true }), f("reason", "Reason", "text", { list: true })],
  },
  profiles: {
    prefix: "RES", label: "Resource", unique: "person",
    fields: [
      f("person", "Person", "person", { required: true, list: true }), f("category", "Category", "pick", { options: ["Internal", "External consultant"], list: true }),
      f("department", "Department", "text", { list: true }), f("designation", "Designation", "text", { list: true }), f("skill", "Skills", "text", { list: true }),
      f("location", "Location"), f("reportsTo", "Reports to", "person"), f("capacity", "Working hours a day", "number", { min: 1, max: 24 }), f("costRate", "Cost rate per day", "money", { money: true }),
    ],
  },
};

// Reads one item of a register from what was sent. `known`: { people, parcels, activities, lines, today }.
export function readItem(name, body, known) {
  const item = {};
  const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  for (const field of registers[name].fields) {
    const raw = body?.[field.name], empty = raw === undefined || raw === null || raw === "";
    let value;
    switch (field.type) {
      case "long": value = text(raw, 4000); break;
      case "day": value = empty ? (field.today && !body?.id ? known.today : "") : text(raw, 10); if (value && !/^\d{4}-\d\d-\d\d$/.test(value)) return { error: `${field.label}: enter a date` }; break;
      case "pick": value = empty ? (field.required ? "" : field.options[0]) : text(raw, 100); if (value && !field.options.includes(value)) return { error: `${field.label}: choose from the list` }; break;
      case "person": value = text(raw, 100); if (value && !known.people.includes(value)) return { error: `${field.label}: choose a person of the organization` }; break;
      case "parcel": value = text(raw, 40); if (value && !known.parcels.includes(value)) return { error: `${field.label}: not a parcel of this project` }; break;
      case "activity": value = text(raw, 40); if (value && !known.activities.includes(value)) return { error: `${field.label}: not an activity of this plan` }; break;
      case "line": value = text(raw, 40); if (value && !known.lines.includes(value)) return { error: `${field.label}: not a budget line of this plan` }; break;
      case "score": value = empty ? 0 : Number(raw); if (!Number.isInteger(value) || value < (field.required ? 1 : 0) || value > 5) return { error: `${field.label}: a whole number from 1 to 5` }; break;
      case "number": value = empty ? 0 : Number(raw); if (!Number.isFinite(value) || value < (empty ? 0 : field.min ?? 0) || value > (field.max ?? 1e9)) return { error: `${field.label}: a number from ${field.min ?? 0} to ${field.max ?? 1e9}` }; break;
      case "money": if (empty && field.optional) { value = ""; break; } value = empty ? 0 : Number(raw); if (!Number.isFinite(value) || value < 0 || value > 1e13) return { error: `${field.label}: an amount in rupees` }; value = Math.round(value); break;
      case "signed": case "signedExtent": value = empty ? 0 : Number(raw); if (!Number.isFinite(value) || Math.abs(value) > 1e13) return { error: `${field.label}: a number` }; value = Math.round(value * 100) / 100; break;
      case "extent": value = empty ? 0 : Number(raw); if (!Number.isFinite(value) || value < 0) return { error: `${field.label}: an extent` }; break;
      case "bool": value = raw === true || raw === "true" || raw === "on"; break;
      default: value = text(raw, 200);
    }
    if (field.required && (value === "" || value === 0)) return { error: `${field.label} is needed` };
    item[field.name] = value;
  }
  return { item };
}
