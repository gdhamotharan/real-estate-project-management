// The work of a plan: the breakdown tree, an activity's panel, the Gantt chart and the milestones.
// Dates are never typed for work driven by links: they follow from durations, links, the calendar and what happened.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, Pill } from "../../components.jsx";
import { useApi } from "../../api.js";
import { Bar, CsvButton, Drawer, Empty, Status, day, formValues, rupees, useConfirm } from "./kit.jsx";

// Headings folded shut are remembered for the visit.
function useFolded(projectId) {
  const key = `propintel.folded.${projectId}`;
  const [folded, setFolded] = useState(() => { try { return new Set(JSON.parse(sessionStorage.getItem(key) ?? "[]")); } catch { return new Set(); } });
  const toggle = id => setFolded(f => { const n = new Set(f); n.has(id) ? n.delete(id) : n.add(id); try { sessionStorage.setItem(key, JSON.stringify([...n])); } catch { /* not kept */ } return n; });
  const all = (ids, shut) => { const n = new Set(shut ? ids : []); setFolded(n); try { sessionStorage.setItem(key, JSON.stringify([...n])); } catch { /* not kept */ } };
  return { folded, toggle, all };
}
// The rows that show: none under a folded heading.
const visible = (activities, folded) => { const hidden = new Set(); return activities.filter(a => { if (hidden.has(a.parent) || folded.has(a.parent)) { hidden.add(a.id); return false; } return true; }); };

