// The mock API itself. Express runs it on a server; the static build runs it in the browser.
import { longDay, today, year } from "./clock.js";
import { closed, linked } from "./requests.js";
import { dueGroup, isOverdue, propertyStates, riskOf } from "./status.js";
import { analyse } from "./titles/chain.js";
import { seed, tabs, emptyTab, serviceTypes } from "./data.js";
import { fieldRoutes } from "./field.js";
import { agreementRoutes } from "./agreement.js";
import { reportRoutes } from "./reports/routes.js";
import { titleRoutes } from "./titles/routes.js";
import { passportRoutes } from "./passport.js";
import { roomRoutes } from "./rooms.js";
import { projectRoutes } from "./projects.js";
import { planRoutes } from "./plan/routes.js";
import { marketRoutes } from "./market.js";
import { pricingRoutes } from "./pricingDesk.js";
import { opportunityRoutes } from "./opportunityRoutes.js";
import { landRegisterRoutes } from "./landRegisterRoutes.js";
import { searchAll } from "./search.js";
import { siteVisitRoutes } from "./siteVisitRoutes.js";
import { landByStage } from "./opportunities.js";
import { currentTenant, forTenants, inTenant, ownData, ownStore, owned } from "./tenants.js";
import { memoryStore } from "./store/memory.js";

const verificationServices = ["Legal due diligence", "Encumbrance review", "Document collection", "Property valuation"];

