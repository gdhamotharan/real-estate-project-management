// Routes of the land register (rules in server/landRegister.js). Anyone of the organization reads it and records
// parcels, survey numbers and owners of an opportunity; an administrator sets the duplicate rules. A parcel that is in
// a project's plan is changed there: the register shows its status from the plan and refuses to change it.
// The .NET API has the same routes in Controllers/LandRegisterController.cs. This file also runs in the browser.
import { currentTenant, inTenant, owned } from "./tenants.js";
import { acquiredStates, assembly, defaultRules, duplicateReasons, legalStates, parcelStates, readOwnerShare, readParcel, readSurveyNumber } from "./landRegister.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// `measure` works out a pricing request's outcome (server/pricing.js), for the pricing shown on each parcel.
export function landRegisterRoutes(app, store, projects, plans, { measure = r => ({ outcome: "" }) } = {}) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const viewer = req => projects.viewerOf(text(req.body?.as ?? req.query.as, 100));
  const actor = v => v.name || "Administrator";
  const rules = () => ({ ...defaultRules, ...(store.landSettings(currentTenant())?.rules ?? {}) });
  const seq = (list, prefix, width) => `${prefix}${String(Math.max(0, ...list.map(x => Number(x.id.slice(prefix.length)) || 0)) + 1).padStart(width, "0")}`;
  const entry = (p, who, action, detail = "") => ({ parcelId: p.id, at: new Date().toISOString(), actor: who, action, detail: String(detail).slice(0, 500) });

  // Plans that already have parcels: each project gets an opportunity (if it has none) and its parcels are registered
  // under it, linked both ways. Done once per parcel.
  function registerPlans() {
    for (const project of projects.all()) {
      const fromPlan = plans.planParcels(project.id).filter(p => !p.landParcelId);
      if (!fromPlan.length) continue;
      let o = store.opportunities().filter(inTenant).find(x => x.projectId === project.id);
      if (!o) {
        o = owned({ id: seq(store.opportunities(), "OPP-", 5), name: project.name, village: "", taluk: "", district: "", state: "Karnataka", pinCode: "", coordinates: "", extentAcres: null, roadWidth: "", roadAccess: "", landClassification: "", dealType: "", source: "Other", landHead: "", manager: "", priority: "Medium", status: "Approved for pursuit", expectedPrice: null, identifiedOn: "", recommendation: "", notes: "Made for a project that existed before land opportunities.", projectId: project.id, createdBy: "LandIntel", createdAt: new Date().toISOString() });
        store.saveOpportunity(o, { opportunityId: o.id, at: new Date().toISOString(), actor: "LandIntel", action: "Opportunity made for an existing project", detail: project.id });
      }
      // Opening the plan now that its land is known registers its parcels (server/plan/landLink.js), each once.
      plans.refresh(project.id);
    }
  }

  const parcelsOf = opportunityId => store.landParcels().filter(inTenant).filter(p => p.opportunityId === opportunityId);
  // A parcel as shown: for one in a project, its status and extent come from the plan, the one place it changes.
  function shown(p) {
    if (!p.planProjectId) return { ...p, managedIn: "" };
    const live = plans.planParcels(p.planProjectId).find(x => x.id === p.planParcelId);
    return { ...p, status: live?.stage ?? p.status, claimed: live?.claimed ?? p.claimed, managedIn: p.planProjectId };
  }
  const findParcel = (req, res) => { const p = store.landParcels().filter(inTenant).find(x => x.id === req.params.pid); if (!p) fail(res, 404, "Parcel not found"); else if (p.planProjectId) fail(res, 409, `This parcel is in project ${p.planProjectId}: change it in the project's plan`); return p?.planProjectId ? null : p; };
  const allParcels = () => store.landParcels().filter(inTenant);
  // A duplicate is refused unless a person says why it is not one; the reason is kept in the history.
  const override = body => (body?.allowDuplicate ? text(body.reason, 300) : "");

  app.get("/api/opportunities/:id/land", (req, res) => {
    registerPlans();
    const o = store.opportunities().filter(inTenant).find(x => x.id === req.params.id);
    if (!o) return fail(res, 404, "Opportunity not found");
    const parcels = parcelsOf(o.id).map(shown), everyone = allParcels(), requests = store.pricingRequests().filter(inTenant).filter(r => r.parcelIds?.length);
    // Each parcel with the pricing requests that named it.
    const pricingOf = p => requests.filter(r => r.parcelIds.includes(p.id)).map(r => { const m = measure(r); return { id: r.id, outcome: m.outcome, recommendation: r.recommendation, price: r.price, revertOn: r.revertOn, receivedOn: r.receivedOn }; });
    res.json({
      parcels: parcels.map(p => ({ ...p, pricing: pricingOf(p), duplicates: duplicateReasons({ parcel: p }, everyone, rules()), history: store.landLog(p.id).reverse().slice(0, 30) })),
      summary: assembly(parcels), statuses: parcelStates, acquiredStates, legalStates, rules: rules(), owners: store.landOwners().filter(inTenant).map(w => ({ id: w.id, name: w.name, relation: w.relation })),
    });
  });

  app.post("/api/opportunities/:id/parcels", (req, res) => {
    const o = store.opportunities().filter(inTenant).find(x => x.id === req.params.id), v = viewer(req), body = req.body ?? {};
    if (!o) return fail(res, 404, "Opportunity not found");
    const existing = body.id ? allParcels().find(p => p.id === body.id && p.opportunityId === o.id) : null;
    if (body.id && !existing) return fail(res, 404, "Parcel not found");
    if (existing?.planProjectId) return fail(res, 409, `This parcel is in project ${existing.planProjectId}: change it in the project's plan`);
    const { parcel, error } = readParcel(body, existing);
    if (error) return fail(res, 400, error);
    if (parcel.adjoins.some(id => !parcelsOf(o.id).some(p => p.id === id && p.id !== parcel.id))) return fail(res, 400, "An adjoining parcel must be a parcel of this opportunity");
    const dups = duplicateReasons({ parcel: { ...parcel, opportunityId: o.id } }, allParcels(), rules()), why = override(body);
    if (dups.length && !why) return res.status(409).json({ error: "This parcel may already be recorded", duplicates: dups, code: "DUPLICATE" });
    const now = new Date().toISOString();
    if (!existing) Object.assign(parcel, { id: seq(store.landParcels(), "LP-", 5), opportunityId: o.id, links: [{ opportunityId: o.id, from: now, to: "" }], createdBy: actor(v), createdAt: now, owners: [] });
    const changed = existing ? Object.keys(parcel).filter(k => !["surveys", "owners", "links"].includes(k) && JSON.stringify(existing[k]) !== JSON.stringify(parcel[k])) : [];
    if (existing && !changed.length) return res.json(shown(parcel));
    const action = !existing ? "Parcel recorded" : changed.includes("status") ? `Status: ${existing.status} → ${parcel.status}` : "Parcel changed";
    store.saveLandParcel(owned(parcel), entry(parcel, actor(v), action, [existing ? changed.map(k => `${k}: ${JSON.stringify(existing[k])} → ${JSON.stringify(parcel[k])}`).join(" · ") : parcel.name, why && `Not a duplicate: ${why}`].filter(Boolean).join(" · ")));
    res.status(existing ? 200 : 201).json(shown(parcel));
  });

  app.post("/api/land-parcels/:pid/surveys", (req, res) => {
    const p = findParcel(req, res); if (!p) return;
    const body = req.body ?? {}, v = viewer(req), existing = body.id ? p.surveys.find(s => s.id === body.id) : null;
    if (body.id && !existing) return fail(res, 404, "Survey number not found");
    const { survey, error } = readSurveyNumber(body, existing);
    if (error) return fail(res, 400, error);
    if (p.surveys.some(s => s.id !== survey.id && s.number.toLowerCase() === survey.number.toLowerCase() && (s.subdivision || "").toLowerCase() === (survey.subdivision || "").toLowerCase())) return fail(res, 400, "This parcel already has that survey number");
    const dups = duplicateReasons({ parcel: p, survey }, allParcels(), rules()), why = override(body);
    if (dups.length && !why) return res.status(409).json({ error: "This survey number may already be recorded", duplicates: dups, code: "DUPLICATE" });
    if (!existing) survey.id = `${p.id}-S${Math.max(0, ...p.surveys.map(s => Number(s.id.split("-S")[1]) || 0)) + 1}`;
    p.surveys = existing ? p.surveys.map(s => (s.id === survey.id ? survey : s)) : [...p.surveys, survey];
    store.saveLandParcel(p, entry(p, actor(v), existing ? "Survey number changed" : "Survey number added", [`${survey.number}${survey.subdivision ? `/${survey.subdivision}` : ""}`, existing && existing.legal !== survey.legal && `${existing.legal} → ${survey.legal}`, why && `Not a duplicate: ${why}`].filter(Boolean).join(" · ")));
    res.status(existing ? 200 : 201).json(survey);
  });

  // An owner of a survey number (or of the parcel, when the survey number is not known), with share and extent.
  app.post("/api/land-parcels/:pid/owners", (req, res) => {
    const p = findParcel(req, res); if (!p) return;
    const body = req.body ?? {}, v = viewer(req), { owner, error } = readOwnerShare(body);
    if (error) return fail(res, 400, error);
    const surveyId = text(body.surveyId, 40), survey = surveyId ? p.surveys.find(s => s.id === surveyId) : null;
    if (surveyId && !survey) return fail(res, 404, "Survey number not found");
    let record = owner.ownerId ? store.landOwners().filter(inTenant).find(w => w.id === owner.ownerId) : null;
    if (owner.ownerId && !record) return fail(res, 404, "Owner not found");
    if (!record) { record = owned({ id: seq(store.landOwners(), "LO-", 5), name: owner.name, relation: owner.relation, contact: owner.contact, createdBy: actor(v), createdAt: new Date().toISOString() }); store.saveLandOwner(record); }
    const share = { ownerId: record.id, name: record.name, relation: record.relation, contact: record.contact, share: owner.share, extent: owner.extent };
    const list = survey ? survey.owners : p.owners ?? [];
    if (list.some(x => x.ownerId === record.id)) return fail(res, 400, "This owner is already on it");
    if (survey && survey.owners.reduce((n, x) => n + (x.extent || 0), 0) + share.extent > survey.extent) return fail(res, 400, "The owners' extents add up to more than the survey number");
    if (survey) survey.owners = [...survey.owners, share]; else p.owners = [...(p.owners ?? []), share];
    store.saveLandParcel(p, entry(p, actor(v), "Owner added", `${record.name}${survey ? ` · ${survey.number}${survey.subdivision ? `/${survey.subdivision}` : ""}` : ""}${share.share ? ` · ${share.share}` : ""}`));
    res.status(201).json(share);
  });

  // A parcel moved to another opportunity (for example two offers found to be the same land); its path is kept.
  app.post("/api/land-parcels/:pid/move", (req, res) => {
    const p = findParcel(req, res); if (!p) return;
    const v = viewer(req), to = store.opportunities().filter(inTenant).find(o => o.id === text(req.body?.opportunityId, 20));
    if (!to) return fail(res, 400, "Choose the opportunity to move it to");
    if (to.id === p.opportunityId) return fail(res, 400, "It is already in that opportunity");
    const now = new Date().toISOString(), from = p.opportunityId;
    p.links = [...(p.links ?? []).map(l => (l.to ? l : { ...l, to: now })), { opportunityId: to.id, from: now, to: "" }];
    p.opportunityId = to.id; p.adjoins = [];
    store.saveLandParcel(p, entry(p, actor(v), "Moved to another opportunity", `${from} → ${to.id}${text(req.body?.reason, 300) ? ` · ${text(req.body.reason, 300)}` : ""}`));
    res.json(shown(p));
  });

  // Every parcel with its land, to choose the parcel a survey-number record belongs to.
  // Every landowner once, with the lands, survey numbers and extent (square feet) they hold. Contact details are
  // restricted and are not part of the list. Owners recorded only by name (from older plans) are listed by name.
  app.get("/api/land-owners", (req, res) => {
    const lands = new Map(store.opportunities().filter(inTenant).map(o => [o.id, o.name])), owners = new Map(store.landOwners().filter(inTenant).map(w => [w.id, w])), rows = new Map();
    const add = (share, parcel, survey) => {
      const key = share.ownerId || `name:${share.name}`, w = owners.get(share.ownerId);
      const row = rows.get(key) ?? { id: share.ownerId || "", name: w?.name ?? share.name, relation: w?.relation ?? share.relation ?? "", lands: [], surveys: [], extent: 0 };
      if (!row.lands.some(l => l.id === parcel.opportunityId)) row.lands.push({ id: parcel.opportunityId, name: lands.get(parcel.opportunityId) ?? parcel.opportunityId });
      if (survey) row.surveys.push(survey.subdivision ? `${survey.number}/${survey.subdivision}` : survey.number);
      row.extent += share.extent || 0; rows.set(key, row);
    };
    for (const p of allParcels()) { for (const sv of p.surveys ?? []) for (const o of sv.owners ?? []) add(o, p, sv); for (const o of p.owners ?? []) add(o, p, null); }
    for (const w of owners.values()) if (![...rows.values()].some(r => r.id === w.id)) rows.set(w.id, { id: w.id, name: w.name, relation: w.relation ?? "", lands: [], surveys: [], extent: 0 });
    res.json({ items: [...rows.values()].sort((a, b) => a.name.localeCompare(b.name)) });
  });

  app.get("/api/land-parcels", (req, res) => {
    const names = new Map(store.opportunities().filter(inTenant).map(o => [o.id, o.name]));
    res.json({ items: allParcels().sort((a, b) => (a.id < b.id ? -1 : 1)).map(p => ({ id: p.id, name: p.name, village: p.village, opportunityId: p.opportunityId, opportunity: names.get(p.opportunityId) ?? "" })) });
  });

  app.get("/api/land-settings", (req, res) => res.json({ rules: rules(), canChange: viewer(req).admin }));
  app.post("/api/land-settings", (req, res) => {
    const v = viewer(req);
    if (!v.admin) return fail(res, 403, "Only an administrator can do this");
    const b = req.body ?? {}, metres = Number(b.withinMetres);
    if (!Number.isFinite(metres) || metres < 0 || metres > 5000) return fail(res, 400, "The distance is from 0 to 5,000 metres");
    store.saveLandSettings(currentTenant(), { rules: { sameSurveyNumber: !!b.sameSurveyNumber, withinMetres: Math.round(metres), boundaryOverlap: !!b.boundaryOverlap }, changedBy: actor(v), changedAt: new Date().toISOString() });
    res.json({ rules: rules() });
  });

  /** When a project is made from an opportunity, its plan gets the opportunity's parcels, linked both ways. */
  return {
    registerPlans,
    seed(opportunity, projectId, who) {
      const parcels = parcelsOf(opportunity.id).filter(p => !p.planProjectId && p.status !== "Dropped");
      if (!parcels.length) return 0;
      const made = plans.seedParcels(projectId, parcels, { dealType: opportunity.dealType, actor: who });
      for (const p of parcels) store.saveLandParcel({ ...p, planProjectId: projectId, planParcelId: made[p.id] }, entry(p, who, "Put into the project plan", `${projectId} · ${made[p.id]}`));
      return parcels.length;
    },
  };
}
