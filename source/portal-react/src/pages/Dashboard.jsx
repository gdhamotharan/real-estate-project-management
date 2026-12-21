import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { shownDay } from "../dates.js";
import { useSession } from "../session.jsx";
import { useApi } from "../api.js";
import { Card, Heading, Loading, Pill, Stats, Table, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { today } from "../../server/clock.js";
import { Bars, BucketColumns, Donut, MonthColumns, PeopleBars, outcomeColors } from "./DashCharts.jsx";

// The land dashboard: what the Bangalore Pricing Tracker's dashboard sheet shows (lands received for pricing, what was
// sent back, how fast, by land head and evaluator), and how much land sits at each stage. Everything is counted from
// the records: pricing from the pricing desk (server/pricing.js), land from the opportunities, each land once.
const periods = [["all", "All time"], ["30", "Last 30 days"], ["month", "This month"], ["90", "Last 3 months"], ["year", "This year"]];
const outcomeNames = ["Pricing shared", "Query", "Hold/Delete", "In progress", "Others"];
const outcomeTone = { "Pricing shared": "green", Query: "amber", "Hold/Delete": "grey", "In progress": "blue", Others: "blue" };

function rangeOf(period, now) {
  const day = d => d.toISOString().slice(0, 10), back = n => { const d = new Date(`${now}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return day(d); };
  if (period === "30") return { from: back(30), to: now };
  if (period === "90") return { from: back(90), to: now };
  if (period === "month") return { from: `${now.slice(0, 8)}01`, to: now };
  if (period === "year") return { from: `${now.slice(0, 4)}-01-01`, to: now };
  return { from: "", to: "" };
}
// Turnaround buckets on one blue ramp, light to dark: the later, the darker.
const turnRamp = ["#84b9f3", "#257de0", "#0f4a96"];
const n = v => Number(v ?? 0).toLocaleString("en-IN");
const acres = v => `${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })} ac`;

export default function Dashboard() {
  const { version } = useUi(), t = useT();
  const { signedIn } = useSession(), [params] = useSearchParams(), as = signedIn ? "" : params.get("as") || "";
  const query = as ? `?as=${encodeURIComponent(as)}` : "";
  const [period, setPeriod] = useState("all"), [allHeads, setAllHeads] = useState(false), [allEvaluators, setAllEvaluators] = useState(false), [asTable, setAsTable] = useState(false), { from, to } = rangeOf(period, today());
  const range = new URLSearchParams(Object.entries({ from, to, ...(as ? { as } : {}) }).filter(([, v]) => v)).toString();
  const { data, error } = useApi(`/dashboard${query}`, version);
  const { data: desk, error: deskError } = useApi(`/pricing-desk${range ? `?${range}` : ""}`, version);
  const { data: work } = useApi(`/projects${query}`, version);
  // Site work from the plans owned by this person, as the field app lists it.
  const { data: field } = useApi(`/field-tasks${query}`, version);
  if (!data || !desk) return <Loading error={error || deskError} />;
  const s = desk.summary, land = data.land, shared = s["Pricing shared"] ?? 0, queries = s.Query ?? 0, held = s["Hold/Delete"] ?? 0, open = s["In progress"] ?? 0;
  const latest = [...desk.items].sort((a, b) => ((b.receivedOn || "") < (a.receivedOn || "") ? -1 : 1)).slice(0, 6);
  // The busiest first; eight at a time keeps the page short, the rest on request.
  const busiest = rows => [...rows].sort((a, b) => b.received - a.received), heads = busiest(s.byLandHead), evaluators = busiest(s.byEvaluator);
  const more = (shown, all, set) => all.length > 8 && <button type="button" className="btn" onClick={() => set(!shown)}>{shown ? t("Show the busiest 8") : `${t("Show all")} (${all.length})`}</button>;
  // The last twelve months with a request, oldest first.
  const months = (s.byMonth ?? []).slice(-12);
  const tableSwitch = <button type="button" className="btn" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{t(asTable ? "Show as chart" : "Show as table")}</button>;
  const at = (project, property) => `/projects/${project}${query}${property ? `#property-${property}` : ""}`;
  return (
    <>
      <Heading title="Dashboard" sub="Land received for pricing, what was sent back and how fast, and how much land sits at each stage.">
        <Link className="btn primary" to={`/lands${query}`}>{t("Lands")}</Link>
        <Link className="btn" to={`/pricing${query}`}>{t("Pricing desk")}</Link>
      </Heading>
      <div className="searchrow mb">
        <label className="inline">{t("Period")}<select value={period} onChange={e => setPeriod(e.target.value)}>{periods.map(([k, label]) => <option key={k} value={k}>{t(label)}</option>)}</select></label>
        <small className="statfoot">{from ? `${shownDay(from)} – ${shownDay(to)} · ${t("by request date")}` : t("Every request on record")}</small>
      </div>
      <Stats items={[
        ["Lands received", s.received, "Sent for pricing in the period", "⌂"],
        ["Pricing shared", shared, s.received ? `${Math.round((shared / s.received) * 100)}% of received` : "None received", "✓"],
        ["Query or hold", queries + held, `${queries} query · ${held} hold or delete`, "?"],
        ["Within 7 working days", `${s.withinSeven}%`, `Of pricing shared · average ${s.averageTat} days`, "◷"],
      ]} />
      <div className="grid two">
        <Card title="What was sent back">
          {s.received ? <Donut total={s.received} caption="received" parts={outcomeNames.map(o => ({ label: o, value: s[o] ?? 0, color: outcomeColors[o] }))} /> : <p className="statfoot">{t("No land was received in this period.")}</p>}
        </Card>
        <Card title="Turnaround of pricing shared" aside={<small className="statfoot">{t("Working days, Sundays and holidays off")}</small>}>
          {shared ? <BucketColumns buckets={Object.entries(s.buckets)} ramp={turnRamp} note={`${t("Average")} ${s.averageTat} ${t("working days")} · ${s.withinSeven}% ${t("within 7 working days")}`} /> : <p className="statfoot">{t("No pricing was shared in this period.")}</p>}
        </Card>
      </div>
      {months.length > 1 && <Card title="Lands received by month" className="mt" aside={<small className="statfoot">{t("Coloured by what was sent back")}</small>}>
        <MonthColumns months={months} keys={outcomeNames} colors={outcomeColors} />
      </Card>}
      <div className="grid two mt">
        <Card title="By land head" aside={<span className="rowend">{more(allHeads, heads, setAllHeads)}{tableSwitch}</span>}>
          {asTable
            ? <Table headers={["Land head", "Received", "Shared", "Query", "Hold", "Open"]} rows={(allHeads ? heads : heads.slice(0, 8)).map(r => [r.name, r.received, r["Pricing shared"], r.Query, r["Hold/Delete"], r["In progress"]])} />
            : <PeopleBars rows={allHeads ? heads : heads.slice(0, 8)} keys={outcomeNames} colors={outcomeColors} />}
        </Card>
        <Card title="By evaluator" aside={<span className="rowend">{more(allEvaluators, evaluators, setAllEvaluators)}{tableSwitch}</span>}>
          {asTable
            ? <Table headers={["Evaluator", "Received", "Shared", "≤ 7 days · average"]} rows={(allEvaluators ? evaluators : evaluators.slice(0, 8)).map(r => [r.name, r.received, r["Pricing shared"], `${r.withinSeven}% · ${r.averageTat} d`])} />
            : <PeopleBars rows={allEvaluators ? evaluators : evaluators.slice(0, 8)} keys={outcomeNames} colors={outcomeColors} extra={r => r["Pricing shared"] ? `${r.withinSeven}% ≤ 7 d · ${r.averageTat} d` : ""} />}
        </Card>
      </div>
      <div className="grid two mt">
      <Card title="Land by stage" aside={<Link to={`/lands${query}`}>{t("View all →")}</Link>}>
        <Bars rows={land.stages.filter(x => x.lands).map(x => ({ label: t(x.status), value: x.lands, tip: [`${n(x.lands)} ${t("lands")}`, acres(x.acres)], note: acres(x.acres) }))} />
        <p className="statfoot">{t("Total")}: {n(land.lands)} {t("lands")} · {acres(land.acres)}{land.withoutExtent > 0 ? ` · ${land.withoutExtent} ${t("lands have no extent recorded; their acres are not in the totals.")}` : ""}</p>
      </Card>
      {/* Early pricing needs no survey numbers, but such a price is only indicative: how many, so land heads complete them. */}
      <Card title="Priced without survey numbers" aside={s.withoutSurveys > 0 && <Link to={`/pricing?surveys=none${as ? `&as=${encodeURIComponent(as)}` : ""}`}>{t("Show them →")}</Link>}>
        <Bars rows={[
          { label: t("With survey numbers"), value: s.received - (s.withoutSurveys ?? 0), tip: [`${n(s.received - (s.withoutSurveys ?? 0))} ${t("lands")}`], note: "" },
          { label: t("No survey numbers"), value: s.withoutSurveys ?? 0, tip: [`${n(s.withoutSurveys)} ${t("lands")}`, `${n(s.sharedWithoutSurveys)} ${t("with pricing shared")}`], note: `${n(s.sharedWithoutSurveys)} ${t("shared")}` },
        ]} color="var(--viz-1)" />
        <p className="statfoot">{t("A land is approved for pursuit only with its survey numbers on record. Pricing before that is indicative.")}</p>
      </Card>
      </div>
      <div className="grid two mt">
        <Card title="Latest lands received" aside={<Link to={`/pricing${query}`}>{t("Pricing desk →")}</Link>}>
          {latest.map(r => <div className="listrow" key={r.id}>
            <div><Link to={`/pricing?request=${encodeURIComponent(r.id)}${as ? `&as=${encodeURIComponent(as)}` : ""}`}><b>{r.land}</b></Link><small>{[r.id, r.landHead, r.receivedOn && shownDay(r.receivedOn), r.evaluator].filter(Boolean).join(" · ")}</small></div>
            <Pill tone={outcomeTone[r.outcome]}>{t(r.outcome)}</Pill>
          </div>)}
          {!latest.length && <p className="statfoot">{t("No land was received in this period.")}</p>}
        </Card>
        <Card title="My work queue" aside={<Link to={`/tasks${query}`}>{t("View all →")}</Link>}>
          {work?.work.slice(0, 6).map((w, i) => (
            <div className="listrow" key={i}>
              <div>{t(w.todo)}: {t(w.step)}<small>{[w.project, w.property, w.dueOn && `${t("Due date")} ${shownDay(w.dueOn)}`].filter(Boolean).join(" · ")}</small></div>
              <Link to={at(w.projectId, w.propertyId)}><Pill tone={w.overdue ? "red" : "blue"}>{t(w.overdue ? "Overdue" : "Open")}</Pill></Link>
            </div>
          ))}
          {(!work || !work.work.length) && <p className="statfoot">{open ? `${open} ${t("lands are still with the pricing team.")}` : t("Nothing is waiting for you.")}</p>}
        </Card>
      </div>
      {field?.items?.length > 0 && <Card title="My field work" className="mt" aside={<Link to="/apps">{t("Field app")}</Link>}>
        {field.items.slice(0, 8).map(f => <div className="listrow" key={`${f.projectId}-${f.activityId}`}><div>{f.activity}<small>{[f.project, f.parcel?.name, f.parcel?.village, f.start && `${t("Start")} ${shownDay(f.start)}`].filter(Boolean).join(" · ")}</small></div>
          <span className="rowend">{f.parcel?.location && <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${f.parcel.location}`} target="_blank" rel="noopener noreferrer">{t("Directions")}</a>}<Link className="btn soft" to={`/projects/${f.projectId}/plan/wbs${query}#${f.activityId}`}>{t("Open")}</Link></span></div>)}
      </Card>}
    </>
  );
}
