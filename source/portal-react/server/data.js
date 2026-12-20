// Mock data. Everything here is fictitious and held in memory: restarting the API restores it.

const property = (id, name, type, address, owner, survey, area, status, risk, stage, docs, village, taluk, district, sro, pin) =>
  ({ id, name, type, address, owner, survey, area, status, risk, stage, docs, village, taluk, district, sro, pin });

export function seed() {
  return {
    properties: [
      property("PROP-2026-00245", "Gokul Nagar Residence", "Residential · Independent house", "Gokul Nagar 4th Street, Rajakilpakkam, Chennai, Tamil Nadu", "Dhamotharan Gurusamy", "42/3A", "1,380 sq.ft built-up · 730 sq.ft UDS", "Verification in progress", "Moderate", "Legal review", "12 / 15", "Rajakilpakkam", "Tambaram", "Chengalpattu", "Tambaram", "600073"),
      property("PROP-2026-00244", "Lakeview Commercial", "Commercial · Office", "Old Mahabalipuram Road, Chennai, Tamil Nadu", "Meridian Estates Pvt Ltd", "118/2B", "4,800 sq.ft", "Documents pending", "Needs review", "Document collection", "8 / 14", "Perungudi", "Sholinganallur", "Chennai", "Neelankarai", "600096"),
      property("PROP-2026-00243", "Greenfield Parcel", "Vacant land · Residential plot", "Maraimalai Nagar, Chengalpattu, Tamil Nadu", "Arun Kumar", "76/1A", "2,400 sq.ft", "Verified", "Low", "Completed", "16 / 16", "Maraimalai Nagar", "Chengalpattu", "Chengalpattu", "Guduvanchery", "603209"),
      property("PROP-2026-00242", "Orchid Apartments", "Residential · Apartment", "Tambaram, Chennai, Tamil Nadu", "Orchid Homes LLP", "55/8", "1,050 sq.ft UDS", "Valuation scheduled", "Moderate", "Valuation", "13 / 15", "Tambaram", "Tambaram", "Chengalpattu", "Tambaram", "600045"),
    ],
    requests: [
      { id: "REQ-0086", propertyId: "PROP-2026-00245", service: "Legal due diligence", assignee: "R. Srinivasan", requestedOn: "14 Dec 2026", dueOn: "18 Dec 2026", status: "In progress" },
      { id: "REQ-0085", propertyId: "PROP-2026-00244", service: "Document collection", assignee: "Operations Team", requestedOn: "12 Dec 2026", dueOn: "16 Dec 2026", status: "Pending" },
      { id: "REQ-0084", propertyId: "PROP-2026-00243", service: "Property valuation", assignee: "K. Balaji", requestedOn: "04 Dec 2026", dueOn: "10 Dec 2026", status: "Completed" },
    ],
    partners: [
      { id: "ORG-0126", name: "Northstar Bank", segment: "Bank", contact: "Chennai branch desk", users: 18, status: "Active" },
      { id: "ORG-0125", name: "Srinivasan Legal Associates", segment: "Advocate", contact: "R. Srinivasan", users: 6, status: "Active" },
      { id: "ORG-0124", name: "Prime Valuation Services", segment: "Valuer", contact: "K. Balaji", users: 12, status: "Onboarding" },
      { id: "ORG-0123", name: "Meridian Estates Pvt Ltd", segment: "Customer", contact: "Operations desk", users: 4, status: "Active" },
    ],
    serviceRequests: [
      { id: "DOC-2026-0018", propertyId: "PROP-2026-00245", service: "Patta transfer / name transfer", assignee: "Revenue service coordinator", stage: "Document collection", nextAction: "Upload latest patta & registered deed", status: "Awaiting documents" },
      { id: "DOC-2026-0017", propertyId: "PROP-2026-00244", service: "Sale deed / conveyance deed", assignee: "Advocate / deed writer pending", stage: "Initial review", nextAction: "Confirm parties and consideration", status: "In progress" },
      { id: "DOC-2026-0016", propertyId: "PROP-2026-00243", service: "Encumbrance certificate retrieval", assignee: "Operations team", stage: "Completed", nextAction: "Download result", status: "Completed" },
    ],
    admin: {
      users: [
        { name: "Dhamotharan", role: "Administrator", access: "All modules", status: "Active" },
        { name: "R. Srinivasan", role: "Advocate", access: "Legal review", status: "Active" },
        { name: "K. Balaji", role: "Valuer", access: "Valuation", status: "Active" },
        { name: "M. Priya", role: "Operations", access: "Documents and tasks", status: "Invited" },
      ],
      integrations: [["Document storage", "Not connected"], ["OCR and extraction", "Not connected"], ["Map provider", "Not connected"], ["Identity provider", "Not connected"], ["Payment gateway", "Not connected"]],
      templates: ["Legal due diligence", "Property valuation", "Encumbrance review", "Document collection"],
    },
  };
}

