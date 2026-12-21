// The plan of a project: one page with a tab for each subject. The overview is the control tower of the land
// aggregation: how much land is required, found, agreed, signed, registered, cleared and ready, what blocks it,
// when it will finish and what it will cost. Acquisition and the progress of the work are shown apart and never mixed.
import { Link, useNavigate, useParams } from "react-router-dom";
import { Card, Heading, Loading, Pill } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { useSession } from "../../session.jsx";
import { useApi } from "../../api.js";
import { shownWhen } from "../../dates.js";
import { ActingAs, useActor } from "../Projects.jsx";
import { Bar, Empty, Health, day, ext, formValues, pct, rupees, usePlan, ExtentInput } from "./kit.jsx";
import { Land } from "./Land.jsx";
import { Gantt, Milestones, Wbs } from "./Work.jsx";
import { Budget, Changes, Deliverables, Governance, Handover, Issues, Resources, Risks } from "./Registers.jsx";
import { PlanSettings } from "./Settings.jsx";
import { Reports } from "./Reports.jsx";
import { LandHeader } from "./LandHeader.jsx";
import "./plan.css";

export const sections = [
  ["overview", "Control tower"], ["charter", "Charter"], ["land", "Land"], ["wbs", "Work breakdown"], ["gantt", "Gantt"], ["milestones", "Milestones"],
  ["resources", "Resources"], ["budget", "Budget"], ["risks", "Risks"], ["issues", "Issues"], ["changes", "Changes"], ["deliverables", "Deliverables"],
  ["governance", "Governance"], ["handover", "Handover"], ["reports", "Reports"], ["settings", "Settings"], ["history", "History"],
];

