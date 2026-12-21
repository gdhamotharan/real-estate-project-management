// The market: competing projects with their surveys, by micro-market. Prices are rupees a square foot; the all-in
// price adds charges, car park and GST to the negotiated (or quoted) base price for the size enquired.
import { useMemo, useState } from "react";
import { post, useApi } from "../../api.js";
import { Card, Heading, Loading, Pill, useUi } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { useSession } from "../../session.jsx";
import { ActingAs, useActor } from "../Projects.jsx";
import { Bar, CsvButton, Drawer, Empty, day, formValues, rupees } from "./kit.jsx";
import "./plan.css";

const median = list => { const s = [...list].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2)) : null; };
const psf = v => (v ? `₹${Math.round(v).toLocaleString("en-IN")}` : "—");

export function Market() {
  const t = useT(), { version, changed, toast } = useUi(), { signedIn } = useSession(), { actor, query, act } = useActor();
  const [f, setF] = useState({ q: "", market: "", type: "" }), [open, setOpen] = useState(() => new URLSearchParams(window.location.search).get("competitor"));
  const path = `/competitors${query ? `${query}&` : "?"}${new URLSearchParams(Object.entries(f).filter(([, v]) => v))}`;
  const { data, error } = useApi(path, version);
  const items = data?.items ?? [];
  const groups = useMemo(() => [...new Set(items.map(c => c.type))].map(type => {
    const list = items.filter(c => c.type === type), prices = list.map(c => c.latest?.allInPerSqft).filter(Boolean), sold = list.map(c => c.latest?.soldPercent).filter(v => v !== null && v !== undefined);
    return { type, n: list.length, median: median(prices), low: prices.length ? Math.min(...prices) : null, high: prices.length ? Math.max(...prices) : null, sold: median(sold), units: list.reduce((s, c) => s + (c.latest?.launchedUnits ?? c.totalUnits ?? 0), 0), unsold: list.reduce((s, c) => s + Math.max(0, (c.latest?.launchedUnits ?? 0) - (c.latest?.soldUnits ?? 0)), 0) };
  }), [items]);
  if (!data) return <Loading error={error} />;
  const send = async (path_, body, note) => { try { const r = await post(`${path_}${query}`, { ...body, ...(signedIn ? {} : actor ? { as: actor } : {}) }); changed(); toast(t(note)); return r; } catch (e) { toast(e.message); return null; } };
  const item = items.find(c => c.id === open);
  return <>
    <Heading title="Market" sub="Competing projects and their surveys, by micro-market. All-in prices include charges, car park and GST.">
      <button type="button" className="btn primary" onClick={() => setOpen("new")}>{t("＋ Competitor")}</button>
    </Heading>
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    <Card className="mb">
      <div className="searchrow filters">
        <input value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder={t("Search project or developer")} aria-label={t("Search")} />
        <select value={f.market} onChange={e => setF({ ...f, market: e.target.value })} aria-label={t("Micro-market")}><option value="">{t("All micro-markets")}</option>{data.markets.map(m => <option key={m}>{m}</option>)}</select>
        <select value={f.type} onChange={e => setF({ ...f, type: e.target.value })} aria-label={t("Product")}><option value="">{t("All products")}</option>{data.productTypes.map(m => <option key={m}>{m}</option>)}</select>
        <CsvButton name="competitors" headers={["ID", "Project", "Developer", "Micro-market", "Product", "Survey date", "Launched", "Sold", "Sold %", "Sales a month", "Quoted ₹/sq ft", "Negotiated ₹/sq ft", "All-in ₹/sq ft", "Stage"]}
          rows={() => items.map(c => [c.id, c.name, c.developer, c.microMarket, c.type, c.latest?.on, c.latest?.launchedUnits, c.latest?.soldUnits, c.latest?.soldPercent, c.latest?.monthlySales, c.latest?.quotedPrice, c.latest?.negotiatedPrice, c.latest?.allInPerSqft, c.latest?.stage])} />
        {/* The competition report in the team's workbook layout: a sheet for each micro-market. */}
        <a className="btn" href={`${import.meta.env.BASE_URL}api/competitors/report.xlsx${query ? `${query}&` : "?"}${new URLSearchParams(f.market ? { market: f.market } : {})}`} download>{t("Excel report")}</a>
      </div>
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Product", "Projects", "All-in ₹/sq ft (median)", "Range", "Sold (median)", "Units launched", "Unsold"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{groups.map(g => <tr key={g.type}><td><b>{t(g.type)}</b></td><td>{g.n}</td><td>{psf(g.median)}</td><td>{g.low ? `${psf(g.low)} – ${psf(g.high)}` : "—"}</td><td>{g.sold === null ? "—" : `${g.sold}%`}</td><td>{g.units.toLocaleString("en-IN")}</td><td>{g.unsold.toLocaleString("en-IN")}</td></tr>)}</tbody>
      </table></div>
      <p className="statfoot">{t("Each figure is from each project's latest survey. Surveys more than 90 days old are marked.")}</p>
    </Card>
    <Card title={`${items.length} ${t("projects")}`}>
      {!items.length ? <Empty text="No competitor yet. Add one, survey it from the field app, or import an existing workbook (tools/import-competition.py)." /> :
        <div className="tablewrap"><table className="compact">
          <thead><tr>{["Project", "Micro-market", "Product", "Latest survey", "Sold", "Sales a month", "Quoted", "Negotiated", "All-in ₹/sq ft", "Stage"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{items.map(c => { const s = c.latest; return <tr key={c.id} className="clickable" onClick={() => setOpen(c.id)}>
            <td><b>{c.name}</b><small className="block">{c.developer}</small></td><td>{c.microMarket}</td><td>{t(c.type)}</td>
            <td>{s ? day(s.on) : "—"}{c.staleDays > 90 && <> <Pill tone="amber">Old</Pill></>}</td>
            <td>{s?.soldPercent === null || !s ? "—" : <span className="readiness"><Bar value={s.soldPercent} total={100} tone={s.soldPercent >= 80 ? "green" : ""} /> {s.soldPercent}%</span>}</td>
            <td>{s?.monthlySales ?? "—"}</td><td>{psf(s?.quotedPrice)}</td><td>{psf(s?.negotiatedPrice)}</td><td><b>{psf(s?.allInPerSqft)}</b></td><td>{t(s?.stage || "—")}</td>
          </tr>; })}</tbody>
        </table></div>}
    </Card>
    {open && <CompetitorDrawer c={item} lists={data} t={t} send={send} onClose={() => setOpen(null)} onMade={id => setOpen(id)} />}
  </>;
}

export function CompetitorDrawer({ c, lists, t, send, onClose, onMade }) {
  const [tab, setTab] = useState(c ? "surveys" : "details");
  return <Drawer wide title={c ? c.name : "New competitor"} sub={c ? `${c.id} · ${c.developer} · ${c.microMarket} · ${t(c.type)}` : ""} onClose={onClose}>
    {c && <nav className="property-tabs inline subtabs">{[["surveys", `${t("Surveys")} (${c.surveys.length})`], ["add", t("Add survey")], ["details", t("Details")]].map(([k, label]) => <button key={k} type="button" className={tab === k ? "active" : ""} onClick={() => setTab(k)}>{label}</button>)}</nav>}
    {tab === "details" && <form className="form" onSubmit={async e => { e.preventDefault(); const r = await send("/competitors", { ...formValues(e.target), id: c?.id }, c ? "Saved" : "Competitor added"); if (r && !c) onMade(r.id); }}>
      <label>{t("Project")}<span className="need"> *</span><input name="name" required defaultValue={c?.name} /></label>
      <label>{t("Developer")}<input name="developer" defaultValue={c?.developer} /></label>
      <label>{t("Micro-market")}<input name="microMarket" list="markets" defaultValue={c?.microMarket} /><datalist id="markets">{lists.markets.map(m => <option key={m} value={m} />)}</datalist></label>
      <label>{t("Product")}<select name="type" defaultValue={c?.type}>{lists.productTypes.map(p => <option key={p} value={p}>{t(p)}</option>)}</select></label>
      <label>{t("Location (latitude, longitude)")}<input name="location" defaultValue={c?.location} placeholder="12.9698, 77.7500" /></label>
      <label>{t("Land (acres)")}<input name="landAcres" inputMode="decimal" defaultValue={c?.landAcres ?? ""} /></label>
      <label>{t("Total units")}<input name="totalUnits" inputMode="numeric" defaultValue={c?.totalUnits ?? ""} /></label>
      <label>{t("Configuration")}<input name="configuration" defaultValue={c?.configuration} placeholder="2 and 3 BHK" /></label>
      <label>{t("Unit sizes (sq ft)")}<input name="unitSizes" defaultValue={c?.unitSizes} /></label>
      <label>{t("Floors")}<input name="floors" defaultValue={c?.floors} /></label>
      <label>{t("Launched on")}<input type="date" name="startOn" defaultValue={c?.startOn} /></label>
      <label>{t("Possession")}<input type="date" name="possessionOn" defaultValue={c?.possessionOn} /></label>
      <label>{t("RERA number")}<input name="reraNo" defaultValue={c?.reraNo} /></label>
      <label className="full">{t("Note")}<textarea name="note" rows={2} defaultValue={c?.note} /></label>
      <button className="btn primary">{t("Save")}</button>
    </form>}
    {tab === "add" && c && <SurveyForm lists={lists} t={t} onSave={async v => { if (await send(`/competitors/${c.id}/surveys`, v, "Survey added")) setTab("surveys"); }} />}
    {tab === "surveys" && c && <>
      {c.surveys.filter(s => s.allInPerSqft).length > 1 && <PriceTrend surveys={c.surveys} t={t} />}
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Date", "By", "Source", "Launched", "Sold", "Sold %", "Sales a month", "Quoted", "Negotiated", "Discount", "All-in ₹/sq ft", "Stage", "Resale"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{c.surveys.map(s => <tr key={s.id}><td>{day(s.on)}</td><td>{s.by}</td><td>{t(s.source)}</td><td>{s.launchedUnits ?? "—"}</td><td>{s.soldUnits ?? "—"}</td><td>{s.soldPercent ?? "—"}</td><td>{s.monthlySales ?? "—"}</td>
          <td>{psf(s.quotedPrice)}</td><td>{psf(s.negotiatedPrice)}</td><td>{s.discount === null ? "—" : `${s.discount}%`}</td><td><b>{psf(s.allInPerSqft)}</b>{s.allIn && <small className="block">{rupees(s.allIn)} {t("for")} {s.enquiredSize} sq ft</small>}</td><td>{t(s.stage || "—")}</td><td><span className="wrap">{s.resale || ""}</span></td></tr>)}</tbody>
      </table></div>
      {!c.surveys.length && <p className="statfoot">{t("No survey yet.")}</p>}
    </>}
  </Drawer>;
}

