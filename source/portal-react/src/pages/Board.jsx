import { Link } from "react-router-dom";
import { Card, Pill } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { longDay, today, when } from "../../server/clock.js";
import { isOverdue, propertyState, stepStates, stepsFor } from "../../server/status.js";

// One colour for each status, the same everywhere.
export const statusTones = { Pending: "amber", Accepted: "blue", Declined: "grey", "Awaiting documents": "amber", "Not in a project": "grey", "Not started": "grey", "In progress": "blue", Submitted: "amber", Returned: "red", "On hold": "amber", "Waiting outside": "amber", Delayed: "red", Approved: "green", Completed: "green" };
export const StatusPill = ({ value }) => <Pill tone={statusTones[value]}>{value}</Pill>;

// [label, number] rows as bars. The number is always written, so the colour is not needed to read it.
export function Counts({ rows, empty = "Nothing to show." }) {
  const t = useT(), total = rows.reduce((n, [, c]) => n + c, 0);
  if (!total) return <p className="statfoot">{t(empty)}</p>;
  return <div className="counts">{rows.map(([label, count]) => <div className="countrow" key={label}>
    <span>{t(label)}</span><span className="countbar" aria-hidden="true"><i className={statusTones[label]} style={{ width: `${(count / total) * 100}%` }} /></span><b>{count}</b>
  </div>)}</div>;
}

// What happened, newest first, each with a link to where it belongs.
export function Activity({ items, query = "", own = false }) {
  const t = useT();
  if (!items.length) return <p className="statfoot">{t("Nothing has happened yet.")}</p>;
  return <div className="activity">{items.map((a, i) => <div className="event" key={i}>
    <b>{[t(a.action), a.what && t(a.what)].filter(Boolean).join(" · ")}</b>
    <small>
      {a.projectId ? <Link to={`/projects/${a.projectId}${query}${a.propertyId ? `#property-${a.propertyId}` : ""}`}>{[a.project, !own && a.property].filter(Boolean).join(" · ")}</Link>
        : !own && a.property && <Link to={`/properties/${a.propertyId}`}>{a.property}</Link>}
      {(a.projectId || (!own && a.property)) && " · "}{a.actor} · {when(a.at)}
    </small>
  </div>)}</div>;
}

const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

// Where one project stands. Worked out from the steps that the project page already has.
export function ProjectBoard({ project: p, query, onOpen }) {
  const t = useT(), now = today(), open = p.steps.filter(s => s.status !== "Approved");
  const name = id => p.properties.find(x => x.id === id)?.name ?? t("Whole project");
  const stages = [...new Set(p.steps.map(s => s.stage))].sort((a, b) => a - b);
  const late = open.filter(s => isOverdue(s, now)).sort((a, b) => (a.dueOn < b.dueOn ? -1 : 1));
  const soon = open.filter(s => s.dueOn && s.dueOn >= now && days(now, s.dueOn) <= 14).sort((a, b) => (a.dueOn < b.dueOn ? -1 : 1));
  const rows = [...p.properties.map(x => x.id), ...(p.steps.some(s => !s.propertyId) ? [""] : [])];
  const people = [...new Set(open.map(s => s.assignee))].sort((a, b) => (!a ? 1 : !b ? -1 : a < b ? -1 : 1));
  const step = (s, extra) => <div className="listrow" key={s.key}><div><button type="button" className="linklike" onClick={() => onOpen(s.propertyId)}>{t(s.title)}</button><small>{name(s.propertyId)} · {s.assignee || t("Not assigned")}</small></div>{extra}</div>;
  return <>
    <div className="grid two">
      <Card title="Steps by status"><Counts rows={stepStates.map(x => [x, p.steps.filter(s => s.status === x).length])} /></Card>
      <Card title="Open work by person">
        {open.length ? <div className="tablewrap"><table><thead><tr>{["Person", "Open steps", "Overdue", "Next due date"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{people.map(who => { const own = open.filter(s => s.assignee === who), next = own.map(s => s.dueOn).filter(Boolean).sort()[0]; return <tr key={who}><td>{who || <i>{t("Not assigned")}</i>}</td><td>{own.length}</td><td>{own.filter(s => isOverdue(s, now)).length || "—"}</td><td>{next ? longDay(next) : "—"}</td></tr>; })}</tbody></table></div>
          : <p className="statfoot">{t("Every step is approved.")}</p>}
      </Card>
    </div>
    <Card title="Properties by stage" className="mt">
      <div className="tablewrap"><table className="stagegrid">
        <thead><tr><th scope="col">{t("Property")}</th><th scope="col">{t("Status")}</th>{stages.map(s => <th key={s} scope="col">{t("Stage")} {s}</th>)}</tr></thead>
        <tbody>{rows.map(id => {
          const own = p.steps.filter(s => s.propertyId === id), state = propertyState([id ? stepsFor(p.steps, id) : own], now);
          return <tr key={id || "project"}><th scope="row"><button type="button" className="linklike" onClick={() => onOpen(id)}>{name(id)}</button></th><td><StatusPill value={state.status} /></td>
            {stages.map(stage => <td key={stage}>{own.filter(s => s.stage === stage).map(s => <div key={s.key} className={`cell ${isOverdue(s, now) ? "red" : statusTones[s.status]}`}><b>{t(s.title)}</b><small>{t(s.status)}{isOverdue(s, now) && ` · ${t("Overdue")}`}</small></div>)}</td>)}
          </tr>;
        })}</tbody>
      </table></div>
    </Card>
    <div className="grid two mt">
      <Card title="Overdue">{late.length ? late.map(s => step(s, <Pill tone="red">{`${days(s.dueOn, now)} ${t("days late")}`}</Pill>)) : <p className="statfoot">{t("Nothing is overdue.")}</p>}</Card>
      <Card title="Due in the next 14 days">{soon.length ? soon.map(s => step(s, <span className="statfoot">{longDay(s.dueOn)}</span>)) : <p className="statfoot">{t("Nothing is due.")}</p>}</Card>
    </div>
  </>;
}
