// Routes of land opportunities (rules in server/opportunities.js). Anyone of the organization reads and records them;
// a project is made from an opportunity once it is approved for pursuit. Opportunities and their history are never deleted.
// The .NET API has the same routes in Controllers/OpportunitiesController.cs. This file also runs in the browser.
import { inTenant, owned } from "./tenants.js";
import { duplicatesOf, landPortfolio, opportunityFromRequest, opportunityStates, priorities, projectReady, pursued, readOpportunity, sources } from "./opportunities.js";
import { surveyCounts, withSurveys } from "./landRegister.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Gives every pricing request of the organization an opportunity, once (each existing request becomes one). */
export function linkRequests(store) {
  const opps = store.opportunities().filter(inTenant), next = () => `OPP-${String(Math.max(0, ...store.opportunities().map(o => Number(o.id.slice(4)) || 0)) + 1).padStart(5, "0")}`;
  for (const r of store.pricingRequests().filter(inTenant).filter(x => !x.opportunityId)) {
    const o = opps.find(x => x.madeFrom === r.id) ?? owned({ ...opportunityFromRequest(r), id: next(), createdBy: r.createdBy || "Import", createdAt: r.createdAt || new Date().toISOString() });
    if (!opps.includes(o)) { store.saveOpportunity(o, { opportunityId: o.id, at: new Date().toISOString(), actor: "LandIntel", action: "Opportunity made from pricing request", detail: r.id }); opps.push(o); }
    store.savePricingRequest({ ...r, opportunityId: o.id });
  }
}

