// Land opportunities: the central object of land acquisition (review §1). An opportunity is a piece of land offered or
// found, before and while it is evaluated: its pricing evaluations (pricing desk requests), brokers, history, and later
// its parcels, owners, field investigations and assessments. When it is approved for pursuit a project can be made
// from it. The .NET API has the same rules in Services/OpportunityRules.cs and Controllers/OpportunitiesController.cs.
// This file also runs in the browser.
import { distance } from "./plan/field.js";

export const opportunityStates = ["Lead", "Screening", "Pricing", "Field investigation", "Evaluation", "Approved for pursuit", "Negotiation", "Partially acquired", "Acquired", "On hold", "Rejected", "Dropped"];
export const priorities = ["High", "Medium", "Low"];
export const sources = ["Land head", "Broker", "Owner direct", "Referral", "Other"];
// A project can be made from an opportunity at these states.
export const pursued = ["Approved for pursuit", "Negotiation", "Partially acquired", "Acquired"];
// A project is the acquisition project: the tasks of acquiring the land, managed with a manager and field workers.
// It starts once the land is approved for pursuit (the development project built later is outside LandIntel).
export const projectReady = pursued;

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const num = v => (v === "" || v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN);
const realDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));
export const place = v => { const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text(v, 80)); return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${Number(m[1])},${Number(m[2])}` : null; };
export const nameKey = s => text(s, 200).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** An opportunity as a page sent it, checked. Returns { opportunity } or { error }. */
export function readOpportunity(body, existing) {
  const o = existing ? { ...existing } : { id: "", name: "", village: "", taluk: "", district: "", state: "Karnataka", pinCode: "", coordinates: "", extentAcres: null, roadWidth: "", roadAccess: "", landClassification: "", dealType: "", source: "Land head", landHead: "", manager: "", priority: "Medium", status: "Lead", expectedPrice: null, identifiedOn: "", recommendation: "", notes: "", projectId: "" };
  for (const [k, max] of [["name", 150], ["village", 100], ["taluk", 100], ["district", 100], ["state", 60], ["roadWidth", 40], ["roadAccess", 60], ["landClassification", 60], ["landHead", 100], ["manager", 100], ["recommendation", 300], ["notes", 2000]]) if (body[k] !== undefined) o[k] = text(body[k], max);
  if (!o.name) return { error: "Name the land" };
  if (body.pinCode !== undefined) { const p = text(body.pinCode, 6); if (p && !/^\d{6}$/.test(p)) return { error: "The PIN code has six digits" }; o.pinCode = p; }
  if (body.dealType !== undefined) o.dealType = text(body.dealType, 40).toUpperCase().replace(/\s*\/\s*/g, "/");
  if (body.coordinates !== undefined) { const c = text(body.coordinates, 80); if (c && place(c) === null) return { error: "Enter the coordinates as latitude, longitude" }; o.coordinates = c ? place(c) : ""; }
  for (const [k, list] of [["status", opportunityStates], ["priority", priorities], ["source", sources]]) if (body[k] !== undefined) { const v = text(body[k], 40); if (!list.includes(v)) return { error: `Choose the ${k}` }; o[k] = v; }
  for (const k of ["extentAcres", "expectedPrice"]) if (body[k] !== undefined) { const n = num(body[k]); if (Number.isNaN(n) || (n !== null && n < 0)) return { error: k === "extentAcres" ? "The extent is a number of acres" : "The expected price is a number of rupees" }; o[k] = n; }
  if (body.identifiedOn !== undefined) { const d = text(body.identifiedOn, 10); if (d && !realDay(d)) return { error: "Enter the date identified" }; o.identifiedOn = d; }
  return { opportunity: o };
}

/** An opportunity made from a pricing request that has none (each existing request becomes one). */
export function opportunityFromRequest(r) {
  return {
    id: "", name: r.land, village: "", taluk: "", district: "", state: "Karnataka", pinCode: "", coordinates: r.coordinates ?? "", extentAcres: r.extentAcres ?? null, roadWidth: r.roadWidth ?? "",
    roadAccess: "", landClassification: "", dealType: r.dealType ?? "", source: "Land head", landHead: r.landHead ?? "", manager: "", priority: "Medium", status: "Pricing",
    expectedPrice: null, identifiedOn: r.receivedOn ?? "", recommendation: "", notes: "", projectId: "", madeFrom: r.id,
  };
}

/**
 * Possible duplicates of an opportunity among the others: the same name (ignoring case and punctuation) in the same
 * village, or coordinates within `metres` of each other. They are shown for a person to judge, never merged by the app.
 */
export function duplicatesOf(o, others, { metres = 250 } = {}) {
  const at = o.coordinates ? o.coordinates.split(",").map(Number) : null, key = nameKey(o.name), village = nameKey(o.village);
  return others.filter(x => x.id !== o.id).map(x => {
    const reasons = [];
    if (key && nameKey(x.name) === key && nameKey(x.village) === village) reasons.push("Same name and village");
    if (at && x.coordinates) { const d = distance(at, x.coordinates.split(",").map(Number)); if (d <= metres) reasons.push(`${d} m apart`); }
    return reasons.length ? { id: x.id, name: x.name, status: x.status, reasons } : null;
  }).filter(Boolean);
}

/** Land at each stage for the dashboard: how many lands and how many acres, each land counted once at its current
 *  status. Lands with no recorded extent are counted, and their number is given so the acres are not taken as complete. */
export function landByStage(opportunities) {
  const round = v => Math.round(v * 100) / 100;
  const stages = opportunityStates.map(status => {
    const of = opportunities.filter(o => o.status === status), measured = of.filter(o => typeof o.extentAcres === "number");
    return { status, lands: of.length, acres: round(measured.reduce((n, o) => n + o.extentAcres, 0)), withoutExtent: of.length - measured.length };
  });
  return { stages, lands: opportunities.length, acres: round(stages.reduce((n, x) => n + x.acres, 0)), withoutExtent: stages.reduce((n, x) => n + x.withoutExtent, 0) };
}

/** The land portfolio: the whole pipeline by stage, and the land not yet acquired or dropped grouped by land head,
 *  deal type and taluk, each land counted once. Same as OpportunityRules.LandPortfolio in the .NET API. */
export function landPortfolio(opportunities) {
  const round = v => Math.round(v * 100) / 100, open = opportunities.filter(o => !["Acquired", "Rejected", "Dropped"].includes(o.status));
  const group = key => [...open.reduce((m, o) => { const k = key(o) || "Not recorded", r = m.get(k) ?? { name: k, lands: 0, acres: 0 }; r.lands++; r.acres = round(r.acres + (typeof o.extentAcres === "number" ? o.extentAcres : 0)); return m.set(k, r); }, new Map()).values()]
    .sort((a, b) => b.acres - a.acres || b.lands - a.lands);
  const withoutProject = Object.fromEntries(opportunityStates.map(s => [s, opportunities.filter(o => o.status === s && !o.projectId).length]));
  return { ...landByStage(opportunities), open: open.length, projects: opportunities.filter(o => o.projectId).length, withoutProject, byLandHead: group(o => o.landHead), byDealType: group(o => o.dealType), byTaluk: group(o => o.taluk || o.district) };
}
