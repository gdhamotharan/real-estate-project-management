// Routes of the pricing desk (rules in server/pricing.js). Anyone of the organization reads it; anyone named records a
// parcel or its pricing; only an administrator imports a workbook. Requests and their history are never deleted.
// The .NET API has the same routes in Controllers/PricingController.cs. This file also runs in the browser.
import { inTenant, owned, currentTenant } from "./tenants.js";
import { today } from "./clock.js";
import { answerQuery, defaultMap, deskSummary, key, measureRequest, pricingWork, raiseQuery, outcomes, photoLabels, readRequest, recommendations, reportData, visitStates } from "./pricing.js";
import { competitorOut } from "./market.js";
import { linkRequests } from "./opportunityRoutes.js";
import { surveyCounts, withSurveys } from "./landRegister.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const realDay = d => /^\d{4}-\d\d-\d\d$/.test(d);

export function pricingRoutes(app, store, projects, files = null) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const all = () => { linkRequests(store); return store.pricingRequests().filter(inTenant); };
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
    const counts = surveyCounts(store.landParcels().filter(inTenant)), rows = all().map(r => withSurveys(measureRequest(r, off, m), counts));
    const fits = r => (!q.landHead || r.landHead === q.landHead) && (!q.evaluator || (r.evaluator || "Unassigned") === q.evaluator) && (!q.deal || r.dealType === q.deal) && (!q.visit || r.visitStatus === q.visit);
    const inPeriod = r => (!from || (r.receivedOn && r.receivedOn >= from)) && (!to || (r.receivedOn && r.receivedOn <= to));
    const period = rows.filter(r => fits(r) && inPeriod(r));
    const items = period.filter(r => (!q.outcome || r.outcome === q.outcome) && (q.surveys !== "none" || r.indicative) && (!words || `${r.id} ${r.land} ${r.location} ${r.landHead} ${r.evaluator}`.toLowerCase().includes(words)))
      .sort((a, b) => ((b.receivedOn || "") < (a.receivedOn || "") ? -1 : (b.receivedOn || "") > (a.receivedOn || "") ? 1 : a.id < b.id ? 1 : -1));
    const values = k => [...new Set(rows.map(r => r[k]).filter(Boolean))].sort();
    // Early pricing with no survey numbers on record is indicative: counted, so land heads know which lands to complete.
    const summary = { ...deskSummary(period.map(r => ({ ...r, evaluator: r.evaluator || "Unassigned" }))), withoutSurveys: period.filter(r => r.indicative).length, sharedWithoutSurveys: period.filter(r => r.indicative && r.outcome === "Pricing shared").length };
    res.json({ items, summary, landHeads: values("landHead"), evaluators: [...new Set([...values("evaluator"), "Unassigned"])], dealTypes: values("dealType"), outcomes, recommendations, visitStates, problems: rows.filter(r => r.problems?.length).length, canAdmin: viewer(req).admin });
  });

  app.get("/api/pricing-desk/:id", (req, res, next) => {
    if (["import", "imports", "statuses"].includes(req.params.id)) return next();
    const r = all().find(x => x.id === req.params.id);
    if (!r) return fail(res, 404, "Request not found");
    // The parcels it covered, and those of its opportunity it could name; its queries, oldest first.
    const parcels = store.landParcels().filter(inTenant), named = r.parcelIds ?? [];
    res.json({ ...withSurveys(measureRequest(r, holidays(), map()), surveyCounts(parcels)), queries: r.queries ?? [], parcelIds: named, parcels: parcels.filter(x => named.includes(x.id)).map(x => ({ id: x.id, name: x.name, opportunityId: x.opportunityId })),
      parcelChoices: r.opportunityId ? parcels.filter(x => x.opportunityId === r.opportunityId).map(x => ({ id: x.id, name: x.name })) : [], history: store.pricingLog(r.id).reverse() });
  });

  // The parcels a request covered: parcels of its opportunity in the land register. Imported requests have none until named.
  app.post("/api/pricing-desk/:id/parcels", (req, res) => {
    const r = all().find(x => x.id === req.params.id), v = viewer(req);
    if (!r) return fail(res, 404, "Request not found");
    const ids = [...new Set((Array.isArray(req.body?.parcelIds) ? req.body.parcelIds : []).map(x => text(x, 20)).filter(Boolean))];
    const parcels = store.landParcels().filter(inTenant);
    if (ids.some(id => !parcels.some(x => x.id === id && x.opportunityId === r.opportunityId))) return fail(res, 400, "Choose parcels of this request's opportunity");
    const before = r.parcelIds ?? [];
    if (JSON.stringify([...before].sort()) === JSON.stringify([...ids].sort())) return res.json({ parcelIds: before });
    store.savePricingRequest({ ...r, parcelIds: ids }, entry(r, actor(v), "Parcels priced", `${before.join(", ") || "none"} → ${ids.join(", ") || "none"}`));
    res.json({ parcelIds: ids });
  });

  // A query raised by the pricing team, and the land head's answer (rules in server/pricing.js).
  app.post("/api/pricing-desk/:id/queries", (req, res) => {
    const r = all().find(x => x.id === req.params.id), v = viewer(req);
    if (!r) return fail(res, 404, "Request not found");
    const { request, error } = raiseQuery(r, { question: req.body?.question, by: actor(v), on: today() });
    if (error) return fail(res, 400, error);
    store.savePricingRequest({ ...request, editedAt: new Date().toISOString() }, entry(r, actor(v), "Query raised", request.queries.at(-1).question));
    res.status(201).json(measureRequest(request, holidays(), map()));
  });
  app.post("/api/pricing-desk/:id/queries/answer", (req, res) => {
    const r = all().find(x => x.id === req.params.id), v = viewer(req);
    if (!r) return fail(res, 404, "Request not found");
    const { request, error } = answerQuery(r, { answer: req.body?.answer, by: actor(v), on: today() });
    if (error) return fail(res, 400, error);
    store.savePricingRequest({ ...request, editedAt: new Date().toISOString() }, entry(r, actor(v), "Query answered", request.queries.find(x => x.answeredOn === request.queryReplyOn && x.answeredBy === actor(v))?.answer ?? ""));
    res.json(measureRequest(request, holidays(), map()));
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
    } else {
      Object.assign(request, { id: nextId(), source: "Entered", createdBy: actor(v), createdAt: now, editedAt: now, problems: [] });
      // A pricing evaluation belongs to an opportunity: the one named, or a new one for this land.
      const named = text(body.opportunityId, 20), opp = named ? store.opportunities().filter(inTenant).find(o => o.id === named) : null;
      if (named && !opp) return fail(res, 400, "Choose an opportunity from the list");
      request.opportunityId = opp?.id ?? "";
    }
    store.savePricingRequest(owned(request), entry(request, actor(v), action, detail));
    if (!request.opportunityId) linkRequests(store);
    res.status(existing ? 200 : 201).json(measureRequest(all().find(x => x.id === request.id), holidays(), map()));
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

  // ---- The land assessment report of a request (the team's Nandi Hills layout) ----
  const pin = r => (r.coordinates ? r.coordinates.split(",").map(Number) : null);
  const photosOf = r => (r.photos ?? []).map(p => ({ id: p.id, label: p.label, at: p.at, by: p.by, hash: p.hash, size: p.size }));
  const competitorsFrom = r => store.competitors().filter(inTenant).map(c => competitorOut(c, pin(r)));
  const findRequest = (req, res) => { const r = all().find(x => x.id === req.params.id); if (!r) fail(res, 404, "Request not found"); return r; };

  // The report as it would be issued now, the competitors to choose from (nearest first, within the radius), and the versions issued.
  app.get("/api/pricing-desk/:id/report", (req, res) => {
    const r = findRequest(req, res); if (!r) return;
    const radius = Number(req.query.radius) || r.report?.radius || 15, comps = competitorsFrom(r);
    const near = comps.filter(c => c.distanceKm !== null && c.distanceKm <= radius).sort((a, b) => a.distanceKm - b.distanceKm);
    const chosen = new Set(r.report?.competitorIds ?? []);
    res.json({
      preview: noted(reportData(r, comps, photosOf(r)), r), config: { competitorIds: [], resale: [], radius: 15, ...(r.report ?? {}) }, photoLabels, photos: photosOf(r),
      candidates: [...near, ...comps.filter(c => chosen.has(c.id) && !near.includes(c))].map(c => ({ id: c.id, name: c.name, developer: c.developer, type: c.type, microMarket: c.microMarket, distanceKm: c.distanceKm, surveyOn: c.latest?.on ?? "", allInPerSqft: c.latest?.allInPerSqft ?? null })),
      withoutLocation: comps.filter(c => c.distanceKm === null).length, siteHasLocation: !!pin(r),
      versions: store.pricingReports(r.id).map(v => ({ version: v.version, at: v.at, by: v.by })),
    });
  });

  app.post("/api/pricing-desk/:id/report", (req, res) => {
    const r = findRequest(req, res); if (!r) return;
    const b = req.body ?? {}, v = viewer(req), ids = new Set(store.competitors().filter(inTenant).map(c => c.id));
    const competitorIds = (Array.isArray(b.competitorIds) ? b.competitorIds : []).map(x => text(x, 20)).filter((x, i, a) => ids.has(x) && a.indexOf(x) === i).slice(0, 30);
    if ((b.competitorIds ?? []).length && competitorIds.length !== new Set(b.competitorIds).size) return fail(res, 400, "Choose competitors from the list");
    const resale = (Array.isArray(b.resale) ? b.resale : []).slice(0, 20).map(x => ({ project: text(x?.project, 100), portal: text(x?.portal, 60), low: Number(x?.low) || null, high: Number(x?.high) || null })).filter(x => x.project || x.portal);
    if (resale.some(x => x.low && x.high && x.low > x.high)) return fail(res, 400, "A resale range starts above where it ends");
    const photoIds = Array.isArray(b.photoIds) ? b.photoIds.filter(id => (r.photos ?? []).some(p => p.id === id)) : undefined;
    r.report = { ...(r.report ?? {}), competitorIds, resale, radius: Math.min(50, Math.max(1, Number(b.radius) || 15)), title: text(b.title, 150), team: text(b.team, 100), ...(photoIds ? { photoIds } : {}) };
    r.editedAt = new Date().toISOString();
    store.savePricingRequest(r, entry(r, actor(v), "Report contents changed", `${competitorIds.length} competitors, ${resale.length} resale lines`));
    res.json({ ok: true });
  });

  // Issuing freezes the report: its data is kept as version n, so it prints the same later whatever changes.
  app.post("/api/pricing-desk/:id/report/issue", (req, res) => {
    const r = findRequest(req, res); if (!r) return;
    const v = viewer(req), data = noted(reportData(r, competitorsFrom(r), photosOf(r)), r);
    if (!data.competitors.length) return fail(res, 400, "Choose the competing projects first");
    const version = store.pricingReports(r.id).length + 1, at = new Date().toISOString();
    store.savePricingReport(owned({ requestId: r.id, version, at, by: actor(v), data }));
    store.savePricingRequest(r, entry(r, actor(v), `Report version ${version} issued`, `${data.competitors.length} competitors, ${data.photos.length} photos`));
    res.status(201).json({ version });
  });
  app.get("/api/pricing-desk/:id/reports/:version", (req, res) => {
    const r = findRequest(req, res); if (!r) return;
    const v = store.pricingReports(r.id).find(x => String(x.version) === req.params.version);
    return v ? res.json(v) : fail(res, 404, "Version not found");
  });

  // Site photos for the report: kept as sent, once (the same file twice is refused), never replaced.
  if (files) {
    app.post("/api/pricing-desk/:id/photos", files.upload, async (req, res) => {
      const r = findRequest(req, res); if (!r) return;
      const sent = await files.formOf(req), file = sent?.get("file"), label = text(sent?.get("label"), 40), v = viewer({ body: { as: sent?.get("as") }, query: req.query });
      if (!file?.size) return fail(res, 415, "Send the photo as a file");
      if (!photoLabels.includes(label)) return fail(res, 400, "Choose what the photo shows");
      const bytes = Buffer.from(await file.arrayBuffer());
      const kind = bytes[0] === 0xff && bytes[1] === 0xd8 ? "image/jpeg" : bytes.subarray(1, 4).toString() === "PNG" ? "image/png" : "";
      if (!kind) return fail(res, 400, "Send a JPEG or PNG photo");
      const hash = Buffer.from(await globalThis.crypto.subtle.digest("SHA-256", bytes)).toString("hex");
      if ((r.photos ?? []).some(p => p.hash === hash)) return fail(res, 409, "This photo is already in the report");
      const id = `PPH-${hash.slice(0, 16)}-${r.id}`, meta = { id, label, at: new Date().toISOString(), by: actor(v), hash, size: bytes.length, type: kind };
      if (!store.pricingPhoto(id)) store.savePricingPhoto({ ...meta, requestId: r.id }, bytes);
      r.photos = [...(r.photos ?? []), meta];
      store.savePricingRequest(r, entry(r, actor(v), "Site photo added", `${label} · ${hash.slice(0, 12)}`));
      res.status(201).json(meta);
    });
    app.get("/api/pricing-desk/photos/:photoId", (req, res) => {
      const owner = all().find(r => (r.photos ?? []).some(p => p.id === req.params.photoId)), kept = owner && store.pricingPhoto(req.params.photoId);
      if (!kept) return fail(res, 404, "Photo not found");
      res.setHeader("Content-Type", kept.meta.type); res.setHeader("Cache-Control", "private, max-age=86400"); res.send(kept.content);
    });
  }

  // The report says whether its price is indicative (no survey numbers on record), kept with an issued version.
  function noted(data, r) { const { surveys, indicative } = withSurveys(r, surveyCounts(store.landParcels().filter(inTenant))); return { ...data, surveys, indicative }; }

  // The opportunity routes show each request as an evaluation, with what is worked out from it.
  const measure = r => measureRequest(r, holidays(), map());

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
  // Requests waiting for this person, for My Work.
  const work = v => (v.name ? pricingWork(all().map(measure), v.name) : []);
  return { measure, work };
}
