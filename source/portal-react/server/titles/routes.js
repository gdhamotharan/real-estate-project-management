// Ownership transfers for a property.
//   Pending verification → Verified or Disputed (by someone other than the recorder) → Withdrawn
// There is no sign-in yet, so the names are typed, not authenticated.
import { today } from "../clock.js";
import { analyse, instrumentTypes, nameKey, relationships } from "./chain.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const people = v => [...new Set(text(v, 600).split(/[;\n]/).map(n => n.trim()).filter(n => nameKey(n)))].slice(0, 20);

// Returns { error } or the cleaned entry.
function read(body) {
  const from = people(body?.from), to = people(body?.to), date = text(body?.date, 10), actor = text(body?.actor);
  const extent = text(body?.extent, 20);
  if (!instrumentTypes.includes(body?.type)) return { error: "Choose the type of instrument" };
  if (!from.length || !to.length) return { error: "Name both the previous owner and the new owner" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date > today()) return { error: "Enter the date of the transfer; it cannot be in the future" };
  if (!text(body.evidence)) return { error: "Name the supporting document" };
  if (extent && !(Number(extent) > 0)) return { error: "The extent must be a number above zero" };
  if (!actor) return { error: "Enter your name" };
  return {
    actor,
    entry: {
      type: body.type, from, to, date, documentNo: text(body.documentNo, 60), office: text(body.office), survey: text(body.survey, 40),
      extent: extent ? Number(extent) : null, evidence: text(body.evidence),
    },
  };
}

export function titleRoutes(app, { store, find }) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const of = id => store.titles().filter(t => t.propertyId === id);
  const view = property => {
    const all = store.titles(), own = all.filter(t => t.propertyId === property.id);
    const result = analyse(property, own);
    return {
      types: instrumentTypes,
      chain: result.chain,
      withdrawn: own.filter(t => t.status === "Withdrawn"),
      observations: result.observations,
      holders: result.holders,
      parties: relationships(result, all.filter(t => t.propertyId !== property.id)),
      history: store.titleHistory(property.id),
      persistent: store.persistent,
    };
  };
  const log = (record, actor, action, comment = "") => ({ instrumentId: record.id, propertyId: record.propertyId, at: new Date().toISOString(), actor, action, comment });

  app.get("/api/titles/:id", (req, res) => {
    const p = find(req.params.id);
    return p ? res.json(view(p)) : fail(res, 404, "Property not found");
  });

  app.post("/api/titles/:id", (req, res) => {
    const p = find(req.params.id);
    if (!p) return fail(res, 404, "Property not found");
    const { error, actor, entry } = read(req.body);
    if (error) return fail(res, 400, error);
    const number = Math.max(0, ...store.all.titles().map(t => Number(t.id.slice(4)))) + 1;
    const record = { id: `TTL-${String(number).padStart(4, "0")}`, propertyId: p.id, ...entry, status: "Pending verification", recordedBy: actor };
    store.saveTitle(record, log(record, actor, "Recorded"));
    res.status(201).json(view(p));
  });

  app.post("/api/titles/:id/:instrument", (req, res) => {
    const p = find(req.params.id);
    const record = p && of(p.id).find(t => t.id === req.params.instrument);
    if (!record) return fail(res, 404, "Ownership entry not found");
    const decision = req.body?.decision, actor = text(req.body?.actor), comment = text(req.body?.comment, 1000);
    if (!["Verified", "Disputed", "Withdrawn"].includes(decision)) return fail(res, 400, "Choose a decision");
    if (!actor) return fail(res, 400, "Enter your name");
    if (record.status === "Withdrawn" || (decision !== "Withdrawn" && record.status !== "Pending verification")) return fail(res, 409, "That step is not allowed for this entry's status");
    if (decision !== "Withdrawn" && nameKey(actor) === nameKey(record.recordedBy)) return fail(res, 400, "Someone other than the person who recorded the entry must check it");
    if (decision !== "Verified" && !comment) return fail(res, 400, "Give the reason");
    const updated = { ...record, status: decision, ...(decision === "Verified" ? { verifiedBy: actor } : {}) };
    store.saveTitle(updated, log(updated, actor, decision, comment));
    res.json(view(p));
  });
}
