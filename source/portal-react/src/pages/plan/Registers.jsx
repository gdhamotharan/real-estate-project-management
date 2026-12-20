// The registers of a plan, each drawn from its fields in server/plan/registers.js, which the API checks against too:
// risks, issues and queries, change requests, deliverables, stakeholders and responsibilities, meetings and decisions,
// resources and allocations, the budget, and the handover.
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Card, Pill } from "../../components.jsx";
import { registers } from "../../../server/plan/registers.js";
import { Bar, Drawer, Empty, Fields, day, downloadCsv, ext, formValues, rupees, useConfirm } from "./kit.jsx";

const tones = { High: "red", Medium: "amber", Low: "green", Open: "red", Mitigating: "amber", Accepted: "blue", Closed: "green", Critical: "red", Resolved: "green", "In progress": "blue",
  Draft: "grey", Submitted: "amber", Approved: "green", Rejected: "red", Withdrawn: "grey", "Not submitted": "grey" };
const P = ({ v }) => <Pill tone={tones[v]}>{v}</Pill>;

// A list of one register: columns of its listed fields, search, a panel to add or change one.
function Register({ name, plan, send, t, unit, columns, extra, rowActions, canAdd, canEdit, title, intro, filter: keep = () => true, sort }) {
  // Budget lines come with their worked-out figures under money.
  const spec = registers[name], items = (name === "budget" ? plan.money?.lines : plan[name]) ?? [], { hash } = useLocation();
  const [open, setOpen] = useState(null), [q, setQ] = useState(""), confirm = useConfirm();
  useEffect(() => { const id = decodeURIComponent(hash.slice(1)); if (items.some(x => x.id === id)) setOpen(id); }, [hash]);
  const shown = useMemo(() => items.filter(keep).filter(x => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase())).sort(sort ?? (() => 0)), [items, q, keep, sort]);
  const listed = columns ?? spec.fields.filter(f => f.list).map(f => f.name);
  const label = n => spec.fields.find(f => f.name === n)?.label ?? n;
  const cell = (x, n) => {
    const f = spec.fields.find(k => k.name === n);
    if (extra?.[n]) return extra[n](x);
    const v = x[n];
    if (f?.type === "parcel") return plan.parcels.find(p => p.id === v)?.name ?? "—";
    if (f?.type === "activity") { const a = plan.activities.find(k => k.id === v); return a ? `${a.code} ${a.name}` : "—"; }
    if (f?.type === "day") return day(v);
    if (f?.type === "money") return rupees(v);
    if (f?.type === "bool") return v ? t("Yes") : "";
    if (f?.type === "pick" && tones[v]) return <P v={v} />;
    return v === "" || v === undefined ? "—" : t(String(v));
  };
  const item = items.find(x => x.id === open), editable = item ? canEdit ?? plan.can.manage : true;
  const save = async e => { e.preventDefault(); if (await send(name, { ...formValues(e.target), id: item?.id }, item ? "Saved" : `${spec.label} added`)) setOpen(null); };
  const csv = () => downloadCsv(`${plan.project.id}-${name}`, ["ID", ...listed.map(n => t(extra?.[n]?.label ?? label(n)))], shown.map(x => [x.id, ...listed.map(n => { const v = x[n]; return typeof v === "object" ? "" : v ?? ""; })]));
  return <Card title={title ?? `${spec.label}s`} aside={<span className="actions">{items.length > 0 && <button type="button" className="btn" onClick={csv}>{t("Export CSV")}</button>}{(canAdd ?? plan.can.manage) && <button type="button" className="btn primary" onClick={() => setOpen("new")}>{t(`＋ ${spec.label}`)}</button>}</span>}>
    {intro && <p className="statfoot">{t(intro)}</p>}
    {items.length > 4 && <div className="searchrow"><input value={q} onChange={e => setQ(e.target.value)} placeholder={t("Search")} aria-label={t("Search")} /></div>}
    {!items.length ? <Empty text={`No ${spec.label.toLowerCase()} recorded yet.`} /> :
      <div className="tablewrap"><table className="compact">
        <thead><tr><th scope="col">{t("ID")}</th>{listed.map(n => <th key={n} scope="col">{t(extra?.[n]?.label ?? label(n))}</th>)}{rowActions && <th scope="col"><span className="sr">{t("Actions")}</span></th>}</tr></thead>
        <tbody>{shown.map(x => <tr key={x.id} id={x.id} className={`clickable ${open === x.id ? "selected" : ""}`} onClick={e => !e.target.closest("button, a, form") && setOpen(x.id)}>
          <td className="nowrap">{x.id}</td>{listed.map(n => <td key={n}><span className="wrap">{cell(x, n)}</span></td>)}{rowActions && <td>{rowActions(x)}</td>}
        </tr>)}</tbody>
      </table></div>}
    {open && <Drawer title={item ? `${item.id} · ${item.title ?? item.name ?? item.outcome ?? item.person ?? ""}` : `${t("New")} ${t(spec.label.toLowerCase())}`} onClose={() => setOpen(null)} wide>
      {item?.restricted ? <p className="statfoot">{t("This record is restricted.")}</p> : <form className="form" onSubmit={save}>
        <fieldset disabled={!editable} className="formset"><Fields fields={spec.fields} values={item ?? {}} meta={plan.meta} plan={plan} unit={unit} />
          {editable && <button className="btn primary">{t("Save")}</button>}</fieldset>
      </form>}
      {item && !spec.never && plan.can.manage && <button type="button" className="btn mt" onClick={async () => confirm(`Remove ${item.id}?`) && (await send(`${name}/${item.id}/remove`, {}, "Removed")) && setOpen(null)}>{t("Remove")}</button>}
      {item && spec.never && <p className="statfoot mt">{t("Kept in the record: close or withdraw it instead of removing it.")}</p>}
    </Drawer>}
  </Card>;
}

