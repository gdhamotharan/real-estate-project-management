// One header for one land, from the first enquiry to its project: the land's name and place, its particulars at a
// glance, and one tab bar holding the land's sections and, once its acquisition project is started, the
// project's (workflow and team, plan, status report). The land page and the project pages all show it, so a land and
// its project read as one record. The pages behind the tabs keep their own addresses, so every link still works.
import { Link } from "react-router-dom";
import { post, useApi } from "../../api.js";
import { Heading, Pill, useUi } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { day } from "./kit.jsx";

// Which land each project belongs to, as learned from the lands shown: a project page finds its frame at once.
export const landOfProject = new Map();

export const statusTone = s => (["Acquired", "Partially acquired", "Approved for pursuit", "Negotiation"].includes(s) ? "green" : ["On hold"].includes(s) ? "amber" : ["Rejected", "Dropped"].includes(s) ? "grey" : "blue");

/** `active` is the tab shown: overview, land, pricing, brokers, history, project, plan or status. */
export function LandHeader({ id, active, query = "", as = {} }) {
  const t = useT(), { version, changed, toast } = useUi();
  const { data } = useApi(id ? `/opportunities/${id}${query}` : "", version), { data: land } = useApi(id ? `/opportunities/${id}/land${query}` : "", version);
  const { data: visits } = useApi(id ? `/opportunities/${id}/visits${query}` : "", version);
  if (!data) return null;
  const o = data.opportunity ?? data, project = data.project;
  if (project) landOfProject.set(project.id, o.id);
  const make = async () => {
    try { const r = await post(`/opportunities/${o.id}/project${query}`, as); changed(); toast(t("Project made")); window.location.assign(`${import.meta.env.BASE_URL}projects/${r.projectId}${query}`); } catch (e) { toast(e.message); }
  };
  const latest = [...data.evaluations].sort((a, b) => ((b.receivedOn || "") < (a.receivedOn || "") ? -1 : 1))[0], surveys = land?.parcels.reduce((n, x) => n + x.surveys.length, 0);
  const cell = (label, value, foot) => <div key={label}><small>{t(label)}</small><b>{value === "" || value === null || value === undefined ? "—" : value}</b>{foot && <small>{foot}</small>}</div>;
  const tabs = [
    ["overview", "Overview", `/land/${o.id}`], ["land", "Parcels", `/land/${o.id}/land`], ["pricing", `${t("Pricing")} (${data.evaluations.length})`, `/land/${o.id}/pricing`],
    ["visits", `${t("Site visits")}${visits ? ` (${visits.items.length})` : ""}${visits?.items.some(v => v.critical) ? " ⚠" : ""}`, `/land/${o.id}/visits`],
    ["brokers", `${t("Brokers")} (${data.brokers.length})`, `/land/${o.id}/brokers`], ["history", "History", `/land/${o.id}/history`],
    ...(project ? [["project", "Project workflow and team", `/projects/${project.id}`], ["plan", "Project plan", `/projects/${project.id}/plan`], ["status", "Status report", `/projects/${project.id}/status`]] : []),
  ];
  return <>
    <Heading title={o.name} sub={[o.id, project && `${t("Project")} ${project.id}`, o.village, o.taluk, o.district].filter(Boolean).join(" · ")}>
      <Pill tone={statusTone(o.status)}>{t(o.status)}</Pill>
      {!project && data.canMakeProject && <button type="button" className="btn primary" onClick={make}>{t("Make the project")}</button>}
    </Heading>
    {/* The land at a glance: its particulars, and what is recorded about its parcels, owners and pricing. */}
    <div className="dims mb">
      {cell("Extent", o.extentAcres !== null && o.extentAcres !== undefined ? `${o.extentAcres} ${t("acres")}` : "", o.roadWidth && `${t("Road")} ${o.roadWidth}`)}
      {cell("Deal type", o.dealType)}
      {cell("Land head", o.landHead)}
      {cell("Acquisition manager", o.manager)}
      {cell("Source", t(o.source), o.identifiedOn && `${t("Identified")} ${day(o.identifiedOn)}`)}
      {cell("Parcels", land ? land.parcels.length : "", land && `${surveys} ${t("survey numbers")} · ${land.summary.ownerCount} ${t("owners")}`)}
      {cell("Latest pricing", latest ? t(latest.outcome) : t("Not sent"), latest && [latest.id, latest.price ? `₹${Math.round(latest.price).toLocaleString("en-IN")}` : "", latest.indicative ? t("Indicative: no survey numbers") : ""].filter(Boolean).join(" · "))}
    </div>
    {/* Other land records that may be this same land (same name and village, or close by on the map). One closed
        line on every tab, so the tab bar below never moves; the user opens it to check them. Nothing is merged. */}
    {data.duplicates.length > 0 && <details className="hint mb" role="note">
      <summary><b>⚠ {data.duplicates.length} {t(data.duplicates.length === 1 ? "other land record may be this same land" : "other land records may be this same land")}</b> <small>{t("Open to check. Nothing is merged: if one is the same land, drop the extra record.")}</small></summary>
      <ul>{data.duplicates.slice(0, 8).map(d => <li key={d.id}><Link to={`/land/${d.id}${query}`}>{d.id} {d.name}</Link> · {t(d.status)} · {d.reasons.join(", ")}</li>)}</ul>
    </details>}
    <nav className="property-tabs" aria-label={t("Land")}>{tabs.map(([k, label, to]) => <Link key={k} to={`${to}${query}`} state={{ keepScroll: true }} className={active === k ? "active" : ""} aria-current={active === k ? "page" : undefined}>{t(label)}</Link>)}</nav>
  </>;
}
