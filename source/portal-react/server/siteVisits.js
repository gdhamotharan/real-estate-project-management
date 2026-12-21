// Site visits of a land, as the land team keeps them in the tracker's visit sheets: a team member is sent to see a land,
// the visit is marked visited or not visited, and a land can be flagged critical. A visit belongs to a land (it needs
// no project) and may name the pricing request it is for. Nothing is deleted; every change is kept in the visit's history.
// The .NET API has the same rules in Services/SiteVisitRules.cs.

export const visitStates = ["Planned", "Visited", "Not visited", "Cancelled"];
const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const realDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));

/** A new visit: who goes, when, why, and whether the land is critical. Returns { visit } or { error }. */
export function readAssign(body, { today }) {
  const assignee = text(body.assignee, 100), plannedOn = text(body.plannedOn, 10), note = text(body.note, 1000);
  if (!assignee) return { error: "Name the team member who visits" };
  if (plannedOn && !realDay(plannedOn)) return { error: "Enter the date as year-month-day" };
  if (plannedOn && plannedOn < today) return { error: "A visit cannot be planned in the past; record a visit made earlier as visited" };
  return { visit: { assignee, plannedOn, note, status: "Planned", visitedOn: "", comments: "", reason: "", critical: !!body.critical, criticalNote: text(body.criticalNote, 500), pricingRequestId: text(body.pricingRequestId, 20) } };
}

/**
 * A change to a visit: its outcome (visited with the date and what was seen, not visited with the reason, cancelled
 * with the reason), a new assignee or date, or the critical flag. A visit that was made or cancelled is not reopened.
 * Returns { visit, changed: [what changed] } or { error }.
 */
export function readChange(v, body, { today }) {
  const next = { ...v }, changed = [];
  if (body.status !== undefined && body.status !== v.status) {
    const status = text(body.status, 20);
    if (!visitStates.includes(status) || status === "Planned") return { error: "Choose visited, not visited or cancelled" };
    if (["Visited", "Cancelled"].includes(v.status)) return { error: `This visit is already ${v.status.toLowerCase()}; plan a new one` };
    if (status === "Visited") {
      const on = text(body.visitedOn, 10) || today;
      if (!realDay(on)) return { error: "Enter the date as year-month-day" };
      if (on > today) return { error: "A visit cannot be recorded for a later date" };
      next.visitedOn = on;
      next.comments = text(body.comments, 2000);
      if (!next.comments) return { error: "Write what was seen on the site" };
    } else {
      next.reason = text(body.reason, 1000);
      if (!next.reason) return { error: status === "Cancelled" ? "Say why the visit is cancelled" : "Say why the site was not visited" };
    }
    next.status = status; changed.push(`Status: ${v.status} → ${status}`);
  }
  if (body.assignee !== undefined && text(body.assignee, 100) !== v.assignee) {
    if (v.status === "Visited" || v.status === "Cancelled") return { error: "A visit that was made or cancelled keeps its team member" };
    if (!text(body.assignee, 100)) return { error: "Name the team member who visits" };
    next.assignee = text(body.assignee, 100); changed.push(`Assigned to ${next.assignee}`);
  }
  if (body.plannedOn !== undefined && text(body.plannedOn, 10) !== v.plannedOn) {
    const on = text(body.plannedOn, 10);
    if (on && !realDay(on)) return { error: "Enter the date as year-month-day" };
    if (on && on < today && next.status === "Planned") return { error: "A visit cannot be planned in the past" };
    next.plannedOn = on; changed.push(`Planned for ${on || "no date"}`);
  }
  if (body.critical !== undefined && !!body.critical !== v.critical) {
    next.critical = !!body.critical;
    next.criticalNote = text(body.criticalNote, 500);
    if (next.critical && !next.criticalNote) return { error: "Say why the land is critical" };
    changed.push(next.critical ? `Marked critical: ${next.criticalNote}` : "No longer critical");
  }
  return { visit: next, changed };
}

/** Work waiting for a person, as items of My Work: visits assigned to them, planned or not yet made. */
export function visitWork(visits, name, landName = id => id) {
  const me = String(name ?? "").trim().toLowerCase();
  if (!me) return [];
  return visits.filter(v => ["Planned", "Not visited"].includes(v.status) && v.assignee.trim().toLowerCase() === me).map(v => ({
    source: "visit", projectId: v.opportunityId, key: v.id, project: landName(v.opportunityId), property: v.critical ? "Critical" : "", step: v.status === "Not visited" ? "Visit the site again" : "Visit the site",
    status: v.status, assignee: v.assignee, dueOn: v.plannedOn, overdue: false, waiting: false, todo: "Do", link: `/land/${v.opportunityId}/visits`,
  }));
}

/** The visit sheets' rows matched to lands: by land name, and by extent when several lands share the name. */
export function matchLand(row, lands) {
  const norm = s => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const same = lands.filter(o => norm(o.name) === norm(row.land));
  if (same.length <= 1) return same[0] ?? null;
  const byExtent = same.filter(o => typeof o.extentAcres === "number" && Math.abs(o.extentAcres - Number(row.extent)) < 0.01);
  return byExtent.length === 1 ? byExtent[0] : null;
}