// ---- Risks ----
export function Risks(props) {
  const { plan, t } = props, [cell, setCell] = useState(null);
  const open = plan.risks.filter(r => r.status !== "Closed"), at = (p, i) => open.filter(r => Number(r.residualProbability && r.residualImpact ? r.residualProbability : r.probability) === p && Number(r.residualProbability && r.residualImpact ? r.residualImpact : r.impact) === i);
  return <>
    <div className="grid two mb">
      <Card title="Risk matrix" aside={t("After mitigation, where assessed")}>
        <div className="matrix" role="table" aria-label={t("Risks by probability and impact")}>
          <div className="mx-y">{t("Probability")}</div>
          {[5, 4, 3, 2, 1].map(p => <div key={p} className="mx-row" role="row"><span className="mx-n">{p}</span>
            {[1, 2, 3, 4, 5].map(i => { const list = at(p, i), band = p * i >= 15 ? "red" : p * i >= 8 ? "amber" : "green";
              return <button type="button" role="cell" key={i} className={`mx-cell ${band} ${cell === `${p}-${i}` ? "on" : ""}`} onClick={() => setCell(cell === `${p}-${i}` ? null : `${p}-${i}`)} aria-label={`${t("Probability")} ${p}, ${t("impact")} ${i}: ${list.length}`}>{list.length || ""}</button>; })}
          </div>)}
          <div className="mx-row"><span className="mx-n" />{[1, 2, 3, 4, 5].map(i => <span key={i} className="mx-n">{i}</span>)}</div>
          <div className="mx-x">{t("Impact")}</div>
        </div>
      </Card>
      <Card title="Top open risks">
        {[...open].sort((a, b) => b.residual - a.residual).slice(0, 6).map(r => <div className="listrow" key={r.id}><div><b>{r.id}</b> {r.title}<small>{t(r.category)}{r.parcel && ` · ${r.parcel}`} · {t("owner")} {r.owner} · {r.age} {t("working days open")} · {t("escalate to")} {t(r.escalation)}</small></div><P v={r.band} /></div>)}
        {!open.length && <p className="statfoot">{t("No open risk.")}</p>}
      </Card>
    </div>
    <Register name="risks" {...props} canAdd={plan.can.member} intro="Anyone on the team raises a risk; the project manager assesses and closes it. A risk is closed only with evidence that it is resolved."
      filter={r => !cell || at(...cell.split("-").map(Number)).includes(r)} sort={(a, b) => b.residual - a.residual}
      columns={["title", "category", "parcelId", "owner", "score", "residual", "targetOn", "status"]}
      extra={{ score: Object.assign(r => `${r.score}`, { label: "Score" }), residual: Object.assign(r => <P v={r.band} />, { label: "After mitigation" }) }} />
  </>;
}

