// Organizations in the mock API. The request names its organization in the X-Tenant header (or ?tenant=); with none it is
// the demo organization, which always exists. There is no sign-in here, so this separates lists but protects nothing.
// The .NET API takes the organization from the account, see Data/Tenancy.cs.
export const defaultTenant = { code: "demo", name: "Demo organization" };
const clean = v => (typeof v === "string" ? v.trim().slice(0, 200).toLowerCase() : "");
export const tenantOf = req => clean(req.get?.("X-Tenant") || req.query?.tenant) || defaultTenant.code;

// This file also runs inside the browser (src/static-api.js), so it uses nothing that only Node has.
// Set at the start of each request. That is safe because these handlers never wait; one that does must use tenantOf(req).
let now = defaultTenant.code;
export const currentTenant = () => now;
export const inTenant = row => (row.tenant ?? defaultTenant.code) === now;
// Rows of the demo organization are left as they are.
export const owned = row => (now === defaultTenant.code ? row : { ...row, tenant: now });
export const tenantsOf = store => [defaultTenant, ...store.tenants().filter(t => t.code !== defaultTenant.code)];

// The routes of `server`, each run for the organization of its request.
export function forTenants(server, store) {
  // These two work also when the browser remembers an organization that is gone.
  const always = ["/api/me", "/api/tenants"];
  const within = (path, handler) => (req, res, next) => {
    const code = tenantOf(req), known = tenantsOf(store).some(t => t.code === code);
    if (!known && !always.includes(path)) return res.status(404).json({ error: "Organization not found" });
    now = known ? code : defaultTenant.code;
    return handler(req, res, next);
  };
  // The last handler runs in the organization; any before it (an upload reader) run as they are.
  return { get: (path, ...h) => server.get(path, ...h.slice(0, -1), within(path, h.at(-1))), post: (path, ...h) => server.post(path, ...h.slice(0, -1), within(path, h.at(-1))) };
}

// The lists of the sample data, limited to the organization of the request. `all` is for numbering.
export function ownData(data) {
  const own = { ...data, all: data };
  for (const key of ["properties", "requests", "partners", "serviceRequests"]) Object.defineProperty(own, key, { enumerable: true, get: () => data[key].filter(inTenant) });
  return own;
}

// The same for the store. Titles, reports and data rooms belong to the organization of their property.
export function ownStore(store, find) {
  const of = row => !!find(row.propertyId);
  return {
    ...store, all: store,
    titles: () => store.titles().filter(of), reports: () => store.reports().filter(of), rooms: () => store.rooms().filter(of),
    report: id => { const r = store.report(id); return r && of(r) ? r : null; },
    templates: () => store.templates().filter(inTenant), saveTemplate: t => store.saveTemplate(owned(t)),
  };
}
