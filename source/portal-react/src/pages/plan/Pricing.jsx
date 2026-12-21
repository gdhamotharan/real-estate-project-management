// The pricing desk: land parcels sent by land heads for pricing, and what came back, with turnaround in working days.
// The same register and dashboard as the team's Bangalore Pricing Tracker; rules in server/pricing.js.
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { post, upload, useApi } from "../../api.js";
import { Card, Heading, Loading, Pill, Stats, useUi } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { useSession } from "../../session.jsx";
import { ActingAs, useActor } from "../Projects.jsx";
import { CsvButton, Drawer, day, formValues } from "./kit.jsx";
import "./plan.css";

const tone = { "Pricing shared": "green", Query: "amber", "Hold/Delete": "grey", "In progress": "blue", Others: "blue" };
const bucketTone = { "Up to 4 days": "green", "5 to 7 days": "amber", "More than 7 days": "red", "Check dates": "red", "No request date": "grey" };
const psf = v => (v ? `₹${Math.round(v).toLocaleString("en-IN")}` : "");
const monthName = m => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function PricingDesk() {
  const t = useT(), { version, changed, toast } = useUi(), { signedIn } = useSession(), { actor, query, act } = useActor();
  const [asked] = useSearchParams(), [f, setF] = useState({ from: "", to: "", landHead: "", evaluator: "", deal: "", visit: "", outcome: "", q: "", surveys: asked.get("surveys") === "none" ? "none" : "" }), [open, setOpen] = useState(() => asked.get("request")), [view, setView] = useState("register");
  const path = `/pricing-desk${query ? `${query}&` : "?"}${new URLSearchParams(Object.entries(f).filter(([, v]) => v))}`;
  const { data, error } = useApi(path, version);
  if (!data) return <Loading error={error} />;
  const s = data.summary, set = (k, v) => setF({ ...f, [k]: v });
  const send = async (body, note) => { try { const r = await post(`/pricing-desk${query}`, { ...body, ...(signedIn ? {} : actor ? { as: actor } : {}) }); changed(); toast(t(note)); return r; } catch (e) { toast(e.message); return null; } };
  const select = (k, label, list, all) => <select value={f[k]} onChange={e => set(k, e.target.value)} aria-label={t(label)}><option value="">{t(all)}</option>{list.map(x => <option key={x} value={x}>{t(x)}</option>)}</select>;
  return <>
    <Heading title="Pricing desk" sub="Land parcels sent by land heads for pricing, and what was sent back. Turnaround is in working days (Sundays and the organization's holidays off), as in the pricing tracker.">
      <button type="button" className="btn primary" onClick={() => setOpen("new")}>{t("＋ Parcel for pricing")}</button>
    </Heading>
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    <Card className="mb">
      <div className="searchrow filters wrap">
        <label className="inline">{t("Received from")}<input type="date" value={f.from} onChange={e => set("from", e.target.value)} /></label>
        <label className="inline">{t("to")}<input type="date" value={f.to} onChange={e => set("to", e.target.value)} /></label>
        {select("landHead", "Land head", data.landHeads, "All land heads")}
        {select("evaluator", "Evaluator", data.evaluators, "All evaluators")}
        {select("deal", "Deal type", data.dealTypes, "All deal types")}
        {select("visit", "Visit", data.visitStates, "Visited or not")}
        <select value={f.surveys} onChange={e => set("surveys", e.target.value)} aria-label={t("Survey numbers")}><option value="">{t("With or without survey numbers")}</option><option value="none">{t("No survey numbers (indicative)")}</option></select>
      </div>
      {s.withoutSurveys > 0 && <p className="hint" role="note">{s.withoutSurveys} {t("lands in this period have no survey numbers on record, so their pricing is indicative")}{s.sharedWithoutSurveys ? ` (${s.sharedWithoutSurveys} ${t("with pricing shared")})` : ""}. {f.surveys !== "none" && <button type="button" className="linklike" onClick={() => set("surveys", "none")}>{t("Show them")}</button>}</p>}
      <Stats items={[["Parcels received", s.received, "In the period, by request date", "▤"], ["Pricing shared", s["Pricing shared"], `${s.withinSeven}% within 7 working days`, "✓"], ["Query", s.Query, "Waiting for the land team", "?"], ["Hold/Delete", s["Hold/Delete"], "Not taken further", "■"], ["In progress", s["In progress"], "Nothing sent back yet", "◷"], ["Average turnaround", s.averageTat, "Working days, pricing shared", "⌛"]]} />
      <div className="tat-buckets">{["Up to 4 days", "5 to 7 days", "More than 7 days"].map(b => {
        const n = s.buckets[b], all = Object.values(s.buckets).reduce((a, c) => a + c, 0);
        return <div key={b}><span>{t(b)}</span><i><b className={bucketTone[b]} style={{ width: `${all ? (n / all) * 100 : 0}%` }} /></i><em>{n}</em></div>;
      })}<small className="statfoot">{t("Turnaround of the parcels whose pricing was shared.")}</small></div>
    </Card>
    <nav className="property-tabs" aria-label={t("Pricing desk")}>
      {[["register", "Parcels"], ["trend", "Month-wise trend"], ["people", "Land heads and evaluators"], ...(data.canAdmin ? [["settings", "Statuses and imports"]] : [])].map(([k, label]) =>
        <button key={k} type="button" className={view === k ? "active" : ""} aria-pressed={view === k} onClick={() => setView(k)}>{t(label)}</button>)}
    </nav>
    {view === "register" && <Card title={`${data.items.length} ${t("parcels")}`} aside={<span className="actions">
      <CsvButton name="pricing-desk" headers={["ID", "Land", "Extent (acres)", "Road width", "Deal type", "Coordinates", "Product", "Recommended price", "Land head", "Evaluator", "Visit", "Received", "Revert", "Query reply", "Turnaround (working days)", "Bucket", "Recommendation (as written)", "Status", "Problems"]}
        rows={() => data.items.map(r => [r.id, r.land, r.extentAcres, r.roadWidth, r.dealType, r.coordinates || r.location, r.product, r.price ?? r.priceText, r.landHead, r.evaluator, r.visitStatus, r.receivedOn, r.revertOn, r.queryReplyOn, r.tat, r.bucket, r.recommendation, r.outcome, (r.problems ?? []).join("; ")])} />
    </span>}>
      <div className="searchrow filters">
        <input value={f.q} onChange={e => set("q", e.target.value)} placeholder={t("Search land, land head or evaluator")} aria-label={t("Search")} />
        {select("outcome", "Status", data.outcomes, "All statuses")}
        {data.problems > 0 && <small className="statfoot">{data.problems} {t("parcels have problems from the import to check")}</small>}
      </div>
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Land", "Extent", "Deal", "Land head", "Evaluator", "Received", "Revert", "Turnaround", "Status", "Price"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{data.items.slice(0, 400).map(r => <tr key={r.id} className="clickable" onClick={() => setOpen(r.id)}>
          <td><button type="button" className="linklike" onClick={e => { e.stopPropagation(); setOpen(r.id); }}>{r.land}</button><small className="block">{r.id}{r.indicative && <> · <span className="warn-text" title={t("Indicative: survey numbers not yet recorded")}>{t("Indicative")}</span></>}{r.problems?.length > 0 && <> · <span className="warn-text">{r.problems.length} {t("to check")}</span></>}</small></td>
          <td>{r.extentAcres !== null ? `${r.extentAcres} ac` : r.extentText}</td><td>{r.dealType}</td><td>{r.landHead}</td><td>{r.evaluator || <span className="statfoot">{t("Unassigned")}</span>}</td>
          <td className="nowrap">{day(r.receivedOn)}</td><td className="nowrap">{day(r.revertOn)}</td>
          <td>{r.tat !== null && r.tat >= 0 ? `${r.tat} ${t("days")}` : ""}{r.bucket && <> <Pill tone={bucketTone[r.bucket]}>{t(r.bucket)}</Pill></>}</td>
          <td><Pill tone={tone[r.outcome]}>{t(r.outcome)}</Pill></td><td>{psf(r.price) || <small>{r.priceText}</small>}</td>
        </tr>)}</tbody>
      </table></div>
      {data.items.length > 400 && <p className="statfoot">{t("The first 400 are shown; narrow the filters or export to see all.")}</p>}
    </Card>}
    {view === "trend" && <Card title="Month-wise trend" aside={<small className="statfoot">{t("By the month the parcel was received.")}</small>}>
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Month", "Parcels received", "Pricing shared", "Query", "Hold/Delete", "In progress", "Others", "Up to 4 days", "5 to 7 days", "More than 7 days", "Average turnaround"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{s.byMonth.map(m => <tr key={m.month}><td className="nowrap">{monthName(m.month)}</td><td>{m.received}</td><td>{m["Pricing shared"]}</td><td>{m.Query}</td><td>{m["Hold/Delete"]}</td><td>{m["In progress"]}</td><td>{m.Others}</td><td>{m.buckets["Up to 4 days"]}</td><td>{m.buckets["5 to 7 days"]}</td><td>{m.buckets["More than 7 days"]}</td><td>{m.averageTat}</td></tr>)}</tbody>
      </table></div>
    </Card>}
    {view === "people" && <div className="grid two">
      <Card title="Evaluators"><div className="tablewrap"><table className="compact">
        <thead><tr>{["Evaluator", "Received", "Pricing shared", "Query", "Hold/Delete", "In progress", "Within 7 days", "Average turnaround"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{s.byEvaluator.map(e => <tr key={e.name}><td><button type="button" className="linklike" onClick={() => { set("evaluator", e.name); setView("register"); }}>{e.name}</button></td><td>{e.received}</td><td>{e["Pricing shared"]}</td><td>{e.Query}</td><td>{e["Hold/Delete"]}</td><td>{e["In progress"]}</td><td>{e.withinSeven}%</td><td>{e.averageTat}</td></tr>)}</tbody>
      </table></div></Card>
      <Card title="Land heads"><div className="tablewrap"><table className="compact">
        <thead><tr>{["Land head", "Received", "Pricing shared", "Query", "Hold/Delete", "In progress", "Others"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{s.byLandHead.map(e => <tr key={e.name}><td><button type="button" className="linklike" onClick={() => { set("landHead", e.name); setView("register"); }}>{e.name}</button></td><td>{e.received}</td><td>{e["Pricing shared"]}</td><td>{e.Query}</td><td>{e["Hold/Delete"]}</td><td>{e["In progress"]}</td><td>{e.Others}</td></tr>)}</tbody>
      </table></div></Card>
    </div>}
    {view === "settings" && <PricingSettings t={t} query={query} toast={toast} changed={changed} version={version} />}
    {open && <RequestDrawer id={open} data={data} t={t} query={query} send={send} onClose={() => setOpen(null)} version={version} />}
  </>;
}

function RequestDrawer({ id, data, t, query, send, onClose, version }) {
  const isNew = id === "new", { data: r } = useApi(isNew ? "" : `/pricing-desk/${id}${query}`, version);
  if (!isNew && !r) return <Drawer title={t("Loading…")} onClose={onClose} />;
  const v = r ?? { land: "", visitStatus: "Not specified", problems: [], history: [] };
  const submit = async e => {
    e.preventDefault();
    const body = formValues(e.target);
    if (!isNew) body.id = id;
    if (await send(body, isNew ? "Parcel received for pricing" : "Saved")) { if (isNew) onClose(); }
  };
  const pin = v.coordinates ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.coordinates)}` : /^https?:\/\//.test(v.location ?? "") ? v.location : "";
  return <Drawer wide title={isNew ? t("Parcel for pricing") : v.land} sub={isNew ? "" : [v.id, t(v.outcome), v.tat !== null && v.tat >= 0 ? `${v.tat} ${t("working days")}` : ""].filter(Boolean).join(" · ")} onClose={onClose}>
    {!isNew && v.problems?.length > 0 && <div className="hint" role="note"><b>{t("To check (from the import)")}</b><ul>{v.problems.map(p => <li key={p}>{p}</li>)}</ul></div>}
    <form className="form" onSubmit={submit} key={`${id}-${v.recommendation}-${v.revertOn}`}>
      <label>{t("Land")}<span className="need"> *</span><input name="land" required defaultValue={v.land} maxLength={150} /></label>
      <label>{t("Coordinates (latitude, longitude)")}<input name="coordinates" defaultValue={v.coordinates} placeholder="13.278638, 77.711768" />{pin && <a href={pin} target="_blank" rel="noopener noreferrer" className="statfoot">{t("Open the map")}</a>}</label>
      <label>{t("Extent (acres)")}<input name="extentAcres" inputMode="decimal" defaultValue={v.extentAcres ?? ""} /></label>
      <label>{t("Road width")}<input name="roadWidth" defaultValue={v.roadWidth} placeholder="80 feet" /></label>
      <label>{t("Deal type")}<input name="dealType" list="deal-types" defaultValue={v.dealType} /><datalist id="deal-types">{data.dealTypes.map(d => <option key={d} value={d} />)}</datalist></label>
      <label>{t("Proposed product")}<input name="product" defaultValue={v.product} placeholder={t("Apartment, villa, plot")} /></label>
      <label>{t("Land head")}<input name="landHead" list="land-heads" defaultValue={v.landHead} /><datalist id="land-heads">{data.landHeads.map(d => <option key={d} value={d} />)}</datalist></label>
      <label>{t("Request received on")}<input type="date" name="receivedOn" defaultValue={v.receivedOn} /></label>
      {!isNew && <>
        <label>{t("Evaluator")}<input name="evaluator" list="evaluators" defaultValue={v.evaluator} /><datalist id="evaluators">{data.evaluators.filter(x => x !== "Unassigned").map(d => <option key={d} value={d} />)}</datalist></label>
        <label>{t("Site visit")}<select name="visitStatus" defaultValue={v.visitStatus}>{data.visitStates.map(x => <option key={x} value={x}>{t(x)}</option>)}</select></label>
        <label>{t("Recommendation")}<input name="recommendation" list="recommendations" defaultValue={v.recommendation} /><datalist id="recommendations">{data.recommendations.map(d => <option key={d} value={d} />)}</datalist><small className="statfoot">{t("Status")}: {t(v.outcome)}</small></label>
        <label>{t("Recommended 1st-year base price (₹/sq ft)")}<input name="price" inputMode="numeric" defaultValue={v.price ?? ""} />{v.priceText && <small className="statfoot">{t("In the workbook")}: {v.priceText}</small>}</label>
        <label>{t("Date of revert")}<input type="date" name="revertOn" defaultValue={v.revertOn} /></label>
        <label>{t("Query reply date")}<input type="date" name="queryReplyOn" defaultValue={v.queryReplyOn} /></label>
      </>}
      <label className="full">{t("Comments")}<textarea name="comments" rows={2} defaultValue={v.comments} /></label>
      <button className="btn primary">{t(isNew ? "Receive the parcel" : "Save")}</button>
    </form>
    {!isNew && <QueriesPanel v={v} id={id} t={t} query={query} />}
    {!isNew && <ParcelsCovered v={v} id={id} t={t} query={query} />}
    {!isNew && <ReportPanel id={id} t={t} query={query} version={version} />}
    {!isNew && <>
      <h3>{t("History")}</h3>
      {v.history.map((h, i) => <div className="listrow" key={i}><div><b>{h.action}</b><small>{new Date(h.at).toLocaleString("en-IN")} · {h.actor}{h.detail && ` · ${h.detail}`}</small></div></div>)}
      {v.source && <p className="statfoot">{t("Source")}: {v.source}</p>}
      {v.opportunityId && <p><a className="btn" href={`${import.meta.env.BASE_URL}land/${v.opportunityId}${query}`}>{t("Open the land opportunity")} {v.opportunityId}</a></p>}
    </>}
  </Drawer>;
}

// Queries kept as a history: the pricing team raises one, the land head answers, and pricing resumes. Turnaround then
// counts from the answer, as the tracker does (server/pricing.js raiseQuery, answerQuery).
function QueriesPanel({ v, id, t, query }) {
  const { changed, toast } = useUi(), queries = v.queries ?? [], open = queries.find(q => !q.answeredOn);
  const act = path => async e => {
    e.preventDefault();
    try { await post(`/pricing-desk/${id}/${path}${query}`, formValues(e.target)); e.target.reset(); changed(); toast(t(path === "queries" ? "Query raised" : "Answer recorded")); } catch (err) { toast(err.message); }
  };
  return <section className="mt">
    <h3>{t("Queries")}</h3>
    {queries.map(q => <div className="listrow" key={q.n}><div>
      <b>{t("Query")} {q.n}: {q.question}</b><small>{t("Raised")} {day(q.raisedOn)} · {q.raisedBy}</small>
      {q.answeredOn ? <small>{t("Answer")}: {q.answer} · {day(q.answeredOn)} · {q.answeredBy}</small> : <small className="warn-text">{t("Waiting for the land head's answer")}</small>}
    </div></div>)}
    {!queries.length && <p className="statfoot">{v.queryReplyOn ? `${t("Before queries were kept here, the tracker recorded a query reply on")} ${day(v.queryReplyOn)}.` : t("No query raised.")}</p>}
    {open ? <form className="form mt" onSubmit={act("queries/answer")}><label className="full">{t("Answer from the land head")}<textarea name="answer" rows={2} required /></label><button className="btn primary">{t("Record the answer")}</button></form>
      : <form className="form mt" onSubmit={act("queries")}><label className="full">{t("Raise a query to the land head")}<textarea name="question" rows={2} required /></label><button className="btn">{t("Raise the query")}</button></form>}
  </section>;
}

// The parcels of the land this request covered. Each parcel then shows its pricing on the land's Land tab.
function ParcelsCovered({ v, id, t, query }) {
  const { changed, toast } = useUi();
  const save = async e => {
    e.preventDefault();
    const parcelIds = v.parcelChoices.map(x => x.id).filter(x => e.target.elements[`parcel-${x}`]?.checked);
    try { await post(`/pricing-desk/${id}/parcels${query}`, { parcelIds }); changed(); toast(t("Saved")); } catch (err) { toast(err.message); }
  };
  return <section className="mt">
    <h3>{t("Parcels covered")}</h3>
    {!v.parcelChoices?.length ? <p className="statfoot">{t("The land has no parcel recorded yet. Add its parcels on the land's Land tab, then name them here.")}</p>
      : <form onSubmit={save}><fieldset className="checks" aria-label={t("Parcels covered")}>
        {v.parcelChoices.map(x => <label key={x.id} className="check"><input type="checkbox" name={`parcel-${x.id}`} defaultChecked={v.parcelIds?.includes(x.id)} /> {x.name} <small>{x.id}</small></label>)}
      </fieldset><button className="btn">{t("Save the parcels")}</button></form>}
  </section>;
}

// For an administrator: which wording means which status, and the workbook imports.
function PricingSettings({ t, query, toast, changed, version }) {
  const { data } = useApi(`/pricing-desk/statuses${query}`, version), { data: imports } = useApi(`/pricing-desk/imports${query}`, version);
  if (!data) return <Loading />;
  const save = async e => {
    e.preventDefault();
    const items = data.items.map(i => ({ text: i.text, status: e.target.elements[`s-${i.text}`]?.value ?? i.status })).filter(i => i.status);
    try { await post(`/pricing-desk/statuses${query}`, { items }); changed(); toast(t("Saved")); } catch (err) { toast(err.message); }
  };
  return <div className="grid two">
    <Card title="Statuses" aside={data.changedAt && <small className="statfoot">{t("Changed")} {new Date(data.changedAt).toLocaleDateString("en-IN")} · {data.changedBy}</small>}>
      <p className="statfoot">{t("Each recommendation, as written in the requests, counts as one of five statuses. The wording is kept as it was written; only its status is decided here.")}</p>
      <form onSubmit={save}>
        {data.items.map(i => <div className="listrow" key={i.text}><div><b>{i.text}</b><small>{i.seen} {t("requests")}{!i.mapped && ` · ${t("not mapped yet: the tracker's rule is used")}`}</small></div>
          <select name={`s-${i.text}`} defaultValue={i.status} aria-label={i.text}><option value="">{t("Use the tracker's rule")}</option>{data.statuses.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></div>)}
        <button className="btn primary mt">{t("Save statuses")}</button>
      </form>
    </Card>
    <Card title="Imports of the workbook">
      <p className="statfoot">{t("Brought in with tools/import-pricing-tracker.py. A row changed here is never overwritten; it is listed as a conflict.")}</p>
      {(imports?.items ?? []).map(b => <div className="listrow" key={b.id}><div><b>{b.id} · {b.source}</b>
        <small>{new Date(b.at).toLocaleString("en-IN")} · {b.by} · {b.rows} {t("rows")}: {b.added} {t("added")}, {b.updated} {t("updated")}, {b.unchanged} {t("unchanged")}, {b.withProblems} {t("with problems")}</small>
        {(b.conflicts?.length > 0 || b.refused?.length > 0) && <details><summary>{(b.conflicts?.length ?? 0) + (b.refused?.length ?? 0)} {t("not applied")}</summary><ul>{[...(b.conflicts ?? []), ...(b.refused ?? [])].map(x => <li key={x}>{x}</li>)}</ul></details>}</div></div>)}
      {!imports?.items?.length && <p className="statfoot">{t("No import yet.")}</p>}
    </Card>
  </div>;
}

// The land assessment report of a request: which competing projects, resale prices and site photos it shows, and the
// versions issued. The report opens on its own page to print.
function ReportPanel({ id, t, query, version }) {
  const { toast, changed } = useUi(), [tick, setTick] = useState(0), { data } = useApi(`/pricing-desk/${id}/report${query}`, version + tick);
  const [chosen, setChosen] = useState(null), [resale, setResale] = useState(null), [label, setLabel] = useState("Access road"), [busy, setBusy] = useState(false);
  if (!data) return null;
  const ids = chosen ?? data.config.competitorIds ?? [], lines = resale ?? data.config.resale ?? [];
  const sep = query ? "&" : "?", open = v => `${import.meta.env.BASE_URL}pricing-report/${id}${v ? `/${v}` : ""}${query}`;
  const run = async (fn, note) => { setBusy(true); try { await fn(); changed(); setTick(n => n + 1); toast(t(note)); setChosen(null); setResale(null); } catch (e) { toast(e.message); } finally { setBusy(false); } };
  const save = () => run(() => post(`/pricing-desk/${id}/report${query}`, { competitorIds: ids, resale: lines }), "Report contents saved");
  const issue = () => run(async () => { await post(`/pricing-desk/${id}/report${query}`, { competitorIds: ids, resale: lines }); const r = await post(`/pricing-desk/${id}/report/issue${query}`, {}); window.open(open(r.version), "_blank", "noopener"); }, "Report issued");
  const send = file => run(() => { const f = new FormData(); f.append("label", label); f.append("file", file); return upload(`/pricing-desk/${id}/photos${query}`, f); }, "Photo added");
  const toggle = cid => setChosen(ids.includes(cid) ? ids.filter(x => x !== cid) : [...ids, cid]);
  return <section className="mt">
    <h3>{t("Land assessment report")}</h3>
    <p className="statfoot">{t("As the team's competition report: site summary with photos, competition map and tables, and the full comparison. Choose the competing projects in the order to show them.")}</p>
    {!data.siteHasLocation && <p className="warn-text">{t("This parcel has no coordinates, so distances and the map are missing. Add them above.")}</p>}
    <div className="tablewrap"><table className="compact">
      <thead><tr><th scope="col">{t("In report")}</th><th scope="col">{t("Project")}</th><th scope="col">{t("Type")}</th><th scope="col">{t("Distance")}</th><th scope="col">{t("Surveyed")}</th><th scope="col">{t("All-in ₹/sq ft")}</th></tr></thead>
      <tbody>{data.candidates.map(c => <tr key={c.id}><td><input type="checkbox" aria-label={c.name} checked={ids.includes(c.id)} onChange={() => toggle(c.id)} />{ids.includes(c.id) && <b> {ids.indexOf(c.id) + 1}</b>}</td>
        <td>{c.name}<small className="block">{c.developer}{c.microMarket && ` · ${c.microMarket}`}</small></td><td>{c.type}</td><td>{c.distanceKm === null ? "—" : `${c.distanceKm} km`}</td><td>{day(c.surveyOn)}</td><td>{c.allInPerSqft ? `₹${c.allInPerSqft.toLocaleString("en-IN")}` : ""}</td></tr>)}</tbody>
    </table></div>
    {!data.candidates.length && <p className="statfoot">{t("No competing project with coordinates within 15 km. Add them in Market, or survey them from the field app.")}</p>}
    {data.withoutLocation > 0 && <p className="statfoot">{data.withoutLocation} {t("competing projects in Market have no coordinates and cannot be placed by distance.")}</p>}
    <h4>{t("Resale prices (listing portals)")}</h4>
    {lines.map((r, i) => <div className="row4" key={i}>
      <input aria-label={t("Project")} placeholder={t("Project")} value={r.project ?? ""} onChange={e => setResale(lines.map((x, j) => (j === i ? { ...x, project: e.target.value } : x)))} />
      <input aria-label={t("Portal")} placeholder={t("Portal, e.g. Magic Bricks")} value={r.portal ?? ""} onChange={e => setResale(lines.map((x, j) => (j === i ? { ...x, portal: e.target.value } : x)))} />
      <input aria-label={t("From ₹/sq ft")} inputMode="numeric" placeholder={t("From ₹/sq ft")} value={r.low ?? ""} onChange={e => setResale(lines.map((x, j) => (j === i ? { ...x, low: e.target.value } : x)))} />
      <input aria-label={t("To ₹/sq ft")} inputMode="numeric" placeholder={t("To ₹/sq ft")} value={r.high ?? ""} onChange={e => setResale(lines.map((x, j) => (j === i ? { ...x, high: e.target.value } : x)))} />
      <button type="button" className="btn" onClick={() => setResale(lines.filter((_, j) => j !== i))}>{t("Remove")}</button></div>)}
    <button type="button" className="btn" onClick={() => setResale([...lines, { project: "", portal: "", low: "", high: "" }])}>{t("＋ Resale line")}</button>
    <h4>{t("Site photos")}</h4>
    <div className="thumbs">{data.photos.map(p => <figure key={p.id}><img src={`${import.meta.env.BASE_URL}api/pricing-desk/photos/${p.id}${query}`} alt={p.label} /><figcaption>{p.label}<small className="block">{p.by}</small></figcaption></figure>)}</div>
    <div className="searchrow"><select value={label} onChange={e => setLabel(e.target.value)} aria-label={t("What the photo shows")}>{data.photoLabels.map(l => <option key={l} value={l}>{t(l)}</option>)}</select>
      <label className="btn">{t("＋ Add photo")}<input type="file" accept="image/jpeg,image/png" hidden onChange={e => e.target.files?.[0] && send(e.target.files[0])} /></label></div>
    <div className="actions mt">
      <button type="button" className="btn" disabled={busy} onClick={save}>{t("Save contents")}</button>
      <a className="btn" href={open()} target="_blank" rel="noopener noreferrer">{t("Preview")}</a>
      <button type="button" className="btn primary" disabled={busy || !ids.length} onClick={issue}>{t("Issue the report")}</button>
    </div>
    {data.versions.length > 0 && <><h4>{t("Issued versions")}</h4>{data.versions.slice().reverse().map(v => <div className="listrow" key={v.version}><div><b>{t("Version")} {v.version}</b><small>{new Date(v.at).toLocaleString("en-IN")} · {v.by}</small></div><a className="btn" href={open(v.version)} target="_blank" rel="noopener noreferrer">{t("Open")}</a></div>)}</>}
    <p className="statfoot">{sep && ""}{t("An issued version keeps the figures and photos it was made with; later surveys change only new versions.")}</p>
  </section>;
}