export function Wbs({ plan, send, t, projectId, query }) {
  const { hash } = useLocation(), { folded, toggle, all } = useFolded(projectId);
  const [open, setOpen] = useState(null), [picked, setPicked] = useState(new Set()), [filter, setFilter] = useState({ q: "", status: "", owner: "", stream: "", parcel: "" });
  const [bulk, setBulk] = useState(false), [adding, setAdding] = useState(null);
  useEffect(() => { const id = decodeURIComponent(hash.slice(1)); if (plan.activities.some(a => a.id === id)) setOpen(id); }, [hash]);
  const filtering = Object.values(filter).some(Boolean);
  const rows = useMemo(() => filtering
    ? plan.activities.filter(a => !a.hasChildren && (!filter.q || `${a.code} ${a.name}`.toLowerCase().includes(filter.q.toLowerCase())) && (!filter.status || a.status === filter.status)
      && (!filter.owner || a.owner === filter.owner) && (!filter.stream || a.workstream === filter.stream) && (!filter.parcel || a.parcelIds.includes(filter.parcel)))
    : visible(plan.activities, folded), [plan.activities, folded, filter, filtering]);
  const can = plan.can.manage, act = plan.activities.find(a => a.id === open), heads = plan.activities.filter(a => a.hasChildren).map(a => a.id);
  const pick = (id, on) => setPicked(p => { const n = new Set(p); on ? n.add(id) : n.delete(id); return n; });
  if (!plan.activities.length) return <Card title="Work breakdown"><Empty text="No activity yet. Start from the land aggregation template on the Control tower tab, or add activities here.">
    {can && <div className="actions"><button type="button" className="btn primary" onClick={() => send("template", { template: "land-aggregation" }, "Plan started")}>{t("Start from the template")}</button><button type="button" className="btn" onClick={() => setAdding("")}>{t("＋ Add activity")}</button><button type="button" className="btn" onClick={() => setBulk(true)}>{t("Add many at once")}</button></div>}
  </Empty>{adding !== null && <ActivityNew plan={plan} send={send} t={t} parent={adding} onClose={() => setAdding(null)} />}{bulk && <BulkAdd plan={plan} send={send} t={t} onClose={() => setBulk(false)} />}</Card>;
  return <>
    <Card title="Work breakdown" aside={<span className="actions">
      <CsvButton name={`${plan.project.id}-wbs`} headers={["WBS", "Activity", "Level", "Workstream", "Owner", "Start", "Finish", "Working days", "Float", "Critical", "Progress %", "Status", "Parcels", "Waits for"]}
        rows={() => plan.activities.map(a => [a.code, a.name, a.depth + 1, a.workstream, a.owner, a.start, a.finish, a.days, a.hasChildren ? "" : a.totalFloat, a.critical ? "Yes" : "", a.progress, a.status, a.parcels.join("; "), a.predecessors.map(l => `${l.name} (${l.type}${l.lag ? ` ${l.lag}` : ""})`).join("; ")])} />
      {can && <><button type="button" className="btn primary" onClick={() => setAdding("")}>{t("＋ Activity")}</button><button type="button" className="btn" onClick={() => setBulk(true)}>{t("Add many")}</button></>}</span>}>
      <div className="searchrow filters">
        <input value={filter.q} onChange={e => setFilter({ ...filter, q: e.target.value })} placeholder={t("Search code or name")} aria-label={t("Search activities")} />
        <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })} aria-label={t("Status")}><option value="">{t("Any status")}</option>{["Not started", "Waiting", "In progress", "Delayed", "Blocked", "Completed"].map(s => <option key={s} value={s}>{t(s)}</option>)}</select>
        <select value={filter.owner} onChange={e => setFilter({ ...filter, owner: e.target.value })} aria-label={t("Owner")}><option value="">{t("Any owner")}</option>{[...new Set(plan.activities.map(a => a.owner).filter(Boolean))].sort().map(o => <option key={o}>{o}</option>)}</select>
        <select value={filter.stream} onChange={e => setFilter({ ...filter, stream: e.target.value })} aria-label={t("Workstream")}><option value="">{t("Any workstream")}</option>{plan.meta.workstreams.map(o => <option key={o} value={o}>{t(o)}</option>)}</select>
        <select value={filter.parcel} onChange={e => setFilter({ ...filter, parcel: e.target.value })} aria-label={t("Parcel")}><option value="">{t("Any parcel")}</option>{plan.parcels.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        {!filtering && <><button type="button" className="btn" onClick={() => all(heads, false)}>{t("Expand all")}</button><button type="button" className="btn" onClick={() => all(heads, true)}>{t("Collapse all")}</button></>}
      </div>
      {can && picked.size > 0 && <BulkUpdate plan={plan} send={send} t={t} ids={[...picked]} onDone={() => setPicked(new Set())} />}
      <div className="tablewrap wbswrap"><table className="compact wbs">
        <thead><tr>{can && <th scope="col"><span className="sr">{t("Choose")}</span></th>}{["WBS", "Activity", "Owner", "Start", "Finish", "Days", "Float", "Progress", "Status"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{rows.map(a => <tr key={a.id} id={a.id} className={`${a.hasChildren ? "head" : ""} ${a.critical && !a.hasChildren && a.status !== "Completed" ? "crit" : ""} ${open === a.id ? "selected" : ""}`}>
          {can && <td>{!a.hasChildren && <input type="checkbox" aria-label={`${t("Choose")} ${a.code}`} checked={picked.has(a.id)} onChange={e => pick(a.id, e.target.checked)} />}</td>}
          <td className="nowrap">{a.code}</td>
          <td style={{ paddingLeft: filtering ? undefined : 8 + a.depth * 18 }}>
            {a.hasChildren && !filtering && <button type="button" className="fold" aria-expanded={!folded.has(a.id)} aria-label={t(folded.has(a.id) ? "Expand" : "Collapse")} onClick={() => toggle(a.id)}>{folded.has(a.id) ? "▸" : "▾"}</button>}
            <button type="button" className="linklike" onClick={() => setOpen(a.id)}>{a.milestone && "◆ "}{a.name}</button>
            {a.parcels.length > 0 && !a.hasChildren && <small className="tag">{a.parcels.join(", ")}</small>}
            {a.waiting && <small className="tag amber">{t("waiting for an answer")}</small>}
            {a.tkey === "step" && <small className="tag">{t("Step")}: {t(a.stepStatus)}</small>}
          </td>
          <td>{a.owner || "—"}</td><td className="nowrap">{day(a.start)}</td><td className="nowrap">{day(a.finish)}{a.variance > 0 && <small className="late"> +{a.variance}</small>}</td>
          <td>{a.milestone ? "◆" : a.days}</td><td>{a.hasChildren || a.status === "Completed" ? "" : a.totalFloat}</td>
          <td><span className="readiness"><Bar value={a.progress} total={100} tone={a.status === "Completed" ? "green" : ""} /> {a.progress}%</span></td>
          <td><Status value={a.status} /></td>
        </tr>)}</tbody>
      </table></div>
      <p className="statfoot">{t("Red rows are on the critical path: a day lost there moves the finish. Float is how many working days an activity can slip without doing so.")}</p>
    </Card>
    {adding !== null && <ActivityNew plan={plan} send={send} t={t} parent={adding} onClose={() => setAdding(null)} />}
    {bulk && <BulkAdd plan={plan} send={send} t={t} onClose={() => setBulk(false)} />}
    {act && <ActivityDrawer key={act.id} a={act} plan={plan} send={send} t={t} query={query} onClose={() => setOpen(null)} onAddUnder={id => { setOpen(null); setAdding(id); }} />}
  </>;
}

function ActivityFields({ a = {}, plan, t, isNew }) {
  const people = plan.meta.people;
  return <>
    <label className="full">{t("Name")}<span className="need"> *</span><input name="name" required maxLength={200} defaultValue={a.name} /></label>
    <label className="check"><input type="checkbox" name="milestone" defaultChecked={a.milestone} /> {t("Milestone (takes no time)")}</label>
    <label>{t("Duration (working days)")}<input type="number" min="1" max="1000" name="duration" defaultValue={a.duration ?? 1} /></label>
    <label>{t("Not before")}<input type="date" name="start" defaultValue={isNew ? "" : a.notBefore ?? ""} /></label>
    <label>{t("Owner")}<select name="owner" defaultValue={a.owner}><option value="">{t("Nobody yet")}</option>{people.map(p => <option key={p}>{p}</option>)}</select></label>
    <label>{t("Approver")}<select name="approver" defaultValue={a.approver}><option value="">{t("The project manager")}</option>{people.map(p => <option key={p}>{p}</option>)}</select></label>
    <label>{t("Workstream")}<select name="workstream" defaultValue={a.workstream}><option value="">{t("None")}</option>{plan.meta.workstreams.map(w => <option key={w} value={w}>{t(w)}</option>)}</select></label>
    <label>{t("Priority")}<select name="priority" defaultValue={a.priority ?? "Medium"}>{["Low", "Medium", "High"].map(p => <option key={p} value={p}>{t(p)}</option>)}</select></label>
    <label>{t("Estimated effort (hours)")}<input type="number" min="0" name="effort" defaultValue={a.effort || ""} /></label>
    {plan.can.money && <label>{t("Budget (₹)")}<input inputMode="numeric" name="budget" defaultValue={a.budget || ""} /></label>}
    <label className="check full"><input type="checkbox" name="gate" value="legal" defaultChecked={a.gate === "legal"} /> {t("Hold until every survey number of its parcels has a clear title")}</label>
    {plan.parcels.length > 0 && <fieldset className="full checks wide"><legend>{t("Land it concerns")}</legend>{plan.parcels.filter(p => p.stage !== "Dropped").map(p => <label key={p.id} className="check"><input type="checkbox" name={`p-${p.id}`} defaultChecked={a.parcelIds?.includes(p.id)} /> {p.name}</label>)}</fieldset>}
    <label className="full">{t("Description")}<textarea name="description" rows={2} defaultValue={a.description} /></label>
  </>;
}
const activityBody = (form, plan) => {
  const v = formValues(form);
  return { ...v, gate: v.gate ? "legal" : "", parcelIds: plan.parcels.filter(p => v[`p-${p.id}`]).map(p => p.id),
    criteria: [...form.querySelectorAll(".critrow input[type=text]")].map((x, i) => ({ text: x.value, met: !!form.querySelectorAll(".critrow input[type=checkbox]")[i]?.checked })) };
};

function ActivityNew({ plan, send, t, parent, onClose }) {
  const above = plan.activities.find(a => a.id === parent);
  return <Drawer title="Add activity" sub={above ? `${t("Under")} ${above.code} ${above.name}` : t("At the top level")} onClose={onClose}>
    <form className="form" onSubmit={async e => { e.preventDefault(); if (await send("activities", { ...activityBody(e.target, plan), parent }, "Activity added")) onClose(); }}>
      <ActivityFields plan={plan} t={t} isNew /><button className="btn primary">{t("Add")}</button>
    </form>
  </Drawer>;
}

// People who could do it, from their skills, load and leave. Only a suggestion: choosing one sets the owner.
function Suggest({ a, plan, send, t, query }) {
  const [ask, setAsk] = useState(false);
  const { data, error } = useApi(ask ? `/projects/${plan.project.id}/plan/recommend${query ? `${query}&` : "?"}activityId=${encodeURIComponent(a.id)}` : "");
  if (!ask) return <button type="button" className="btn" onClick={() => setAsk(true)}>{t("Suggest people")}</button>;
  if (!data) return <p className="statfoot">{error ? t(error) : t("Loading…")}</p>;
  return <div className="surveycard"><b>{t("Suggested, best first")}</b>
    {data.items.map(x => <div className="listrow" key={x.person}><div>{x.person}<small>{x.reasons.map(t).join(" · ")}</small></div>
      {x.person !== a.owner && <button type="button" className="btn" onClick={() => send("activities", { id: a.id, owner: x.person }, "Owner set")}>{t("Make owner")}</button>}</div>)}
    {!data.items.length && <p className="statfoot">{t("Nobody to suggest.")}</p>}
  </div>;
}

function ActivityDrawer({ a, plan, send, t, query, onClose, onAddUnder }) {
  const [tab, setTab] = useState(a.hasChildren ? "details" : "progress"), confirm = useConfirm(), can = plan.can.manage, mine = can || a.owner === plan.me;
  const leaves = plan.activities.filter(x => !x.hasChildren && x.id !== a.id), deliverables = plan.deliverables.filter(d => d.activityId === a.id);
  const report = body => send(`activities/${a.id}/progress`, body, body.action ? { start: "Started", complete: "Completed", reopen: "Reopened" }[body.action] : "Reported");
  const tabs = [...(a.hasChildren ? [] : [["progress", "Progress"]]), ["details", "Details"], ...(a.hasChildren ? [] : [["links", `${t("Links")} (${a.predecessors.length + a.successors.length})`]]), ["criteria", "Completion"]];
  if (["step", "steps-root", "steps-property"].includes(a.tkey)) return <StepDrawer a={a} plan={plan} t={t} query={query} onClose={onClose} />;
  return <Drawer wide title={`${a.code} ${a.name}`} sub={[t(a.status), a.workstream && t(a.workstream), a.parcels.join(", ")].filter(Boolean).join(" · ")} onClose={onClose}>
    <div className="dims">
      <div><small>{t("Forecast")}</small><b>{day(a.start)} → {day(a.finish)}</b></div>
      <div><small>{t("Latest without moving the finish")}</small><b>{day(a.lateStart)} → {day(a.lateFinish)}</b></div>
      <div><small>{t("Baseline")}</small><b>{a.baselineFinish ? `${day(a.baselineStart)} → ${day(a.baselineFinish)}` : "—"}</b></div>
      <div><small>{t("Float")}</small><b>{a.status === "Completed" ? "—" : `${a.totalFloat} ${t("days")}`}{a.critical && a.status !== "Completed" && <> <Pill tone="red">Critical</Pill></>}</b></div>
      <div><small>{t("Actual")}</small><b>{a.actualStart ? `${day(a.actualStart)} → ${a.actualFinish ? day(a.actualFinish) : "…"}` : "—"}</b></div>
    </div>
    {a.blockedBy.length > 0 && <div className="hint" role="note"><b>{t(a.status === "Blocked" ? "Blocked" : "Waiting for")}</b><ul>{a.blockedBy.map(b => <li key={b}>{t(b)}</li>)}</ul></div>}
    <nav className="property-tabs inline subtabs">{tabs.map(([k, label]) => <button key={k} type="button" className={tab === k ? "active" : ""} aria-pressed={tab === k} onClick={() => setTab(k)}>{t(label)}</button>)}</nav>
    {tab === "progress" && <div>
      {mine && <div className="actions mb">
        {!a.actualStart && <button type="button" className="btn primary" onClick={() => report({ action: "start" })}>{t("Start")}</button>}
        {!a.actualFinish && <button type="button" className="btn primary" onClick={() => report({ action: "complete" })}>{t(a.milestone ? "Mark reached" : "Complete")}</button>}
        {can && a.actualStart && <button type="button" className="btn" onClick={() => confirm("Reopen this activity?") && report({ action: "reopen" })}>{t("Reopen")}</button>}
      </div>}
      {mine && a.actualStart && !a.actualFinish && !a.milestone && <form className="form" onSubmit={e => { e.preventDefault(); const v = formValues(e.target); report({ progress: v.progress, delayReason: v.delayReason, note: v.note, ...(plan.can.money ? { actualCost: v.actualCost } : {}) }); }}>
        <label>{t("Progress (%)")}<input type="number" min="0" max="99" name="progress" defaultValue={a.progress} /></label>
        {plan.can.money && <label>{t("Cost so far (₹)")}<input inputMode="numeric" name="actualCost" defaultValue={a.actualCost || ""} /></label>}
        <label className="full">{t("Reason for delay")}{a.status === "Delayed" && <span className="need"> *</span>}<input name="delayReason" defaultValue={a.delayReason} /></label>
        <label className="full">{t("Note")}<textarea name="note" rows={2} defaultValue={a.note} /></label>
        <button className="btn primary">{t("Report")}</button>
      </form>}
      {deliverables.length > 0 && <><h3>{t("Deliverables")}</h3>{deliverables.map(d => <p key={d.id}>{d.name} <Pill>{d.status}</Pill>{d.mandatory && <small> · {t("needed to complete")}</small>}</p>)}</>}
      {!mine && <p className="statfoot">{t("The owner of the activity or the project manager reports on it.")}</p>}
    </div>}
    {tab === "details" && <form className="form" onSubmit={e => { e.preventDefault(); send("activities", { ...activityBody(e.target, plan), id: a.id }, "Saved"); }}>
      <fieldset disabled={!can} className="formset"><ActivityFields a={a} plan={plan} t={t} />{can && <button className="btn primary">{t("Save")}</button>}</fieldset>
      {can && !a.hasChildren && a.status !== "Completed" && <div className="full mt"><Suggest a={a} plan={plan} send={send} t={t} query={query} /></div>}
      {can && <div className="actions full mt">
        {["up", "down", "in", "out"].map(to => <button key={to} type="button" className="btn" onClick={() => send(`activities/${a.id}/move`, { to }, "Moved")}>{t({ up: "Move up", down: "Move down", in: "Indent under the one above", out: "Outdent" }[to])}</button>)}
        <button type="button" className="btn" onClick={() => onAddUnder(a.id)}>{t("＋ Add under this")}</button>
        <button type="button" className="btn" onClick={() => send(`activities/${a.id}/copy`, {}, "Copied")}>{t("Copy")}</button>
        <button type="button" className="btn" onClick={() => confirm(a.hasChildren ? "Remove this heading and everything under it?" : "Remove this activity?") && send(`activities/${a.id}/remove`, {}, "Removed").then(r => r && onClose())}>{t("Remove")}</button>
      </div>}
    </form>}
    {tab === "links" && <div>
      <h3>{t("Waits for")}</h3>
      {a.predecessors.map(l => <div className="listrow" key={l.id}><span>{l.name} <small>{l.type}{l.lag ? ` ${l.lag > 0 ? "+" : ""}${l.lag}` : ""}</small></span>{can && <button type="button" className="btn" onClick={() => send(`links/${l.id}/remove`, {}, "Link removed")}>{t("Remove")}</button>}</div>)}
      {!a.predecessors.length && <p className="statfoot">{t("Nothing: it can start on its own date.")}</p>}
      <h3>{t("Others wait for it")}</h3>
      {a.successors.map(l => <div className="listrow" key={l.id}><span>{l.name} <small>{l.type}{l.lag ? ` ${l.lag > 0 ? "+" : ""}${l.lag}` : ""}</small></span>{can && <button type="button" className="btn" onClick={() => send(`links/${l.id}/remove`, {}, "Link removed")}>{t("Remove")}</button>}</div>)}
      {can && <form className="form editpanel mt" onSubmit={e => { e.preventDefault(); const v = formValues(e.target); send("links", v.side === "before" ? { from: v.other, to: a.id, type: v.type, lag: v.lag } : { from: a.id, to: v.other, type: v.type, lag: v.lag }, "Link added"); }}>
        <label>{t("This activity")}<select name="side"><option value="before">{t("waits for")}</option><option value="after">{t("comes before")}</option></select></label>
        <label>{t("Activity")}<select name="other" required><option value="">{t("Choose…")}</option>{leaves.map(x => <option key={x.id} value={x.id}>{x.code} {x.name}</option>)}</select></label>
        <label>{t("Link")}<select name="type">{[["FS", "Finish to start"], ["SS", "Start to start"], ["FF", "Finish to finish"], ["SF", "Start to finish"]].map(([k, l]) => <option key={k} value={k}>{k} · {t(l)}</option>)}</select></label>
        <label>{t("Lag in working days (negative for a lead)")}<input type="number" name="lag" defaultValue="0" /></label>
        <button className="btn primary">{t("Add link")}</button>
      </form>}
    </div>}
    {tab === "criteria" && <form className="form" onSubmit={e => { e.preventDefault(); const body = activityBody(e.target, plan); can ? send("activities", { id: a.id, criteria: body.criteria }, "Saved") : report({ met: body.criteria.map((c, i) => (c.met ? i : -1)).filter(i => i >= 0) }); }}>
      <p className="statfoot full">{t("The activity cannot be completed until each criterion is met and each mandatory deliverable is accepted.")}</p>
      <Criteria list={a.criteria} t={t} can={can} />
      {mine && <button className="btn primary">{t("Save")}</button>}
    </form>}
  </Drawer>;
}
function Criteria({ list, t, can }) {
  const [rows, setRows] = useState(list.length ? list : []);
  return <div className="full">
    {rows.map((c, i) => <div key={i} className="critrow"><input type="checkbox" defaultChecked={c.met} aria-label={t("Met")} /><input type="text" defaultValue={c.text} readOnly={!can} aria-label={t("Criterion")} /></div>)}
    {can && <button type="button" className="btn" onClick={() => setRows([...rows, { text: "", met: false }])}>{t("＋ Add criterion")}</button>}
    {!rows.length && !can && <p className="statfoot">{t("No completion criteria.")}</p>}
  </div>;
}

function BulkAdd({ plan, send, t, onClose }) {
  const heads = plan.activities.filter(a => a.hasChildren || !a.actualStart);
  return <Drawer title="Add many activities" onClose={onClose}>
    <form className="form" onSubmit={async e => { e.preventDefault(); const v = formValues(e.target); if (await send("activities/bulk", v, "Activities added")) onClose(); }}>
      <label className="full">{t("Under")}<select name="parent"><option value="">{t("The top level")}</option>{heads.map(a => <option key={a.id} value={a.id}>{a.code} {a.name}</option>)}</select></label>
      <label className="full">{t("One activity on each line: name | working days | workstream. Indent with two spaces to put a line under the one above. 0 days makes a milestone.")}
        <textarea name="text" rows={12} required placeholder={"Legal due diligence | 0\n  Collect revenue records | 5 | Legal Due Diligence\n  Title opinion | 7 | Legal Due Diligence"} /></label>
      <button className="btn primary">{t("Add")}</button>
    </form>
  </Drawer>;
}
function BulkUpdate({ plan, send, t, ids, onDone }) {
  return <form className="bulkbar" onSubmit={async e => { e.preventDefault(); if (await send("activities/update", { ...formValues(e.target), ids }, "Activities changed")) onDone(); }}>
    <b>{ids.length} {t("chosen")}</b>
    <select name="owner" aria-label={t("Owner")}><option value="">{t("Owner: keep")}</option>{plan.meta.people.map(p => <option key={p}>{p}</option>)}</select>
    <select name="workstream" aria-label={t("Workstream")}><option value="">{t("Workstream: keep")}</option>{plan.meta.workstreams.map(w => <option key={w} value={w}>{t(w)}</option>)}</select>
    <select name="priority" aria-label={t("Priority")}><option value="">{t("Priority: keep")}</option>{["Low", "Medium", "High"].map(p => <option key={p} value={p}>{t(p)}</option>)}</select>
    <label>{t("Move 'not before' dates by days")}<input type="number" name="shift" defaultValue="0" /></label>
    <button className="btn primary">{t("Apply")}</button><button type="button" className="btn" onClick={onDone}>{t("Clear")}</button>
  </form>;
}

// ---- Gantt ----
const DAY = 864e5, at = d => Date.parse(`${d}T00:00:00Z`), iso = ms => new Date(ms).toISOString().slice(0, 10);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const scales = { day: 26, week: 9, month: 3.2, quarter: 1.1 };
export function Gantt({ plan, t, projectId, go, send }) {
  const { folded, toggle, all } = useFolded(projectId), [scale, setScale] = useState("week"), [onlyCritical, setOnlyCritical] = useState(false), [showBase, setShowBase] = useState(true);
  // Dragging a bar sets the day it may start ("not before"); dragging its right end sets its length. Only for work not begun.
  const [drag, setDrag] = useState(null);
  const canDrag = a => plan.can.manage && !a.hasChildren && !a.actualStart && !plan.handover.record;
  const startDrag = (e, a, kind) => { if (!canDrag(a)) return; e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); setDrag({ id: a.id, kind, x0: e.clientX, dx: 0 }); };
  const moveDrag = e => drag && setDrag({ ...drag, dx: e.clientX - drag.x0 });
  const endDrag = () => {
    if (!drag) return;
    const a = plan.activities.find(x => x.id === drag.id), days = Math.round(drag.dx / scales[scale]);
    setDrag(null);
    if (!days || !a) return;
    if (drag.kind === "move") send("activities", { id: a.id, start: iso(at(a.start) + days * DAY) }, `${t("Not before")} ${day(iso(at(a.start) + days * DAY))}`);
    // Calendar days to working days, six in seven.
    else send("activities", { id: a.id, duration: Math.max(1, a.duration + Math.round((days * 6) / 7)) }, t("Length changed"));
  };
  const box = useRef(null);
  const rows = (onlyCritical ? plan.activities.filter(a => a.critical && !a.hasChildren) : visible(plan.activities, folded)).filter(a => a.start);
  const dates = plan.activities.flatMap(a => [a.start, a.finish, a.baselineStart, a.baselineFinish]).filter(Boolean).concat(plan.today, plan.charter.finishOn || []).sort();
  const from = at(dates[0] ?? plan.today) - 7 * DAY, to = at(dates.at(-1) ?? plan.today) + 21 * DAY, px = scales[scale];
  const X = d => ((at(d) - from) / DAY) * px, width = ((to - from) / DAY) * px, H = 26, top = 44, label = 330;
  useEffect(() => { const el = box.current; if (el) el.scrollLeft = Math.max(0, X(plan.today) - el.clientWidth / 3); }, [scale]);
  if (!plan.activities.length) return <Card title="Gantt"><Empty text="No activity is planned yet." /></Card>;
  const ticks = []; for (let ms = from; ms <= to; ms += DAY) { const d = new Date(ms); if (scale === "day" || (scale === "week" && d.getUTCDay() === 1) || (["month", "quarter"].includes(scale) && d.getUTCDate() === 1 && (scale === "month" || d.getUTCMonth() % 3 === 0))) ticks.push(iso(ms)); }
  const index = new Map(rows.map((a, i) => [a.id, i])), y = id => top + index.get(id) * H;
  const links = plan.links.filter(l => index.has(l.from) && index.has(l.to));
  const byId = new Map(plan.activities.map(a => [a.id, a]));
  const end = d => X(d) + px; // a bar covers its last day
  return <Card title="Gantt" aside={<span className="actions">
    <select value={scale} onChange={e => setScale(e.target.value)} aria-label={t("Zoom")}>{Object.keys(scales).map(s => <option key={s} value={s}>{t({ day: "Days", week: "Weeks", month: "Months", quarter: "Quarters" }[s])}</option>)}</select>
    <label className="check"><input type="checkbox" checked={onlyCritical} onChange={e => setOnlyCritical(e.target.checked)} /> {t("Critical path only")}</label>
    <label className="check"><input type="checkbox" checked={showBase} onChange={e => setShowBase(e.target.checked)} disabled={!plan.baselines.length} /> {t("Baseline")}</label>
    <button type="button" className="btn" onClick={() => all(plan.activities.filter(a => a.hasChildren).map(a => a.id), true)}>{t("Collapse all")}</button>
    <button type="button" className="btn" onClick={() => all([], false)}>{t("Expand all")}</button>
    <button type="button" className="btn" onClick={() => window.print()}>{t("Print")}</button>
  </span>}>
    <div className="timelegend mb"><span><i className="gl-bar" />{t("Forecast")}</span><span><i className="gl-crit" />{t("Critical")}</span><span><i className="gl-done" />{t("Done")}</span>{plan.baselines.length > 0 && <span><i className="gl-base" />{t("Baseline")}</span>}<span>◆ {t("Milestone")}</span><span><i className="gl-today" />{t("Today")}</span>
      <span>{t("Finish")} <b>{day(plan.schedule.finish)}</b>{plan.schedule.variance !== null && ` (${plan.schedule.variance > 0 ? "+" : ""}${plan.schedule.variance} ${t("vs")} ${t(plan.schedule.reference)})`}</span></div>
    <div className="gantt">
      <div className="gantt-names" style={{ width: label }}>
        <div className="gantt-head" style={{ height: top }}>{t("Activity")}</div>
        {rows.map(a => <div key={a.id} className={`gantt-name ${a.hasChildren ? "head" : ""}`} style={{ height: H, paddingLeft: 6 + (onlyCritical ? 0 : a.depth * 12) }}>
          {a.hasChildren && !onlyCritical && <button type="button" className="fold" aria-expanded={!folded.has(a.id)} onClick={() => toggle(a.id)}>{folded.has(a.id) ? "▸" : "▾"}</button>}
          <button type="button" className="linklike" title={`${a.code} ${a.name}`} onClick={() => go("wbs", a.id)}>{a.code} {a.name}</button>
        </div>)}
      </div>
      <div className="gantt-chart" ref={box}>
        <svg width={width} height={top + rows.length * H + 8} role="img" aria-label={t("Gantt chart")} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerLeave={endDrag}>
          <defs><marker id="gantt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5b6785" /></marker></defs>
          {rows.map((a, i) => i % 2 ? <rect key={a.id} x="0" y={top + i * H} width={width} height={H} className="g-zebra" /> : null)}
          {ticks.map(d => <g key={d}><line x1={X(d)} x2={X(d)} y1={top - 6} y2={top + rows.length * H} className="g-grid" />
            <text x={X(d) + 3} y={top - 12} className="g-tick">{scale === "day" ? d.slice(8) : scale === "week" ? `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}` : `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(2, 4)}`}</text></g>)}
          {plan.charter.finishOn && <g><line x1={end(plan.charter.finishOn)} x2={end(plan.charter.finishOn)} y1={top - 6} y2={top + rows.length * H} className="g-target" /><text x={end(plan.charter.finishOn) + 3} y={top - 26} className="g-targettext">{t("Target")}</text></g>}
          {links.map(l => { const f = byId.get(l.from), s = byId.get(l.to), x1 = l.type === "SS" || l.type === "SF" ? X(f.start) : end(f.finish), x2 = l.type === "FF" || l.type === "SF" ? end(s.finish) : X(s.start), y1 = y(l.from) + H / 2, y2 = y(l.to) + H / 2, mid = Math.max(x1 + 6, Math.min(x2 - 6, x1 + 10));
            return <path key={l.id} d={`M${x1} ${y1}H${mid}V${y2}H${x2}`} className={`g-link ${f.critical && s.critical ? "crit" : ""}`} markerEnd="url(#gantt-arrow)" />; })}
          {rows.map(a => { const yy = y(a.id), cls = a.hasChildren ? "g-sum" : a.status === "Completed" ? "g-done" : a.critical ? "g-crit" : "g-bar";
            return <g key={a.id}>
              {showBase && a.baselineStart && !a.hasChildren && (a.milestone ? <path d={`M${end(a.baselineFinish) - px / 2} ${yy + H - 7}l5 5l-5 5l-5 -5z`} className="g-base" transform={`translate(0,-6)`} /> : <rect x={X(a.baselineStart)} y={yy + H - 7} width={Math.max(2, end(a.baselineFinish) - X(a.baselineStart))} height="4" className="g-base" />)}
              {a.milestone ? <path d={`M${end(a.finish)} ${yy + 4}l8 9l-8 9l-8 -9z`} className={`${cls} ${canDrag(a) ? "grab" : ""}`} transform={drag?.id === a.id ? `translate(${drag.dx},0)` : undefined} onPointerDown={e => startDrag(e, a, "move")} /> :
                <><rect x={X(a.start) + (drag?.id === a.id && drag.kind === "move" ? drag.dx : 0)} y={yy + (a.hasChildren ? 9 : 5)} width={Math.max(3, end(a.finish) - X(a.start) + (drag?.id === a.id && drag.kind === "size" ? drag.dx : 0))} height={a.hasChildren ? 8 : 14} rx="3" className={`${cls} ${canDrag(a) ? "grab" : ""} ${drag?.id === a.id ? "dragging" : ""}`} onPointerDown={e => startDrag(e, a, "move")}><title>{`${a.code} ${a.name}: ${day(a.start)} → ${day(a.finish)} · ${a.progress}%${canDrag(a) ? ` · ${t("drag to move, drag the right end to change the length")}` : ""}`}</title></rect>
                  {canDrag(a) && <rect x={end(a.finish) - 5 + (drag?.id === a.id && drag.kind === "size" ? drag.dx : 0)} y={yy + 5} width="8" height="14" className="grab-end" onPointerDown={e => startDrag(e, a, "size")} />}
                  {!a.hasChildren && a.progress > 0 && a.progress < 100 && <rect x={X(a.start)} y={yy + 17} width={Math.max(2, (end(a.finish) - X(a.start)) * a.progress / 100)} height="2" className="g-progress" />}</>}
              {a.status === "Delayed" && <text x={end(a.finish) + 12} y={yy + 17} className="g-late">{t("late")}</text>}
            </g>; })}
          <line x1={X(plan.today)} x2={X(plan.today)} y1={top - 6} y2={top + rows.length * H} className="g-today" />
        </svg>
      </div>
    </div>
  </Card>;
}

// ---- Milestones ----
export function Milestones({ plan, t, go }) {
  const list = plan.activities.filter(a => a.milestone);
  return <Card title="Milestones" aside={`${list.filter(m => m.status === "Completed").length} / ${list.length} ${t("reached")}`}>
    {!list.length ? <Empty text="No milestone yet. Mark an activity as a milestone in its details." /> :
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Milestone", "Owner", "Baseline", "Forecast", "Reached", "Slip (working days)", "Waits for", "Status"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{list.map(m => <tr key={m.id} className="clickable" onClick={() => go("wbs", m.id)}>
          <td><b>◆ {m.name}</b><small className="block">{m.code}{m.parcels.length > 0 && ` · ${m.parcels.join(", ")}`}</small></td><td>{m.owner || "—"}</td>
          <td>{day(m.baselineFinish)}</td><td>{day(m.finish)}</td><td>{day(m.actualFinish)}</td>
          <td>{m.variance === null ? "—" : m.variance > 0 ? <b className="late">+{m.variance}</b> : m.variance}</td>
          <td><span className="wrap">{m.blockedBy.slice(0, 2).map(b => t(b)).join("; ") || "—"}</span>{m.delayReason && <small className="block">{t("Reason")}: {m.delayReason}</small>}</td>
          <td><Status value={m.status} /></td>
        </tr>)}</tbody>
      </table></div>}
    <p className="statfoot">{t("A milestone is reached only when what it waits for is done, its criteria are met and its mandatory deliverables are accepted.")}</p>
  </Card>;
}

