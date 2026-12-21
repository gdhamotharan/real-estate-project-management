import { Link, useSearchParams } from "react-router-dom";
import { shownDay } from "../dates.js";
import { useSession } from "../session.jsx";
import { useApi } from "../api.js";
import { Card, Heading, Loading, Pill, Stats, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { Activity, Counts, StatusPill } from "./Board.jsx";

// Everything here is counted from the records. Steps and activity are those of the projects this person may open.
export default function Dashboard() {
  const { version } = useUi(), t = useT();
  const { signedIn } = useSession(), [params] = useSearchParams(), as = signedIn ? "" : params.get("as") || "";
  const query = as ? `?as=${encodeURIComponent(as)}` : "";
  const { data, error } = useApi(`/dashboard${query}`, version);
  const { data: work } = useApi(`/projects${query}`, version);
  // Site work from the plans owned by this person, as the field app lists it.
  const { data: field } = useApi(`/field-tasks${query}`, version);
  if (!data) return <Loading error={error} />;
  // Work is opened where it belongs: in the project, at the property, for the person's own role.
  const at = (project, property) => `/projects/${project}${query}${property ? `#property-${property}` : ""}`;
  const projectsOf = id => (work?.items ?? []).filter(p => p.propertyIds.includes(id));
  const open = p => {
    const inside = projectsOf(p.id);
    if (!inside.length) return <Link className="btn soft" to={`/properties/${p.id}`}>{t("Open property →")}</Link>;
    return inside.map(x => <Link key={x.id} className="btn soft" to={at(x.id, p.id)}>{inside.length > 1 ? `${t("Open in")} ${x.name} →` : t("Open in project →")}</Link>);
  };
  return (
    <>
      <Heading title="Dashboard" sub="A consolidated view of property records, verification activity and work in progress.">
        <Link className="btn primary" to={`/projects${query}`}>{t("Open projects")}</Link>
      </Heading>
      {work && !work.items.length && <p className="hint" role="note">{work.canCreate
        ? <>{t("No project yet. Start with a project: choose its type and manager, then register its properties inside it.")} <Link className="btn primary" to="/projects?new=1">{t("＋ New project")}</Link></>
        : t("No project is yours yet. An administrator creates a project and names its manager; it then shows here and under Projects.")}</p>}
      <Stats items={data.stats} />
      <div className="grid two">
        <Card title="My work queue" aside={<Link to={`/my-work${query}`}>{t("View all →")}</Link>}>
          {work?.work.slice(0, 8).map((w, i) => (
            <div className="listrow" key={i}>
              <div>{t(w.todo)}: {t(w.step)}<small>{[w.project, w.property, w.dueOn && `${t("Due date")} ${shownDay(w.dueOn)}`].filter(Boolean).join(" · ")}</small></div>
              <Link to={at(w.projectId, w.propertyId)}><Pill tone={w.overdue ? "red" : "blue"}>{t(w.overdue ? "Overdue" : "Open")}</Pill></Link>
            </div>
          ))}
          {work && !work.work.length && <p className="statfoot">{t("Nothing is waiting for you.")}</p>}
        </Card>
        <Card title="Recent registered properties" aside={<Link to={`/projects${query}`}>{t("View all →")}</Link>}>
          {data.recent.map(p => (
            <div className="listrow roomy" key={p.id}>
              <div><b>{p.name}</b><small>{p.id} · {t(p.type)}</small>{p.stage && <small>{t("Now")}: {p.stage.split(" / ").map(t).join(" / ")}</small>}</div>
              <div className="rowend"><StatusPill value={p.status} />{open(p)}{projectsOf(p.id).length > 0 && <Link className="btn" to={`/properties/${p.id}`}>{t("Property record")}</Link>}</div>
            </div>
          ))}
          {!data.recent.length && <p className="statfoot">{t("No property is registered yet.")}</p>}
        </Card>
      </div>
      <div className="grid two mt">
        <Card title="Properties by status"><Counts rows={data.properties} empty="No property is registered yet." /></Card>
        <Card title="Steps by status"><Counts rows={data.steps} empty="No project with steps that you may open yet." /></Card>
      </div>
      {field?.items?.length > 0 && <Card title="My field work" className="mt" aside={<Link to="/apps">{t("Field app")}</Link>}>
        {field.items.slice(0, 8).map(f => <div className="listrow" key={`${f.projectId}-${f.activityId}`}><div>{f.activity}<small>{[f.project, f.parcel?.name, f.parcel?.village, f.start && `${t("Start")} ${shownDay(f.start)}`].filter(Boolean).join(" · ")}</small></div>
          <span className="rowend">{f.parcel?.location && <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${f.parcel.location}`} target="_blank" rel="noopener noreferrer">{t("Directions")}</a>}<Link className="btn soft" to={`/projects/${f.projectId}/plan/wbs${query}#${f.activityId}`}>{t("Open")}</Link></span></div>)}
      </Card>}
      <Card title="Recent activity" className="mt"><Activity items={data.activity} query={query} /></Card>
    </>
  );
}
