// The whole project on a calendar: one bar for each task from its start to its due date, a later stage after the
// earlier one it waits for, and today marked. A task without dates yet is placed after the tasks it waits for, for
// its working days, and drawn as an outline: a plan, not a promise. The list of steps on the Workflow tab is the
// same data as a table.
import { Card, Pill } from "../components.jsx";
import { shownDay } from "../dates.js";
import { useT } from "../i18n/index.jsx";
import { today } from "../../server/clock.js";

const DAY = 864e5;
const at = iso => Date.parse(`${iso}T00:00:00Z`);
const iso = ms => new Date(ms).toISOString().slice(0, 10);
// Status colours are the ones the rest of the app uses for the same words; the word is always printed beside the bar.
const fill = { Approved: "#2f855a", Submitted: "#b7791f", "In progress": "#1f63c8", "Waiting outside": "#6b46c1", Returned: "#c53030", "On hold": "#8a6d1a", "Not started": "#8a93a8" };

export function plan(steps, day, history = []) {
  // Each step's bar: its own dates, or a place after what it waits for. Work already approved is drawn where it
  // happened: from the day it was started to the day it was approved, as the history records them.
  const now = at(day), bars = new Map();
  const when = (s, action) => { const h = history.filter(x => x.action === action && x.step === s.title && (x.propertyId ?? "") === (s.propertyId ?? "")).map(x => x.at).sort().at(-1); return h ? at(new Date(h).toISOString().slice(0, 10)) : null; };
  for (const s of [...steps].sort((a, b) => a.stage - b.stage)) {
    const approved = s.status === "Approved" ? when(s, "Approved") : null;
    if (approved !== null) {
      const start = Math.min(s.startOn ? at(s.startOn) : when(s, "Started") ?? approved, approved);
      bars.set(s.key, { start, end: approved, dated: true, waitsFor: null });
      continue;
    }
    // A property's step waits for the earlier steps of its property and of the whole project; a project step for all earlier ones.
    const before = steps.filter(x => x.stage < s.stage && (!s.propertyId || !x.propertyId || x.propertyId === s.propertyId)).map(x => bars.get(x.key)).filter(Boolean);
    const ready = before.length ? Math.max(...before.map(b => b.end)) + DAY : now;
    const dated = !!s.dueOn;
    // Working days become calendar days: five in seven.
    const length = Math.max(1, Math.ceil((s.days || 5) * 7 / 5)) * DAY;
    const start = s.startOn ? at(s.startOn) : dated ? Math.min(at(s.dueOn), Math.max(ready, at(s.dueOn) - length + DAY)) : Math.max(ready, now);
    const end = dated ? Math.max(at(s.dueOn), start) : start + length - DAY;
    bars.set(s.key, { start, end, dated, waitsFor: before.length ? before.reduce((a, b) => (b.end > a.end ? b : a)) : null });
  }
  return bars;
}

