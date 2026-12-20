import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Loading, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { StatusPill } from "./Board.jsx";

// The Projects page lists projects only. A search there finds properties in every project and says where each is;
// properties in no project are only mentioned, and listed when asked for. A project's own properties are on its page.
export function PropertyList({ projects }) {
  const [params] = useSearchParams(), q = params.get("q") || "";
  const { version } = useUi(), t = useT(), [loose, setLoose] = useState(false);
  const { data, error } = useApi(`/properties?${new URLSearchParams({ q })}`, version);
  const found = data?.items ?? [];
  const inProjects = p => projects.filter(x => x.propertyIds.includes(p.id));
  const outside = found.filter(p => !inProjects(p).length);
  const row = p => (
    <div className="listrow" key={p.id}>
      <div className="wrap"><strong>{p.name}</strong><small>{p.id} · {t(p.type)} · {t("Registered owner")}: {p.owner}</small>
        <small>{inProjects(p).length ? <>{t("Project")}: {inProjects(p).map((x, i) => <span key={x.id}>{i > 0 && ", "}<Link to={`/projects/${x.id}?view=properties`}>{x.id} · {x.name}</Link></span>)}</> : t("In no project yet")}</small></div>
      <div className="rowend"><StatusPill value={p.status} /><Link className="btn primary" to={`/properties/${p.id}`}>{t("Open property record")}</Link></div>
    </div>
  );
  if (!data) return error ? <Loading error={error} /> : null;
  if (q) return (
    <Card id="project-properties" className="mt" title={`${t("Properties found for")} “${q}”`}>
      {found.length ? found.map(row) : <p className="statfoot">{t("No property matches.")}</p>}
    </Card>
  );
  if (!outside.length) return null;
  return (
    <p className="hint mt" role="note">
      {outside.length === 1 ? t("1 property is in no project.") : `${outside.length} ${t("properties are in no project.")}`} <button type="button" className="linklike" aria-expanded={loose} onClick={() => setLoose(!loose)}>{t(loose ? "Hide them" : "Show them")}</button>
      {loose && <span className="block">{outside.map(row)}</span>}
    </p>
  );
}
