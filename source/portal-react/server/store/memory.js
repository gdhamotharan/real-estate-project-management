// Keeps data only while the process (or browser tab) is running. Used by tests and the static build.
const copy = v => JSON.parse(JSON.stringify(v));

export function memoryStore() {
  const properties = [], reports = new Map(), history = [], templates = new Map(), drafts = new Map();
  const titles = new Map(), titleLog = [];
  const rooms = new Map(), roomHistory = [];
  const requests = new Map(), attributeDefs = new Map(), grants = new Map(), tenants = new Map(), holidays = new Map(), outsiders = new Map(), projectTypes = new Map(), catalogue = new Map(), projects = new Map(), projectHistory = [], projectFiles = new Map(), fileContents = new Map(), plans = new Map(), planHistory = [], fieldPhotos = new Map(), competitors = new Map(), pricing = new Map(), pricingLog = [], pricingSettings = new Map(), pricingImports = new Map(), pricingReports = [], pricingPhotos = new Map(), opportunities = new Map(), opportunityLog = [], landParcels = new Map(), landOwners = new Map(), landLog = [], landSettings = new Map(), siteVisits = new Map();
  return {
    persistent: false,
    attributeDefs: () => [...attributeDefs.values()].map(copy),
    saveAttributeDef: d => { attributeDefs.set(d.code, copy(d)); },
    removeAttributeDef: code => { attributeDefs.delete(code); },
    grants: () => [...grants.values()].map(copy),
    saveGrant: g => { const id = Math.max(0, ...grants.keys()) + 1; grants.set(id, { ...copy(g), id }); return id; },
    removeGrant: id => { grants.delete(id); },
    requests: () => [...requests.values()].map(copy),
    saveRequest: (kind, row) => { requests.set(row.id, { kind, row: copy(row) }); },
    people: () => [...outsiders.values()].map(copy),
    savePerson: p => { const id = p.id ?? Math.max(0, ...outsiders.keys()) + 1; outsiders.set(id, { ...copy(p), id }); return id; },
    holidays: () => [...holidays.values()].map(copy),
    saveHoliday: h => { holidays.set(`${h.tenant} ${h.day}`, copy(h)); },
    removeHoliday: h => { holidays.delete(`${h.tenant} ${h.day}`); },
    tenants: () => [...tenants.values()].map(copy),
    saveTenant: t => { tenants.set(t.code, copy(t)); },
    catalogue: () => [...catalogue.values()].map(copy),
    saveCatalogue: e => { catalogue.set(`${e.tenant} ${e.kind} ${e.code}`, copy(e)); },
    removeCatalogue: e => { catalogue.delete(`${e.tenant} ${e.kind} ${e.code}`); },
    projectTypes: () => [...projectTypes.values()].map(copy),
    saveProjectType: type => { projectTypes.set(type.code, copy(type)); },
    removeProjectType: code => { projectTypes.delete(code); },
    projects: () => [...projects.values()].map(copy),
    projectLog: projectId => projectHistory.filter(h => h.projectId === projectId).map(copy),
    saveProject: (project, entry) => { projects.set(project.id, copy(project)); projectHistory.push(copy(entry)); },
    // The plan of a project (server/plan): one record for each project, and who changed what.
    plan: projectId => (plans.has(projectId) ? copy(plans.get(projectId)) : null),
    planLog: projectId => planHistory.filter(h => h.projectId === projectId).map(copy),
    savePlan: (plan, entry) => { plans.set(plan.projectId, copy(plan)); planHistory.push(copy(entry)); },
    logPlan: entry => { planHistory.push(copy(entry)); },
    // Competing projects, each with its surveys.
    competitors: () => [...competitors.values()].map(copy),
    saveCompetitor: c => { competitors.set(c.id, copy(c)); },
    pricingRequests: () => [...pricing.values()].map(copy),
    savePricingRequest: (r, entry) => { pricing.set(r.id, copy(r)); if (entry) pricingLog.push(copy(entry)); },
    pricingLog: id => pricingLog.filter(e => e.requestId === id).map(copy),
    pricingSettings: tenant => copy(pricingSettings.get(tenant) ?? null),
    savePricingSettings: (tenant, s) => { pricingSettings.set(tenant, copy(s)); },
    pricingImports: () => [...pricingImports.values()].map(copy),
    savePricingImport: b => { pricingImports.set(b.id, copy(b)); },
    pricingReports: requestId => pricingReports.filter(r => r.requestId === requestId).map(copy),
    savePricingReport: r => { pricingReports.push(copy(r)); },
    landParcels: () => [...landParcels.values()].map(copy),
    saveLandParcel: (p, entry) => { landParcels.set(p.id, copy(p)); if (entry) landLog.push(copy(entry)); },
    landLog: id => landLog.filter(e => e.parcelId === id).map(copy),
    landOwners: () => [...landOwners.values()].map(copy),
    saveLandOwner: o => { landOwners.set(o.id, copy(o)); },
    landSettings: tenant => copy(landSettings.get(tenant) ?? null),
    saveLandSettings: (tenant, s) => { landSettings.set(tenant, copy(s)); },
    opportunities: () => [...opportunities.values()].map(copy),
    // Site visits of lands (server/siteVisits.js), each with its own history.
    siteVisits: () => [...siteVisits.values()].map(copy),
    saveSiteVisit: v => { siteVisits.set(v.id, copy(v)); },
    saveOpportunity: (o, entry) => { opportunities.set(o.id, copy(o)); if (entry) opportunityLog.push(copy(entry)); },
    opportunityLog: id => opportunityLog.filter(e => e.opportunityId === id).map(copy),
    pricingPhoto: id => pricingPhotos.get(id) ?? null,
    savePricingPhoto: (meta, content) => { if (!pricingPhotos.has(meta.id)) pricingPhotos.set(meta.id, { meta: copy(meta), content: Buffer.from(content) }); },
    // Photos from site visits: the file once, never replaced.
    photo: id => fieldPhotos.get(id) ?? null,
    savePhoto: (meta, content) => { if (!fieldPhotos.has(meta.id)) fieldPhotos.set(meta.id, { meta: copy(meta), content: Buffer.from(content) }); },
    files: projectId => [...projectFiles.values()].filter(f => f.projectId === projectId).map(copy),
    fileContent: id => fileContents.get(id) ?? null,
    // The content is given only for a new file and never replaced.
    saveFile: (file, entry, content) => { projectFiles.set(file.id, copy(file)); if (content) fileContents.set(file.id, Buffer.from(content)); projectHistory.push(copy(entry)); },
    rooms: () => [...rooms.values()].map(copy),
    roomLog: roomId => roomHistory.filter(h => h.roomId === roomId).map(copy),
    saveRoom: (room, entry) => { rooms.set(room.id, copy(room)); roomHistory.push(copy(entry)); },
    titles: () => [...titles.values()].map(copy),
    titleHistory: propertyId => titleLog.filter(h => h.propertyId === propertyId).map(copy),
    saveTitle: (record, entry) => { titles.set(record.id, copy(record)); titleLog.push(copy(entry)); },
    templates: () => [...templates.values()].map(copy),
    saveTemplate: t => { templates.set(t.id, copy(t)); },
    removeTemplate: id => { templates.delete(id); },
    draft: key => (drafts.has(key) ? copy(drafts.get(key)) : null),
    saveDraft: (key, value) => { drafts.set(key, copy(value)); },
    properties: () => copy(properties),
    addProperty: p => { properties.unshift(copy(p)); },
    saveProperty: p => { const at = properties.findIndex(x => x.id === p.id); if (at >= 0) properties[at] = copy(p); },
    reports: () => [...reports.values()].map(copy),
    report: id => (reports.has(id) ? copy(reports.get(id)) : null),
    history: id => history.filter(h => h.reportId === id).map(copy),
    // Saves reports and their history entries together.
    save(changed, entries) {
      changed.forEach(r => reports.set(r.id, copy(r)));
      history.push(...copy(entries));
    },
  };
}