// Detail for each property workspace tab. The findings are one sample template;
// identifiers (owner, survey number, village and so on) come from the property itself.
export const tabs = {
  overview: p => ({
    facts: [["Property ID", p.id], ["Property name", p.name], ["Property type", p.type], ["Registered owner", p.owner], ["Survey number", p.survey], ["Sub-division", p.subdivision ?? ""], ["Plot number", p.plot ?? ""], ["Flat number", p.flat ?? ""], ["Building", p.building ?? ""], ["Door number", p.door ?? ""], ["Land extent", p.area], ["Address", p.address], ["Registration jurisdiction", `${p.sro} Sub-Registrar Office`], ["District", p.district], ["Taluk", p.taluk], ["Village", p.village], ["PIN code", p.pin]],
    readiness: { legal: "In progress", valuation: "Not finalized", updated: "14 Dec 2026 · 10:42 AM", completeness: 80 },
    actions: [["Obtain missing parent deed link", "Document collection", "High"], ["Complete EC transaction review", "Encumbrance", "High"], ["Confirm survey extent against FMB", "GIS & Survey", "Medium"], ["Schedule site valuation inspection", "Valuation", "Medium"]],
    milestones: [["Property registered", "Registry profile created", "12 Dec 2026"], ["Documents received", "12 documents indexed", "13 Dec 2026"], ["Legal review assigned", "R. Srinivasan · Advocate", "14 Dec 2026"], ["Valuation pending", "Awaiting inspection allocation", "Pending"]],
  }),
  ownership: p => ({
    owners: [[p.owner, "Registered owner", "As per deed", "Sale Deed · 2012", "Review"], ["Other co-owners", "Undivided land interests", "As per registered deeds", "Parent deeds", "To verify"]],
    chain: [["Current conveyance", "Sale deed in current owner's name", "2012 · Source document required"], ["Prior conveyance", "Parent deed / previous transfer", "Before 2012 · Verify"], ["Earlier title", "Historical root of title", "Lookback period to be established"]],
    register: [["Sale Deed – 2012", "Conveyance", "2012 · Details to extract", "Seller → Current owner", "Indexed"], ["Parent Deed", "Prior conveyance", "Date / document no. pending", "Previous owners", "Missing link"], ["Settlement / Partition", "If applicable", "Not yet provided", "Family / co-owners", "Not assessed"], ["Legal heir / release", "If applicable", "Not yet provided", "Heirs / releasors", "Not assessed"]],
    findings: ["Confirm continuous chain of title for the required lookback period.", "Verify legal capacity and identity of each transferor.", "Reconcile undivided share with parent land and other units.", "Check whether any release, partition, settlement or inheritance instrument affects title."],
  }),
  documents: () => ({
    stats: [["Documents received", "12", "Across this property", "▤"], ["Verified", "7", "Reviewer approved", "✓"], ["AI extraction pending", "2", "OCR / metadata review", "✧"], ["Missing / requested", "3", "Checklist gaps", "⚠"]],
    documents: [["Sale Deed – 2012", "Title deed", "2012", "18", "Extracted", "Verified"], ["Encumbrance Certificate", "Encumbrance", "2012–2026", "6", "Processing", "In review"], ["Parent Deed", "Title deed", "1998", "14", "Extracted", "Needs review"], ["Patta Extract", "Revenue", "2025", "2", "Extracted", "Verified"], ["FMB Sketch", "Survey", "—", "1", "Not started", "Requested"], ["Building Approval", "Planning", "—", "4", "Extracted", "Pending"], ["Property Tax Receipt", "Tax", "2026", "1", "Extracted", "Verified"]],
    quality: [["OCR text searchable", "Complete"], ["Page sequence complete", "Complete"], ["Image clarity checked", "Pending"], ["Metadata reviewed", "Pending"], ["Version history retained", "Pending"], ["Source authenticity reviewed", "Pending"]],
  }),
  encumbrance: p => ({
    stats: [["EC coverage", "2012–2026", "Requested lookback period", "▤"], ["Entries detected", "4", "Illustrative extraction", "↔"], ["Mortgage entries", "1", "Requires instrument review", "⚠"], ["Unresolved matches", "2", "Reconciliation required", "◷"]],
    facts: [["EC period", "01 Jan 2012 – 14 Dec 2026"], ["EC reference", "Pending extraction"], ["Sub-Registrar Office", p.sro], ["Property identifiers", `Survey ${p.survey} · verify`], ["Search scope", "Registered transactions in selected period"], ["Review status", "Preliminary extraction · not certified"]],
    entries: [["2012", "Sale deed · No. pending", "Sale", "Seller → Current owner", "As per deed", "Match deed"], ["2016", "Mortgage entry · pending", "Mortgage", "Borrower → Lender", "Not extracted", "Investigate"], ["2020", "Release · pending", "Release", "Lender → Owner", "Not extracted", "Check linkage"], ["2024", "Other entry · unclassified", "Unknown", "Parties to verify", "Not extracted", "Unclassified"]],
    checks: ["EC owner names against title deeds", "Survey and subdivision references", "Mortgage and release linkage", "Document number and SRO validation", "Search period continuity"],
  }),
  legal: () => ({
    stats: [["Legal review stage", "Title review", "Advocate assigned", "§"], ["Checklist items", "8", "3 reviewed · 5 pending", "✓"], ["Open observations", "3", "2 high priority", "⚠"], ["Opinion status", "Draft pending", "Not approved", "▤"]],
    checklist: ["Identity and KYC of owner", "Current title deed verification", "Parent deed chain / lookback", "EC and encumbrance analysis", "Patta / revenue record consistency", "FMB / survey extent verification", "Planning and building approvals", "Litigation, acquisition and restriction searches"].map((x, i) => [x, i < 3 ? "Reviewed" : "Pending"]),
    assignment: [["Advocate", "R. Srinivasan"], ["Firm", "Srinivasan Legal Associates"], ["Assigned on", "14 Dec 2026"], ["Target date", "18 Dec 2026"], ["Review scope", "Title, EC, revenue records"], ["Approval authority", "Senior legal reviewer"]],
    observations: [["L-001", "Parent deed chain link to be produced", "High", "Parent deed missing", "Customer", "Open"], ["L-002", "EC mortgage entry requires release linkage", "High", "EC entry 2016", "Advocate", "Under review"], ["L-003", "Survey extent to be reconciled with FMB", "Medium", "Sale deed / FMB", "Surveyor", "Open"]],
    opinion: ["Property description and instructions", "Documents examined and search period", "Title flow and ownership findings", "Encumbrance and litigation findings", "Qualifications, requisitions and limitations", "Advocate conclusion and signature"].map((x, i) => [x, i < 2 ? "Drafted" : "Not started"]),
  }),
  valuation: p => ({
    stats: [["Valuation purpose", "Mortgage", "Bank / lender use", "▥"], ["Inspection status", "Pending", "Site visit not completed", "◷"], ["Valuer", "K. Balaji", "Assignment proposed", "♙"], ["Report status", "Not issued", "Awaiting assessment", "▤"]],
    measurements: [["Extent", p.area], ["Property type", p.type], ["Building age", "To be confirmed"], ["Road width", "Site verification"], ["Parking", "To be confirmed"], ["Approval status", "CMDA / DTCP documents to review"]],
    assignment: [["Valuer", "K. Balaji"], ["Valuation type", "Market / mortgage"], ["Inspection date", "To be scheduled"], ["Report due date", "To be confirmed"], ["Lender reference", "Not linked"], ["Methodology", "Comparable market + cost approach"]],
    worksheet: [["Land value", "Comparable sales", "Pending", "Pending", "Market comparables"], ["Building replacement cost", "Built-up area × rate", "Pending", "Pending", "Measurement and specification"], ["Depreciation", "Age and condition", "Pending", "Pending", "Inspection findings"], ["Other improvements", "As applicable", "Pending", "Pending", "Site photographs"], ["Market value", "Valuer's conclusion", "—", "Pending", "Signed valuation report"], ["Realizable / distress value", "Lender methodology", "—", "Pending", "Valuer approval"]],
    comparables: ["A", "B", "C"].map(c => [`Comparable ${c}`, "Nearby locality", "Residential", "Pending", "Pending", "Pending"]),
  }),
  gis: p => ({
    survey: [["Survey number", p.survey], ["Subdivision", "To be extracted from records"], ["Village", p.village], ["Taluk", p.taluk], ["District", p.district], ["FMB reference", "Not uploaded"], ["Latitude / Longitude", "Awaiting geocoding"], ["Parcel geometry", "Not mapped"]],
    boundaries: ["North", "South", "East", "West"].map(d => [d, "Pending deed extraction", "Pending survey", "Not assessed"]),
    layers: ["FMB sketch overlay", "Revenue parcel boundary", "Road access and width", "Water body proximity", "Master plan / zoning", "Flood / CRZ / restriction overlays"],
  }),
  risk: () => ({
    score: 68,
    dimensions: [["Title continuity", 78], ["Encumbrance", 55], ["Document completeness", 70], ["Survey consistency", 60], ["Planning compliance", 85], ["Litigation exposure", 90]],
    register: [["R-001", "Parent deed link not established", "High", "Legal team", "Open"], ["R-002", "EC entry needs mortgage release confirmation", "High", "Advocate", "Review"], ["R-003", "Survey extent comparison pending", "Medium", "Surveyor", "Open"], ["R-004", "Approval documents incomplete", "Medium", "Customer", "Requested"]],
    treatment: ["Assign responsible reviewer", "Attach supporting evidence", "Record mitigation / clarification", "Independent reviewer validation", "Close finding with audit trail"],
  }),
  litigation: () => ({
    stats: [["Cases identified", "Not assessed", "Search not connected", "⚖"], ["Court orders", "0 linked", "No source uploaded", "▤"], ["Next hearing", "—", "Not available", "◷"], ["Legal review", "Required", "Search scope to approve", "§"]],
    cases: [["No verified case linked", "—", "—", "—", "—", "Not assessed"]],
    scope: ["Owner / party name search", "Property address and survey references", "Relevant court jurisdictions", "Case status and order review", "Attachment / stay order review"],
    repository: ["Plaint / petition", "Written statement", "Interim applications", "Court orders", "Final judgment / decree", "Appeal / execution proceedings"],
  }),
  approvals: () => ({
    approvals: [["Layout / planning approval", "CMDA / DTCP", "To be extracted", "—", "—", "Document required"], ["Building plan approval", "Local planning authority", "To be extracted", "—", "—", "Document required"], ["RERA registration", "TNRERA · if applicable", "Applicability check", "—", "—", "To assess"], ["Completion certificate", "Competent authority", "Not provided", "—", "—", "Missing"], ["Occupancy certificate", "Competent authority", "Not provided", "—", "—", "Missing"], ["Property tax assessment", "Local body", "To be extracted", "—", "Current year", "Review"]],
    observations: ["Approved plan versus existing construction", "Floor / unit configuration consistency", "Land use and zoning", "Setback and FSI / FAR compliance", "Tax assessment and dues"],
  }),
  transactions: () => ({
    stats: [["Known transfer events", "2", "Illustrative title history", "↔"], ["Current transaction", "None", "No sale workflow open", "▤"], ["Registration status", "Historical", "Current deed indexed", "✓"], ["Transfer review", "Pending", "Chain validation required", "◷"]],
    history: [["2012", "Sale deed", "Details to extract", "Previous owner", "Current owner", "As per deed", "Indexed"], ["Before 2012", "Parent conveyance", "Details pending", "Historical owner", "Previous owner", "Not extracted", "Needs review"]],
    workspace: ["Buyer / seller KYC", "Agreement and sale deed draft", "Advance and consideration tracking", "Loan closure / encumbrance clearance", "Registration appointment", "Post-registration ownership update"],
  }),
  activity: () => ({
    events: [["Property record created", "Registry entry established", "12 Dec 2026 · System"], ["Sale deed uploaded", "18 pages · Document repository", "12 Dec 2026 · Operations user"], ["Patta extract uploaded", "2 pages · OCR completed", "13 Dec 2026 · Operations user"], ["EC uploaded", "6 pages · Extraction processing", "13 Dec 2026 · Operations user"], ["Legal verification assigned", "R. Srinivasan · Title review", "14 Dec 2026 · Admin"], ["Risk observation created", "Parent deed link not established", "14 Dec 2026 · Legal reviewer"]],
  }),
};

