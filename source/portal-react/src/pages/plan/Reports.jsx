// The reports of a plan. Each is built from the records when opened: nothing is typed for a report. Print or save as
// PDF from the browser; each table also downloads as CSV for Excel. The executive portfolio report is the Portfolio page.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../../components.jsx";
import { day, downloadCsv, ext, rupees } from "./kit.jsx";

const ac = (v, unit) => ext(v, unit);
// A plain-words status paragraph, written from the figures. It is a draft for the manager, not a judgement.
function narrative(plan, unit, t) {
  const l = plan.land.totals, s = plan.schedule, h = plan.health, lines = [];
  lines.push(`${t("Overall health is")} ${t(h.overall)}. ${h.lines.filter(x => x.status === "Red").map(x => `${t(x.dimension)}: ${t(x.reason)}`).join(" ")}`);
  if (l.target) lines.push(`${t("Of the")} ${ac(l.target, unit)} ${t("target")}, ${ac(l.identified, unit)} ${t("is identified")}, ${ac(l.contracted, unit)} ${t("is under signed agreement")}, ${ac(l.registered, unit)} ${t("is registered and")} ${ac(l.ready, unit)} ${t("is ready for development")}.`);
  lines.push(`${t("Work is")} ${s.progress}% ${t("done")} (${s.done} ${t("of")} ${s.total} ${t("activities")})${s.planned !== null ? `, ${t("against")} ${s.planned}% ${t("planned by today")}` : ""}. ${t("Forecast finish")} ${day(s.finish)}${s.variance !== null ? ` (${s.variance > 0 ? `${s.variance} ${t("working days after")}` : t("on or before")} ${t("the")} ${t(s.reference)})` : ""}.`);
  const high = plan.risks.filter(r => r.band === "High" && r.status !== "Closed");
  if (high.length) lines.push(`${t("High risks open")}: ${high.map(r => `${r.id} ${r.title}`).join("; ")}.`);
  const waiting = plan.changes.filter(c => c.status === "Submitted");
  if (waiting.length) lines.push(`${t("Decisions waiting")}: ${waiting.map(c => `${c.id} ${c.title}`).join("; ")}.`);
  if (plan.money) lines.push(`${t("Forecast acquisition cost")} ${rupees(plan.money.land.forecast)}; ${t("signed")} ${rupees(plan.money.land.agreed)}, ${t("paid")} ${rupees(plan.money.land.paid)}.`);
  return lines;
}

