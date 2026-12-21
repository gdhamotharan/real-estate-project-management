// Results of the search box in the top bar: everything this person may see, grouped by kind, each opening its workspace.
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Heading, Loading, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useActor } from "./Projects.jsx";

export function SearchPage() {
  const t = useT(), navigate = useNavigate(), [params] = useSearchParams(), q = params.get("q") ?? "", { version } = useUi(), { query } = useActor();
  const as = query ? `&${query.slice(1)}` : "";
  const { data, error } = useApi(`/search?q=${encodeURIComponent(q)}${as}`, version);
  const join = link => `${link}${as ? (link.includes("?") ? as : `?${as.slice(1)}`) : ""}`;
  return <>
    <Heading title="Search" sub="Land opportunities, parcels, survey numbers, landowners, pricing requests, competitor projects, projects and properties." />
    <form className="searchrow mb" role="search" onSubmit={e => { e.preventDefault(); const v = new FormData(e.target).get("q"); navigate(`/search?q=${encodeURIComponent(v)}${as}`); }}>
      <input name="q" defaultValue={q} key={q} aria-label={t("Search")} placeholder={t("Name, ID, village, survey number, owner…")} autoFocus />
      <button type="submit" className="btn primary">{t("Search")}</button>
    </form>
    {q.trim().length < 2 ? <Card><p className="statfoot">{t("Type at least two letters.")}</p></Card>
      : !data ? <Loading error={error} />
      : !data.total ? <Card><p className="statfoot">{t("Nothing found.")}</p></Card>
      : data.groups.map(g => <Card key={g.type} className="mb" title={`${t(g.type)} (${g.total})`} aside={g.total > g.items.length ? <small className="statfoot">{t("First")} {g.items.length}</small> : null}>
        {g.items.map(r => <div className="listrow" key={r.id}><div><Link to={join(r.link)}><b>{r.title}</b></Link><small>{r.detail}</small></div></div>)}
      </Card>)}
  </>;
}