// ---- Issues and queries ----
export function Issues(props) {
  const { plan, t } = props, open = plan.issues.filter(i => !["Resolved", "Closed"].includes(i.status));
  const ages = [["Up to 5 working days", 0, 5], ["6 to 15", 6, 15], ["16 to 30", 16, 30], ["More than 30", 31, 1e9]];
  return <>
    <Card title="Open issues and queries by age" className="mb">
      {ages.map(([label, lo, hi]) => { const n = open.filter(i => i.age >= lo && i.age <= hi).length; return <div className="countrow" key={label}><span>{t(label)}</span><Bar value={n} total={open.length || 1} tone={lo > 15 ? "red" : lo > 5 ? "amber" : ""} /><b>{n}</b></div>; })}
      <p className="statfoot">{t("A query waits on someone outside the team: its age runs from the day it was sent to the day the answer came.")}</p>
    </Card>
    <Register name="issues" {...props} canAdd={plan.can.member} title="Issues and queries" sort={(a, b) => b.age - a.age}
      columns={["kind", "title", "severity", "owner", "responder", "age", "targetOn", "status"]}
      extra={{ age: Object.assign(i => `${i.age}`, { label: "Age (working days)" }), responder: Object.assign(i => i.kind === "Query" ? i.responder || "—" : "", { label: "Waiting on" }) }} />
  </>;
}

