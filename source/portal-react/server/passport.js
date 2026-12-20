// The Property Passport gathers what has actually been recorded about a property.
// The sample figures shown on some workspace tabs are deliberately left out.
import { analyse } from "./titles/chain.js";
import { documentTypes } from "../src/drafting/types.js";

const day = iso => iso.slice(0, 10).split("-").reverse().join(".");
const none = (key, title, summary) => ({ key, title, status: "Not available", summary });

function ownership(property, instruments) {
  const { chain, holders, observations } = analyse(property, instruments);
  if (!chain.length) return [none("ownership", "Ownership and title", "No ownership transfer has been recorded."), chain, holders, observations];
  const verified = chain.filter(i => i.status === "Verified").length;
  const status = chain.some(i => i.status === "Disputed") ? "Adverse finding"
    : !verified ? "Pending verification"
      : verified === chain.length && !observations.length ? "Verified" : "Partially verified";
  return [{
    key: "ownership", title: "Ownership and title", status,
    facts: [["Latest holder in the recorded chain", holders.join(", ") || "—"], ["Transfers recorded", String(chain.length)], ["Transfers verified", String(verified)]],
    table: { headers: ["Date", "Instrument", "Previous owner", "New owner", "Document number", "Supporting document", "Status"], rows: chain.map(i => [day(i.date), i.type, i.from.join(", "), i.to.join(", "), i.documentNo || "—", i.evidence, i.status]), status: [6] },
  }, chain, holders, observations];
}

function report(key, title, template, reports, missing) {
  const own = reports.filter(r => r.template === template && r.status !== "Superseded");
  if (!own.length) return none(key, title, missing);
  return {
    key, title,
    // A finalized report is on file, but that does not by itself verify the property.
    status: own.some(r => r.status === "Finalized") ? "Partially verified" : "Pending verification",
    table: { headers: ["Report", "Title", "Status"], rows: own.map(r => [r.id, r.title, r.status]), status: [2] },
  };
}

export function passportRoutes(app, { store, find, isSeeded }) {
  app.get("/api/passport/:id", (req, res) => {
    const p = find(req.params.id);
    if (!p) return res.status(404).json({ error: "Property not found" });
    const reports = store.reports().filter(r => r.propertyId === p.id);
    const [title, chain, holders, observations] = ownership(p, store.titles().filter(t => t.propertyId === p.id));
    const [survey, ...sub] = p.survey.split("/");
    const drafts = documentTypes.filter(t => store.draft(`${p.id}/${t.id}`));

    const sections = [
      {
        key: "identity", title: "Property identification", status: "Pending verification",
        summary: "As entered at registration. Not yet checked against revenue records.",
        facts: [["Property ID", p.id], ["Property name", p.name], ["Property type", p.type], ["Survey number", survey], ["Subdivision number", sub.join("/") || "—"], ["Village", p.village || "—"], ["Taluk", p.taluk || "—"], ["District", p.district || "—"], ["Land extent", p.area || "—"], ["Registered owner", p.owner], ["Address", p.address]],
      },
      title,
      chain.length > 1
        ? { key: "parents", title: "Parent documents", status: chain.slice(0, -1).every(i => i.status === "Verified") ? "Verified" : "Pending verification", table: { headers: ["Date", "Instrument", "Document number", "Registration office", "Supporting document"], rows: chain.slice(0, -1).map(i => [day(i.date), i.type, i.documentNo || "—", i.office || "—", i.evidence]) } }
        : none("parents", "Parent documents", "No parent document is recorded."),
      none("documents", "Current documents", "No document file has been uploaded."),
      none("encumbrance", "Encumbrance records", "No encumbrance certificate has been recorded."),
      report("legal", "Legal review", "legal", reports, "No legal due diligence report."),
      report("valuation", "Valuation", "valuation", reports, "No valuation report."),
      none("survey", "Survey details", "No survey result has been recorded."),
      none("litigation", "Litigation", "No court record search has been recorded."),
      none("approvals", "Approvals", "No approval record has been recorded."),
    ];

    const history = [
      ...store.titleHistory(p.id).map(h => ({ at: h.at, actor: h.actor, action: h.action, subject: h.instrumentId, comment: h.comment })),
      ...reports.flatMap(r => store.history(r.id).map(h => ({ at: h.at, actor: h.actor, action: h.action, subject: r.id, comment: h.comment }))),
    ].sort((a, b) => b.at.localeCompare(a.at));

    const actions = [];
    if (!chain.length) actions.push("Record how the current owner acquired the property");
    if (chain.some(i => i.status === "Pending verification")) actions.push("Have the recorded transfers verified");
    if (observations.some(o => o.severity === "High")) actions.push("Resolve the title observations");
    if (!reports.some(r => r.template === "legal")) actions.push("Prepare a legal due diligence report");
    if (!reports.some(r => r.template === "valuation")) actions.push("Prepare a valuation report");

    res.json({
      propertyId: p.id, propertyName: p.name, sample: isSeeded(p.id), persistent: store.persistent, generatedAt: new Date().toISOString(),
      completeness: { done: sections.filter(s => s.status !== "Not available").length, total: sections.length },
      holders, observations, sections, history, actions,
      drafts: drafts.map(t => t.name),
    });
  });
}
