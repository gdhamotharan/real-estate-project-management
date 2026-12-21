import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Heading, Loading, Pill, Stats, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { longDay, today } from "../../server/clock.js";
import { dueGroup, dueGroups } from "../../server/status.js";
import { StatusPill } from "./Board.jsx";
import { ActingAs, useActor } from "./Projects.jsx";

// The work list: the open steps of the projects. What one has to do or approve, and for a manager what everyone has.
export function Tasks() {
  const t = useT(), { version } = useUi(), { signedIn, actor, query, act } = useActor();
  const { data, error } = useApi(`/tasks${query}`, version), { data: projects } = useApi(`/projects${query}`, version);
  const [team, setTeam] = useState(false), [who, setWho] = useState("");
  if (!data) return <Loading error={error} />;
  // A person who only has tasks has no second list.
  const all = team && data.team.length > 0, now = today();
  const rows = (all ? data.team : data.mine).filter(r => !all || !who || (who === "-" ? !r.assignee : r.assignee === who));
  const people = [...new Set(data.team.map(r => r.assignee).filter(Boolean))].sort();
  return <>
    <Heading title="Tasks & Approvals" sub="Everything waiting for you, by due date: the steps of your projects, the work you own in their plans, decisions, and pricing requests.">
      <Link className="btn primary" to={`/projects${query}`}>{t("Open projects")}</Link>
    </Heading>
    {!signedIn && <ActingAs actor={actor} act={act} people={projects?.people ?? (actor ? [actor] : [])} />}
    <Stats items={data.stats} />
    {data.team.length > 0 && <nav className="property-tabs" aria-label={t("Tasks & Approvals")}>
      <button type="button" className={all ? "" : "active"} aria-pressed={!all} onClick={() => setTeam(false)}>{t("My work")} ({data.mine.length})</button>
      <button type="button" className={all ? "active" : ""} aria-pressed={all} onClick={() => setTeam(true)}>{t("Everyone in my projects")} ({data.team.length})</button>
    </nav>}
    {all && <div className="searchrow"><select aria-label={t("Person")} value={who} onChange={e => setWho(e.target.value)}><option value="">{t("All people")}</option><option value="-">{t("Not assigned")}</option>{people.map(x => <option key={x}>{x}</option>)}</select></div>}
    {dueGroups.map(group => {
      const own = rows.filter(r => dueGroup(r.dueOn, now) === group);
      return own.length > 0 && <Card key={group} title={group} className="mb" aside={<Pill tone={group === "Overdue" ? "red" : group === "Today" ? "amber" : "blue"}>{`${own.length}`}</Pill>}>
        {own.map(r => <div className="listrow roomy" key={`${r.source ?? "step"}-${r.projectId}-${r.key}`}>
          <div><Link to={r.link ? `${r.link}${query && r.link.includes("?") ? `&${query.slice(1)}` : query}` : `/projects/${r.projectId}${query}#property-${r.propertyId || "project"}`}><b>{r.source === "plan" ? r.step : t(r.step)}</b></Link>
            <small>{[r.source === "plan" ? t("Plan") : r.source === "pricing" ? `${t("Pricing")} ${r.key}` : r.source === "visit" ? `${t("Site visit")} ${r.key}` : t("Step"), r.project, r.property || (r.source ? "" : t("Whole project")), all && (r.assignee || t("Not assigned"))].filter(Boolean).join(" · ")}</small></div>
          <div className="rowend">{r.dueOn && <span className="statfoot">{longDay(r.dueOn)}</span>}<StatusPill value={r.status} />{r.todo ? <Pill tone={r.todo === "Approve" ? "green" : r.todo === "Do" ? "blue" : "grey"}>{r.todo}</Pill> : r.waiting && <Pill tone="grey">Waits for the earlier steps</Pill>}</div>
        </div>)}
      </Card>;
    })}
    {!rows.length && <Card><p className="statfoot">{t(all ? "No open step." : "Nothing is waiting for you.")}</p></Card>}
  </>;
}
