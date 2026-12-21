// Global search (docs/NAVIGATION-ARCHITECTURE.md §9): one box finds land opportunities, parcels, survey numbers,
// landowners, pricing requests, competitor projects, projects and properties, each result opening its workspace.
// The lists given are already those the person may see (organization, role); this only matches and shapes.
// The .NET API has the same rule in Services/SearchRules.cs and the route in Controllers/SearchController.cs.

export const searchTypes = ["Land opportunity", "Land parcel", "Survey number", "Landowner", "Pricing request", "Competitor project", "Project", "Property"];
const PER_TYPE = 8;

const fold = v => String(v ?? "").toLowerCase().replace(/\s+/g, " ").trim();
/** Every word asked must appear in the text (any order). A survey number is matched as written: "45/2", "45 / 2". */
export function matches(text, q) {
  const words = fold(q).replace(/\s*\/\s*/g, "/").split(" ").filter(Boolean), hay = fold(text).replace(/\s*\/\s*/g, "/");
  return words.length > 0 && words.every(w => hay.includes(w));
}
export const surveyLabel = s => (s.subdivision ? `${s.number}/${s.subdivision}` : s.number);

/** Results grouped by type, at most eight of each, with the total found. */
export function searchAll(src, q) {
  if (fold(q).length < 2) return { query: q, groups: [], total: 0 };
  const hit = [];
  const add = (type, id, title, detail, link, text) => { if (matches(text, q)) hit.push({ type, id, title, detail, link }); };
  for (const o of src.opportunities ?? []) add("Land opportunity", o.id, o.name, [o.id, o.village, o.status].filter(Boolean).join(" · "), `/land/${o.id}`, `${o.id} ${o.name} ${o.village} ${o.taluk} ${o.landHead} ${o.manager}`);
  const owners = new Map();
  for (const p of src.parcels ?? []) {
    add("Land parcel", p.id, p.name, [p.id, p.village, p.opportunityId].filter(Boolean).join(" · "), `/land/${p.opportunityId}/land`, `${p.id} ${p.name} ${p.village} ${p.hobli} ${p.taluk}`);
    for (const s of p.surveys ?? []) {
      add("Survey number", `${p.id}:${s.id || surveyLabel(s)}`, `Sy. No. ${surveyLabel(s)}`, [s.village || p.village, p.name, p.opportunityId].filter(Boolean).join(" · "), `/land/${p.opportunityId}/land`, `${surveyLabel(s)} sy ${s.village || p.village}`);
      for (const w of s.owners ?? []) owners.set(w.ownerId || w.name, { ...w, opportunityId: owners.get(w.ownerId || w.name)?.opportunityId ?? p.opportunityId });
    }
    for (const w of p.owners ?? []) owners.set(w.ownerId || w.name, { ...w, opportunityId: owners.get(w.ownerId || w.name)?.opportunityId ?? p.opportunityId });
  }
  // A landowner is found by name or relation; the contact is restricted and never searched or shown.
  for (const w of owners.values()) add("Landowner", w.ownerId || w.name, w.name, [w.ownerId, w.relation, w.opportunityId].filter(Boolean).join(" · "), `/land/${w.opportunityId}/land`, `${w.ownerId} ${w.name} ${w.relation}`);
  for (const r of src.pricing ?? []) add("Pricing request", r.id, r.land || r.id, [r.id, r.location, r.landHead].filter(Boolean).join(" · "), `/land/pricing?request=${encodeURIComponent(r.id)}`, `${r.id} ${r.land} ${r.location} ${r.landHead} ${r.evaluator}`);
  for (const c of src.competitors ?? []) add("Competitor project", c.id, c.name, [c.developer, c.microMarket].filter(Boolean).join(" · "), `/market?competitor=${encodeURIComponent(c.id)}`, `${c.id} ${c.name} ${c.developer} ${c.microMarket} ${c.reraNo}`);
  for (const p of src.projects ?? []) add("Project", p.id, p.name, [p.id, p.client].filter(Boolean).join(" · "), `/projects/${p.id}`, `${p.id} ${p.name} ${p.client}`);
  for (const p of src.properties ?? []) add("Property", p.id, p.name, [p.id, p.village, p.survey && `Sy. No. ${p.survey}`].filter(Boolean).join(" · "), `/properties/${p.id}`, `${p.id} ${p.name} ${p.address} ${p.village} ${p.taluk} ${p.survey} ${p.owner}`);
  const groups = searchTypes.map(type => { const all = hit.filter(h => h.type === type); return { type, total: all.length, items: all.slice(0, PER_TYPE) }; }).filter(g => g.total);
  return { query: q, groups, total: hit.length };
}