export const pattaServices = [
  ["Patta application / new patta assistance", "New application"],
  ["Patta transfer / name transfer", "Ownership transfer"],
  ["Joint patta to individual patta assistance", "Joint ownership changes"],
  ["Subdivision / separate patta request", "Survey subdivision"],
  ["Patta correction / rectification support", "Name / extent / classification correction"],
  ["Patta status and document retrieval assistance", "Application tracking"],
];
export const deedServices = ["Sale deed / conveyance deed", "Agreement of sale", "Settlement deed / gift deed", "Partition deed", "Release deed / relinquishment", "Mortgage deed / loan document", "Lease deed / rental agreement", "Power of attorney", "Rectification deed", "Cancellation deed"];
export const serviceTypes = [...pattaServices.map(s => s[0]), ...deedServices, "Comprehensive Property Report", "Legal Due Diligence Report", "Valuation Report"];

const reportTypes = [
  ["Comprehensive Property Report", "Property profile, ownership, title chain, EC, approvals, valuation and risk summary", "Ready for review", "Generate report"],
  ["Legal Due Diligence Report", "Title flow, document examination, EC findings, legal observations and advocate opinion", "Legal sign-off pending", "Preview report"],
  ["Property Valuation Report", "Land/building calculation, comparables, inspection, photographs and valuer conclusion", "Valuation pending", "Open valuation"],
  ["Encumbrance & Document Report", "EC coverage, transaction entries, document index and discrepancies", "Ready for review", "Generate report"],
  ["Property Verification Certificate", "Defined checks completed, exclusions, source references and approval status", "Approval required", "Prepare certificate"],
];

