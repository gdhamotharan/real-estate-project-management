// The schedule of a plan, by the critical path method. Nothing here is stored: dates follow from the durations,
// the links between activities, what has actually happened and the working calendar, every time they are asked for.
//
// Time is counted in working days from the first day of the plan. An activity of D days that starts at t takes up
// t to t + D. A milestone takes no time. Links, with a lag of L working days (a lead is a negative lag):
//   FS  the next starts when this one finishes      start >= finish + L
//   SS  the next starts when this one starts        start >= start + L
//   FF  the next finishes when this one finishes    finish >= finish + L
//   SF  the next finishes when this one starts      finish >= start + L
// The pages use this file too, so it uses nothing that only Node has.
import { isOff } from "../schedule.js";

export const linkTypes = ["FS", "SS", "FF", "SF"];
const DAY = 864e5;
const next = (day, n = 1) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
export const realDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

// The working days from `origin` on. `weekend` lists more days of the week that are off (0 Sunday … 6 Saturday).
export function calendar(origin, holidays = [], weekend = []) {
  const off = day => isOff(day, holidays) || weekend.includes(new Date(day).getUTCDay());
  const days = [];
  let at = origin;
  const grow = () => { while (off(at)) at = next(at); days.push(at); at = next(at); };
  return {
    off,
    // The day that working day number t falls on.
    day(t) { while (days.length <= t) grow(); return days[Math.max(0, t)]; },
    // The number of the first working day on or after `day`.
    index(day) {
      if (day <= origin) return 0;
      while (!days.length || days[days.length - 1] < day) grow();
      let lo = 0, hi = days.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (days[mid] < day) lo = mid + 1; else hi = mid; }
      return lo;
    },
    // Working days from one day to another; negative when `to` is earlier.
    between(from, to) { return this.index(to) - this.index(from); },
  };
}

// The activities that carry work: those with nothing under them.
export const leavesOf = activities => { const parents = new Set(activities.map(a => a.parent).filter(Boolean)); return activities.filter(a => !parents.has(a.id)); };

// The ids of a loop of links, or null. `links` may hold one that is being proposed.
export function findLoop(activities, links) {
  const out = new Map(activities.map(a => [a.id, []]));
  for (const l of links) if (out.has(l.from) && out.has(l.to)) out.get(l.from).push(l.to);
  const state = new Map(), path = [];
  const visit = id => {
    if (state.get(id) === 2) return null;
    if (state.get(id) === 1) return path.slice(path.indexOf(id));
    state.set(id, 1); path.push(id);
    for (const to of out.get(id)) { const loop = visit(to); if (loop) return loop; }
    state.set(id, 2); path.pop();
    return null;
  };
  for (const a of activities) { const loop = visit(a.id); if (loop) return loop; }
  return null;
}