export function opportunityRoutes(app, store, projects, { measure = r => r, register = null } = {}) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const all = () => { linkRequests(store); register?.registerPlans(); return store.opportunities().filter(inTenant); };
  const viewer = req => projects.viewerOf(text(req.body?.as ?? req.query.as, 100));
  const actor = v => v.name || "Administrator";
  const nextId = () => `OPP-${String(Math.max(0, ...store.opportunities().map(o => Number(o.id.slice(4)) || 0)) + 1).padStart(5, "0")}`;
  const entry = (o, who, action, detail = "") => ({ opportunityId: o.id, at: new Date().toISOString(), actor: who, action, detail: String(detail).slice(0, 500) });
  const counts = () => surveyCounts(store.landParcels().filter(inTenant));
  const evaluations = id => { const c = counts(); return store.pricingRequests().filter(inTenant).filter(r => r.opportunityId === id).map(r => withSurveys(measure(r), c)); };

  app.get("/api/opportunities", (req, res) => {
    const q = req.query, words = text(q.q, 100).toLowerCase(), lands = all();
    // Each land's pricing requests, gathered once (not searched again for every land).
    const byLand = new Map();
    for (const r of store.pricingRequests().filter(inTenant)) if (r.opportunityId) byLand.set(r.opportunityId, [...(byLand.get(r.opportunityId) ?? []), r]);
    // `status` may name several statuses, comma-separated: the stage views of the Lands menu.
    const statuses = text(q.status, 300).split(",").map(x => x.trim()).filter(Boolean);
    const list = lands.filter(o => (!statuses.length || statuses.includes(o.status)) && (q.project !== "yes" || o.projectId) && (q.project !== "no" || !o.projectId) && (!q.landHead || o.landHead === q.landHead) && (!q.manager || o.manager === q.manager) && (!words || `${o.id} ${o.name} ${o.village} ${o.landHead} ${o.manager}`.toLowerCase().includes(words)));
    const counts = Object.fromEntries(opportunityStates.map(s => [s, lands.filter(o => o.status === s).length]));
    // Only the latest request of each land is measured: the list shows its outcome and price.
    const items = list.sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 500).map(o => {
      const rs = byLand.get(o.id) ?? [], newest = rs.reduce((x, r) => (!x || (r.receivedOn || "") > (x.receivedOn || "") ? r : x), null), latest = newest ? measure(newest) : null;
      return { ...o, evaluations: rs.length, latestOutcome: latest?.outcome ?? "", latestPrice: latest?.price ?? null };
    });
    res.json({ items, total: list.length, counts, statuses: opportunityStates, priorities, sources, landHeads: [...new Set(lands.map(o => o.landHead).filter(Boolean))].sort(), managers: [...new Set(lands.map(o => o.manager).filter(Boolean))].sort() });
  });

  // The land portfolio of Reports & Analytics: every land by stage, and the open pipeline by land head, deal type and taluk.
  app.get("/api/land-portfolio", (req, res) => res.json(landPortfolio(all())));

  app.get("/api/opportunities/:id", (req, res) => {
    const list = all(), o = list.find(x => x.id === req.params.id);
    if (!o) return fail(res, 404, "Opportunity not found");
    const project = o.projectId ? projects.all().find(p => p.id === o.projectId) : null;
    const { brokers: _b, ...fields } = o;
    res.json({ opportunity: fields, evaluations: evaluations(o.id), brokers: o.brokers ?? [], history: store.opportunityLog(o.id).reverse(), duplicates: duplicatesOf(o, list), project: project ? { id: project.id, name: project.name } : null, canMakeProject: projectReady.includes(o.status) && !o.projectId, statuses: opportunityStates, priorities, sources });
  });

  app.post("/api/opportunities", (req, res) => {
    const body = req.body ?? {}, v = viewer(req), list = all(), existing = body.id ? list.find(x => x.id === body.id) : null;
    if (body.id && !existing) return fail(res, 404, "Opportunity not found");
    const { opportunity, error } = readOpportunity(body, existing);
    if (error) return fail(res, 400, error);
    // A land is approved for pursuit (or taken further) only with its survey numbers on record: the acquisition project
    // has to know exactly what it is buying. Early pricing needs none; this step does.
    if (pursued.includes(opportunity.status) && !pursued.includes(existing?.status) && !(existing && counts().byLand.get(existing.id)))
      return fail(res, 400, "Record the land's survey numbers first: a land is approved for pursuit only with its survey numbers on record");
    const now = new Date().toISOString();
    let action = "Opportunity recorded", detail = opportunity.name;
    if (existing) {
      const changed = Object.keys(opportunity).filter(k => !["brokers"].includes(k) && JSON.stringify(existing[k]) !== JSON.stringify(opportunity[k]));
      if (!changed.length) return res.json(opportunity);
      action = changed.includes("status") ? `Status: ${existing.status} → ${opportunity.status}` : "Opportunity updated";
      detail = changed.map(k => `${k}: ${existing[k] ?? ""} → ${opportunity[k] ?? ""}`).join(" · ");
    } else Object.assign(opportunity, { id: nextId(), createdBy: actor(v), createdAt: now });
    store.saveOpportunity(owned(opportunity), entry(opportunity, actor(v), action, detail));
    // A possible duplicate is shown, never refused: two offers of the same land are worth knowing about.
    res.status(existing ? 200 : 201).json({ ...opportunity, duplicates: duplicatesOf(opportunity, list) });
  });

  // Brokers of an opportunity (review §1: many).
  app.post("/api/opportunities/:id/brokers", (req, res) => {
    const o = all().find(x => x.id === req.params.id), v = viewer(req);
    if (!o) return fail(res, 404, "Opportunity not found");
    const name = text(req.body?.name, 100);
    if (!name) return fail(res, 400, "Name the broker");
    const b = { id: `BRK-${(o.brokers?.length ?? 0) + 1}`, name, firm: text(req.body?.firm, 100), contact: text(req.body?.contact, 100), terms: text(req.body?.terms, 300), addedBy: actor(v), addedOn: new Date().toISOString().slice(0, 10) };
    o.brokers = [...(o.brokers ?? []), b];
    store.saveOpportunity(o, entry(o, actor(v), "Broker added", name));
    res.status(201).json(b);
  });

  // A project from the opportunity, once approved for pursuit: the land work then goes on in the project's plan.
  app.post("/api/opportunities/:id/project", (req, res) => {
    const o = all().find(x => x.id === req.params.id), v = viewer(req);
    if (!o) return fail(res, 404, "Opportunity not found");
    if (o.projectId) return fail(res, 409, "A project was already made from this opportunity");
    if (!projectReady.includes(o.status)) return fail(res, 409, "Approve the land for pursuit first");
    // The same checks as making any project: an administrator, a project manager of the organization.
    const out = projects.createProject({ as: req.body?.as, name: text(req.body?.name, 150) || `Acquisition of ${o.name}`, manager: text(req.body?.manager, 100) || o.manager, propertyIds: [], description: `From land opportunity ${o.id}`, type: text(req.body?.type, 40) || undefined });
    if (out.error) return fail(res, out.code, out.error);
    o.projectId = out.project.id;
    store.saveOpportunity(o, entry(o, actor(v), "Project made", out.project.id));
    // The project's plan starts from the opportunity's parcels in the land register; from then on they change there.
    const parcels = register ? register.seed(o, out.project.id, actor(v)) : 0;
    res.status(201).json({ projectId: out.project.id, parcels });
  });
}
