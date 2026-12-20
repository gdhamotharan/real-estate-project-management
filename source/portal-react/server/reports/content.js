// Builds report sections from the records held for one property. Nothing is invented:
// anything without a record is printed as not provided or not verified.
import { tabs } from "../data.js";

const NONE = "Not provided";
const value = v => (String(v ?? "").trim() ? v : NONE);
const facts = items => ({ type: "facts", items: items.map(([k, v]) => [k, value(v)]) });
const table = (headers, rows, empty = NONE) => (rows.length ? { type: "table", headers, rows } : text(`${empty}.`));
const list = (items, empty) => (items.length ? { type: "list", items } : text(empty));
const text = t => ({ type: "text", text: t });

// The workspace records. A newly registered property has none yet.
export function records(p, seeded) {
  if (!seeded) return null;
  return Object.fromEntries(["overview", "ownership", "documents", "encumbrance", "legal", "valuation", "gis", "risk", "litigation", "approvals"].map(k => [k, tabs[k](p)]));
}

export const sourceNames = data => (data ? data.documents.documents.map(d => d[0]) : []);

const openItems = data => (!data ? [] : [
  ...data.legal.observations.filter(o => o[5] !== "Closed").map(o => `${o[0]} (${o[2]}): ${o[1]} – ${o[5]}`),
  ...data.risk.register.filter(r => r[4] !== "Closed").map(r => `${r[0]} (${r[2]}): ${r[1]} – ${r[4]}`),
  ...missing(data).map(m => `${m[0]}, document register: ${m[1]}`),
]);
const missing = data => [
  ...data.documents.documents.filter(d => ["Requested", "Needs review", "Pending"].includes(d[5])).map(d => [d[0], d[5]]),
  ...data.ownership.register.filter(d => d[4] === "Missing link").map(d => [`${d[0]} (title chain)`, d[4]]),
];

function verification(data) {
  const docs = data?.documents.documents ?? [];
  const verified = docs.filter(d => d[5] === "Verified").length;
  return [
    ["Ownership verification", data ? "Not verified: title chain under review" : "Not verified"],
    ["Document verification", data ? `${verified} of ${docs.length} listed documents marked verified` : "Not verified"],
    ["Encumbrance verification", data ? "Not verified: preliminary extraction only" : "Not verified"],
    ["Legal review", data ? data.overview.readiness.legal : "Not started"],
  ];
}

