// The pricing desk: land parcels sent by land heads to the market intelligence and pricing team, and the pricing (or
// opinion, query, hold) sent back. The rules follow the team's Bangalore Pricing Tracker workbook (sheet Calc):
//   start      = the query reply date when a query was answered after the request and not after the revert, else the request date
//   TAT        = working days from start to revert, minus one (NETWORKDAYS.INTL with Sunday as the only weekly holiday,
//                and the holiday list); revert before start = "Check dates"
//   bucket     = Up to 4 days / 5 to 7 days / More than 7 days, "No request date", "Check dates"; none until reverted
//   outcome    = "PRIC…" Pricing shared, QUERY Query, HOLD|DELETE Hold/Delete, nothing yet In progress, anything else Others
// The .NET API has the same rules in Services/PricingRules.cs. This file also runs in the browser.

export const outcomes = ["Pricing shared", "Query", "Hold/Delete", "In progress", "Others"];
export const recommendations = ["PRICING SHARED", "PRICING VERBALLY SHARED", "OPINION SHARED", "QUERY", "HOLD/DELETE", "CRITICAL"];
export const visitStates = ["Visited", "Not visited", "Not specified"];
export const buckets = ["Up to 4 days", "5 to 7 days", "More than 7 days"];

const realDay = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));
const ms = d => Date.parse(`${d}T00:00:00Z`);
const iso = t => new Date(t).toISOString().slice(0, 10);

/** Working days from `from` to `to`, both counted, without Sundays and holidays; minus one, as the tracker does. */
export function tatDays(from, to, holidays = []) {
  if (!realDay(from) || !realDay(to)) return null;
  if (to < from) return -1;
  const off = new Set(holidays);
  let n = 0;
  for (let t = ms(from); t <= ms(to); t += 864e5) { const d = iso(t); if (new Date(t).getUTCDay() !== 0 && !off.has(d)) n++; }
  return Math.max(0, n - 1);
}

/** The workbook's own rule, used for wording that nobody has mapped to a status yet. */
export const ruleOutcome = recommendation => {
  const r = String(recommendation ?? "").trim().toUpperCase();
  if (!r || r === "NOT SPECIFIED") return "In progress";
  if (r.includes("PRIC")) return "Pricing shared";
  if (r === "QUERY") return "Query";
  if (/HOLD|DELETE/.test(r)) return "Hold/Delete";
  return "Others";
};

export function startOf(r) {
  const q = r.queryReplyOn, rec = r.receivedOn;
  if (!realDay(rec)) return "";
  return realDay(q) && q > rec && (!realDay(r.revertOn) || q <= r.revertOn) ? q : rec;
}

export function bucketOf(r, tat) {
  if (!realDay(r.revertOn)) return "";
  if (!realDay(r.receivedOn)) return "No request date";
  if (tat === null || tat < 0) return "Check dates";
  return tat <= 4 ? "Up to 4 days" : tat <= 7 ? "5 to 7 days" : "More than 7 days";
}

// The organization's mapping of recommendation wording to a status (§5 of the review: configurable, the source text kept).
// Wording is compared trimmed and in capitals; wording that is not mapped falls back to the workbook's rule.
export const key = t => String(t ?? "").trim().replace(/\s+/g, " ").toUpperCase();
export const outcomeOf = (recommendation, map = {}) => { const k = key(recommendation); return map[k] && outcomes.includes(map[k]) ? map[k] : ruleOutcome(recommendation); };
/** The mapping the organization starts with: every wording seen in the tracker, mapped by the workbook's rule. */
export const defaultMap = () => Object.fromEntries([...recommendations, "PRICFING SHARED", "QUERY", "NOT SPECIFIED"].map(t => [key(t), ruleOutcome(t)]));

/** A request with what is worked out from it. */
export function measureRequest(r, holidays, map = {}) {
  const startOn = startOf(r), tat = startOn && realDay(r.revertOn) ? tatDays(startOn, r.revertOn, holidays) : null, outcome = outcomeOf(r.recommendation, map);
  // The dates the tracker's columns stand for, named: pricing shared on the revert date when that was the outcome.
  return { ...r, startOn, tat, bucket: bucketOf(r, tat), outcome, pricingSharedOn: outcome === "Pricing shared" ? r.revertOn : "", queryRaisedOn: outcome === "Query" ? r.revertOn : "" };
}

const monthOf = d => (realDay(d) ? d.slice(0, 7) : "");
const tally = (list, key) => {
  const m = new Map();
  for (const r of list) { const k = key(r) || "Not specified"; m.set(k, [...(m.get(k) ?? []), r]); }
  return [...m].sort(([a], [b]) => (a < b ? -1 : 1));
};
const avg = xs => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : 0);
const counts = list => Object.fromEntries(outcomes.map(o => [o, list.filter(r => r.outcome === o).length]));
const tatOfShared = list => { const s = list.filter(r => r.outcome === "Pricing shared"), b = Object.fromEntries(buckets.map(k => [k, s.filter(r => r.bucket === k).length])), all = buckets.reduce((n, k) => n + b[k], 0); return { buckets: b, withinSeven: all ? Math.round(((b["Up to 4 days"] + b["5 to 7 days"]) / all) * 1000) / 10 : 0, averageTat: avg(s.filter(r => r.tat !== null && r.tat >= 0).map(r => r.tat)) }; };

