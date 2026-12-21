// The land register of an opportunity (review §1, §7): parcels, their survey numbers (with subdivision), and owners
// joined to survey numbers with their share, before a project exists. When a project is made, its plan is made from
// these parcels and from then on a parcel is changed in the plan; the register shows its status from there.
// Duplicates are refused by configurable rules unless a person overrides with a reason (recorded).
// The .NET API has the same rules in Services/LandRegisterRules.cs. This file also runs in the browser.
import { pipeline } from "./plan/measures.js";
import { overlaps } from "./plan/extra.js";
import { distance } from "./plan/field.js";
import { readExtent } from "./plan/units.js";

export const parcelStates = pipeline;
export const acquiredStates = ["Registered", "Legally cleared"];
export const legalStates = ["Not started", "In review", "Cleared", "Cleared with conditions", "Not clear"];
export const defaultRules = { sameSurveyNumber: true, withinMetres: 100, boundaryOverlap: true };
const ACRE = 43560;

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const key = s => text(s, 100).toLowerCase().replace(/\s+/g, " ");
const place = v => { const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text(v, 80)); return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${Number(m[1])},${Number(m[2])}` : null; };
const pin = c => (c ? c.split(",").map(Number) : null);

export function readParcel(body, existing) {
  const p = existing ? { ...existing } : { id: "", name: "", village: "", hobli: "", taluk: "", district: "", claimed: 0, kharab: 0, coordinates: "", boundary: [], adjoins: [], status: "Lead", note: "", surveys: [], planProjectId: "", planParcelId: "" };
  for (const [k, max] of [["name", 150], ["village", 100], ["hobli", 100], ["taluk", 100], ["district", 100], ["note", 2000]]) if (body[k] !== undefined) p[k] = text(body[k], max);
  if (!p.name) return { error: "Name the parcel" };
  for (const k of ["claimed", "kharab"]) if (body[k] !== undefined) { const v = readExtent(body[k]); if (v === null) return { error: "Enter the extent as a number" }; p[k] = v; }
  if (p.kharab > p.claimed && p.claimed) return { error: "The kharab extent is more than the parcel" };
  if (body.coordinates !== undefined) { const c = text(body.coordinates, 80); if (c && place(c) === null) return { error: "Enter the coordinates as latitude, longitude" }; p.coordinates = c ? place(c) : ""; }
  if (body.status !== undefined) { if (!parcelStates.includes(body.status)) return { error: "Choose the status" }; p.status = body.status; }
  if (body.boundary !== undefined) {
    const pts = (Array.isArray(body.boundary) ? body.boundary : []).map(q => (Array.isArray(q) ? q.map(Number) : null)).filter(q => q && q.length === 2 && q.every(Number.isFinite));
    if (pts.length && pts.length < 3) return { error: "A boundary needs at least three corners" };
    p.boundary = pts.slice(0, 500);
  }
  if (Array.isArray(body.adjoins)) p.adjoins = [...new Set(body.adjoins.map(x => text(x, 20)).filter(Boolean))];
  return { parcel: p };
}

export function readSurveyNumber(body, existing) {
  const s = existing ? { ...existing } : { id: "", number: "", subdivision: "", village: "", extent: 0, kharab: 0, legal: "Not started", note: "", owners: [] };
  for (const [k, max] of [["number", 40], ["subdivision", 30], ["village", 100], ["note", 1000]]) if (body[k] !== undefined) s[k] = text(body[k], max);
  if (!s.number) return { error: "Enter the survey number" };
  for (const k of ["extent", "kharab"]) if (body[k] !== undefined) { const v = readExtent(body[k]); if (v === null) return { error: "Enter the extent as a number" }; s[k] = v; }
  if (!s.extent) return { error: "Enter the extent of the survey number" };
  if (s.kharab > s.extent) return { error: "The kharab extent is more than the survey number" };
  if (body.legal !== undefined) { if (!legalStates.includes(body.legal)) return { error: "Choose the legal status" }; s.legal = body.legal; }
  return { survey: s };
}

export function readOwnerShare(body) {
  const name = text(body.name, 150);
  if (!name && !text(body.ownerId, 20)) return { error: "Name the owner" };
  const extent = body.extent === undefined || body.extent === "" ? 0 : readExtent(body.extent);
  if (extent === null) return { error: "Enter the owner's extent as a number" };
  return { owner: { ownerId: text(body.ownerId, 20), name, relation: text(body.relation, 150), contact: text(body.contact, 100), share: text(body.share, 30), extent } };
}

/**
 * Why a survey number or parcel may already be recorded elsewhere, by the organization's rules: the same village,
 * survey number and subdivision; coordinates within a distance; boundaries that overlap.
 */
export function duplicateReasons({ parcel, survey }, all, rules = defaultRules) {
  const out = [];
  for (const other of all) {
    if (other.id === parcel.id) continue;
    if (survey && rules.sameSurveyNumber) for (const s of other.surveys ?? [])
      if (key(s.number) === key(survey.number) && key(s.subdivision) === key(survey.subdivision) && key(s.village || other.village) === key(survey.village || parcel.village))
        out.push({ parcelId: other.id, parcel: other.name, opportunityId: other.opportunityId, reason: `Survey number ${survey.number}${survey.subdivision ? `/${survey.subdivision}` : ""} in ${survey.village || parcel.village || "the same village"} is already recorded` });
    if (!survey && rules.withinMetres && parcel.coordinates && other.coordinates) { const d = distance(pin(parcel.coordinates), pin(other.coordinates)); if (d <= rules.withinMetres) out.push({ parcelId: other.id, parcel: other.name, opportunityId: other.opportunityId, reason: `${d} m from it` }); }
    if (!survey && rules.boundaryOverlap && parcel.boundary?.length >= 3 && other.boundary?.length >= 3 && overlaps([{ id: parcel.id, name: parcel.name, boundary: parcel.boundary }, { id: other.id, name: other.name, boundary: other.boundary }]).length)
      out.push({ parcelId: other.id, parcel: other.name, opportunityId: other.opportunityId, reason: "Boundaries overlap" });
  }
  return out;
}

/** The land of an opportunity, put together: extents by status, owners, survey numbers, contiguity. Each acre counted once. */
export function assembly(parcels) {
  const live = parcels.filter(p => p.status !== "Dropped"), sum = list => list.reduce((n, p) => n + (p.claimed || 0), 0);
  const byStatus = Object.fromEntries(parcelStates.map(s => [s, sum(live.filter(p => p.status === s))]).filter(([, v]) => v));
  const acquired = sum(live.filter(p => acquiredStates.includes(p.status))), total = sum(live), onHold = sum(live.filter(p => p.status === "On hold"));
  const owners = new Map();
  // Owners of survey numbers, and owners of a parcel whose survey number is not known (shown as the parcel's name).
  const add = (o, where) => { const k = o.ownerId || o.name, row = owners.get(k) ?? { ownerId: o.ownerId, name: o.name, extent: 0, surveys: [] }; row.extent += o.extent || 0; row.surveys.push(where); owners.set(k, row); };
  for (const p of live) {
    for (const s of p.surveys ?? []) for (const o of s.owners ?? []) add(o, `${s.number}${s.subdivision ? `/${s.subdivision}` : ""}`);
    for (const o of p.owners ?? []) add(o, p.name);
  }
  // Contiguity: parcels joined through the adjoining links recorded on them.
  const seen = new Set(), groups = [];
  for (const p of live) {
    if (seen.has(p.id)) continue;
    const group = [], stack = [p.id];
    while (stack.length) { const id = stack.pop(); if (seen.has(id)) continue; seen.add(id); const q = live.find(x => x.id === id); if (!q) continue; group.push(q); for (const a of [...(q.adjoins ?? []), ...live.filter(x => (x.adjoins ?? []).includes(id)).map(x => x.id)]) if (!seen.has(a)) stack.push(a); }
    groups.push({ parcels: group.map(x => x.id), extent: sum(group) });
  }
  const surveys = live.flatMap(p => (p.surveys ?? []).map(s => ({ parcelId: p.id, number: s.number, subdivision: s.subdivision, extent: s.extent, legal: s.legal, owners: (s.owners ?? []).length, ownersExtent: (s.owners ?? []).reduce((n, o) => n + (o.extent || 0), 0) })));
  return {
    total, acquired, pending: total - acquired - onHold, onHold, byStatus, acres: { total: total / ACRE, acquired: acquired / ACRE },
    owners: [...owners.values()].sort((a, b) => b.extent - a.extent), ownerCount: owners.size, surveyCount: surveys.length,
    // Fragmentation: owners for every ten acres.
    fragmentation: total ? Math.round((owners.size / (total / ACRE / 10)) * 10) / 10 : 0,
    surveys, surveysWithoutOwners: surveys.filter(s => !s.owners).length, surveysOwnersShort: surveys.filter(s => s.owners && s.ownersExtent && s.ownersExtent < s.extent).length,
    contiguous: groups.sort((a, b) => b.extent - a.extent), largestContiguous: groups.length ? Math.max(...groups.map(g => g.extent)) : 0,
    overlaps: overlaps(live.filter(p => p.boundary?.length >= 3).map(p => ({ id: p.id, name: p.name, boundary: p.boundary }))),
  };
}

// Survey numbers on record, per parcel and per land (opportunity); a dropped parcel does not count.
export function surveyCounts(parcels) {
  const byParcel = new Map(), byLand = new Map();
  for (const p of parcels) {
    if (p.status === "Dropped") continue;
    const n = (p.surveys ?? []).length;
    byParcel.set(p.id, n);
    if (p.opportunityId) byLand.set(p.opportunityId, (byLand.get(p.opportunityId) ?? 0) + n);
  }
  return { byParcel, byLand };
}

/** A pricing request with the survey numbers behind it: of the parcels it names, else of its land. With none, its price
 * is indicative (early pricing on a name, a place and a rough extent, as land heads bring land in). */
export function withSurveys(r, counts) {
  const named = r.parcelIds ?? [];
  const surveys = named.length ? named.reduce((n, id) => n + (counts.byParcel.get(id) ?? 0), 0) : counts.byLand.get(r.opportunityId) ?? 0;
  return { ...r, surveys, indicative: surveys === 0 };
}