export default function PlanPage() {
  const { projectId, section = "overview" } = useParams(), t = useT(), navigate = useNavigate();
  const { signedIn, user } = useSession(), { actor, query, act } = useActor();
  const { plan, error, send } = usePlan(projectId, query, signedIn ? "" : actor);
  if (!plan) return error ? <><Heading title="Plan not found" sub={`${projectId}: ${t(error)}`} /><p><Link className="btn primary" to="/projects">{t("Back to projects")}</Link></p></> : <Loading />;
  // Who is looking: the owner of an activity reports on it.
  plan.me = signedIn ? user?.name ?? "" : actor;
  const go = (to, id) => navigate(`/projects/${projectId}/plan/${to}${query}${id ? `#${id}` : ""}`);
  const ctx = { plan, send, go, t, unit: plan.charter.unit, query, projectId };
  const counts = { risks: plan.risks.filter(r => r.status !== "Closed").length, issues: plan.issues.filter(i => !["Resolved", "Closed"].includes(i.status)).length, changes: plan.changes.filter(c => c.status === "Submitted").length, land: plan.parcels.filter(p => p.stage !== "Dropped").length };
  const View = { overview: Overview, charter: Charter, land: Land, wbs: Wbs, gantt: Gantt, milestones: Milestones, resources: Resources, budget: Budget, risks: Risks, issues: Issues, changes: Changes, deliverables: Deliverables, governance: Governance, handover: Handover, reports: Reports, settings: PlanSettings, history: History }[section] ?? Overview;
  return <>
    {/* A project made from a land is part of that land: the land's header and tab bar, with the plan as its "Project plan" tab. */}
    {plan.project.opportunity ? <><LandHeader id={plan.project.opportunity.id} active="plan" query={query} /><p className="mb"><span className="healthbadge">{t("Health")}: <Health value={plan.health.overall} /></span></p></>
      : <Heading title={plan.project.name} sub={[plan.project.id, plan.charter.code, plan.charter.microMarket, plan.project.client].filter(Boolean).join(" · ")}>
      <span className="healthbadge">{t("Health")}: <Health value={plan.health.overall} /></span>
      <Link className="btn" to={`/projects/${projectId}${query}`}>{t("Workflow and team")}</Link>
      <Link className="btn" to={`/portfolio${query}`}>{t("Portfolio")}</Link>
    </Heading>}
    {!signedIn && <ActingAs actor={actor} act={act} people={plan.meta.members.map(m => m.name)} />}
    {plan.scope && <p className="hint" role="note">{t("You see only the parcels you work on")}: {plan.parcels.map(p => p.name).join(", ")}.</p>}
    {plan.handover.record && <p className="hint" role="note">{t("This project was handed over on")} {day(plan.handover.record.on)} {t("to")} {plan.handover.record.to}. {t("The plan can be read but not changed.")}</p>}
    <nav className="property-tabs plantabs" aria-label={t("Plan")}>
      {sections.map(([key, label]) => <Link key={key} to={`/projects/${projectId}/plan/${key}${query}`} className={key === section ? "active" : ""} aria-current={key === section ? "page" : undefined}>
        {t(label)}{counts[key] ? <span className="tabcount">{counts[key]}</span> : null}</Link>)}
    </nav>
    <View {...ctx} />
  </>;
}

// ---- Control tower ----
const ladder = [
  ["target", "Target"], ["identified", "Identified"], ["evaluated", "Evaluated"], ["approved", "Approved for pursuit"], ["negotiated", "Owners agreed terms"],
  ["contracted", "Under signed agreement"], ["registered", "Registered"], ["cleared", "Title cleared"], ["feasible", "Technically feasible"], ["ready", "Ready for development"],
];
function Overview({ plan, send, go, t, unit }) {
  const l = plan.land.totals, top = Math.max(l.target, l.identified, 1), money = plan.money, s = plan.schedule;
  if (plan.empty) return <Card title="Start the plan">
    <Empty text="This project has no plan yet. A plan holds the land being put together, the work and its schedule, the people, the money and the risks.">
      {plan.can.manage ? <div className="actions">
        <button type="button" className="btn primary" onClick={() => send("template", { template: "land-aggregation" }, "Plan started")}>{t("Start from the land aggregation template")}</button>
        <button type="button" className="btn" onClick={() => go("charter")}>{t("Write the charter first")}</button>
        <button type="button" className="btn" onClick={() => send("example", {}, "Example plan made")}>{t("Fill with an example (100 acres, marked as example data)")}</button>
      </div> : <p className="statfoot">{t("The project manager starts the plan.")}</p>}
    </Empty>
  </Card>;
  const notes = plan.attention.slice(0, 12);
  return <>
    <div className="grid tower">
      <Card title="Land: required to development-ready" aside={l.target ? `${t("Target")} ${ext(l.target, unit)}` : <button type="button" className="linklike" onClick={() => go("charter")}>{t("Set the target extent")}</button>}>
        <p className="statfoot">{t("Each line is measured on its own fact. Finishing tasks does not move any of them.")}</p>
        <div className="ladder">
          {ladder.map(([k, label]) => <div key={k} className={`rung ${k === "ready" ? "goal" : ""}`}>
            <span>{t(label)}</span><Bar value={l[k]} total={top} tone={k === "target" ? "grey" : k === "ready" ? "green" : ""} /><b>{ext(l[k], unit)}</b>
          </div>)}
        </div>
        <p className="statfoot">{t("Still to register")}: <b>{ext(l.remaining, unit)}</b>{l.unidentified > 0 && <> · {t("Not yet found")}: <b>{ext(l.unidentified, unit)}</b></>} · {t("Usable after kharab")}: <b>{ext(l.usable, unit)}</b>{l.dropped > 0 && <> · {t("Dropped")}: {ext(l.dropped, unit)}</>}</p>
      </Card>
      <Card title="Health" aside={<Health value={plan.health.overall} />}>
        {plan.health.lines.map(h => <button type="button" key={h.dimension} className="healthrow" onClick={() => go(h.tab)}>
          <Health value={h.status} /><span><b>{t(h.dimension)}</b><small>{t(h.reason)}</small></span></button>)}
      </Card>
    </div>
    <div className="grid four mt">
      <Card title="Forecast finish"><div className="statnum">{day(s.finish)}</div><p className="statfoot">{s.variance === null ? t("No target date to compare with") : s.variance > 0 ? `${s.variance} ${t("working days after the")} ${t(s.reference)}` : `${t("On or before the")} ${t(s.reference)}`}</p></Card>
      <Card title="Work done"><div className="statnum">{s.progress}%</div><p className="statfoot">{s.done} / {s.total} {t("activities completed")}{s.planned !== null && ` · ${t("planned by today")} ${s.planned}%`}</p><p className="statfoot">{t("Work is not land: see the ladder for what is acquired.")}</p></Card>
      <Card title="Forecast acquisition cost">{money ? <><div className="statnum">{rupees(money.land.forecast)}</div><p className="statfoot">{t("Signed")} {rupees(money.land.agreed)} · {t("paid")} {rupees(money.land.paid)}{money.perAcre.forecast && ` · ${rupees(money.perAcre.forecast)} ${t("an acre")}`}</p></> : <p className="statfoot">{t("Amounts are shown to the project manager and finance roles.")}</p>}</Card>
      <Card title="Open risks and decisions"><div className="statnum">{plan.risks.filter(r => r.band === "High" && r.status !== "Closed").length}</div><p className="statfoot">{t("high risks open")} · {plan.changes.filter(c => c.status === "Submitted").length} {t("changes waiting")} · {plan.deliverables.filter(d => d.status === "Submitted").length} {t("deliverables to review")}</p></Card>
    </div>
    <div className="grid two mt">
      <Card title="Needs attention" aside={`${plan.attention.length}`}>
        {notes.map((a, i) => <button type="button" key={i} className={`attention ${a.tone}`} onClick={() => go(a.tab, a.id)}>{a.text}</button>)}
        {!notes.length && <p className="statfoot">{t("Nothing needs attention now.")}</p>}
        {plan.attention.length > notes.length && <p className="statfoot">{plan.attention.length - notes.length} {t("more")}</p>}
      </Card>
      <Card title="Parcels: acquisition and work, side by side" aside={<button type="button" className="linklike" onClick={() => go("land")}>{t("Open land")}</button>}>
        <div className="tablewrap"><table className="compact">
          <thead><tr>{["Parcel", "Extent", "Stage", "Owners agreed", "Signed", "Registered", "Title cleared", "Technical", "Tasks done"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{plan.parcels.filter(p => p.stage !== "Dropped").map(p => {
            const agreed = pct(p.owners.filter(o => o.commercial === "Agreed").reduce((a, o) => a + o.extent, 0), p.extent);
            return <tr key={p.id} className="clickable" onClick={() => go("land", p.id)}>
              <td><b>{p.name}</b>{p.risks.some(r => r.band === "High") && <> <Pill tone="red">High risk</Pill></>}</td><td>{ext(p.extent, unit)}</td><td>{t(p.stage)}</td>
              <td>{agreed}%</td><td>{p.readiness.commercial}%</td><td>{p.readiness.registered}%</td><td>{p.readiness.legal}%</td><td>{t(p.technical)}</td>
              <td>{p.work.percent === null ? "—" : `${p.work.done}/${p.work.total}`}</td>
            </tr>;
          })}</tbody>
        </table></div>
        <p className="statfoot">{t("A parcel can have every task done and still not be cleared or registered. Each column is its own fact.")}</p>
      </Card>
    </div>
    {(plan.snapshots ?? []).length > 1 && <Card title="Trend" className="mt" aside={t("One point a day, recorded when the plan changes")}><Trend rows={plan.snapshots} unit={unit} t={t} /></Card>}
    <div className="grid two mt">
      <Card title="Pipeline by stage">
        {plan.land.byStage.filter(b => b.parcels).map(b => <div className="countrow" key={b.stage}><span>{t(b.stage)}</span><Bar value={b.extent} total={l.identified + l.dropped || 1} tone={b.stage === "Dropped" ? "red" : ""} /><b>{b.parcels}</b></div>)}
        {!plan.land.byStage.some(b => b.parcels) && <p className="statfoot">{t("No parcel is recorded yet.")}</p>}
      </Card>
      <Card title="Can the land be put together?">
        <Contiguity plan={plan} unit={unit} t={t} />
      </Card>
    </div>
  </>;
}

function Contiguity({ plan, unit, t }) {
  const c = plan.land.contiguity, name = id => plan.parcels.find(p => p.id === id)?.name ?? id;
  if (!c.recorded) return <p className="statfoot">{t("Record which parcels touch each other (on the Land tab) to see the contiguous blocks. A survey decides the legal boundary; this is only what the team recorded.")}</p>;
  return <>
    <p>{t("Largest contiguous block found")}: <b>{ext(c.largest, unit)}</b>{c.minimum > 0 && <> · {t("minimum needed")} {ext(c.minimum, unit)} {c.largest >= c.minimum ? <Pill tone="green">Met</Pill> : <Pill tone="red">Not met</Pill>}</>}</p>
    <p>{t("Largest block under signed agreement")}: <b>{ext(c.largestSigned, unit)}</b></p>
    {c.connectors.length > 0 && <p>{t("Parcels that join separate signed blocks")}: <b>{c.connectors.map(name).join(", ")}</b></p>}
    {c.essential.length > 0 && <p>{t("Without any one of these the target cannot be reached")}: <b>{c.essential.map(name).join(", ")}</b></p>}
    {c.isolated.length > 0 && <p>{t("Not touching any other parcel")}: {c.isolated.map(name).join(", ")}</p>}
    <p className="statfoot">{t("From adjoining parcels recorded by the team, not from survey boundaries.")}</p>
  </>;
}

// ---- Charter, business case and governance ----
const charterText = [["code", "Project code"], ["programme", "Programme"], ["businessUnit", "Business unit"], ["region", "Region"], ["city", "City"], ["microMarket", "Micro-market"], ["location", "Location (latitude, longitude)"], ["developmentType", "Intended development"], ["productType", "Intended product"]];
const charterLong = [["objectives", "Business objectives"], ["justification", "Strategic justification"], ["benefits", "Expected benefits"], ["constraints", "Constraints"], ["assumptions", "Assumptions"], ["dependencies", "Dependencies"], ["successCriteria", "Success criteria"]];
const caseLong = [["alignment", "Strategic alignment"], ["acquisition", "Acquisition justification"], ["demand", "Market demand"], ["potential", "Development potential"], ["revenue", "Revenue assumptions", true], ["landCost", "Expected land cost", true], ["developmentCost", "Preliminary development cost", true], ["feasibility", "Preliminary feasibility"], ["alternatives", "Alternative aggregation scenarios"], ["recommendation", "Management recommendation"]];
function Charter({ plan, send, t, unit }) {
  const c = plan.charter, b = plan.businessCase, g = plan.governance, can = plan.can.manage, people = plan.meta.people;
  const save = (path, note) => e => { e.preventDefault(); send(path, formValues(e.target), note); };
  const locked = plan.baselines.length > 0;
  return <>
    <Card title="Project charter" className="mb">
      <form className="form" onSubmit={save("charter", "Charter saved")}>
        <fieldset disabled={!can} className="formset">
          {charterText.map(([k, label]) => <label key={k}>{t(label)}<input name={k} defaultValue={c[k]} maxLength={150} /></label>)}
          <label>{t("Sponsor")}<select name="sponsor" defaultValue={c.sponsor}><option value="">{t("Nobody yet")}</option>{people.map(p => <option key={p}>{p}</option>)}</select></label>
          <label>{t("Project manager")}<select name="manager" defaultValue={c.manager}><option value="">{t("Nobody yet")}</option>{people.map(p => <option key={p}>{p}</option>)}</select></label>
          <label>{t("State (decides the documents asked for)")}<select name="state" defaultValue={c.state}>{plan.meta.states.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>{t("Land is counted in")}<select name="unit" defaultValue={c.unit}>{plan.meta.units.map(u => <option key={u.code} value={u.code}>{t(u.label)}</option>)}</select></label>
          <ExtentInput name="targetExtent" label="Target land extent" value={c.targetExtent} unit={unit} />
          <ExtentInput name="minContiguous" label="Minimum viable contiguous extent" value={c.minContiguous} unit={unit} />
          {c.maxBudget !== null && <><label>{t("Maximum acquisition budget (₹)")}<input name="maxBudget" inputMode="numeric" defaultValue={c.maxBudget || ""} /></label>
            <label>{t("Target cost an acre (₹)")}<input name="targetCostPerAcre" inputMode="numeric" defaultValue={c.targetCostPerAcre || ""} /></label></>}
          <label>{t("Target start")}<input type="date" name="startOn" defaultValue={c.startOn} /></label>
          <label>{t("Target completion")}<input type="date" name="finishOn" defaultValue={c.finishOn} /></label>
          {locked && <p className="statfoot full">{t("The plan has an approved baseline: the target date and extent change only through a change request.")}</p>}
          {charterLong.map(([k, label]) => <label key={k} className="full">{t(label)}<textarea name={k} rows={2} defaultValue={c[k]} /></label>)}
          {can && <button className="btn primary">{t("Save the charter")}</button>}
        </fieldset>
      </form>
    </Card>
    <Card title="Business case" aside={<Pill>{b.status}</Pill>} className="mb">
      {b.decidedBy && <p className="statfoot">{t(b.status)} {t("by")} {b.decidedBy} {t("on")} {day(b.decidedOn)}{b.note && `: ${b.note}`}</p>}
      {b.approvals?.length > 0 && <ul className="approvals">{b.approvals.map((x, i) => <li key={i}>{day(x.on)} · {t(x.step)} · {x.by}: {t(x.decision)}{x.note && ` (${x.note})`}</li>)}</ul>}
      {b.status === "Submitted" && plan.routes.businessCase.length > 0 && <p className="statfoot">{t("Waiting on")}: {(() => { const st = plan.routes.businessCase[b.step ?? 0]; return st ? st.person || t(st.role) : ""; })()}</p>}
      <form className="form" onSubmit={e => { e.preventDefault(); const submit = e.nativeEvent.submitter?.value === "submit"; send("business-case", { ...formValues(e.target), submit }, submit ? "Submitted for decision" : "Saved"); }}>
        <fieldset disabled={!can || ["Approved", "Submitted"].includes(b.status)} className="formset">
          {caseLong.filter(([, , money]) => !money || !b.restricted).map(([k, label]) => <label key={k} className="full">{t(label)}<textarea name={k} rows={2} defaultValue={b[k]} /></label>)}
          {can && <div className="actions full"><button className="btn" value="save">{t("Save")}</button><button className="btn primary" value="submit">{t("Submit for investment approval")}</button></div>}
        </fieldset>
      </form>
      {b.status === "Submitted" && <form className="actions mt" onSubmit={e => { e.preventDefault(); send("business-case", { decide: e.nativeEvent.submitter.value, note: new FormData(e.target).get("note") }, "Decision recorded"); }}>
        <input name="note" placeholder={t("Note on the decision")} className="grow" />
        <button className="btn primary" value="Approved">{t("Approve")}</button><button className="btn" value="Returned">{t("Return for changes")}</button><button className="btn" value="Rejected">{t("Reject")}</button>
      </form>}
    </Card>
    <Card title="Governance and rules">
      <form className="form" onSubmit={e => {
        e.preventDefault(); const v = formValues(e.target);
        send("settings", { steering: v.steering, escalation: v.escalation, approvals: v.approvals, reviews: v.reviews,
          rules: { documentsBeforeClearance: v.documentsBeforeClearance, riskEvidence: v.riskEvidence, autoWork: v.autoWork },
          handoverRules: Object.fromEntries(plan.handover.conditions.map(x => [x.key, v[`h-${x.key}`]])),
          thresholds: { scheduleAmber: v.scheduleAmber, scheduleRed: v.scheduleRed, costAmber: v.costAmber, costRed: v.costRed } }, "Saved");
      }}>
        <fieldset disabled={!can} className="formset">
          {[["steering", "Steering committee"], ["escalation", "Escalation path"], ["approvals", "Approval authority"], ["reviews", "Stage-gate and health reviews"]].map(([k, label]) => <label key={k} className="full">{t(label)}<textarea name={k} rows={2} defaultValue={g[k]} /></label>)}
          <fieldset className="full checks wide"><legend>{t("Rules")}</legend>
            <label className="check"><input type="checkbox" name="documentsBeforeClearance" defaultChecked={plan.rules.documentsBeforeClearance} /> {t("A title is marked clear only when every required document is received")}</label>
            <label className="check"><input type="checkbox" name="riskEvidence" defaultChecked={plan.rules.riskEvidence} /> {t("A risk is closed only with evidence")}</label>
            <label className="check"><input type="checkbox" name="autoWork" defaultChecked={plan.rules.autoWork} /> {t("Adding a parcel or a survey number adds its standard activities")}</label>
          </fieldset>
          <fieldset className="full checks wide"><legend>{t("Conditions for handover")}</legend>
            {plan.handover.conditions.map(x => <label key={x.key} className="check"><input type="checkbox" name={`h-${x.key}`} defaultChecked={x.enabled} /> {t(x.label)}</label>)}
          </fieldset>
          <fieldset className="full checks wide"><legend>{t("Health thresholds")}</legend>
            {[["scheduleAmber", "Schedule amber from (working days late)", 1], ["scheduleRed", "Schedule red from (working days late)", 10], ["costAmber", "Cost amber above (% over budget)", 0], ["costRed", "Cost red above (% over budget)", 5]].map(([k, label, d]) =>
              <label key={k}>{t(label)}<input type="number" min="0" name={k} defaultValue={plan.thresholds[k] ?? d} /></label>)}
          </fieldset>
          {can && <button className="btn primary">{t("Save")}</button>}
        </fieldset>
      </form>
    </Card>
  </>;
}

// ---- History ----
function History({ projectId, query, t }) {
  const { data, error } = useApi(`/projects/${projectId}/plan/history${query}`);
  if (!data) return <Loading error={error} />;
  return <Card title="Who changed what" aside={`${data.items.length}`}>
    <div className="tablewrap"><table className="compact">
      <thead><tr>{["When", "Who", "Area", "What", "Detail"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
      <tbody>{data.items.map((h, i) => <tr key={i}><td>{shownWhen(h.at)}</td><td>{h.actor}</td><td>{t(h.area)}</td><td>{t(h.action)}</td><td><span className="wrap">{h.detail}</span></td></tr>)}</tbody>
    </table></div>
    {!data.items.length && <p className="statfoot">{t("Nothing has been changed yet.")}</p>}
  </Card>;
}

// Land and risks over time, from the daily lines the plan keeps.
function Trend({ rows, unit, t }) {
  const W = 760, H = 220, pad = 36, last = rows.slice(-120), top = Math.max(1, ...last.map(r => Math.max(r.target, r.identified))), risk = Math.max(1, ...last.map(r => r.openRisks));
  const X = i => pad + (i * (W - 2 * pad)) / Math.max(1, last.length - 1), Y = v => H - pad - (v / top) * (H - 2 * pad), R = v => H - pad - (v / risk) * (H - 2 * pad);
  const line = (k, f = Y) => last.map((r, i) => `${i ? "L" : "M"}${X(i)} ${f(r[k])}`).join("");
  return <>
    <svg viewBox={`0 0 ${W} ${H}`} className="trend" role="img" aria-label={t("Land registered, cleared and ready, and open risks, over time")}>
      {[0, 0.5, 1].map(f => <g key={f}><line className="tg" x1={pad} x2={W - pad} y1={Y(top * f)} y2={Y(top * f)} /><text x="2" y={Y(top * f) + 4}>{ext(top * f, unit)}</text></g>)}
      <path className="t1" d={line("contracted")} /><path className="t2" d={line("registered")} /><path className="t3" d={line("ready")} /><path className="t4" d={line("openRisks", R)} strokeDasharray="5 4" />
      <text x={pad} y={H - 8}>{day(last[0].day)}</text><text x={W - pad} y={H - 8} textAnchor="end">{day(last.at(-1).day)}</text>
    </svg>
    <div className="timelegend trendkey"><span><i className="t1" />{t("Under signed agreement")}</span><span><i className="t2" />{t("Registered")}</span><span><i className="t3" />{t("Ready for development")}</span><span><i className="t4" />{t("Open risks (right scale)")}</span></div>
  </>;
}
