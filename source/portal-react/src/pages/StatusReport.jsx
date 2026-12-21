import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../api.js";
import { Loading } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { longDay, today } from "../../server/clock.js";
import { isOverdue, propertyState, stepsFor } from "../../server/status.js";
import { StatusPill } from "./Board.jsx";
import { useActor } from "./Projects.jsx";
import { LandHeader } from "./plan/LandHeader.jsx";

const shift = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);

// A printable report of where a project stands. It shows only what the project page already gave this person.
// The version for the client leaves out people, notes and what is undecided inside the team. Loans are in neither.
export function StatusReport() {
  const { projectId } = useParams(), t = useT(), { query } = useActor(), now = today();
  const { data: p, error } = useApi(`/projects/${projectId}${query}`);
  const [from, setFrom] = useState(shift(now, -14)), [client, setClient] = useState(true);
  if (!p) return <Loading error={error} />;
  const name = id => p.properties.find(x => x.id === id)?.name ?? t("Whole project");
  const open = p.steps.filter(s => s.status !== "Approved"), by = (a, b) => (a.dueOn < b.dueOn ? -1 : 1);
  const done = p.history.filter(h => h.action === "Approved" && today(new Date(h.at)) >= from);
  const late = open.filter(s => isOverdue(s, now)).sort(by), soon = open.filter(s => s.dueOn >= now && s.dueOn <= shift(now, 14)).sort(by);
  const held = open.filter(s => s.status === "On hold");
  const decide = [...open.filter(s => s.status === "Submitted").map(s => [s, "Waiting for approval"]), ...open.filter(s => !s.assignee && !s.waiting && s.status !== "On hold").map(s => [s, "Nobody is assigned"]), ...open.filter(s => s.dated === "clash").map(s => [s, "No due date: the person has other work then"])];
  const table = (headers, rows, empty) => (rows.length
    ? <div className="tablewrap"><table><thead><tr>{headers.map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
    : <p>{t(empty)}</p>);
  const who = client ? [] : ["Assigned to"], person = s => (client ? [] : [s.assignee || t("Not assigned")]);
  return (
    <div className="valuation">
      {/* On screen the report sits under its land's header, as the land's "Status report" tab; it is not printed. */}
      {p.opportunity && <div className="noprint"><LandHeader id={p.opportunity.id} active="status" query={query} /></div>}
      <div className="noprint actions mb">
        <Link className="btn" to={`/projects/${projectId}${query}`}>{t("Back to the project")}</Link>
        <label>{t("Work done since")} <input type="date" max={now} value={from} onChange={e => e.target.value && setFrom(e.target.value)} /></label>
        <label>{t("Written for")} <select value={client ? "client" : "team"} onChange={e => setClient(e.target.value === "client")}><option value="client">{t("The client")}</option><option value="team">{t("The team")}</option></select></label>
        <button type="button" className="btn primary" onClick={() => window.print()}>{t("Print or save as PDF")}</button>
      </div>
      <div className="card">
        <h1>{t("Status report")}</h1>
        <p><b>{p.name}</b> · {p.id}{p.client && ` · ${p.client}`} · {longDay(now)}</p>
        <p>{p.approved} / {p.total} {t("steps approved")}{late.length > 0 && ` · ${late.length} ${t("Overdue")}`}</p>
        <h2>{t("Where it stands")}</h2>
        {table(["Property", "Status", "Steps approved", "Current step", "Next due date"], p.progress.map(g => {
          const own = p.steps.filter(s => s.propertyId === g.propertyId), state = propertyState([g.propertyId ? stepsFor(p.steps, g.propertyId) : own], now), next = own.filter(s => s.status !== "Approved" && s.dueOn).map(s => s.dueOn).sort()[0];
          return [name(g.propertyId), <StatusPill value={state.status} />, `${g.approved} / ${g.total}`, state.stage ? state.stage.split(" / ").map(t).join(" / ") : "—", next ? longDay(next) : "—"];
        }), "Nothing to show.")}
        <h2>{t("Work done since")} {longDay(from)}</h2>
        {table(["Date", "Step", "Property"], done.map(h => [longDay(h.at), t(h.step), name(h.propertyId)]), "No step was approved in this time.")}
        <h2>{t("Overdue")}</h2>
        {table(["Step", "Property", "Due date", ...who], late.map(s => [t(s.title), name(s.propertyId), longDay(s.dueOn), ...person(s)]), "Nothing is overdue.")}
        {open.some(s => s.outside) && <><h2>{t("Waiting for an outside office")}</h2>{table(["Step", "Property", "Office", "Filed on", "Answer expected by"], open.filter(s => s.outside).map(s => [t(s.title), name(s.propertyId), [s.outside.office, s.outside.reference].filter(Boolean).join(" · "), longDay(s.outside.filedOn), s.outside.expectedOn ? <>{longDay(s.outside.expectedOn)} {s.officeLate && <b>· {t("The office is late")}</b>}</> : "—"]), "")}</>}
        {held.length > 0 && <><h2>{t("On hold")}</h2>{table(["Step", "Property", ...(client ? [] : ["Reason"])], held.map(s => [t(s.title), name(s.propertyId), ...(client ? [] : [p.history.find(h => h.action === "Put on hold" && h.step === s.title && h.propertyId === s.propertyId)?.detail || "—"])]), "")}</>}
        {!client && <><h2>{t("Decisions needed")}</h2>{table(["Step", "Property", "What is needed"], decide.map(([s, why]) => [t(s.title), name(s.propertyId), t(why)]), "Nothing is waiting for a decision.")}</>}
        <h2>{t("Due in the next 14 days")}</h2>
        {table(["Step", "Property", "Due date", ...who], soon.map(s => [t(s.title), name(s.propertyId), longDay(s.dueOn), ...person(s)]), "Nothing is due.")}
        <p className="statfoot">{t("Due dates are plans. The report shows what was recorded in LandIntel on the day it was printed.")}</p>
      </div>
    </div>
  );
}