// activities: { id, parent, duration, milestone, start (not before), actualStart, actualFinish, progress }
// Returns { rows: Map(id -> dates and floats), finish, critical: [ids in order], error }.
export function schedule({ activities, links = [], startOn, today, holidays = [], weekend = [] }) {
  const leaves = leavesOf(activities), ids = new Set(leaves.map(a => a.id));
  const used = links.filter(l => ids.has(l.from) && ids.has(l.to) && l.from !== l.to);
  if (findLoop(leaves, used)) return { rows: new Map(), finish: "", critical: [], error: "The links between activities form a loop" };

  const dates = [startOn, today, ...activities.flatMap(a => [a.start, a.actualStart, a.actualFinish])].filter(realDay).sort();
  const cal = calendar(dates[0] ?? today, holidays, weekend), now = cal.index(today);
  const length = a => (a.milestone ? 0 : Math.max(1, Number(a.duration) || 1));
  const into = new Map(leaves.map(a => [a.id, []])), from = new Map(leaves.map(a => [a.id, []]));
  for (const l of used) { into.get(l.to).push(l); from.get(l.from).push(l); }

  // In the order of the links: an activity after everything it waits for.
  const left = new Map(leaves.map(a => [a.id, into.get(a.id).length])), order = [], ready = leaves.filter(a => !left.get(a.id));
  while (ready.length) {
    const a = ready.shift(); order.push(a);
    for (const l of from.get(a.id)) { left.set(l.to, left.get(l.to) - 1); if (!left.get(l.to)) ready.push(leaves.find(x => x.id === l.to)); }
  }

  const row = new Map(), lag = l => Number(l.lag) || 0;
  for (const a of order) {
    const d = length(a), base = realDay(a.start) ? cal.index(a.start) : realDay(startOn) ? cal.index(startOn) : 0;
    // `byLink`: a finish before it decides the moment, so a milestone is shown on that day, not on the morning after.
    let s = base, byLink = false;
    for (const l of into.get(a.id)) {
      const p = row.get(l.from);
      const bound = l.type === "SS" ? p.s + lag(l) : l.type === "FF" ? p.f + lag(l) - d : l.type === "SF" ? p.s + lag(l) - d : p.f + lag(l);
      if (bound > s) { s = bound; byLink = l.type === "FS" || l.type === "FF"; }
    }
    let f, done = false, begun = false, late = false;
    if (realDay(a.actualFinish)) {
      // It happened: drawn where it happened, whatever the links say.
      done = true; f = cal.index(a.actualFinish) + 1;
      s = a.milestone ? f : Math.min(realDay(a.actualStart) ? cal.index(a.actualStart) : f - d, f - 1);
      byLink = true;
    } else if (realDay(a.actualStart)) {
      begun = true; s = cal.index(a.actualStart);
      // Unfinished work cannot finish before today.
      f = Math.max(s + d, now + 1); late = f > s + d;
    } else {
      // Work that has not begun cannot begin in the past.
      if (s < now) { s = now; byLink = false; late = true; }
      f = s + d;
    }
    row.set(a.id, { s, f, done, begun, late, end: a.milestone && byLink });
  }

  // Backwards from the end of the plan: how late each can be without moving the end.
  const end = Math.max(0, ...[...row.values()].map(r => r.f));
  for (const a of [...order].reverse()) {
    const r = row.get(a.id), d = r.f - r.s;
    let lf = end, free = end - r.f;
    for (const l of from.get(a.id)) {
      const n = row.get(l.to);
      const limit = l.type === "SS" ? n.ls - lag(l) + d : l.type === "FF" ? n.lf - lag(l) : l.type === "SF" ? n.lf - lag(l) + d : n.ls - lag(l);
      const slack = l.type === "SS" ? n.s - (r.s + lag(l)) : l.type === "FF" ? n.f - (r.f + lag(l)) : l.type === "SF" ? n.f - (r.s + lag(l)) : n.s - (r.f + lag(l));
      lf = Math.min(lf, limit); free = Math.min(free, slack);
    }
    Object.assign(r, { lf, ls: lf - d, total: lf - d - r.s, free: Math.max(0, free) });
  }

  const day = (t, last) => cal.day(last ? Math.max(t - 1, 0) : t);
  const rows = new Map();
  for (const a of order) {
    const r = row.get(a.id), point = a.milestone;
    rows.set(a.id, {
      start: point ? day(r.s, r.end) : day(r.s), finish: point ? day(r.f, r.end) : day(r.f, true),
      lateStart: point ? day(r.ls, r.end) : day(r.ls), lateFinish: point ? day(r.lf, r.end) : day(r.lf, true),
      days: r.f - r.s, totalFloat: r.done ? 0 : r.total, freeFloat: r.done ? 0 : r.free,
      critical: !r.done && r.total <= 0, done: r.done, begun: r.begun,
      // Later than its own plan: unfinished and past the day it should have finished, or not begun when it could have.
      late: r.late,
      waitsFor: into.get(a.id).filter(l => (l.type === "FS" || l.type === "FF") && !row.get(l.from).done).map(l => l.from),
    });
  }

  // A heading takes its dates from what is under it; its progress is weighed by working days.
  const children = id => activities.filter(a => a.parent === id);
  const roll = a => {
    if (rows.has(a.id)) return rows.get(a.id);
    const kids = children(a.id).map(roll).filter(Boolean);
    if (!kids.length) return null;
    const r = {
      start: kids.map(k => k.start).sort()[0], finish: kids.map(k => k.finish).sort().at(-1),
      lateStart: kids.map(k => k.lateStart).sort()[0], lateFinish: kids.map(k => k.lateFinish).sort().at(-1),
      days: 0, totalFloat: Math.min(...kids.map(k => k.totalFloat)), freeFloat: 0, critical: kids.some(k => k.critical),
      done: kids.every(k => k.done), begun: kids.some(k => k.begun || k.done), late: kids.some(k => k.late), waitsFor: [], summary: true,
    };
    r.days = cal.between(r.start, r.finish) + 1;
    rows.set(a.id, r);
    return r;
  };
  activities.forEach(roll);

  const critical = order.filter(a => rows.get(a.id).critical).sort((a, b) => (rows.get(a.id).start < rows.get(b.id).start ? -1 : 1)).map(a => a.id);
  return { rows, finish: end ? cal.day(end - 1) : "", critical, calendar: cal, error: "" };
}

// How far an activity has come, 0 to 100. A heading: the working days of what is under it that are done.
export function progressOf(activities, rows) {
  const out = new Map(), children = id => activities.filter(a => a.parent === id);
  const of = a => {
    if (out.has(a.id)) return out.get(a.id);
    const kids = children(a.id);
    let value;
    if (!kids.length) value = a.actualFinish ? 100 : a.actualStart ? Math.min(99, Math.max(0, Number(a.progress) || 0)) : 0;
    else {
      const weights = kids.map(k => [of(k), Math.max(rows.get(k.id)?.days ?? 0, k.milestone ? 0 : 1)]);
      const total = weights.reduce((s, [, w]) => s + w, 0);
      value = total ? Math.round(weights.reduce((s, [p, w]) => s + p * w, 0) / total) : Math.round(weights.reduce((s, [p]) => s + p, 0) / weights.length);
    }
    out.set(a.id, value);
    return value;
  };
  activities.forEach(of);
  return out;
}

// "1", "1.1", "1.1.2": the place of each activity among those of its parent.
export function numbering(activities) {
  const codes = new Map(), sorted = [...activities].sort((a, b) => a.order - b.order);
  const walk = (parent, prefix) => sorted.filter(a => (a.parent || "") === parent).forEach((a, i) => { const code = `${prefix}${i + 1}`; codes.set(a.id, code); walk(a.id, `${code}.`); });
  walk("", "");
  return codes;
}
