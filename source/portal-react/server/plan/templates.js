// Ready-made work for a land aggregation plan. A template is only a starting list: once made, each activity is an
// ordinary activity of the plan and is tracked on its own. Changing a template never touches a plan already made.
//
// An entry: [key, name, working days, workstream, { after: [keys], milestone, gate, deliverable }].
// `gate: "legal"` holds the activity until every survey number of its parcel has a clear title opinion.

export const programme = {
  code: "land-aggregation", name: "Land aggregation programme",
  description: "Sixteen stages from initiation to handover. Work on each parcel and survey number is added when they are recorded.",
  groups: [
    ["Project initiation", [["charter", "Approve the project charter", 5, "Land Sourcing"], ["team", "Name the team and workstream owners", 3, "Land Sourcing", { after: ["charter"] }], ["target", "Land target approved", 0, "Land Sourcing", { after: ["team"], milestone: true }]]],
    ["Land sourcing", [["sourcing", "Source land leads in the micro-market", 15, "Land Sourcing", { after: ["target"] }]]],
    ["Land identification", [["identify", "Identify parcels and record owners", 10, "Land Sourcing", { after: ["sourcing"] }], ["identified", "Initial parcel identification completed", 0, "Land Sourcing", { after: ["identify"], milestone: true }]]],
    ["Preliminary site evaluation", [["preliminary", "Preliminary evaluation of the identified land", 7, "Field Inspection", { after: ["identified"] }], ["viable", "Minimum viable land extent identified", 0, "Land Sourcing", { after: ["preliminary"], milestone: true }]]],
    ["Field investigation", [["field", "Programme-level site investigation", 7, "Field Inspection", { after: ["preliminary"], deliverable: "Site visit report" }]]],
    ["Landowner negotiations", [["approach", "Agree the negotiation approach and price band", 5, "Commercial Negotiation", { after: ["pricing"] }]]],
    ["Market intelligence", [["competition", "Competition analysis", 10, "Market Intelligence", { after: ["identified"], deliverable: "Competition analysis" }], ["pricing", "Pricing recommendation approved", 5, "Market Intelligence", { after: ["competition"], deliverable: "Pricing recommendation" }]]],
    ["Technical feasibility", [["feasibility", "Technical feasibility study", 15, "Technical Feasibility", { after: ["field"], deliverable: "Technical feasibility report" }], ["feasible", "Preliminary feasibility approved", 0, "Technical Feasibility", { after: ["feasibility"], milestone: true }]]],
    ["Legal due diligence", [["legalplan", "Agree the legal due diligence scope", 3, "Legal Due Diligence", { after: ["identified"] }]]],
    ["Commercial evaluation", [["commercial", "Commercial evaluation of the aggregation", 7, "Finance and Acquisition", { after: ["pricing", "feasibility"], deliverable: "Commercial proposal" }]]],
    ["Management approval", [["approval", "Management approval to acquire", 5, "Finance and Acquisition", { after: ["commercial"] }]]],
    ["Agreement execution", [["agreements", "All definitive agreements executed", 0, "Finance and Acquisition", { after: ["approval"], milestone: true }]]],
    ["Statutory approvals", [["conversion", "Land conversion and statutory approvals", 45, "Statutory Liaison", { after: ["agreements"] }], ["converted", "Statutory conversion completed", 0, "Statutory Liaison", { after: ["conversion"], milestone: true }]]],
    ["Registration", [["registered", "All registrations completed", 0, "Registration", { after: ["agreements"], milestone: true }]]],
    ["Land consolidation", [["consolidate", "Reconcile survey numbers and consolidate the holding", 10, "Land Consolidation", { after: ["registered"], deliverable: "Land consolidation report" }], ["verified", "Consolidated land legally verified", 0, "Land Consolidation", { after: ["consolidate"], milestone: true }]]],
    ["Final handover", [["handoverreport", "Prepare the handover report", 5, "Handover", { after: ["verified", "converted"], deliverable: "Final handover report" }], ["handover", "Final project handover approved", 0, "Handover", { after: ["handoverreport"], milestone: true }]]],
  ],
};

// Made for each parcel when it is added. `agreement` and `registration` are tied to the programme's milestones.
export const parcelWork = [
  ["inspection", "Site inspection", 3, "Field Inspection", { deliverable: "Site visit report" }],
  ["boundary", "Boundary survey", 5, "Survey and Boundary", { after: ["inspection"], deliverable: "Boundary survey report" }],
  ["negotiation", "Owner negotiation", 15, "Commercial Negotiation", { after: ["inspection"] }],
  ["termsheet", "Term sheet signed", 0, "Commercial Negotiation", { after: ["negotiation"], milestone: true }],
  ["agreement", "Agreement execution", 5, "Finance and Acquisition", { after: ["termsheet"], gate: "legal", deliverable: "Sale agreement" }],
  ["registration", "Registration", 7, "Registration", { after: ["agreement"], deliverable: "Registration document" }],
];

// Made for each survey number when it is added. The title opinion holds back the agreement of its parcel.
export const surveyWork = [
  ["records", "collect revenue records and encumbrance certificate", 5, "Legal Due Diligence"],
  ["opinion", "title opinion", 7, "Legal Due Diligence", { after: ["records"], deliverable: "Legal opinion" }],
];

export const templates = [programme];