const builders = {
  identification: (p) => [facts([["Property ID", p.id], ["Property name", p.name], ["Property type", p.type], ["Address", p.address], ["Survey number", p.survey], ["Land extent", p.area], ["Village", p.village], ["Taluk", p.taluk], ["District", p.district], ["Sub-Registrar Office", p.sro], ["PIN code", p.pin]])],
  ownership: (p, d) => [facts([["Registered owner", p.owner]]), table(["Owner / Party", "Ownership type", "Share", "Evidence", "Verification"], d?.ownership.owners ?? [])],
  ownershipCheck: (p, d) => [facts([["Registered owner", p.owner], ["Ownership verification", "Not verified"]]), table(["Owner / Party", "Ownership type", "Share", "Evidence", "Verification"], d?.ownership.owners ?? [])],
  titleChain: (p, d) => [table(["Link", "Instrument", "Period and status"], d?.ownership.chain ?? [])],
  parentDocs: (p, d) => [table(["Document", "Instrument type", "Execution / registration", "Parties", "Review result"], d?.ownership.register.filter(r => r[0].startsWith("Parent")) ?? [])],
  saleDeed: (p, d) => [table(["Document", "Instrument type", "Execution / registration", "Parties", "Review result"], d?.ownership.register.filter(r => r[0].startsWith("Sale")) ?? [])],
  documents: (p, d) => [table(["Document", "Category", "Date", "Pages", "Extraction", "Review status"], d?.documents.documents ?? [])],
  encumbrance: (p, d) => [...builders.ecPeriod(p, d), ...builders.transactions(p, d)],
  ecPeriod: (p, d) => [d ? facts(d.encumbrance.facts) : text("Not provided. No encumbrance certificate is recorded.")],
  transactions: (p, d) => [table(["Date", "Document / Entry", "Type", "Executant → Claimant", "Consideration", "Review"], d?.encumbrance.entries ?? [])],
  mortgages: (p, d) => [table(["Date", "Document / Entry", "Type", "Executant → Claimant", "Consideration", "Review"], d?.encumbrance.entries.filter(e => e[2] === "Mortgage") ?? [], d ? "No mortgage entry is recorded" : NONE)],
  releases: (p, d) => [table(["Date", "Document / Entry", "Type", "Executant → Claimant", "Consideration", "Review"], d?.encumbrance.entries.filter(e => e[2] === "Release") ?? [], d ? "No release entry is recorded" : NONE)],
  missingDocs: (p, d) => [d ? table(["Document", "Status"], missing(d), "No gaps are flagged in the document register") : text("Not assessed. No documents are recorded for this property.")],
  docStatus: (p, d) => [table(["Document", "Review status"], d?.documents.documents.map(x => [x[0], x[5]]) ?? [])],
  legal: (p, d) => [table(["Check", "Status"], d?.legal.checklist ?? []), ...builders.legalNotes(p, d)],
  legalNotes: (p, d) => [table(["Ref", "Observation", "Severity", "Evidence", "Owner", "Status"], d?.legal.observations ?? [])],
  titleRisks: (p, d) => [list(d?.ownership.findings ?? [], "Not assessed.")],
  reviewerComments: () => [text("See the approval and revision history.")],
  legalOpinion: (p, d, n) => [text(n.opinion || "Not provided. A qualified advocate has not recorded an opinion.")],
  measurements: (p, d) => [d ? facts(d.valuation.measurements) : facts([["Extent", p.area]])],
  location: p => [facts([["Address", p.address], ["Village", p.village], ["Taluk", p.taluk], ["District", p.district]])],
  condition: () => [text("Not provided. No inspection has been recorded.")],
  comparables: (p, d) => [table(["Comparable", "Location", "Type", "Area", "Rate", "Adjustment"], d?.valuation.comparables ?? [])],
  methodology: (p, d) => [text(d?.valuation.assignment.find(a => a[0] === "Methodology")?.[1] ?? "Not provided.")],
  marketValue: () => [text("Not provided. No valuation has been concluded for this property.")],
  assumptions: (p, d, n) => [text(n.assumptions || "Not provided.")],
  valuer: (p, d) => [d ? facts(d.valuation.assignment.filter(a => ["Valuer", "Valuation type", "Inspection date"].includes(a[0]))) : text("No valuer is assigned.")],
  valuation: (p, d, n) => [...builders.valuer(p, d), ...builders.marketValue(p, d, n)],
  survey: (p, d) => [d ? facts(d.gis.survey) : facts([["Survey number", p.survey]]), table(["Boundary", "As per document", "Site observation", "Match status"], d?.gis.boundaries ?? [])],
  litigation: (p, d) => [table(["Case reference", "Court / forum", "Parties", "Case type", "Last event", "Status"], d?.litigation.cases ?? []), text("A blank register does not mean the property is free of litigation. No court search is connected.")],
  risk: (p, d) => (d ? [facts([["Illustrative risk score", `${d.risk.score} / 100`]]), table(["Risk ID", "Finding", "Severity", "Owner", "Status"], d.risk.register), text("A risk score is not a legal opinion.")] : [text("Not assessed.")]),
  approvals: (p, d) => [table(["Approval / certificate", "Authority", "Reference", "Date", "Validity", "Verification"], d?.approvals.approvals ?? [])],
  verification: (p, d) => [table(["Check", "Result"], verification(d))],
  compliance: (p, d) => [table(["Approval / certificate", "Verification"], d?.approvals.approvals.map(a => [a[0], a[5]]) ?? [])],
  finalNotes: (p, d, n) => [text(n.opinion || "Not provided.")],
  observations: (p, d) => [d ? list(openItems(d), "No open observation is recorded. This does not certify that none exist.") : text("No verification has been carried out for this property.")],
  limitations: (p, d, n) => [
    text("This report is compiled only from the records held in the portal on the date shown. It is not a government certificate, a title guarantee or a substitute for professional legal or valuation advice."),
    ...(n.limitations ? [text(n.limitations)] : []),
  ],
};

export function buildContent({ property, seeded, template, sections, sources, notes }) {
  const data = records(property, seeded);
  const chosen = template.sections.filter(s => s.required || sections.includes(s.id));
  return {
    propertyName: property.name,
    // The sample properties carry illustrative findings, which every copy of the report must say.
    sample: seeded,
    sections: chosen.map(s => ({ id: s.id, title: s.title, blocks: builders[s.id](property, data, notes) })),
    sources: (data?.documents.documents ?? []).filter(d => sources.includes(d[0])).map(d => [d[0], d[1], d[2], d[5]]),
  };
}