export const Money = ({ v }) => rupees(v);

// An activity that is a step of the project: it is done and approved on the project page; here it is shown in the schedule.
function StepDrawer({ a, plan, t, query, onClose }) {
  const anchor = a.tkey === "steps-root" ? "" : `#property-${a.propertyId || (a.tkey === "steps-property" ? a.stepGroup : "") || "project"}`;
  return <Drawer wide title={`${a.code} ${a.name}`} sub={[a.stepStatus && `${t("Step")}: ${t(a.stepStatus)}`, a.parcels.join(", ")].filter(Boolean).join(" · ")} onClose={onClose}>
    <div className="hint" role="note"><b>{t("A step of the project")}</b><p>{t("This work is assigned, started, submitted and approved on the project page, with its checks and documents. The plan follows it: the owner, the dates, when it started and when it was approved.")}</p>
      <Link className="btn primary" to={`/projects/${plan.project.id}${query ?? ""}${anchor}`}>{t("Open it on the project page")}</Link></div>
    {!a.hasChildren && <div className="dims">
      <div><small>{t("Owner")}</small><b>{a.owner || t("Not assigned")}</b></div>
      <div><small>{t("Forecast")}</small><b>{day(a.start)} → {day(a.finish)}</b></div>
      <div><small>{t("Actual")}</small><b>{a.actualStart ? `${day(a.actualStart)} → ${a.actualFinish ? day(a.actualFinish) : "…"}` : "—"}</b></div>
      <div><small>{t("Float")}</small><b>{a.status === "Completed" ? "—" : `${a.totalFloat} ${t("days")}`}</b></div>
    </div>}
    {a.blockedBy.length > 0 && <div className="hint" role="note"><b>{t("Waiting for")}</b><ul>{a.blockedBy.map(b => <li key={b}>{t(b)}</li>)}</ul></div>}
    {(a.stepChecks ?? []).length > 0 && <><h3>{t("Checks")}</h3><ul>{a.stepChecks.map(c => <li key={c}>{c}</li>)}</ul></>}
    {(a.successors ?? []).length > 0 && <><h3>{t("Plan work that waits for it")}</h3>{a.successors.map(l => <div className="listrow" key={l.id}><span>{l.name}</span></div>)}</>}
  </Drawer>;
}