export function SurveyForm({ lists, t, onSave }) {
  return <form className="form" onSubmit={e => { e.preventDefault(); onSave(formValues(e.target)); }}>
    <label>{t("Survey date")}<input type="date" name="on" defaultValue={new Date().toISOString().slice(0, 10)} /></label>
    <label>{t("Source")}<select name="source">{lists.sources.filter(s => s !== "Imported").map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
    <label>{t("Stage of construction")}<select name="stage"><option value="">—</option>{lists.stages.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
    <label>{t("Units launched")}<input name="launchedUnits" inputMode="numeric" /></label>
    <label>{t("Units sold")}<input name="soldUnits" inputMode="numeric" /></label>
    <label>{t("Size enquired (sq ft)")}<input name="enquiredSize" inputMode="numeric" /></label>
    <label>{t("Launch price (₹/sq ft)")}<input name="launchPrice" inputMode="numeric" /></label>
    <label>{t("Quoted base price (₹/sq ft)")}<input name="quotedPrice" inputMode="numeric" /></label>
    <label>{t("Negotiated base price (₹/sq ft)")}<input name="negotiatedPrice" inputMode="numeric" /></label>
    <label>{t("Variable charges (₹)")}<input name="variableCharges" inputMode="numeric" /></label>
    <label>{t("Fixed charges (₹)")}<input name="fixedCharges" inputMode="numeric" /></label>
    <label>{t("Car park (₹)")}<input name="parking" inputMode="numeric" /></label>
    <label>{t("GST (%)")}<input name="gstPercent" inputMode="decimal" defaultValue="5" /></label>
    <label>{t("GST amount (₹), if quoted")}<input name="gstAmount" inputMode="numeric" /><small className="statfoot">{t("Used as given; without it, the GST is estimated from the rate.")}</small></label>
    <label className="full">{t("Resale prices seen (portal and range)")}<input name="resale" /></label>
    <label className="full">{t("Note")}<textarea name="note" rows={2} /></label>
    <button className="btn primary">{t("Save survey")}</button>
  </form>;
}

function PriceTrend({ surveys, t }) {
  const list = [...surveys].filter(s => s.allInPerSqft).reverse(), W = 700, H = 160, pad = 40, top = Math.max(...list.map(s => s.allInPerSqft)) * 1.1, low = Math.min(...list.map(s => s.allInPerSqft)) * 0.9;
  const X = i => pad + (i * (W - 2 * pad)) / Math.max(1, list.length - 1), Y = v => H - pad + 10 - ((v - low) / Math.max(1, top - low)) * (H - 2 * pad);
  return <svg viewBox={`0 0 ${W} ${H}`} className="trend" role="img" aria-label={t("All-in price over time")}>
    <path className="t1" d={list.map((s, i) => `${i ? "L" : "M"}${X(i)} ${Y(s.allInPerSqft)}`).join("")} />
    {list.map((s, i) => <g key={s.id}><circle cx={X(i)} cy={Y(s.allInPerSqft)} r="4" fill="#2f6fca" /><text x={X(i)} y={Y(s.allInPerSqft) - 8} textAnchor="middle">{psf(s.allInPerSqft)}</text><text x={X(i)} y={H - 6} textAnchor="middle">{day(s.on)}</text></g>)}
  </svg>;
}