// ---- Change requests ----
export function Changes(props) {
  const { plan, send, t, unit } = props, confirm = useConfirm();
  const decide = (c, verb) => { const note = verb === "reject" ? window.prompt(t("Reason for rejecting")) : verb === "approve" ? window.prompt(t("Note on the approval (optional)")) ?? null : ""; if (note === null) return; send(`changes/${c.id}/${verb}`, { note }, { submit: "Submitted", approve: "Approved: a new baseline is kept", reject: "Rejected", withdraw: "Withdrawn" }[verb]); };
  return <>
    <Register name="changes" {...props} title="Change requests" intro="A change to an approved plan is asked for here. Its effect is worked out on a copy of the plan; once approved, the plan changes and a new baseline is kept beside the earlier ones."
      columns={["category", "title", "impact", "requestedBy", "status"]}
      extra={{ impact: Object.assign(c => c.impact ? `${c.impact.days > 0 ? "+" : ""}${c.impact.days} ${t("days")}${c.impact.cost ? ` · ${rupees(c.impact.cost)}` : ""}${c.impact.extent ? ` · ${ext(Math.abs(c.impact.extent), unit)}` : ""}` : c.baseline ? `${t("Baseline")} ${c.baseline}` : "—", { label: "Effect" }),
        requestedBy: Object.assign(c => c.requestedBy, { label: "Asked by" }), status: Object.assign(c => <P v={c.status} />, { label: "Status" }) }}
      rowActions={c => { const mine = plan.can.manage || c.requestedBy === plan.me; return <span className="actions">
        {c.status === "Draft" && mine && <button type="button" className="btn" onClick={() => decide(c, "submit")}>{t("Submit")}</button>}
        {c.status === "Submitted" && c.requestedBy !== plan.me && <><button type="button" className="btn primary" onClick={() => decide(c, "approve")}>{t("Approve")}</button><button type="button" className="btn" onClick={() => decide(c, "reject")}>{t("Reject")}</button></>}
        {["Draft", "Submitted"].includes(c.status) && mine && <button type="button" className="btn" onClick={() => confirm("Withdraw this request?") && decide(c, "withdraw")}>{t("Withdraw")}</button>}
        {c.waitingOn && <small className="block">{t("Waiting on")}: {t(c.waitingOn)}</small>}
        {c.approvals?.length > 0 && <ul className="approvals">{c.approvals.map((x, i) => <li key={i}>{day(x.on)} · {t(x.step)} · {x.by}: {t(x.decision)}</li>)}</ul>}
      </span>; }} />
    {plan.changes.filter(c => c.impact?.moved?.length).map(c => <Card key={c.id} className="mt" title={`${c.id}: ${t("effect if approved")}`}>
      <p>{t("Finish")} {day(c.impact.finishBefore)} → <b>{day(c.impact.finishAfter)}</b> ({c.impact.days > 0 ? "+" : ""}{c.impact.days} {t("working days")})</p>
      <p className="statfoot">{t("Activities whose finish moves")}: {c.impact.moved.join("; ")}</p>
    </Card>)}
    <Card title="Baselines" className="mt" aside={!plan.baselines.length && plan.can.manage && <SetBaseline plan={plan} send={send} t={t} />}>
      {!plan.baselines.length ? <Empty text="No baseline yet. Set the approved plan as the first baseline: later changes are measured against it, and it is never overwritten." /> :
        <table className="compact"><thead><tr>{["Baseline", "Set", "By", "From change", "Finish", "Activities", "Budget", "Earned value rule"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{plan.baselines.map(b => <tr key={b.id}><td><b>{b.name}</b></td><td>{day(b.at.slice(0, 10))}</td><td>{b.by}</td><td>{b.changeId || "—"}</td><td>{day(b.finish)}</td><td>{b.activities}</td><td>{b.budget === null ? "—" : rupees(b.budget)}</td><td>{t(plan.meta.evmRules[b.rule] ?? b.rule)}</td></tr>)}</tbody></table>}
    </Card>
  </>;
}
function SetBaseline({ plan, send, t }) {
  return <form className="actions" onSubmit={e => { e.preventDefault(); send("baselines", formValues(e.target), "Baseline set"); }}>
    <select name="rule" aria-label={t("Earned value rule")}>{Object.entries(plan.meta.evmRules).map(([k, v]) => <option key={k} value={k}>{t(v)}</option>)}</select>
    <button className="btn primary">{t("Set the baseline")}</button>
  </form>;
}

// ---- Deliverables ----
export function Deliverables(props) {
  const { plan, send, t } = props;
  const act = (d, verb) => {
    if (verb === "submit") { const reference = window.prompt(t("Where is the document: its name, number or link?")); if (reference) send(`deliverables/${d.id}/submit`, { reference }, "Submitted"); return; }
    const comments = window.prompt(t(verb === "reject" ? "Reason for rejecting" : "Review comments (optional)")); if (comments === null || (verb === "reject" && !comments)) return;
    send(`deliverables/${d.id}/${verb}`, { comments }, verb === "accept" ? "Accepted" : "Rejected");
  };
  const mine = d => plan.can.manage || d.owner === plan.me, reviews = d => plan.can.manage || d.reviewer === plan.me;
  return <Register name="deliverables" {...props} intro="Each deliverable is submitted with where the document is, then accepted or rejected by its reviewer. An activity with a mandatory deliverable cannot be completed until it is accepted."
    columns={["name", "activityId", "owner", "dueOn", "version", "status"]}
    extra={{ version: Object.assign(d => d.version ? `v${d.version}${d.reference ? ` · ${d.reference}` : ""}` : "—", { label: "Version" }), status: Object.assign(d => <><P v={d.status} />{d.comments && <small className="block">{d.comments}</small>}</>, { label: "Status" }) }}
    rowActions={d => <span className="actions">
      {mine(d) && d.status !== "Accepted" && d.status !== "Submitted" && <button type="button" className="btn" onClick={() => act(d, "submit")}>{t("Submit")}</button>}
      {(reviews(d) || plan.routes.deliverables.length > 0) && d.status === "Submitted" && d.submittedBy !== plan.me && <><button type="button" className="btn primary" onClick={() => act(d, "accept")}>{t("Accept")}</button><button type="button" className="btn" onClick={() => act(d, "reject")}>{t("Reject")}</button></>}
      {d.waitingOn && <small className="block">{t("Waiting on")}: {t(d.waitingOn)}</small>}
      {d.approvals?.length > 0 && <ul className="approvals">{d.approvals.map((x, i) => <li key={i}>{day(x.on)} · {t(x.step)} · {x.by}: {t(x.decision)}</li>)}</ul>}
    </span>} />;
}

// ---- Governance ----
export function Governance(props) {
  const { plan, send, t } = props, [meeting, setMeeting] = useState(null);
  const m = plan.meetings.find(x => x.id === meeting);
  const accountable = new Map(); for (const r of plan.raci) accountable.set(r.outcome, [...(accountable.get(r.outcome) ?? []), r.accountable]);
  return <>
    <div className="grid two">
      <Register name="stakeholders" {...props} title="Stakeholders" />
      <Register name="raci" {...props} title="Who is responsible (RACI)" intro="One accountable person for each outcome." />
    </div>
    {[...accountable].filter(([, a]) => new Set(a).size > 1).map(([o, a]) => <p key={o} className="hint">{t("More than one person is accountable for")} “{o}”: {[...new Set(a)].join(", ")}</p>)}
    <div className="mt"><Register name="meetings" {...props} title="Meetings" rowActions={x => <button type="button" className="btn" onClick={() => setMeeting(x.id)}>{t("Actions")} ({x.actions?.length ?? 0})</button>} /></div>
    <div className="mt"><Register name="decisions" {...props} title="Decisions" /></div>
    {m && <Drawer title={`${m.id} · ${m.title}`} sub={`${t(m.kind)} · ${day(m.on)}`} onClose={() => setMeeting(null)}>
      {(m.actions ?? []).map(a => <div className="listrow" key={a.id}><div>{a.text}<small>{a.owner || t("Nobody yet")} · {day(a.dueOn)}{a.madeInto && ` · ${t("became")} ${a.madeInto}`}</small></div>
        {!a.madeInto && plan.can.manage && <span className="actions"><button type="button" className="btn" onClick={() => send(`meetings/${m.id}/actions/${a.id}/convert`, { to: "activity" }, "Made into an activity")}>{t("Make activity")}</button><button type="button" className="btn" onClick={() => send(`meetings/${m.id}/actions/${a.id}/convert`, { to: "issue" }, "Made into an issue")}>{t("Make issue")}</button></span>}</div>)}
      {plan.can.manage && <form className="form editpanel mt" onSubmit={e => { e.preventDefault(); send(`meetings/${m.id}/actions`, formValues(e.target), "Action added"); e.target.reset(); }}>
        <label className="full">{t("Action")}<input name="text" required /></label>
        <label>{t("Owner")}<select name="owner"><option value="">{t("Nobody yet")}</option>{plan.meta.people.map(p => <option key={p}>{p}</option>)}</select></label>
        <label>{t("Due")}<input type="date" name="dueOn" /></label><button className="btn primary">{t("Add action")}</button>
      </form>}
    </Drawer>}
  </>;
}

// ---- Resources ----
export function Resources(props) {
  const { plan, t } = props, load = plan.load;
  return <>
    <Card title="Load over the next 12 weeks" className="mb" aside={t("All projects of each person, as a share of their time")}>
      {!load.rows.length ? <Empty text="Nobody is allocated to this project yet. Add allocations below." /> : <Heatmap load={load} t={t} />}
    </Card>
    <div className="grid two">
      <Register name="allocations" {...props} title="Allocations" intro="A share of a person's time, for a period, to a workstream, an activity or a parcel." />
      <Register name="profiles" {...props} title="Resource directory" intro="Department, skills, location and rate of the people and consultants on this project." />
    </div>
    <div className="mt"><Register name="leave" {...props} title="Leave and unavailability" intro="Days away lower what a person can take in those weeks; the load counts as over capacity above that." /></div>
  </>;
}
export function Heatmap({ load, t }) {
  return <div className="tablewrap"><table className="heat">
    <thead><tr><th scope="col">{t("Person")}</th>{load.weeks.map(w => <th key={w} scope="col">{day(w).slice(0, 6)}</th>)}<th scope="col">{t("Peak")}</th></tr></thead>
    <tbody>{load.rows.map(r => <tr key={r.person}><th scope="row">{r.person}{r.profile?.department && <small className="block">{r.profile.department}</small>}</th>
      {r.weeks.map((w, i) => { const cap = w.capacity ?? 100; return <td key={i} className={`h${w.percent > cap ? "over" : w.percent >= cap * 0.8 && w.percent ? "full" : w.percent > 0 ? "some" : "none"}${w.leave ? " leave" : ""}`} title={[...w.items.map(x => `${x.project}: ${x.what || ""} ${x.percent}%`), w.leave ? `${t("On leave")} ${w.leave} ${t("days")}: ${t("capacity")} ${cap}%` : ""].filter(Boolean).join("\n")}>{w.percent || ""}{w.leave ? "*" : ""}</td>; })}
      <td><b className={r.peak > 100 ? "late" : ""}>{r.peak}%</b></td></tr>)}</tbody>
  </table><p className="statfoot">{t("Red is more than the person can take that week. * marks leave, which lowers that. Hover a cell to see the projects behind it.")}</p></div>;
}

// ---- Budget ----
export function Budget(props) {
  const { plan, t, unit } = props, m = plan.money, e = plan.evm;
  if (!m) return <Card title="Budget"><Empty text="Budgets, prices and payments are shown to the project manager and the finance roles of the project." /></Card>;
  const tot = m.totals, rows = [["Original", "original"], ["Approved", "approved"], ["Committed, not yet paid", "committed"], ["Actual cost", "actual"], ["Remaining", "remaining"], ["Estimate to complete", "toComplete"], ["Estimate at completion", "atCompletion"], ["Variance at completion", "variance"]];
  return <>
    <div className="grid four mb">
      <Card title="Approved budget"><div className="statnum">{rupees(tot.approved || m.ceiling)}</div><p className="statfoot">{m.ceiling ? `${t("Ceiling in the charter")} ${rupees(m.ceiling)}` : t("No ceiling set")}</p></Card>
      <Card title="Forecast at completion"><div className="statnum">{rupees(tot.atCompletion)}</div><p className={`statfoot ${tot.variance < 0 ? "late" : ""}`}>{tot.variance < 0 ? `${rupees(-tot.variance)} ${t("over")}` : `${rupees(tot.variance)} ${t("under")}`}</p></Card>
      <Card title="Land under agreement"><div className="statnum">{rupees(m.land.agreed)}</div><p className="statfoot">{t("Paid")} {rupees(m.land.paid)} · {t("to pay")} {rupees(m.land.outstanding)}</p></Card>
      <Card title="Cost an acre"><div className="statnum">{rupees(m.perAcre.committed)}</div><p className="statfoot">{t("Forecast")} {rupees(m.perAcre.forecast)} · {t("usable")} {rupees(m.perAcre.usable)}{m.perAcre.target ? ` · ${t("target")} ${rupees(m.perAcre.target)}` : ""}</p></Card>
    </div>
    <Register name="budget" {...props} title="Budget lines" intro="The land acquisition line is counted from the owners: signed agreements are commitments and payments made are actual cost. Other lines are as entered."
      columns={["category", "name", "approved", "committed", "actual", "toComplete", "atCompletion", "variance"]}
      extra={Object.fromEntries([["approved", "Approved"], ["committed", "Committed"], ["actual", "Actual"], ["toComplete", "To complete"], ["atCompletion", "At completion"], ["variance", "Variance"]].map(([k, label]) => [k, Object.assign(x => { const l = m.lines.find(y => y.id === x.id); return <span className={k === "variance" && l?.[k] < 0 ? "late" : ""}>{rupees(l?.[k])}{l?.fromOwners && k === "actual" ? " *" : ""}</span>; }, { label })]))} />
    <Card title="Totals" className="mt"><div className="dims">{rows.map(([label, k]) => <div key={k}><small>{t(label)}</small><b className={k === "variance" && tot[k] < 0 ? "late" : ""}>{rupees(tot[k])}</b></div>)}</div></Card>
    <div className="grid two mt">
      <Card title="Payments to owners due">
        {m.land.dues.map((d, i) => <div className="listrow" key={i}><div>{d.owner} · {d.label}<small>{d.parcel} · {day(d.dueOn)}</small></div><span>{rupees(d.amount)} {d.overdue && <Pill tone="red">Overdue</Pill>}</span></div>)}
        {!m.land.dues.length && <p className="statfoot">{t("No payment is waiting.")}</p>}
      </Card>
      <Card title="Earned value" aside={e && t(plan.meta.evmRules[e.rule])}>
        {!e ? <Empty text="Earned value is measured against an approved baseline with budgets on its activities. Set the baseline on the Changes tab." /> : !e.measurable ? <p className="statfoot">{t("The baseline has no budget on its activities, so earned value cannot be measured.")}</p> : <>
          <div className="dims">{[["Planned value (PV)", rupees(e.pv)], ["Earned value (EV)", rupees(e.ev)], ["Actual cost (AC)", rupees(e.ac)], ["Schedule variance (SV)", rupees(e.sv)], ["Cost variance (CV)", rupees(e.cv)], ["SPI", e.spi ?? "—"], ["CPI", e.cpi ?? "—"], ["Budget at completion", rupees(e.bac)], ["Estimate at completion", rupees(e.eac)], ["Estimate to complete", rupees(e.etc)], ["Variance at completion", rupees(e.vac)]].map(([k, v]) => <div key={k}><small>{t(k)}</small><b>{v}</b></div>)}</div>
          <p className="statfoot">{t("SPI and CPI below 1 mean behind schedule and over cost. With no cost recorded yet, the estimate at completion is the actual cost plus the budget of the work left.")}</p></>}
      </Card>
    </div>
  </>;
}

// ---- Handover ----
export function Handover({ plan, send, t, unit }) {
  const h = plan.handover, l = plan.land.totals;
  return <>
    <Card title="Conditions for handover" aside={h.record ? <Pill tone="green">Handed over</Pill> : h.ready ? <Pill tone="green">Ready</Pill> : <Pill tone="red">Not ready</Pill>} className="mb">
      {h.conditions.map(c => <div className="listrow" key={c.key}><div>{c.met ? "✓" : "✕"} {t(c.label)}<small>{t(c.detail)}{!c.enabled && ` · ${t("not required for this project")}`}</small></div><Pill tone={!c.enabled ? "grey" : c.met ? "green" : "red"}>{!c.enabled ? "Off" : c.met ? "Met" : "Not met"}</Pill></div>)}
      {h.record ? <p>{t("Handed over on")} {day(h.record.on)} {t("by")} {h.record.by} {t("to")} <b>{h.record.to}</b>.{h.record.note && ` ${h.record.note}`}</p>
        : plan.can.manage && <form className="form mt" onSubmit={e => { e.preventDefault(); send("handover", formValues(e.target), "Handed over"); }}>
          <label>{t("Received for development by")}<input name="to" required /></label><label className="full">{t("Note")}<textarea name="note" rows={2} /></label>
          <button className="btn primary" disabled={!h.ready}>{t("Hand over")}</button>{!h.ready && <small>{t("Every condition switched on must be met first.")}</small>}
        </form>}
    </Card>
    <Card title="Handover report" aside={<button type="button" className="btn" onClick={() => window.print()}>{t("Print or save as PDF")}</button>}>
      <div className="handover-report">
        <h3>{plan.project.name} {plan.charter.code && `(${plan.charter.code})`}</h3>
        {!h.record && <p className="watermark">{t("DRAFT: not handed over")}</p>}
        <div className="dims">{[["Target", l.target], ["Registered", l.registered], ["Title cleared", l.cleared], ["Usable", l.usable], ["Ready for development", l.ready]].map(([k, v]) => <div key={k}><small>{t(k)}</small><b>{ext(v, unit)}</b></div>)}</div>
        <h3>{t("Parcel register")}</h3>
        <table className="compact report"><thead><tr>{["Parcel", "Survey numbers", "Extent", "Owners", "Registration", "Title", "Technical"].map(x => <th key={x} scope="col">{t(x)}</th>)}</tr></thead>
          <tbody>{plan.parcels.filter(p => p.stage !== "Dropped").map(p => <tr key={p.id}><td>{p.name}<small className="block">{p.village}</small></td>
            <td>{p.surveys.map(s => `${s.number}${s.subdivisions.length ? ` (${s.subdivisions.map(x => x.hissa).join(", ")})` : ""}`).join(", ") || "—"}</td><td>{ext(p.extent, unit)}</td>
            <td>{p.owners.map(o => o.name).join(", ") || "—"}</td><td>{p.owners.map(o => o.registrationNo ? `${o.registrationNo} (${day(o.registeredOn)})` : t("not registered")).join("; ") || "—"}</td>
            <td>{p.surveys.map(s => `${s.number}: ${t(s.legal)}`).join("; ") || "—"}</td><td>{t(p.technical)}</td></tr>)}</tbody></table>
        <h3>{t("Outstanding exceptions")}</h3>
        <ul>{h.conditions.filter(c => c.enabled && !c.met).map(c => <li key={c.key}>{t(c.label)}: {t(c.detail)}</li>)}{plan.risks.filter(r => r.status !== "Closed").map(r => <li key={r.id}>{r.id} {r.title} ({t(r.band)})</li>)}</ul>
        {h.conditions.every(c => !c.enabled || c.met) && !plan.risks.some(r => r.status !== "Closed") && <p>{t("None.")}</p>}
        <h3>{t("Approved deliverables")}</h3>
        <ul>{plan.deliverables.filter(d => d.status === "Accepted").map(d => <li key={d.id}>{d.name} · v{d.version} · {d.reference} · {t("accepted by")} {d.decidedBy} {day(d.decidedOn)}</li>)}</ul>
        <p className="statfoot">{t("Boundaries in this report are as recorded by the team; the survey sketches are the legal record.")}</p>
      </div>
    </Card>
  </>;
}