// Reports & Services tab. `hasEvidence` is false for a newly registered property.
export function reportsAndServices(p, db, hasEvidence) {
  const vault = hasEvidence ? [
    ["Property Intelligence Report", "v1.0", "Awaiting approval", "—", "Draft"],
    ["Legal Due Diligence Report", "v0.3", "Advocate review pending", "—", "Draft"],
    ["Registered Sale Deed – source", "Original scan", "Source document", "2012", "Archived"],
  ] : [];
  // The demo property shows the same sample requests as the HTML wireframe (report-center lists 0017 and 0016 under other properties).
  const sample = p.id === "PROP-2026-00245";
  const requests = db.serviceRequests.filter(r => r.propertyId === p.id || (sample && ["DOC-2026-0017", "DOC-2026-0016"].includes(r.id)));
  const own = db.serviceRequests.filter(r => r.propertyId === p.id);
  const drafting = ["Confirm instrument type and transaction purpose", "Verify identity and capacity of all parties", "Validate property schedule against title documents", "Confirm survey number, boundaries, extent and UDS", "Check consideration, payment terms and possession", "Review stamp duty and registration fee estimate", "Professional review and customer approval", "Execution, registration and final scan upload"];
  return {
    // Counted from the records below, except the demo property, which keeps the figures from the wireframe.
    stats: [
      ["Finalized reports", sample ? 2 : vault.filter(v => v[4] === "Issued").length, "Available for issue", "▤"],
      ["Draft reports", sample ? 1 : vault.filter(v => v[4] === "Draft").length, "Awaiting reviewer approval", "✎"],
      // The wireframe starts at 2; requests raised in the portal add to it.
      ["Service requests", sample ? own.length + 1 : own.length, "Patta / deed preparation", "§"],
      ["Pending customer inputs", own.filter(r => r.status === "Awaiting documents").length, "Required to proceed", "◷"],
    ],
    reportTypes: reportTypes.map(([type, includes, readiness, action]) => [type, includes, hasEvidence ? readiness : "Data required", action]),
    pattaServices,
    deedServices,
    // The document each deed service drafts, in the same order.
    deedTypes: ["sale-deed", "sale-agreement", "gift-deed", "partition-deed", "release-deed", "mortgage-deed", "lease-deed", "power-of-attorney", "rectification-deed", "cancellation-deed"],
    requests,
    checklist: drafting.map((x, i) => [x, hasEvidence && i < 3 ? "In progress" : "Pending"]),
    vault,
  };
}
tabs["reports-services"] = (p, db) => reportsAndServices(p, db, true);

// A newly registered property has no evidence yet, so its tabs start empty.
export const emptyTab = (tab, p, db) => {
  if (tab === "reports-services") return reportsAndServices(p, db, false);
  const data = tabs[tab](p);
  if (tab === "overview") return { ...data, readiness: { legal: "Not started", valuation: "Not started", updated: "Just registered", completeness: 0 }, actions: [], milestones: [["Property registered", "Registry profile created", "Today"]] };
  if (tab === "gis") return data;
  return { empty: true };
};