// "12.9165, 80.0921" as "12.9165,80.0921"; empty stays empty; null when it is not a place in the world. As in PropertiesController.Spot.
const spot = text => {
  if (!text) return "";
  const m = /^\s*(-?\d{1,2}(?:\.\d{1,8})?)\s*,\s*(-?\d{1,3}(?:\.\d{1,8})?)\s*$/.exec(text);
  return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${m[1]},${m[2]}` : null;
};

export function registerRoutes(server, saved = memoryStore(), files = null) {
  const data = seed();
  const seeded = new Set(data.properties.map(p => p.id));
  // Saved ones: registered here, or a sample one that was corrected (it then replaces the sample).
  for (const p of saved.properties()) {
    const at = data.properties.findIndex(x => x.id === p.id);
    if (at < 0) data.properties.unshift(p); else data.properties[at] = p;
  }
  for (const { kind, row } of saved.requests()) {
    const at = data[kind].findIndex(r => r.id === row.id);
    if (at < 0) data[kind].unshift(row); else data[kind][at] = row;
  }
  // Every list below is that of the organization the request is for.
  const app = forTenants(server, saved), db = ownData(data);

  const find = id => db.properties.find(p => p.id === id);
  const store = ownStore(saved, find);
  const withProperty = rows => rows.map(r => ({ ...r, propertyName: find(r.propertyId)?.name ?? "—" }));
  const text = v => (typeof v === "string" ? v.trim().slice(0, 200) : "");
  const fail = (res, code, error) => res.status(code).json({ error });
  const count = (rows, status) => rows.filter(r => r.status === status).length;

  // The mock has no sign-in; the .NET API answers these differently.
  app.post("/api/demo-requests", (req, res) => res.status(503).json({ error: "This preview cannot receive requests, so nothing has been sent." }));
  app.get("/api/me", (req, res) => res.json({ signInRequired: false, user: null }));
  app.get("/api/verification-services", (req, res) => res.json(verificationServices));

  // ---- Where things stand. Everything is worked out from the records; nothing here is sample data. ----
  // The status follows the workflow, the risk follows the title and the registers, both at the moment of asking.
  const live = p => {
    const titles = store.titles().filter(t => t.propertyId === p.id), { observations, chain } = analyse(p, titles);
    // Files and legal registers exist only in the .NET API.
    return { subdivision: "", plot: "", flat: "", building: "", door: "", location: "", ...p, ...work.stateOf(p.id), risk: riskOf(observations, false, chain.length > 0), docs: "0" };
  };
  const byTime = (a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0);
  // The latest of everything that is logged, newest first.
  const activity = (viewer, propertyId, take) => {
    const titles = store.titles().filter(t => !propertyId || t.propertyId === propertyId), reports = store.reports().filter(r => !propertyId || r.propertyId === propertyId);
    const own = (row, h, what) => ({ at: h.at, actor: h.actor, action: h.action, what, propertyId: row.propertyId, projectId: "", project: "" });
    return [...work.activity(viewer, propertyId),
      ...[...new Set(titles.map(t => t.propertyId))].flatMap(id => store.titleHistory(id).map(h => own({ propertyId: id }, h, `${titles.find(t => t.id === h.instrumentId)?.type ?? ""} · ${h.instrumentId}`))),
      ...reports.flatMap(r => store.history(r.id).map(h => own(r, h, r.title))),
    ].sort(byTime).slice(0, take).map(x => ({ ...x, property: x.propertyId ? find(x.propertyId)?.name ?? "" : "" }));
  };

  app.get("/api/dashboard", (req, res) => {
    const viewer = work.viewerOf(req.query.as), all = db.properties.map(live), steps = work.steps(viewer), day = today();
    res.json({
      stats: [
        ["Registered Properties", all.length, "Records on file", "⌂"],
        ["Properties in work", all.filter(p => ["In progress", "On hold", "Delayed"].includes(p.status)).length, "By the steps of their projects", "◷"],
        ["Overdue steps", steps.filter(s => isOverdue(s, day)).length, "Due date has passed", "⚠"],
        ["Reports Completed", store.reports().filter(r => r.status === "Finalized").length, "Finalized reports", "✓"],
      ],
      recent: all.slice(0, 3),
      properties: propertyStates.map(x => [x, all.filter(p => p.status === x).length]),
      steps: work.byStatus(viewer),
      activity: activity(viewer, "", 12),
      land: landByStage(store.opportunities().filter(inTenant)),
    });
  });

  app.get("/api/properties", (req, res) => {
    const q = text(req.query.q).toLowerCase(), status = text(req.query.status), all = db.properties.map(live);
    const items = all.filter(p =>
      (!status || p.status === status) &&
      (!q || [p.id, p.name, p.owner, p.survey, `${p.survey}/${p.subdivision ?? ""}`, p.plot, p.flat, p.building, p.door, p.address].join(" ").toLowerCase().includes(q)));
    res.json({ states: propertyStates, items });
  });

  // Corrects the particulars of a property; each changed field is kept with its old value. The .NET API has the same.
  app.post("/api/properties/:id", (req, res) => {
    const p = db.properties.find(x => x.id === req.params.id);
    if (!p) return fail(res, 404, "Property not found");
    const fields = ["name", "type", "address", "owner", "survey", "subdivision", "plot", "flat", "building", "door", "location", "area", "village", "taluk", "district", "sro", "pin", "parcelId"];
    const input = Object.fromEntries(fields.map(f => [f, text(req.body?.[f])]));
    const missing = ["name", "type", "address", "owner", "survey"].filter(f => !input[f]);
    if (missing.length) return fail(res, 400, `Required: ${missing.join(", ")}`);
    input.location = spot(input.location);
    // A survey-number record may name the land parcel it belongs to; the parcel must exist.
    if (input.parcelId && !store.landParcels().filter(inTenant).some(x => x.id === input.parcelId)) return fail(res, 400, "Choose a parcel of a land");
    if (input.location === null) return fail(res, 400, "Enter the location as latitude, longitude, for example 12.916500, 80.092100");
    const changed = fields.filter(f => input[f] !== (p[f] ?? ""));
    Object.assign(p, input);
    if (changed.length) store.saveProperty?.(p, changed);
    res.json(live(p));
  });

  app.get("/api/properties/:id", (req, res) => {
    const p = find(req.params.id);
    return p ? res.json(live(p)) : fail(res, 404, "Property not found");
  });

  // Certificates are read only by the .NET API, so here the people and the layout are empty.
  app.get("/api/deed-people/:id", (req, res) => find(req.params.id) ? res.json({ sources: [], all: req.query.all === "true", others: 0, view: { total: 0, transactions: 0, items: [], deeds: [], groups: [] } }) : fail(res, 404, "Property not found"));
  app.get("/api/deed-history/:id", (req, res) => find(req.params.id) ? res.json({ certificates: 0, registers: true, items: [] }) : fail(res, 404, "Property not found"));
  app.get("/api/layout/:id", (req, res) => { const p = find(req.params.id); return p ? res.json({ sources: [], plot: p.plot ?? "", own: null, layout: { used: 0, entries: 0, blocks: [], alone: [], conflicts: [] } }) : fail(res, 404, "Property not found"); });

  app.get("/api/properties/:id/:tab", (req, res) => {
    const p = find(req.params.id), { tab } = req.params;
    if (!p) return fail(res, 404, "Property not found");
    if (!Object.hasOwn(tabs, tab)) return fail(res, 404, "Unknown section");
    const viewer = work.viewerOf(req.query.as);
    if (tab === "overview") return res.json({ facts: tabs.overview(p).facts, steps: work.openSteps(viewer, p.id), activity: activity(viewer, p.id, 8) });
    if (tab === "activity") return res.json({ activity: activity(viewer, p.id, 200) });
    const view = tab === "reports-services" ? { ...db, serviceRequests: shown(db.serviceRequests, req) } : db;
    res.json(seeded.has(p.id) ? tabs[tab](p, view) : emptyTab(tab, p, view));
  });

  app.post("/api/properties", (req, res) => {
    const fields = ["name", "type", "address", "owner", "survey", "subdivision", "plot", "flat", "building", "door", "location", "area", "village", "taluk", "district", "sro", "pin", "parcelId"];
    const input = Object.fromEntries(fields.map(f => [f, text(req.body?.[f])]));
    const missing = ["name", "type", "address", "owner", "survey"].filter(f => !input[f]);
    if (missing.length) return fail(res, 400, `Required: ${missing.join(", ")}`);
    input.location = spot(input.location);
    // A survey-number record may name the land parcel it belongs to; the parcel must exist.
    if (input.parcelId && !store.landParcels().filter(inTenant).some(x => x.id === input.parcelId)) return fail(res, 400, "Choose a parcel of a land");
    if (input.location === null) return fail(res, 400, "Enter the location as latitude, longitude, for example 12.916500, 80.092100");
    const next = Math.max(...data.properties.map(p => Number(p.id.slice(-5)))) + 1;
    const created = { id: `PROP-${year()}-${String(next).padStart(5, "0")}`, ...input };
    store.addProperty(owned(created));
    data.properties.unshift(owned(created));
    res.status(201).json(live(created));
  });

  // ---- Requests, and the projects they start ----
  const shown = (rows, req) => { const viewer = work.viewerOf(req.query.as ?? req.body?.as); return rows.map(r => linked(r, work.startedBy(r.id, viewer))); };
  const keep = (kind, row) => {
    const kept = owned(row), at = data[kind].findIndex(r => r.id === row.id);
    if (at < 0) data[kind].unshift(kept); else data[kind][at] = kept;
    store.saveRequest(kind, kept);
  };
  // An administrator says no, with a reason. One that has started a project is past that.
  const decline = kind => (req, res) => {
    if (!work.viewerOf(req.body?.as).admin) return fail(res, 403, "Only an administrator can do this");
    const row = db[kind].find(r => r.id === req.params.id), note = text(req.body?.reason);
    if (!row) return fail(res, 404, "Request not found");
    if (closed.includes(row.status) || work.startedBy(row.id, { admin: true }).project) return fail(res, 409, "This request is no longer open");
    if (!note) return fail(res, 400, "Give the reason");
    keep(kind, { ...row, status: "Declined", note });
    res.json(withProperty(shown([db[kind].find(r => r.id === row.id)], req))[0]);
  };

  app.get("/api/requests", (req, res) => {
    const items = withProperty(shown(db.requests, req));
    res.json({
      stats: [["Total requests", items.length, "All requests", "▤"], ["Waiting for a decision", count(items, "Pending"), "Start a project or decline", "⚠"], ["In progress", count(items, "In progress") + count(items, "Accepted"), "Being worked", "◷"], ["Completed", count(items, "Completed"), "Closed", "✓"]],
      items,
    });
  });

  app.post("/api/requests", (req, res) => {
    const p = find(text(req.body?.propertyId)), service = text(req.body?.service);
    if (!p) return fail(res, 400, "Choose a registered property");
    if (!verificationServices.includes(service)) return fail(res, 400, "Choose a service");
    const next = Math.max(...data.requests.map(r => Number(r.id.slice(-4)))) + 1;
    const created = { id: `REQ-${String(next).padStart(4, "0")}`, propertyId: p.id, service, assignee: "Unassigned", requestedOn: longDay(), dueOn: "—", status: "Pending" };
    keep("requests", created);
    res.status(201).json(shown([created], req)[0]);
  });
  app.post("/api/requests/:id/decline", decline("requests"));

  // The work list: every open step that this person has to do or approve, and those of the projects they manage.
  app.get("/api/tasks", (req, res) => {
    // One list: the steps of the projects and the work and decisions of their plans.
    const viewer = work.viewerOf(req.query.as), steps = work.worklist(viewer), planned = plans.worklist(viewer), byDue = (a, b) => ((a.dueOn || "9999") < (b.dueOn || "9999") ? -1 : (a.dueOn || "9999") > (b.dueOn || "9999") ? 1 : 0);
    const list = { mine: [...steps.mine, ...planned.mine, ...pricing.work(viewer), ...siteVisits.work(viewer.name)].sort(byDue), team: [...steps.team, ...planned.team].sort(byDue) }, day = today(), of = group => list.mine.filter(r => dueGroup(r.dueOn, day) === group).length;
    res.json({
      stats: [["My open work", list.mine.length, "To do or to approve", "▤"], ["Overdue", of("Overdue"), "Due date has passed", "⚠"], ["Due within a week", of("Today") + of("This week"), "Including today", "◷"], ["To approve", list.mine.filter(r => r.todo === "Approve").length, "Submitted by others", "✓"]],
      ...list,
    });
  });

  // The people and firms the company works with on land. The kinds of the old property product (customer, developer,
  // valuer) are no longer offered; an organization recorded with one keeps it.
  const segments = ["Broker", "Advocate", "Surveyor", "Liaison agent", "Bank", "Other"], oldSegments = ["Customer", "Valuer", "Developer"], partnerStates = ["Active", "Onboarding", "Inactive"];
  app.get("/api/partners", (req, res) => res.json({
    stats: [["Organizations", db.partners.length, "On record", "▣"], ["Active", count(db.partners, "Active"), "Working with us", "✓"], ["Onboarding", count(db.partners, "Onboarding"), "Setup in progress", "◷"], ["Segments", new Set(db.partners.map(p => p.segment)).size, "Kinds of organization", "▤"]],
    items: db.partners, segments, states: partnerStates,
  }));
  // Adds a customer or partner organization, or changes one. Kept only while the mock runs; the .NET API stores them.
  const savePartner = (req, res) => {
    const row = req.params.id ? db.partners.find(p => p.id === req.params.id) : null, name = text(req.body?.name).slice(0, 150), status = req.body?.status ?? "Active";
    if (req.params.id && !row) return fail(res, 404, "Organization not found");
    if (!name) return fail(res, 400, "Name the organization");
    if (!segments.includes(req.body?.segment) && !(row && oldSegments.includes(req.body?.segment) && row.segment === req.body.segment)) return fail(res, 400, "Choose what kind of organization it is");
    if (!partnerStates.includes(status)) return fail(res, 400, "Choose a status");
    if (db.partners.some(p => p.name.toLowerCase() === name.toLowerCase() && p !== row)) return fail(res, 400, "That name is already used");
    const next = Math.max(126, ...data.partners.map(p => Number(p.id.slice(4)))) + 1;
    const saved = Object.assign(row ?? owned({ id: `ORG-${String(next).padStart(4, "0")}`, users: 0 }), { name, segment: req.body.segment, contact: text(req.body?.contact), status });
    if (!row) data.partners.unshift(saved);
    res.status(row ? 200 : 201).json(saved);
  };
  app.post("/api/partners", savePartner);
  app.post("/api/partners/:id", savePartner);

  app.get("/api/reports", (req, res) => {
    const viewer = work.viewerOf(req.query.as), reports = store.reports(), done = reports.filter(r => ["Finalized", "Superseded"].includes(r.status) && r.finalizedAt);
    const days = done.map(r => (Date.parse(r.finalizedAt) - Date.parse(r.createdAt)) / 864e5), performance = work.performance(viewer);
    res.json({
      stats: [
        ["Reports made", reports.length, "All revisions", "▤"],
        ["Finalized reports", done.length, "Including replaced ones", "✓"],
        ["Days to finalize", days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length * 10) / 10 : "—", "Average, from first draft", "◷"],
        ["Steps approved", performance.reduce((n, r) => n + r.approved, 0), "In your projects", "☑"],
      ],
      recent: withProperty([...reports].reverse().slice(0, 10).map(r => ({ id: r.id, propertyId: r.propertyId, title: r.title, status: r.status, createdAt: r.createdAt }))),
      performance,
    });
  });
  app.get("/api/report-center", (req, res) => {
    const reports = store.reports(), services = withProperty(shown(db.serviceRequests, req)), open = services.filter(r => !closed.includes(r.status));
    res.json({
      stats: [
        ["Finalized reports", reports.filter(r => r.status === "Finalized").length, "Ready to issue", "▤"],
        ["Reports in work", reports.filter(r => ["Draft", "In review", "Changes requested", "Approved"].includes(r.status)).length, "Draft to approved", "✎"],
        ["Open service requests", open.length, "Not yet completed", "§"],
        ["Completed service requests", count(services, "Completed"), "Closed", "✓"],
      ],
      services,
    });
  });

  app.get("/api/service-types", (req, res) => res.json(serviceTypes));

  app.post("/api/service-requests", (req, res) => {
    const p = find(text(req.body?.propertyId)), service = text(req.body?.service);
    if (!p) return fail(res, 400, "Choose a registered property");
    if (!serviceTypes.includes(service)) return fail(res, 400, "Choose a listed service");
    const next = Math.max(...data.serviceRequests.map(r => Number(r.id.slice(-4)))) + 1;
    const created = { id: `DOC-${year()}-${String(next).padStart(4, "0")}`, propertyId: p.id, service, assignee: "Unassigned", stage: "Request received", nextAction: "Provide party and transaction details", status: "Awaiting documents" };
    keep("serviceRequests", created);
    res.status(201).json(shown([created], req)[0]);
  });
  app.post("/api/service-requests/:id/decline", decline("serviceRequests"));

  fieldRoutes(app, db);
  reportRoutes(app, { store, find, isSeeded: id => seeded.has(id) });
  agreementRoutes(app, db, store);
  titleRoutes(app, { store, find });
  roomRoutes(app, { store, find });
  const work = projectRoutes(app, { store, find, properties: () => db.properties, accounts: () => (currentTenant() === "demo" ? db.admin.users.map(u => u.name) : []), findRequest: id => [...db.requests, ...db.serviceRequests].find(r => r.id === id) });
  const plans = planRoutes(app, { store, projects: work, find, files });
  marketRoutes(app, store);
  const pricing = pricingRoutes(app, store, work, files);
  const register = landRegisterRoutes(app, store, work, plans, { measure: pricing.measure });
  opportunityRoutes(app, store, work, { measure: pricing.measure, register });
  const siteVisits = siteVisitRoutes(app, store, work);
  passportRoutes(app, { store, find, isSeeded: id => seeded.has(id) });
  // Global search over what this person may see: the organization's land records, and the projects they are on.
  app.get("/api/search", (req, res) => {
    const viewer = work.viewerOf(req.query.as), mine = rows => rows.filter(inTenant);
    res.json(searchAll({
      opportunities: mine(store.opportunities()), parcels: mine(store.landParcels()), pricing: mine(store.pricingRequests()), competitors: mine(store.competitors()),
      projects: work.seen(viewer), properties: db.properties,
    }, text(req.query.q, 100)));
  });

  app.get("/api/admin", (req, res) => res.json(db.admin));
}