export default function ProjectTimeline({ project: p }) {
  const t = useT(), day = today();
  if (!p.steps.length) return <Card title="Timeline"><p className="statfoot">{t("This project has no steps yet.")}</p></Card>;
  const bars = plan(p.steps, day, p.history);
  const name = id => (id ? p.properties.find(x => x.id === id)?.name ?? id : t("Whole project"));
  const groups = p.progress.map(g => ({ id: g.propertyId, title: name(g.propertyId), steps: p.steps.filter(s => s.propertyId === g.propertyId).sort((a, b) => a.stage - b.stage) })).filter(g => g.steps.length);
  const all = [...bars.values()], first = Math.min(...all.map(b => b.start), at(day)) - 2 * DAY, last = Math.max(...all.map(b => b.end), at(day)) + 4 * DAY;
  const days = Math.round((last - first) / DAY) + 1, px = Math.max(5, Math.min(34, 1010 / days));
  const LABEL = 270, ROW = 44, HEAD = 52, GROUP = 34, width = LABEL + days * px + 170;
  const x = ms => LABEL + ((ms - first) / DAY) * px;
  // Rows from the top: a heading for each property when there are several, then its tasks.
  const rows = []; let y = HEAD;
  for (const g of groups) {
    if (groups.length > 1) { rows.push({ group: g, y }); y += GROUP; }
    for (const s of g.steps) { rows.push({ step: s, y }); y += ROW; }
  }
  const height = y + 30, rowOf = Object.fromEntries(rows.filter(r => r.step).map(r => [r.step.key, r.y]));
  // A tick at the start of each month, and of each week when there is room.
  const ticks = [];
  for (let d = first; d <= last; d += DAY) {
    const date = new Date(d);
    if (date.getUTCDate() === 1) ticks.push({ d, label: date.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }), strong: true });
    else if (date.getUTCDay() === 1 && px >= 5) ticks.push({ d, label: px >= 8 ? `${date.getUTCDate()} ${date.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}` : "", strong: false });
  }
  const late = p.steps.filter(s => s.lateDays > 0).length, planned = p.steps.filter(s => !bars.get(s.key).dated && s.status !== "Approved").length;
  const ends = Math.max(...all.map(b => b.end));
  return (
    <Card title="Timeline" aside={<span className="statfoot">{shownDay(iso(Math.min(...all.map(b => b.start))))} → {shownDay(iso(ends))}</span>}>
      <p className="statfoot">{t("Each bar is a task from its start to its due date. A later stage starts when the stage before it ends. An outlined bar has no dates yet: it is placed from its working days.")}</p>
      <p className="legend timelegend">
        {Object.entries(fill).filter(([status]) => p.steps.some(s => s.status === status)).map(([status, colour]) => <span key={status}><i style={{ background: colour }} /> {t(status)}</span>)}
        {planned > 0 && <span><i className="outline" /> {t("planned, no dates yet")} ({planned})</span>}
        {late > 0 && <Pill tone="red">{`${late} ${t(late === 1 ? "task is late" : "tasks are late")}`}</Pill>}
      </p>
      <div className="tablewrap timeline">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${t("Timeline")}: ${p.name}`}>
          {ticks.map(k => <g key={k.d}>
            <line x1={x(k.d)} x2={x(k.d)} y1={k.strong ? 8 : HEAD - 8} y2={height - 18} className={k.strong ? "tl-month" : "tl-week"} />
            {k.label && <text x={x(k.d) + 4} y={k.strong ? 20 : HEAD - 10} className={k.strong ? "tl-monthtext" : "tl-weektext"}>{k.label}</text>}
          </g>)}
          {rows.map(r => r.group
            ? <g key={`g-${r.group.id}`}><rect x={0} y={r.y} width={width} height={GROUP - 4} className="tl-group" /><text x={12} y={r.y + 21} className="tl-grouptext">{r.group.title}</text></g>
            : <g key={`t-${r.step.key}`}>
                {rows.filter(o => o.step).indexOf(r) % 2 === 1 && <rect x={0} y={r.y} width={width} height={ROW} className="tl-zebra" />}
                <text x={12} y={r.y + 19} className="tl-label"><tspan>{t(r.step.title).slice(0, 30)}</tspan><tspan x={12} dy={16} className="tl-who">{r.step.assignee || t("Not assigned")}</tspan></text>
              </g>)}
          {/* What each task waits for: a line from the end of the latest earlier task to its start. */}
          {p.steps.map(s => { const b = bars.get(s.key), w = b.waitsFor; if (!w) return null;
            const from = p.steps.find(o => bars.get(o.key) === w), y1 = rowOf[from.key] + 21, y2 = rowOf[s.key] + 21, x1 = x(w.end + DAY), x2 = x(b.start);
            return <path key={`d-${s.key}`} d={`M${x1},${y1} H${Math.max(x1 + 6, x2 - 8)} V${y2} H${x2}`} className="tl-link" />; })}
          {p.steps.map(s => { const b = bars.get(s.key), y0 = rowOf[s.key], x0 = x(b.start), w = Math.max(10, x(b.end + DAY) - x0), colour = fill[s.status] ?? fill["Not started"];
            const drawn = b.dated || s.status === "Approved";
            return <g key={s.key} data-bar={s.title}>
              <title>{`${t(s.title)} · ${name(s.propertyId)} · ${s.assignee || t("Not assigned")} · ${shownDay(iso(b.start))} → ${shownDay(iso(b.end))} · ${t(s.status)}${s.lateDays > 0 ? ` · ${t("Overdue by days")}: ${s.lateDays}` : ""}${drawn ? "" : ` · ${t("planned, no dates yet")}`}`}</title>
              <rect x={x0} y={y0 + 9} width={w} height={24} rx={5} fill={colour} fillOpacity={drawn ? 1 : 0.22} stroke={s.lateDays > 0 ? "#c53030" : colour} strokeWidth={s.lateDays > 0 ? 3 : 2} strokeDasharray={drawn ? undefined : "6 4"} />
              <text x={x0 + w + 8} y={y0 + 26} className="tl-status">{t(s.status)}{s.lateDays > 0 ? ` · ${s.lateDays} ${t("days late")}` : ""}</text>
            </g>; })}
          <line x1={x(at(day))} x2={x(at(day))} y1={HEAD - 6} y2={height - 18} className="tl-today" />
          <text x={x(at(day))} y={height - 4} textAnchor="middle" className="tl-todaytext">{t("Today")}</text>
        </svg>
      </div>
    </Card>
  );
}
