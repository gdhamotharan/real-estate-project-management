// The five report templates. Change `version` when a template's sections change.
// Sections marked required are disclosures that cannot be left out.
const titles = {
  identification: "Property identification", ownership: "Ownership details", ownershipCheck: "Ownership verification",
  titleChain: "Title chain", parentDocs: "Parent document references", saleDeed: "Sale deed details",
  documents: "Document register", encumbrance: "Encumbrance details", ecPeriod: "EC period covered",
  transactions: "Registered transactions", mortgages: "Mortgage entries", releases: "Release deeds",
  missingDocs: "Missing documents", docStatus: "Document verification status", legal: "Legal review",
  legalNotes: "Legal observations", titleRisks: "Title-related risks", reviewerComments: "Legal reviewer comments",
  legalOpinion: "Final legal opinion", measurements: "Land measurements and built-up area", location: "Location information",
  condition: "Property condition", comparables: "Comparable transactions", methodology: "Valuation methodology",
  marketValue: "Market value", assumptions: "Valuation assumptions", valuer: "Valuer details",
  valuation: "Valuation summary", survey: "GIS and survey information", litigation: "Litigation", risk: "Risk analysis",
  approvals: "Approvals and compliance", verification: "Verification status", compliance: "Compliance status",
  finalNotes: "Final observations", observations: "Open observations", limitations: "Scope and limitations",
};

const template = (id, name, ids) => ({
  id, name, version: "1.0",
  sections: [...ids, "observations", "limitations"].map(s => ({ id: s, title: titles[s], required: s === "observations" || s === "limitations" })),
});

export const templates = [
  template("comprehensive", "Comprehensive Property Report", ["identification", "ownership", "titleChain", "documents", "encumbrance", "legal", "valuation", "survey", "litigation", "risk", "approvals", "finalNotes"]),
  template("legal", "Legal Due Diligence Report", ["ownershipCheck", "titleChain", "parentDocs", "saleDeed", "encumbrance", "litigation", "legalNotes", "titleRisks", "missingDocs", "reviewerComments", "legalOpinion"]),
  template("valuation", "Property Valuation Report", ["identification", "measurements", "location", "condition", "comparables", "methodology", "marketValue", "assumptions", "valuer"]),
  template("encumbrance", "Encumbrance & Document Report", ["ecPeriod", "transactions", "mortgages", "releases", "documents", "missingDocs", "docStatus"]),
  template("certificate", "Property Verification Certificate", ["identification", "verification", "compliance"]),
];
export const findTemplate = id => templates.find(t => t.id === id);