/** The tracker's dashboard: parcels received in the period (by request date), what came of them, and how fast. */
export function deskSummary(list) {
  return {
    received: list.length, ...counts(list), ...tatOfShared(list),
    byLandHead: tally(list, r => r.landHead).map(([name, rs]) => ({ name, received: rs.length, ...counts(rs) })),
    byEvaluator: tally(list, r => r.evaluator).map(([name, rs]) => ({ name, received: rs.length, ...counts(rs), ...tatOfShared(rs) })),
    byMonth: tally(list.filter(r => monthOf(r.receivedOn)), r => monthOf(r.receivedOn)).map(([month, rs]) => ({ month, received: rs.length, ...counts(rs), ...tatOfShared(rs) })),
  };
}

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const num = v => (v === "" || v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN);
const place = v => { const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text(v, 80)); return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${m[1]},${m[2]}` : null; };

/**
 * A request as sent by a page or the import, checked. `existing` is the request being changed. Dates are year-month-day.
 * Returns { request } or { error }.
 */
export function readRequest(body, existing, { imported = false, map = {} } = {}) {
  const r = existing ? { ...existing, problems: imported ? [] : existing.problems ?? [] } : { id: "", land: "", location: "", coordinates: "", extentAcres: null, extentText: "", roadWidth: "", dealType: "", product: "", landHead: "", evaluator: "", visitStatus: "Not specified", recommendation: "", price: null, priceText: "", receivedOn: "", revertOn: "", queryReplyOn: "", comments: "", source: "", problems: [] };
  for (const [k, max] of [["land", 150], ["location", 200], ["extentText", 40], ["priceText", 300], ["roadWidth", 40], ["product", 60], ["landHead", 100], ["evaluator", 100], ["comments", 2000]]) if (body[k] !== undefined) r[k] = text(body[k], max);
  if (!r.land) return { error: "Name the land" };
  if (body.dealType !== undefined) r.dealType = text(body.dealType, 40).toUpperCase().replace(/\s*\/\s*/g, "/");
  if (body.visitStatus !== undefined) { const v = text(body.visitStatus, 20); if (v && !visitStates.includes(v)) return { error: "Choose the visit status" }; r.visitStatus = v || "Not specified"; }
  // Kept as written: the status comes from the mapping, the wording stays the source's.
  if (body.recommendation !== undefined) r.recommendation = text(body.recommendation, 60);
  const problem = p => { if (!r.problems.includes(p)) r.problems = [...r.problems, p]; };
  if (body.coordinates !== undefined) {
    const c = text(body.coordinates, 80);
    if (c && place(c) === null) { if (!imported) return { error: "Enter the coordinates as latitude, longitude" }; problem(`Coordinates not read: ${c}`); r.coordinates = ""; }
    else r.coordinates = c ? place(c) : "";
  }
  for (const k of ["extentAcres", "price"]) if (body[k] !== undefined) { const n = num(body[k]); if (Number.isNaN(n) || (n !== null && n < 0)) return { error: k === "price" ? "The price is a number of rupees a square foot" : "The extent is a number of acres" }; r[k] = n; }
  for (const k of ["receivedOn", "revertOn", "queryReplyOn"]) if (body[k] !== undefined) { const d = text(body[k], 10); if (d && !realDay(d)) return { error: "Enter the dates" }; r[k] = d; }
  const verbal = key(r.recommendation) === "PRICING VERBALLY SHARED";
  // An imported row is kept with its problem listed; a page is told.
  // Checked when the dates are being set, so a row imported with wrong dates can still be commented on and corrected.
  const dates = body.receivedOn !== undefined || body.revertOn !== undefined || body.queryReplyOn !== undefined;
  if (r.revertOn && r.receivedOn && r.revertOn < r.receivedOn) { if (!imported && dates) return { error: "The revert date is before the request date" }; problem("Revert date before request date"); }
  if (r.queryReplyOn && r.receivedOn && r.queryReplyOn < r.receivedOn) { if (!imported && dates) return { error: "The query reply is before the request" }; problem("Query reply before request date"); }
  if (imported && Array.isArray(body.problems)) for (const p of body.problems.slice(0, 20)) problem(text(p, 200));
  if (imported && outcomeOf(r.recommendation, map) === "Pricing shared" && !verbal && !r.price) problem("Pricing shared without a price");
  // From a page, shared pricing needs its price; an imported row keeps what the workbook had, and a missing price is listed.
  if (!imported && (body.recommendation !== undefined || body.price !== undefined) && outcomeOf(r.recommendation, map) === "Pricing shared" && !verbal && !r.price) return { error: "Enter the recommended price when pricing is shared" };
  return { request: r };
}
