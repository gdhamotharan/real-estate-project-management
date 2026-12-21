// Every project the person may open, by its land, health, dates and money; and people's load across them.
// All figures come from the plans, counted when asked.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../api.js";
import { Card, Heading, Loading, Pill } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { useUi } from "../../components.jsx";
import { ActingAs, useActor } from "../Projects.jsx";
import { useSession } from "../../session.jsx";
import { Bar, Empty, Health, day, ext, rupees } from "./kit.jsx";
import { Heatmap } from "./Registers.jsx";
import "./plan.css";

const VIEWS = ["Table", "Cards", "Timeline", "Map"], rank = { Red: 0, Amber: 1, Green: 2, "Not assessed": 3 };

// Reports & Analytics: the land portfolio, and the reports and work performance.
export function ReportsTabs({ active }) {
  const t = useT();
  return <nav className="property-tabs mb" aria-label={t("Reports & Analytics")}>
    <Link to="/portfolio" className={active === "portfolio" ? "active" : ""}>{t("Land portfolio")}</Link>
    <Link to="/reports" className={active === "reports" ? "active" : ""}>{t("Reports and work performance")}</Link>
    <Link to="/report-center" className={active === "documents" ? "active" : ""}>{t("Reports & Documentation")}</Link>
    <Link to="/people-load" className={active === "load" ? "active" : ""}>{t("People's load")}</Link>
  </nav>;
}

