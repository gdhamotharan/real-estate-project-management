// Routes of site visits (rules in server/siteVisits.js). Anyone of the organization sees a land's visits; anyone named
// assigns one or records its outcome; only an administrator imports the tracker's visit sheets. The .NET API has the
// same routes in Controllers/SiteVisitsController.cs.
import { inTenant, owned } from "./tenants.js";
import { today } from "./clock.js";
import { matchLand, readAssign, readChange, visitStates, visitWork } from "./siteVisits.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");

export function siteVisitRoutes(app, store, projects) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const viewer = req => projects.viewerOf(text(req.body?.as ?? req.query.as, 100));
  const actor = v => v.name || "Administrator";
  const lands = () => store.opportunities().filter(inTenant), visits = () => store.siteVisits().filter(inTenant);
  const nextId = () => `SV-${String(Math.max(0, ...store.siteVisits().map(v => Number(v.id.slice(3)) || 0)) + 1).padStart(5, "0")}`;
  const landLog = (o, who, action, detail) => store.saveOpportunity(o, { opportunityId: o.id, at: new Date().toISOString(), actor: who, action, detail: String(detail).slice(0, 500) });
  // Who can be sent: the pricing team (evaluators), the tracker's team members, and the people of the organization.
  const people = () => [...new Set([...store.pricingRequests().filter(inTenant).map(r => r.evaluator), ...visits().map(v => v.assignee), ...projects.people?.() ?? []].filter(Boolean))].sort();
  // When a visit is made, the land's pricing request records it too (the tracker's visit status).
  const markRequestVisited = (v, who) => {
    const reqs = store.pricingRequests().filter(inTenant).filter(r => r.opportunityId === v.opportunityId && (!v.pricingRequestId || r.id === v.pricingRequestId));
    const r = reqs.sort((a, b) => ((b.receivedOn || "") < (a.receivedOn || "") ? -1 : 1))[0];
    if (r && r.visitStatus !== "Visited") store.savePricingRequest({ ...r, visitStatus: "Visited" }, { requestId: r.id, at: new Date().toISOString(), actor: who, action: "Site visited", detail: `${v.id} · ${v.visitedOn}` });
  };

  app.get("/api/opportunities/:id/visits", (req, res) => {
    const o = lands().find(x => x.id === req.params.id);
    if (!o) return fail(res, 404, "Opportunity not found");
    res.json({ items: visits().filter(v => v.opportunityId === o.id).sort((a, b) => (a.id < b.id ? 1 : -1)), states: visitStates, people: people() });
  });

  app.post("/api/opportunities/:id/visits", (req, res) => {
    const o = lands().find(x => x.id === req.params.id), v = viewer(req);
    if (!o) return fail(res, 404, "Opportunity not found");
    const { visit, error } = readAssign(req.body ?? {}, { today: today() });
    if (error) return fail(res, 400, error);
    if (visit.pricingRequestId && !store.pricingRequests().filter(inTenant).some(r => r.id === visit.pricingRequestId && r.opportunityId === o.id)) return fail(res, 400, "Choose a pricing request of this land");
    const now = new Date().toISOString(), made = owned({ ...visit, id: nextId(), opportunityId: o.id, source: "Entered", createdBy: actor(v), createdAt: now, history: [{ at: now, by: actor(v), text: `Assigned to ${visit.assignee}${visit.plannedOn ? ` for ${visit.plannedOn}` : ""}` }] });
    store.saveSiteVisit(made);
    landLog(o, actor(v), "Site visit assigned", `${made.id} · ${made.assignee}`);
    res.status(201).json(made);
  });

  // The tracker's visit sheets ("21.11. Visits", "1"). Each row is matched to a land by name (and extent when names
  // repeat); a row seen before is skipped; rows without a match are reported, never dropped silently.
  app.post("/api/site-visits/import", (req, res) => {
    if (text(req.body?.as, 100)) return fail(res, 403, "Only an administrator can do this");
    const rows = Array.isArray(req.body?.items) ? req.body.items.slice(0, 5000) : [], out = { added: 0, unchanged: 0, unmatched: [] }, all = lands(), now = new Date().toISOString();
    for (const row of rows) {
      const key = `${text(row.sheet, 40)}#${text(row.row, 10)}`;
      if (visits().some(x => x.importKey === key)) { out.unchanged++; continue; }
      const o = matchLand(row, all);
      if (!o) { out.unmatched.push({ sheet: text(row.sheet, 40), row: text(row.row, 10), land: text(row.land, 150) }); continue; }
      const visited = /^visited$/i.test(text(row.status, 30)), critical = /critical/i.test(text(row.flag, 40));
      const made = owned({ id: nextId(), opportunityId: o.id, pricingRequestId: "", assignee: text(row.team, 100) || "Not recorded", plannedOn: "", note: "", status: visited ? "Visited" : "Not visited",
        visitedOn: "", comments: visited ? text(row.comments, 2000) : "", reason: visited ? "" : text(row.comments, 1000) || "Recorded as not visited in the tracker", critical, criticalNote: critical ? "Marked CRITICAL in the tracker" : "",
        source: `Imported from the tracker, sheet ${text(row.sheet, 40)} row ${text(row.row, 10)}`, importKey: key, createdBy: "Import", createdAt: now, history: [{ at: now, by: "Import", text: `From the tracker: ${text(row.status, 30) || "no status"}${critical ? ", CRITICAL" : ""}` }] });
      store.saveSiteVisit(made); out.added++;
    }
    res.json(out);
  });

  app.post("/api/site-visits/:vid", (req, res) => {
    const old = visits().find(x => x.id === req.params.vid), v = viewer(req);
    if (!old) return fail(res, 404, "Visit not found");
    const { visit, changed, error } = readChange(old, req.body ?? {}, { today: today() });
    if (error) return fail(res, 400, error);
    if (!changed.length) return res.json(old);
    const now = new Date().toISOString();
    visit.history = [...(old.history ?? []), ...changed.map(c => ({ at: now, by: actor(v), text: c }))];
    store.saveSiteVisit(visit);
    const o = lands().find(x => x.id === visit.opportunityId);
    if (o) landLog(o, actor(v), visit.status !== old.status ? `Site visit ${visit.status.toLowerCase()}` : "Site visit changed", `${visit.id} · ${changed.join(" · ")}`);
    if (visit.status === "Visited" && old.status !== "Visited") markRequestVisited(visit, actor(v));
    res.json(visit);
  });

  return { work: name => visitWork(visits(), name, id => lands().find(o => o.id === id)?.name ?? id) };
}
