// Market intelligence: competing projects, each held once for the organization, with a dated survey every time someone
// visits or calls. Every figure a survey gives (sold share, sales a month, density, the all-in price) is worked out
// here from what was entered, never typed. The .NET API has the same rules in Services/Market.cs.
// This file also runs inside the browser (src/static-api.js), so it uses nothing that only Node has.
import { today } from "./clock.js";
import { inTenant, owned } from "./tenants.js";
import { distance } from "./plan/field.js";

export const productTypes = ["Apartment", "Villa", "Row villa", "Plot", "Apartment and villa", "Commercial"];
export const stages = ["Not started", "Excavation", "Foundation", "Structure", "Finishing", "Ready", "Under development", "Completed"];
export const sources = ["Site visit", "Phone call", "Broker", "Portal listing", "Imported"];

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const num = v => (v === "" || v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN);
const realDay = v => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
const place = v => { const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text(v, 60)); return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${m[1]},${m[2]}` : null; };
const months = (from, to) => (realDay(from) && realDay(to) ? Math.max(1, (Date.parse(to) - Date.parse(from)) / (30.44 * 864e5)) : null);

// What a survey says, worked out. The GST amount is the one the surveyor entered ("Variable GST" in the team's workbook,
// which is not one formula: 5% of the base for some projects, 18% of the charges for others). Only when no amount was
// entered is it estimated: the rate on the base cost, the variable charges and the car park. Amounts are rupees.
export function measure(c, s) {
  const size = s.enquiredSize || 0, rate = s.negotiatedPrice || s.quotedPrice || 0, base = Math.round(rate * size);
  const gst = s.gstAmount !== null && s.gstAmount !== undefined ? Math.round(s.gstAmount) : Math.round(((s.gstPercent ?? 0) / 100) * (base + (s.variableCharges ?? 0) + (s.parking ?? 0)));
  const allIn = base + (s.variableCharges ?? 0) + (s.fixedCharges ?? 0) + (s.parking ?? 0) + gst;
  const units = s.launchedUnits || c.totalUnits || 0, run = months(c.startOn, s.on);
  return {
    soldPercent: units && s.soldUnits !== null ? Math.round((s.soldUnits / units) * 1000) / 10 : null,
    monthlySales: run && s.soldUnits !== null ? Math.round((s.soldUnits / run) * 100) / 100 : null,
    density: c.landAcres ? Math.round(((c.totalUnits || units) / c.landAcres) * 100) / 100 : null,
    baseCost: size && rate ? base : null, gst: size && rate ? gst : null, gstEntered: s.gstAmount !== null && s.gstAmount !== undefined, allIn: size && rate ? allIn : null,
    allInPerSqft: size && rate ? Math.round(allIn / size) : null, discount: s.quotedPrice && s.negotiatedPrice ? Math.round((1 - s.negotiatedPrice / s.quotedPrice) * 1000) / 10 : null,
  };
}

export function readCompetitor(body, existing) {
  const c = existing ? { ...existing } : { id: "", name: "", developer: "", microMarket: "", location: "", type: productTypes[0], landAcres: null, totalUnits: null, configuration: "", unitSizes: "", floors: "", startOn: "", possessionOn: "", reraNo: "", note: "", surveys: [] };
  for (const [k, max] of [["name", 150], ["developer", 150], ["microMarket", 100], ["configuration", 100], ["unitSizes", 100], ["floors", 60], ["reraNo", 60], ["note", 2000]]) if (body[k] !== undefined) c[k] = text(body[k], max);
  if (!c.name) return { error: "Name the project" };
  if (body.type !== undefined) { if (!productTypes.includes(body.type)) return { error: "Choose the kind of product" }; c.type = body.type; }
  // From the field app: the place of a site visit, kept only when the project has none.
  if (body.location !== undefined && !(body.onlyIfMissing && c.location)) { const p = body.location ? place(body.location) : ""; if (p === null) return { error: "Enter the location as latitude, longitude" }; c.location = p; }
  for (const k of ["landAcres", "totalUnits"]) if (body[k] !== undefined) { const n = num(body[k]); if (Number.isNaN(n) || (n !== null && n < 0)) return { error: "Land and units are numbers" }; c[k] = n; }
  for (const k of ["startOn", "possessionOn"]) if (body[k] !== undefined) { const d = text(body[k], 10); if (d && !realDay(d)) return { error: "Enter the dates" }; c[k] = d; }
  return { competitor: c };
}

export function readSurvey(body, actor) {
  const on = text(body.on, 10) || today();
  if (!realDay(on) || on > today()) return { error: "Enter the survey date; it cannot be in the future" };
  const s = { id: "", on, by: actor, source: sources.includes(body.source) ? body.source : sources[0], stage: stages.includes(body.stage) ? body.stage : "", note: text(body.note, 2000), resale: text(body.resale, 300) };
  for (const k of ["launchedUnits", "soldUnits", "enquiredSize", "launchPrice", "quotedPrice", "negotiatedPrice", "variableCharges", "fixedCharges", "parking", "gstPercent", "gstAmount"]) {
    const n = num(body[k]);
    if (Number.isNaN(n) || (n !== null && n < 0)) return { error: `${k}: enter a number` };
    s[k] = n;
  }
  if (s.gstPercent !== null && s.gstPercent > 28) return { error: "GST is a percentage up to 28" };
  if (s.soldUnits !== null && s.launchedUnits !== null && s.soldUnits > s.launchedUnits) return { error: "More units sold than launched" };
  if (s.negotiatedPrice && s.quotedPrice && s.negotiatedPrice > s.quotedPrice) return { error: "The negotiated price is above the quoted price" };
  if (!s.quotedPrice && !s.negotiatedPrice && s.soldUnits === null) return { error: "Record at least a price or the units sold" };
  return { survey: s };
}

// A competitor as the pages see it: its latest survey's figures in front, every survey kept behind.
export function competitorOut(c, from) {
  const surveys = [...c.surveys].sort((a, b) => (a.on < b.on ? 1 : -1)).map(s => ({ ...s, ...measure(c, s) }));
  const at = c.location ? c.location.split(",").map(Number) : null;
  return { ...c, surveys, latest: surveys[0] ?? null, distanceKm: at && from ? Math.round(distance(from, at) / 100) / 10 : null, staleDays: surveys[0] ? Math.round((Date.parse(today()) - Date.parse(surveys[0].on)) / 864e5) : null };
}

export function marketRoutes(app, store) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const all = () => store.competitors().filter(inTenant);
  const nextId = () => `CMP-${String(Math.max(0, ...store.competitors().map(c => Number(c.id.slice(4)) || 0)) + 1).padStart(4, "0")}`;
  const actorOf = req => text(req.body?.as ?? req.query.as, 100) || "Administrator";

  // The list: by place (near=lat,lng and radius in km), micro-market, kind, or words.
  app.get("/api/competitors", (req, res) => {
    const near = req.query.near ? place(req.query.near) : "", from = near ? near.split(",").map(Number) : null, radius = Number(req.query.radius) || 15;
    const q = text(req.query.q, 100).toLowerCase(), market = text(req.query.market, 100), type = text(req.query.type, 40);
    const items = all().map(c => competitorOut(c, from))
      .filter(c => (!q || `${c.id} ${c.name} ${c.developer} ${c.microMarket}`.toLowerCase().includes(q)) && (!market || c.microMarket === market) && (!type || c.type === type) && (!from || (c.distanceKm !== null && c.distanceKm <= radius)))
      .sort((a, b) => (from ? a.distanceKm - b.distanceKm : a.name < b.name ? -1 : 1));
    res.json({ items, markets: [...new Set(all().map(c => c.microMarket).filter(Boolean))].sort(), productTypes, stages, sources });
  });
  // report.xlsx is the Excel report, answered by the Node server (server/marketReport.js).
  app.get("/api/competitors/:id", (req, res, next) => { if (req.params.id === "report.xlsx") return next(); const c = all().find(x => x.id === req.params.id); return c ? res.json(competitorOut(c, null)) : fail(res, 404, "Competitor not found"); });

  app.post("/api/competitors", (req, res) => {
    const body = req.body ?? {}, existing = body.id ? all().find(x => x.id === body.id) : null;
    if (body.id && !existing) return fail(res, 404, "Competitor not found");
    const { competitor, error } = readCompetitor(body, existing);
    if (error) return fail(res, 400, error);
    // The same project is not entered twice: same name in the same micro-market.
    if (all().some(x => x.id !== competitor.id && x.name.toLowerCase() === competitor.name.toLowerCase() && x.microMarket.toLowerCase() === competitor.microMarket.toLowerCase())) return fail(res, 409, "This project is already in the list for that micro-market");
    if (!existing) Object.assign(competitor, { id: nextId(), createdBy: actorOf(req), createdAt: new Date().toISOString() });
    store.saveCompetitor(owned(competitor));
    res.status(existing ? 200 : 201).json(competitorOut(competitor, null));
  });

  app.post("/api/competitors/:id/surveys", (req, res) => {
    const c = all().find(x => x.id === req.params.id);
    if (!c) return fail(res, 404, "Competitor not found");
    const { survey, error } = readSurvey(req.body ?? {}, actorOf(req));
    if (error) return fail(res, 400, error);
    // Sent twice from a phone: the same survey, not two.
    const key = text(req.body?.key, 60);
    if (key && c.surveys.some(s => s.key === key)) return res.json(competitorOut(c, null));
    survey.id = `SRV-${c.surveys.length + 1}`; survey.key = key;
    c.surveys = [...c.surveys, survey];
    store.saveCompetitor(c);
    res.status(201).json(competitorOut(c, null));
  });

  // Many at once, for bringing in an existing workbook. Only an administrator; a project already listed gets the surveys.
  app.post("/api/competitors/import", (req, res) => {
    if (text(req.body?.as, 100)) return fail(res, 403, "Only an administrator can do this");
    const rows = Array.isArray(req.body?.items) ? req.body.items.slice(0, 2000) : [], out = { added: 0, surveys: 0, skipped: [] };
    for (const row of rows) {
      const { competitor, error } = readCompetitor(row);
      if (error) { out.skipped.push(`${row?.name ?? "?"}: ${error}`); continue; }
      let c = all().find(x => x.name.toLowerCase() === competitor.name.toLowerCase() && x.microMarket.toLowerCase() === competitor.microMarket.toLowerCase());
      if (!c) { c = owned({ ...competitor, id: nextId(), createdBy: "Import", createdAt: new Date().toISOString() }); out.added++; }
      for (const s of Array.isArray(row.surveys) ? row.surveys : []) {
        const { survey, error: bad } = readSurvey({ ...s, source: "Imported" }, "Import");
        if (bad) { out.skipped.push(`${competitor.name} ${s?.on ?? ""}: ${bad}`); continue; }
        const same = c.surveys.find(x => x.on === survey.on && x.quotedPrice === survey.quotedPrice && x.soldUnits === survey.soldUnits);
        // Seen before: only a GST amount the earlier import did not have is added to it.
        if (same) { if ((same.gstAmount === null || same.gstAmount === undefined) && survey.gstAmount !== null) { same.gstAmount = survey.gstAmount; out.filled = (out.filled ?? 0) + 1; } continue; }
        c.surveys = [...c.surveys, { ...survey, id: `SRV-${c.surveys.length + 1}` }]; out.surveys++;
      }
      store.saveCompetitor(c);
    }
    res.json(out);
  });
}

// The competition report in the layout of the team's own workbook: a sheet for each micro-market, a column for each
// project (from its latest survey), and the same rows. `items` are competitors as competitorOut gives them.
const month = d => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).replace(" ", "-") : "");
export function competitionReport(items) {
  const S = { bold: 1, number: 2, percent: 3, decimal: 4, head: 5 }, n = (v, s = S.number) => (v === null || v === undefined || v === "" ? "" : { v: Number(v), s });
  const rows = [
    ["PROJECT", c => ({ v: c.name, s: S.head })], ["DEVELOPER", c => c.developer], ["Start Date", c => month(c.startOn)], ["Possession", c => month(c.possessionOn)],
    ["Distance from Site (kms)", c => n(c.distanceKm, S.decimal)], ["Land Extent (Acre)", c => n(c.landAcres, S.decimal)], ["Total Supply (units)", c => n(c.totalUnits)],
    ["Launched Units", (c, s) => n(s?.launchedUnits)], ["Sold till date", (c, s) => n(s?.soldUnits)], ["Sold (%)", (c, s) => n(s?.soldPercent === null || s?.soldPercent === undefined ? "" : s.soldPercent / 100, S.percent)],
    ["Avg Monthly sales", (c, s) => n(s?.monthlySales, S.decimal)], ["DENSITY (Units / Acre)", (c, s) => n(s?.density, S.decimal)], ["Product Typology", c => c.type], ["Configuration", c => c.configuration],
    ["Unit Size (sft)", c => c.unitSizes], ["Total Floors", c => c.floors], ["Stage of construction", (c, s) => s?.stage ?? ""], ["Survey Month", (c, s) => month(s?.on)],
    ["GST", (c, s) => n(s?.gstPercent === null || s?.gstPercent === undefined ? "" : s.gstPercent / 100, S.percent)], ["Enquired Size (Sft)", (c, s) => n(s?.enquiredSize)], ["Launch Price (₹)", (c, s) => n(s?.launchPrice)],
    ["Quoted Base Price (₹/sft)", (c, s) => n(s?.quotedPrice)], ["RBP (Base price) (₹/sft)", (c, s) => n(s?.negotiatedPrice)], ["Base cost (₹) - (A)", (c, s) => n(s?.baseCost)],
    ["Variable Charges (₹)", (c, s) => n(s?.variableCharges)], ["Fixed Charges (₹)", (c, s) => n(s?.fixedCharges)], ["Car parking (₹)", (c, s) => n(s?.parking)], ["Variable GST (₹)", (c, s) => n(s?.gst)],
    ["Total Other Costs - (B)", (c, s) => n(s?.allIn !== null && s?.allIn !== undefined ? s.allIn - (s.baseCost ?? 0) : "")], ["All inclusive price - (A + B)", (c, s) => (s?.allIn ? { v: s.allIn, s: S.bold } : "")],
    ["", () => ""], ["All inclusive (₹/sft)", (c, s) => n(s?.allInPerSqft)], ["Surveyed", (c, s) => (s ? [s.source, s.by].filter(Boolean).join(" · ") : "")],
  ];
  const byMarket = new Map();
  for (const c of items) { const k = c.microMarket || "No micro-market"; byMarket.set(k, [...(byMarket.get(k) ?? []), c]); }
  return [...byMarket].sort(([a], [b]) => (a < b ? -1 : 1)).map(([market, list]) => ({
    name: market.toUpperCase(),
    widths: [30, ...list.map(() => 22)],
    rows: rows.map(([label, get], i) => [label ? { v: label, s: i === 0 ? S.head : S.bold } : "", ...list.map(c => get(c, c.latest))]),
  }));
}