// The whole pipeline: every land by stage, and the open land by land head, deal type and taluk, each counted once.
function Pipeline({ t }) {
  const { version } = useUi(), { data } = useApi("/land-portfolio", version);
  if (!data) return <Loading />;
  const acres = v => `${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })} ac`;
  const table = (title, rows) => <Card title={title}>
    <div className="tablewrap"><table className="compact"><thead><tr>{["", "Lands", "Acres"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
      <tbody>{rows.slice(0, 8).map(r => <tr key={r.name}><td><b>{t(r.name)}</b></td><td>{r.lands}</td><td>{acres(r.acres)}</td></tr>)}</tbody></table></div>
    {rows.length > 8 && <p className="statfoot">{t("Showing the 8 largest of")} {rows.length}</p>}
  </Card>;
  return <>
    <h2 className="mt">{t("Whole pipeline")}</h2>
    <div className="grid two mb">
      <Card title="Land by stage" aside={<Link to="/lands">{t("Open the lands →")}</Link>}>
        <div className="tablewrap"><table className="compact"><thead><tr>{["Stage", "Lands", "Acres"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{data.stages.filter(x => x.lands).map(x => <tr key={x.status}><td><b>{t(x.status)}</b></td><td>{x.lands}</td><td>{acres(x.acres)}</td></tr>)}
            <tr><td><b>{t("Total")}</b></td><td><b>{data.lands}</b></td><td><b>{acres(data.acres)}</b></td></tr></tbody></table></div>
        {data.withoutExtent > 0 && <p className="statfoot">{data.withoutExtent} {t("lands have no extent recorded; their acres are not in the totals.")}</p>}
      </Card>
      {table("Open land by land head", data.byLandHead)}
    </div>
    <div className="grid two mb">
      {table("Open land by deal type", data.byDealType)}
      {table("Open land by taluk", data.byTaluk)}
    </div>
    <p className="statfoot mb">{t("Open land: every land not yet acquired, rejected or dropped.")} {data.open} {t("lands")}.</p>
    <h2 className="mt">{t("Lands at project stage")}</h2>
  </>;
}
export function Portfolio() {
  const t = useT(), { version } = useUi(), { signedIn } = useSession(), { actor, query, act } = useActor();
  const { data, error } = useApi(`/portfolio${query}`, version);
  const [view, setView] = useState(() => { try { return localStorage.getItem("propintel.portfolio") ?? "Table"; } catch { return "Table"; } });
  const [f, setF] = useState({ q: "", health: "", region: "", manager: "", planned: "yes" }), [sort, setSort] = useState("health");
  const pick = v => { setView(v); try { localStorage.setItem("propintel.portfolio", v); } catch { /* not kept */ } };
  // Saved views: a name for the current filters, sort and view, kept in this browser.
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem("propintel.portfolio.views") ?? "[]"); } catch { return []; } });
  const keepViews = list => { setSaved(list); try { localStorage.setItem("propintel.portfolio.views", JSON.stringify(list)); } catch { /* not kept */ } };
  const saveView = () => { const name = window.prompt(t("Name for this view")); if (name?.trim()) keepViews([...saved.filter(v => v.name !== name.trim()), { name: name.trim(), f, sort, view }]); };
  const useView = name => { const v = saved.find(x => x.name === name); if (v) { setF(v.f); setSort(v.sort); pick(v.view); } };
  const [group, setGroup] = useState(false);
  const items = useMemo(() => (data?.items ?? []).filter(p => (!f.q || `${p.id} ${p.name} ${p.code} ${p.city} ${p.microMarket}`.toLowerCase().includes(f.q.toLowerCase()))
    && (!f.health || p.health === f.health) && (!f.region || p.region === f.region) && (!f.manager || p.manager === f.manager) && (f.planned !== "yes" || p.planned))
    .sort((a, b) => sort === "health" ? rank[a.health] - rank[b.health] : sort === "finish" ? (a.finish || "9") < (b.finish || "9") ? -1 : 1 : sort === "land" ? b.totals.target - a.totals.target : a.name < b.name ? -1 : 1), [data, f, sort]);
  if (!data) return <Loading error={error} />;
  const sum = k => items.reduce((s, p) => s + (p.totals[k] || 0), 0), options = k => [...new Set(data.items.map(p => p[k]).filter(Boolean))].sort();
  const dates = items.flatMap(p => [p.start, p.finish, p.target]).filter(Boolean).sort(), lo = Date.parse(dates[0] ?? new Date()), hi = Date.parse(dates.at(-1) ?? new Date()) + 864e5, X = d => `${((Date.parse(d) - lo) / (hi - lo)) * 100}%`;
  return <>
    <Heading title="Land portfolio" sub="The whole land pipeline by stage, and the lands at project stage: land put together, health, forecast finish and cost.">
    </Heading>
    <ReportsTabs active="portfolio" />
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    <Pipeline t={t} />
    <div className="grid four mb">
      <Card title="Target land"><div className="statnum">{ext(sum("target"), "acre-gunta")}</div><p className="statfoot">{items.length} {t("projects shown")}</p></Card>
      <Card title="Registered"><div className="statnum">{ext(sum("registered"), "acre-gunta")}</div><Bar value={sum("registered")} total={sum("target") || 1} /></Card>
      <Card title="Ready for development"><div className="statnum">{ext(sum("ready"), "acre-gunta")}</div><Bar value={sum("ready")} total={sum("target") || 1} tone="green" /></Card>
      <Card title="Health"><div className="actions">{["Red", "Amber", "Green", "Not assessed"].map(h => <button type="button" key={h} className="btn" onClick={() => setF({ ...f, health: f.health === h ? "" : h })} aria-pressed={f.health === h}><Health value={h} /> {items.filter(p => p.health === h).length}</button>)}</div></Card>
    </div>
    <Card>
      <div className="searchrow filters">
        <input value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder={t("Search project, code or place")} aria-label={t("Search projects")} />
        <select value={f.region} onChange={e => setF({ ...f, region: e.target.value })} aria-label={t("Region")}><option value="">{t("All regions")}</option>{options("region").map(o => <option key={o}>{o}</option>)}</select>
        <select value={f.manager} onChange={e => setF({ ...f, manager: e.target.value })} aria-label={t("Project manager")}><option value="">{t("All managers")}</option>{options("manager").map(o => <option key={o}>{o}</option>)}</select>
        <select value={f.planned} onChange={e => setF({ ...f, planned: e.target.value })} aria-label={t("Show")}><option value="yes">{t("With a plan")}</option><option value="">{t("All projects")}</option></select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label={t("Sort")}><option value="health">{t("Worst health first")}</option><option value="finish">{t("Earliest finish")}</option><option value="land">{t("Most land")}</option><option value="name">{t("Name")}</option></select>
        {saved.length > 0 && <select value="" onChange={e => useView(e.target.value)} aria-label={t("Saved views")}><option value="">{t("Saved views…")}</option>{saved.map(v => <option key={v.name}>{v.name}</option>)}</select>}
        <button type="button" className="btn" onClick={saveView}>{t("Save view")}</button>
        <label className="check"><input type="checkbox" checked={group} onChange={e => setGroup(e.target.checked)} /> {t("Group by programme")}</label>
        <span className="property-tabs inline" role="group" aria-label={t("View")}>{VIEWS.map(v => <button key={v} type="button" className={view === v ? "active" : ""} aria-pressed={view === v} onClick={() => pick(v)}>{t(v)}</button>)}</span>
      </div>
      {view === "Map" && items.length > 0 ? <ProjectMap items={items} query={query} t={t} /> : !items.length ? <Empty text={data.items.length ? "No project matches." : "No project has a plan yet. Open a project and start its plan."} /> : view === "Table" ? <div className="tablewrap"><table className="compact">
        <thead><tr>{["Project", "Manager", "Health", "Target", "Registered", "Ready", "Work done", "Forecast finish", "Slip", "Forecast cost", "High risks", "Decisions waiting"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{(group ? [...new Set(items.map(p => p.programme || ""))].sort() : [null]).flatMap(g => [...(g === null ? [] : [<tr key={`g-${g}`} className="grouprow"><th colSpan={12} scope="rowgroup">{g || t("No programme")}</th></tr>]), ...items.filter(p => g === null || (p.programme || "") === g).map(p => <tr key={p.id}><td><Link to={`/projects/${p.id}/plan${query}`}><b>{p.name}</b></Link><small className="block">{[p.id, p.code, p.programme, p.microMarket].filter(Boolean).join(" · ")}</small></td>
          <td>{p.manager || "—"}</td><td><Health value={p.health} /></td><td>{ext(p.totals.target, p.unit)}</td>
          <td>{ext(p.totals.registered, p.unit)}<Bar value={p.totals.registered} total={p.totals.target || 1} /></td><td>{ext(p.totals.ready, p.unit)}</td>
          <td>{p.progress}%{p.planned100 !== null && p.planned100 !== undefined && <small className="block">{t("planned")} {p.planned100}%</small>}</td><td>{day(p.finish)}</td>
          <td>{p.variance === null || p.variance === undefined ? "—" : p.variance > 0 ? <b className="late">+{p.variance}</b> : p.variance}</td>
          <td>{p.forecast === null ? "—" : rupees(p.forecast)}</td><td>{p.highRisks.length ? <Pill tone="red">{String(p.highRisks.length)}</Pill> : "—"}</td><td>{p.pendingChanges || "—"}</td></tr>)])}</tbody>
      </table></div> : view === "Cards" ? <div className="pcards">{items.map(p => <Link key={p.id} className="pcard" to={`/projects/${p.id}/plan${query}`}>
        <h3>{p.name}</h3><p className="statfoot">{[p.code, p.microMarket, p.manager].filter(Boolean).join(" · ")}</p><p><Health value={p.health} /> {p.handover && <Pill tone="green">{p.handover}</Pill>}</p>
        <p className="statfoot">{t("Registered")} {ext(p.totals.registered, p.unit)} {t("of")} {ext(p.totals.target, p.unit)}</p><Bar value={p.totals.registered} total={p.totals.target || 1} />
        <p className="statfoot">{t("Finish")} {day(p.finish)}{p.variance > 0 && ` · +${p.variance} ${t("days")}`} · {t("work")} {p.progress}%</p>
        {p.lines.filter(l => l.status === "Red").map(l => <small key={l.dimension} className="block late">{t(l.dimension)}: {t(l.reason)}</small>)}
        {p.critical.length > 0 && <small className="block">{t("Critical")}: {p.critical.join("; ")}</small>}
      </Link>)}</div> : <div className="tablewrap"><table className="compact">
        <thead><tr><th scope="col">{t("Project")}</th><th scope="col" style={{ width: "65%" }}>{day(dates[0])} → {day(dates.at(-1))}</th></tr></thead>
        <tbody>{items.filter(p => p.start && p.finish).map(p => <tr key={p.id}><td><Link to={`/projects/${p.id}/plan/gantt${query}`}>{p.name}</Link></td>
          <td><span className="ptimeline" title={`${day(p.start)} → ${day(p.finish)}`}><i className={p.variance > 0 ? "late" : ""} style={{ left: X(p.start), width: `calc(${X(p.finish)} - ${X(p.start)})` }} />{p.target && <b style={{ left: X(p.target) }} title={t("Target")} />}</span></td></tr>)}</tbody>
      </table><p className="statfoot">{t("Bar: forecast from start to finish, red when later than the baseline or target. Line: the target date.")}</p></div>}
    </Card>
  </>;
}

export function ResourcesPage() {
  const t = useT(), { version } = useUi(), { signedIn } = useSession(), { actor, query, act } = useActor();
  const { data, error } = useApi(`/resources${query}`, version);
  if (!data) return <Loading error={error} />;
  const over = data.rows.filter(r => r.peak > 100), idle = data.rows.filter(r => r.average < 30);
  return <>
    <Heading title="People's load" sub="Allocations across every project you can open, week by week." />
    <ReportsTabs active="load" />
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    <div className="grid four mb">
      <Card title="People allocated"><div className="statnum">{data.rows.length}</div></Card>
      <Card title="Over-allocated"><div className="statnum">{over.length}</div><p className="statfoot">{over.map(r => r.person).join(", ") || t("Nobody")}</p></Card>
      <Card title="Under 30% on average"><div className="statnum">{idle.length}</div><p className="statfoot">{idle.map(r => r.person).join(", ") || t("Nobody")}</p></Card>
      <Card title="Allocations"><div className="statnum">{data.allocations.length}</div></Card>
    </div>
    <Card title="Next 12 weeks">{data.rows.length ? <Heatmap load={data} t={t} /> : <Empty text="Nobody is allocated yet. Allocations are made on the Resources tab of a project's plan." />}</Card>
  </>;
}

// Projects where their charters place them. Only projects with a location set are drawn.
function ProjectMap({ items, query, t }) {
  const shown = items.filter(p => /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(p.location ?? "")).map(p => ({ p, q: p.location.split(",").map(Number) }));
  if (!shown.length) return <Empty text="Set the location in a project's charter to place it on the map." />;
  const lat = shown.map(s => s.q[0]), lng = shown.map(s => s.q[1]), k = Math.cos((lat.reduce((a, b) => a + b, 0) / lat.length) * Math.PI / 180);
  const minX = Math.min(...lng) * k, maxX = Math.max(...lng) * k, minY = Math.min(...lat), maxY = Math.max(...lat), span = Math.max(maxX - minX, maxY - minY, 0.05), W = 760, H = 460, pad = 50, sc = (Math.min(W, H) - 2 * pad) / span;
  const X = q => pad + (q[1] * k - minX) * sc + (W - 2 * pad - (maxX - minX) * sc) / 2, Y = q => H - pad - (q[0] - minY) * sc - (H - 2 * pad - (maxY - minY) * sc) / 2;
  const tone = { Red: "lm-bad", Amber: "lm-signed", Green: "lm-done" };
  return <div><svg viewBox={`0 0 ${W} ${H}`} className="landmap" role="img" aria-label={t("Projects on the map")}>
    <rect x="0" y="0" width={W} height={H} className="lm-back" />
    {shown.map(({ p, q }) => <a key={p.id} href={`${import.meta.env.BASE_URL}projects/${p.id}/plan${query}`}><circle cx={X(q)} cy={Y(q)} r={8 + Math.min(16, Math.sqrt((p.totals.target || 0) / 43560))} className={tone[p.health] ?? "lm-open"}><title>{`${p.name}: ${p.health}`}</title></circle><text x={X(q)} y={Y(q) - 14} className="lm-label">{p.name}</text></a>)}
    <g className="lm-north"><path d={`M${W - 30} 18 l8 20 h-16z`} /><text x={W - 30} y="52">N</text></g>
  </svg><p className="statfoot">{t("Circle size follows the target land; colour follows health. Click a project to open its plan.")}</p></div>;
}
