// Routes of the pricing desk (rules in server/pricing.js). Anyone of the organization reads it; anyone named records a
// parcel or its pricing; only an administrator imports a workbook. Requests and their history are never deleted.
// The .NET API has the same routes in Controllers/PricingController.cs. This file also runs in the browser.
import { inTenant, owned, currentTenant } from "./tenants.js";
import { defaultMap, deskSummary, key, measureRequest, outcomes, readRequest, recommendations, visitStates } from "./pricing.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const realDay = d => /^\d{4}-\d\d-\d\d$/.test(d);

export function pricingRoutes(app, store, projects) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const all = () => store.pricingRequests().filter(inTenant);
  const holidays = () => store.holidays().filter(h => h.tenant === currentTenant()).map(h => h.day);
  const nextId = () => `PRQ-${String(Math.max(0, ...store.pricingRequests().map(r => Number(r.id.slice(4)) || 0)) + 1).padStart(5, "0")}`;
  const viewer = req => projects.viewerOf(text(req.body?.as ?? req.query.as, 100));
  const actor = v => v.name || "Administrator";
  // The organization's mapping of recommendation wording to a status; the workbook's rule until it is changed.
  const settings = () => store.pricingSettings(currentTenant()) ?? { statusMap: defaultMap(), changedBy: "", changedAt: "" };
  const map = () => settings().statusMap;
  const entry = (r, who, action, detail = "") => ({ requestId: r.id, at: new Date().toISOString(), actor: who, action, detail: String(detail).slice(0, 500) });

  // The register and its dashboard. Filters as in the workbook's DASHBOARD sheet: period by request date, land head,
  // evaluator, deal type, visit status; plus outcome and words for the list.
  app.get("/api/pricing-desk", (req, res) => {
    const q = req.query, off = holidays(), m = map(), from = text(q.from, 10), to = text(q.to, 10), words = text(q.q, 100).toLowerCase();
    const rows = all().map(r => measureRequest(r, off, m));
    const fits = r => (!q.landHead || r.landHead === q.landHead) && (!q.evaluator || (r.evaluator || "Unassigned") === q.evaluator) && (!q.deal || r.dealType === q.deal) && (!q.visit || r.visitStatus === q.visit);
    const inPeriod = r => (!from || (r.receivedOn && r.receivedOn >= from)) && (!to || (r.receivedOn && r.receivedOn <= to));
    const period = rows.filter(r => fits(r) && inPeriod(r));
    const items = period.filter(r => (!q.outcome || r.outcome === q.outcome) && (!words || `${r.id} ${r.land} ${r.location} ${r.landHead} ${r.evaluator}`.toLowerCase().includes(words)))
      .sort((a, b) => ((b.receivedOn || "") < (a.receivedOn || "") ? -1 : (b.receivedOn || "") > (a.receivedOn || "") ? 1 : a.id < b.id ? 1 : -1));
    const values = k => [...new Set(rows.map(r => r[k]).filter(Boolean))].sort();
    res.json({ items, summary: deskSummary(period.map(r => ({ ...r, evaluator: r.evaluator || "Unassigned" }))), landHeads: values("landHead"), evaluators: [...new Set([...values("evaluator"), "Unassigned"])], dealTypes: values("dealType"), outcomes, recommendations, visitStates, problems: rows.filter(r => r.problems?.length).length, canAdmin: viewer(req).admin });
  });

  app.get("/api/pricing-desk/:id", (req, res, next) => {
    if (["import", "imports", "statuses"].includes(req.params.id)) return next();
    const r = all().find(x => x.id === req.params.id);
    return r ? res.json({ ...measureRequest(r, holidays(), map()), history: store.pricingLog(r.id).reverse() }) : fail(res, 404, "Request not found");
  });

  // A new parcel for pricing, or a change to one: evaluator, visit, recommendation and price, revert and query dates.
  app.post("/api/pricing-desk", (req, res) => {
    const body = req.body ?? {}, v = viewer(req), existing = body.id ? all().find(x => x.id === body.id) : null;
    if (body.id && !existing) return fail(res, 404, "Request not found");
    const { request, error } = readRequest(body, existing, { map: map() });
    if (error) return fail(res, 400, error);
    const now = new Date().toISOString();
    let action = "Parcel received for pricing", detail = request.land;
    if (existing) {
      const changed = ["evaluator", "visitStatus", "recommendation", "price", "revertOn", "queryReplyOn", "receivedOn", "comments", "land", "coordinates", "extentAcres", "roadWidth", "dealType", "product", "landHead"].filter(k => JSON.stringify(existing[k]) !== JSON.stringify(request[k]));
      if (!changed.length) return res.json(measureRequest(existing, holidays(), map()));
      action = request.recommendation !== existing.recommendation ? `Recommendation: ${request.recommendation || "none"}` : changed.includes("evaluator") ? "Evaluator assigned" : "Request updated";
      detail = changed.map(k => `${k}: ${existing[k] ?? ""} → ${request[k] ?? ""}`).join(" · ");
      request.editedAt = now;
    } else Object.assign(request, { id: nextId(), source: "Entered", createdBy: actor(v), createdAt: now, editedAt: now, problems: [] });
    store.savePricingRequest(owned(request), entry(request, actor(v), action, detail));
    res.status(existing ? 200 : 201).json(measureRequest(request, holidays(), map()));
  });

  // The workbook brought in. Each row has an importKey; a row seen before is left as it is when unchanged, updated when
  // nobody edited it here since, and reported as a conflict when somebody did. No row is dropped without being reported.
  app.post("/api/pricing-desk/import", (req, res) => {
    if (text(req.body?.as, 100)) return fail(res, 403, "Only an administrator can do this");
    const rows = Array.isArray(req.body?.items) ? req.body.items.slice(0, 5000) : [], out = { added: 0, updated: 0, unchanged: 0, conflicts: [], refused: [], withProblems: 0, holidaysAdded: 0 };
    const now = new Date().toISOString(), known = new Map(all().filter(r => r.importKey).map(r => [r.importKey, r])), m = map();
    for (const h of Array.isArray(req.body?.holidays) ? req.body.holidays : []) {
      const day = text(h?.day, 10);
      if (realDay(day) && !store.holidays().some(x => x.tenant === currentTenant() && x.day === day)) { store.saveHoliday({ tenant: currentTenant(), day, name: text(h?.name, 100) || "Holiday" }); out.holidaysAdded++; }
    }
    for (const row of rows) {
      const key = text(row?.importKey, 100), was = key ? known.get(key) : null, sig = JSON.stringify(row);
      if (!key) { out.refused.push(`${row?.land ?? "?"}: no import key`); continue; }
      if (was && was.importSig === sig) { out.unchanged++; continue; }
      if (was && was.editedAt && was.editedAt > was.importedAt) { out.conflicts.push(`${was.id} ${was.land}: changed here since the last import; the workbook row was not applied`); continue; }
      const { request, error } = readRequest(row, was ?? null, { imported: true, map: m });
      if (error) { out.refused.push(`${key} ${row?.land ?? ""}: ${error}`); continue; }
      Object.assign(request, { importKey: key, importSig: sig, importedAt: now, source: text(row.source, 120) || "Imported", raw: row.raw ?? null });
      if (!was) Object.assign(request, { id: nextId(), createdBy: "Import", createdAt: now, editedAt: "" });
      if (request.problems.length) out.withProblems++;
      store.savePricingRequest(owned(request), entry(request, "Import", was ? "Updated from the workbook" : "Imported from the workbook", request.problems.join("; ")));
      if (was) out.updated++; else out.added++;
      known.set(key, request);
    }
    // The batch is kept: when, by whom, from which file, and what happened to every row.
    const batch = owned({ id: `IMP-${String(store.pricingImports().length + 1).padStart(4, "0")}`, at: now, by: "Administrator", source: text(req.body?.source, 200) || "Workbook", rows: rows.length, ...out });
    store.savePricingImport(batch);
    res.json({ batch: batch.id, ...out });
  });

  app.get("/api/pricing-desk/imports", (req, res) => res.json({ items: store.pricingImports().filter(inTenant).reverse() }));

  // The status mapping: every wording seen, its status, and wording not yet mapped. An administrator changes it.
  app.get("/api/pricing-desk/statuses", (req, res) => {
    const m = map(), seen = new Map();
    for (const r of all()) { const k = key(r.recommendation); if (k) seen.set(k, (seen.get(k) ?? 0) + 1); }
    res.json({ statuses: outcomes, items: [...new Set([...Object.keys(m), ...seen.keys()])].sort().map(t => ({ text: t, status: m[t] ?? "", seen: seen.get(t) ?? 0, mapped: !!m[t] })), changedBy: settings().changedBy, changedAt: settings().changedAt });
  });
  app.post("/api/pricing-desk/statuses", (req, res) => {
    const v = viewer(req);
    if (!v.admin) return fail(res, 403, "Only an administrator can do this");
    const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 500) : [], next = {};
    for (const it of items) { const t = key(it?.text), st = text(it?.status, 40); if (!t) continue; if (!outcomes.includes(st)) return fail(res, 400, `Choose a status for ${t}`); next[t] = st; }
    store.savePricingSettings(currentTenant(), { statusMap: next, changedBy: actor(v), changedAt: new Date().toISOString() });
    res.json({ ok: true });
  });
}
