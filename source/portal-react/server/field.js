// Mock data and endpoints for the field app (the "Apps" page). In memory, like the rest of the API.
import { clockTime, longDay } from "./clock.js";

// Legal records that office staff have pulled in. "ok" marks a check that passed.
const records = (ec, patta, deed, guideline) => ({
  checks: [["Encumbrance certificate", ...ec], ["Patta", ...patta], ["Deed match", ...deed]],
  guideline,
});
const legal = {
  "PROP-2026-00245": records(["In review", false], ["On file", true], ["Pending review", false], "₹4,200/sq.ft"),
  "PROP-2026-00244": records(["Not received", false], ["Not received", false], ["Not assessed", false], "Not available"),
  "PROP-2026-00243": records(["No encumbrance", true], ["Matches owner", true], ["Matches record", true], "₹1,850/sq.ft"),
  "PROP-2026-00242": records(["No encumbrance", true], ["On file", true], ["Matches record", true], "₹5,100/sq.ft"),
};
const noRecords = records(["Not received", false], ["Not received", false], ["Not assessed", false], "Not available");

const values = {
  "PROP-2026-00245": [["Guideline-based", "₹58.8 L"], ["Market-adjusted", "₹65–72 L"]],
  "PROP-2026-00243": [["Guideline-based", "₹44.4 L"], ["Market-adjusted", "₹50–55 L"]],
};

export const visitOptions = {
  stage: ["Vacant land", "Under construction", "Completed", "Needs repair"],
  occupancy: ["Owner-occupied", "Tenant", "Vacant", "Locked"],
  boundary: ["Yes", "No", "Unsure"],
  photos: ["Front", "Boundary", "Interior"],
};


// Sample scoring: legal checks 60, boundary 25, photos 10.
function score(checks, visit) {
  const passed = checks.filter(c => c[2]).length / checks.length;
  return Math.round(passed * 60) + { Yes: 25, Unsure: 10, No: 0 }[visit.boundary] + Math.min(visit.photos.length * 5, 10);
}

export function fieldRoutes(app, db) {
  const visits = {
    "PROP-2026-00245": { date: "14 Dec 2026", time: "11:20 AM", stage: "Completed", occupancy: "Owner-occupied", boundary: "Yes", photos: ["Front", "Boundary"], notes: "", synced: false },
    "PROP-2026-00243": { date: "09 Dec 2026", time: "04:05 PM", stage: "Vacant land", occupancy: "Vacant", boundary: "Yes", photos: ["Front", "Boundary"], notes: "", synced: true },
  };

  const jobs = () => db.properties.map(p => {
    const visit = visits[p.id] ?? null;
    const { checks, guideline } = legal[p.id] ?? noRecords;
    return {
      id: p.id, name: p.name, address: p.address, owner: p.owner, survey: p.survey,
      state: !visit ? "Not visited" : visit.synced ? "Synced" : "Saved, not synced",
      checks, guideline, visit,
      report: visit && { score: score(checks, visit), values: values[p.id] ?? [] },
    };
  });

  app.get("/api/field-app", (req, res) => res.json({ options: visitOptions, jobs: jobs() }));

  app.post("/api/field-app/visits", (req, res) => {
    const body = req.body ?? {};
    const p = db.properties.find(x => x.id === body.propertyId);
    if (!p) return res.status(400).json({ error: "Choose a registered property" });
    if (!["stage", "occupancy", "boundary"].every(k => visitOptions[k].includes(body[k])))
      return res.status(400).json({ error: "Complete the visit checklist" });
    visits[p.id] = {
      date: longDay(), time: clockTime(), stage: body.stage, occupancy: body.occupancy, boundary: body.boundary,
      photos: visitOptions.photos.filter(x => Array.isArray(body.photos) && body.photos.includes(x)),
      notes: typeof body.notes === "string" ? body.notes.trim().slice(0, 200) : "",
      synced: false,
    };
    res.status(201).json(visits[p.id]);
  });

  app.post("/api/field-app/sync", (req, res) => {
    const waiting = Object.values(visits).filter(v => !v.synced);
    waiting.forEach(v => (v.synced = true));
    res.json({ synced: waiting.length });
  });
}