export function Reports({ plan, t, unit, query }) {
  const [pick, setPick] = useState("status"), leaves = plan.activities.filter(a => !a.hasChildren), m = plan.money;
  const reports = [
    ["charter", "Project charter", () => ({ text: [plan.charter.objectives, plan.charter.justification].filter(Boolean), tables: [{ name: "Charter", headers: ["Field", "Value"], rows: [["Code", plan.charter.code], ["Programme", plan.charter.programme], ["Sponsor", plan.charter.sponsor], ["Project manager", plan.charter.manager], ["Region", plan.charter.region], ["Micro-market", plan.charter.microMarket], ["Target extent", ac(plan.charter.targetExtent, unit)], ["Minimum contiguous", ac(plan.charter.minContiguous, unit)], ["Target start", day(plan.charter.startOn)], ["Target completion", day(plan.charter.finishOn)], ["Success criteria", plan.charter.successCriteria], ["Business case", plan.businessCase.status]] }] })],
    ["status", "Project status", () => ({ text: narrative(plan, unit, t), tables: [{ name: "Health", headers: ["Dimension", "Status", "Why"], rows: plan.health.lines.map(h => [h.dimension, h.status, h.reason]) }, { name: "Needs attention", headers: ["Tone", "Item"], rows: plan.attention.slice(0, 25).map(a => [a.tone, a.text]) }] })],
    ["schedule", "Project schedule", () => ({ tables: [{ name: "Schedule", headers: ["WBS", "Activity", "Owner", "Start", "Finish", "Days", "Float", "Critical", "Status"], rows: leaves.map(a => [a.code, a.name, a.owner, a.start, a.finish, a.days, a.totalFloat, a.critical ? "Yes" : "", a.status]) }] })],
    ["wbs", "Work breakdown structure", () => ({ tables: [{ name: "WBS", headers: ["WBS", "Activity", "Level", "Workstream", "Owner", "Progress %", "Parcels"], rows: plan.activities.map(a => [a.code, a.name, a.depth + 1, a.workstream, a.owner, a.progress, a.parcels.join("; ")]) }] })],
    ["gantt", "Gantt", () => ({ link: "gantt", text: [t("The Gantt prints from its own tab: open it and press Print.")] })],
    ["milestones", "Milestones", () => ({ tables: [{ name: "Milestones", headers: ["Milestone", "Baseline", "Forecast", "Reached", "Slip (working days)", "Status", "Delay reason"], rows: plan.activities.filter(a => a.milestone).map(a => [a.name, a.baselineFinish, a.finish, a.actualFinish, a.variance ?? "", a.status, a.delayReason]) }] })],
    ["resources", "Resource utilization", () => ({ tables: [{ name: "Load", headers: ["Person", ...plan.load.weeks, "Peak %", "Weeks over capacity"], rows: plan.load.rows.map(r => [r.person, ...r.weeks.map(w => w.percent), r.peak, r.over]) }, { name: "Allocations", headers: ["Person", "Workstream", "%", "From", "To"], rows: plan.allocations.map(a => [a.person, a.workstream, a.percent, a.from, a.to]) }] })],
    ["budget", "Project budget", () => m ? ({ tables: [{ name: "Budget", headers: ["Head", "Line", "Original", "Approved", "Committed", "Actual", "To complete", "At completion", "Variance"], rows: m.lines.map(l => [l.category, l.name, l.original, l.approved, l.committed, l.actual, l.toComplete, l.atCompletion, l.variance]) }] }) : null],
    ["variance", "Cost variance", () => m ? ({ text: [`${t("Approved")} ${rupees(m.totals.approved)}; ${t("forecast at completion")} ${rupees(m.totals.atCompletion)}; ${t("variance")} ${rupees(m.totals.variance)}.`], tables: [{ name: "Variance by line", headers: ["Line", "Approved", "At completion", "Variance", "Variance %"], rows: m.lines.map(l => [l.name, l.approved, l.atCompletion, l.variance, l.approved ? Math.round((l.variance / l.approved) * 1000) / 10 : ""]) }] }) : null],
    ["evm", "Earned value", () => m ? (plan.evm?.measurable ? ({ tables: [{ name: "Earned value", headers: ["Measure", "Value"], rows: [["Rule", plan.meta.evmRules[plan.evm.rule]], ["Budget at completion", plan.evm.bac], ["Planned value", plan.evm.pv], ["Earned value", plan.evm.ev], ["Actual cost", plan.evm.ac], ["Schedule variance", plan.evm.sv], ["Cost variance", plan.evm.cv], ["SPI", plan.evm.spi ?? ""], ["CPI", plan.evm.cpi ?? ""], ["Estimate at completion", plan.evm.eac], ["Estimate to complete", plan.evm.etc], ["Variance at completion", plan.evm.vac]] }] }) : ({ text: [t("Earned value needs an approved baseline with budgets on its activities.")] })) : null],
    ["risks", "Risk register", () => ({ tables: [{ name: "Risks", headers: ["ID", "Risk", "Category", "Parcel", "Owner", "Score", "After mitigation", "Status", "Target date", "Mitigation"], rows: plan.risks.map(r => [r.id, r.title, r.category, r.parcel, r.owner, r.score, r.residual, r.status, r.targetOn, r.mitigation]) }] })],
    ["issues", "Issue register", () => ({ tables: [{ name: "Issues", headers: ["ID", "Kind", "Title", "Severity", "Owner", "Waiting on", "Age (working days)", "Status", "Target date"], rows: plan.issues.map(i => [i.id, i.kind, i.title, i.severity, i.owner, i.responder, i.age, i.status, i.targetOn]) }] })],
    ["changes", "Change requests", () => ({ tables: [{ name: "Changes", headers: ["ID", "Category", "Title", "Asked by", "Status", "Decided by", "Effect (days)", "Baseline"], rows: plan.changes.map(c => [c.id, c.category, c.title, c.requestedBy, c.status, c.decidedBy, c.impact?.days ?? "", c.baseline ?? ""]) }] })],
    ["deliverables", "Deliverable status", () => ({ tables: [{ name: "Deliverables", headers: ["ID", "Deliverable", "Owner", "Due", "Version", "Status", "Decided by"], rows: plan.deliverables.map(d => [d.id, d.name, d.owner, d.dueOn, d.version, d.status, d.decidedBy]) }] })],
    ["land", "Land aggregation", () => ({ tables: [{ name: "Land", headers: ["State", "Extent"], rows: [["Target", "target"], ["Identified", "identified"], ["Evaluated", "evaluated"], ["Approved for pursuit", "approved"], ["Owners agreed", "negotiated"], ["Under signed agreement", "contracted"], ["Registered", "registered"], ["Title cleared", "cleared"], ["Technically feasible", "feasible"], ["Usable", "usable"], ["Ready for development", "ready"], ["Still to register", "remaining"]].map(([k, f]) => [k, ac(plan.land.totals[f], unit)]) }, { name: "By stage", headers: ["Stage", "Parcels", "Extent"], rows: plan.land.byStage.filter(b => b.parcels).map(b => [b.stage, b.parcels, ac(b.extent, unit)]) }] })],
    ["parcels", "Parcel acquisition", () => ({ tables: [{ name: "Parcels", headers: ["Parcel", "Village", "Extent", "Stage", "Deal", "Signed %", "Registered %", "Title cleared %", "Technical", "Readiness"], rows: plan.parcels.map(p => [p.name, p.village, ac(p.extent, unit), p.stage, p.dealType, p.readiness.commercial, p.readiness.registered, p.readiness.legal, p.technical, p.readiness.score]) }] })],
    ["owners", "Owner-wise acquisition", () => ({ text: plan.parcels.some(p => p.owners.some(o => o.restricted)) ? [t("Amounts are left out: they are shown only to the project manager and finance roles.")] : [], tables: [{ name: "Owners", headers: ["Parcel", "Owner", "Extent", "Share %", "Commercial", "Agreement signed", "Agreement", "Paid", "Outstanding", "Registered", "Document"], rows: plan.parcels.flatMap(p => p.owners.map(o => [p.name, o.name, ac(o.extent, unit), o.share, o.commercial, o.agreementOn, o.restricted ? "" : o.agreement, o.restricted ? "" : o.paid, o.restricted ? "" : o.outstanding, o.registeredOn, o.registrationNo])) }] })],
    ["legal", "Legal readiness", () => ({ tables: [{ name: "Titles", headers: ["Parcel", "Survey number", "Extent", "Documents received", "Title", "Note"], rows: plan.parcels.flatMap(p => p.surveys.map(s => [p.name, s.number, ac(s.extent, unit), `${s.documents.filter(d => d.received).length}/${s.documents.length}`, s.legal, s.legalNote])) }] })],
    ["forecast", "Completion forecast", () => ({ text: [`${t("Forecast finish")}: ${day(plan.schedule.finish)}. ${t("Target")}: ${day(plan.charter.finishOn)}. ${t("Baseline")}: ${day(plan.schedule.baselineFinish)}.`], tables: [{ name: "Critical path", headers: ["WBS", "Activity", "Start", "Finish", "Status"], rows: leaves.filter(a => a.critical && a.status !== "Completed").map(a => [a.code, a.name, a.start, a.finish, a.status]) }, { name: "Trend", headers: ["Day", "Health", "Forecast finish", "Work %", "Registered (acres)", "Ready (acres)", "Open risks"], rows: (plan.snapshots ?? []).slice(-60).map(x => [x.day, x.health, x.finish, x.progress, (x.registered / 43560).toFixed(2), (x.ready / 43560).toFixed(2), x.openRisks]) }] })],
    ["portfolio", "Executive portfolio", () => ({ portfolio: true, text: [t("The executive portfolio report covers every project and is on the Portfolio page.")] })],
  ];
  const [, label, build] = reports.find(r => r[0] === pick), body = build();
  return <>
    <Card title="Reports" className="mb noprint">
      <div className="reportlist">{reports.map(([key, name]) => <button key={key} type="button" className={pick === key ? "on" : ""} aria-pressed={pick === key} onClick={() => setPick(key)}>{t(name)}</button>)}</div>
      <p className="statfoot">{t("Built from the records when opened. Print or save as PDF from the browser; tables also download as CSV for Excel. Scheduled e-mailing of reports is not set up: no mail service is connected.")}</p>
    </Card>
    <Card title={`${t(label)} · ${plan.project.name}`} aside={<span className="actions noprint"><button type="button" className="btn" onClick={() => window.print()}>{t("Print or save as PDF")}</button></span>}>
      <div className="report-page">
        <p className="statfoot">{plan.project.id}{plan.charter.code && ` · ${plan.charter.code}`} · {t("as of")} {day(plan.today)}</p>
        {!body ? <p>{t("Amounts are shown only to the project manager and finance roles.")}</p> : <>
          {body.text?.length > 0 && <div className="narrative">{body.text.map((x, i) => <p key={i}>{x}</p>)}</div>}
          {body.link && <Link className="btn noprint" to={`/projects/${plan.project.id}/plan/${body.link}${query}`}>{t("Open the Gantt")}</Link>}
          {body.portfolio && <Link className="btn noprint" to={`/portfolio${query}`}>{t("Open the portfolio")}</Link>}
          {body.tables?.map(tb => <div key={tb.name}>
            <h3>{t(tb.name)} <button type="button" className="btn noprint" onClick={() => downloadCsv(`${plan.project.id}-${pick}-${tb.name}`, tb.headers, tb.rows)}>{t("CSV")}</button></h3>
            <div className="tablewrap"><table className="compact"><thead><tr>{tb.headers.map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
              <tbody>{tb.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><span className="wrap">{typeof c === "number" && /Approved|Committed|Actual|complete|completion|Variance|Original|Agreement|Paid|Outstanding|value|cost/i.test(tb.headers[j]) && !/%|days/i.test(tb.headers[j]) ? rupees(c) : String(c ?? "")}</span></td>)}</tr>)}</tbody></table></div>
            {!tb.rows.length && <p className="statfoot">{t("Nothing recorded.")}</p>}
          </div>)}
        </>}
      </div>
    </Card>
  </>;
}
