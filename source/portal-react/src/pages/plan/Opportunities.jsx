// Land opportunities: the list, and the workspace of one opportunity (overview, pricing evaluations, brokers, history).
// Parcels, owners, field investigation, feasibility, legal and approvals join this workspace in the next stages.
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { post, useApi } from "../../api.js";
import { Card, Heading, Loading, Pill, Stats, useUi } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { useSession } from "../../session.jsx";
import { ActingAs, useActor } from "../Projects.jsx";
import { CsvButton, day, formValues } from "./kit.jsx";
import { OpportunityLand } from "./OpportunityLand.jsx";
import { SiteVisits } from "./SiteVisits.jsx";
import "./plan.css";

const statusTone = s => (["Acquired", "Partially acquired", "Approved for pursuit", "Negotiation"].includes(s) ? "green" : ["On hold"].includes(s) ? "amber" : ["Rejected", "Dropped"].includes(s) ? "grey" : "blue");
const outcomeTone = { "Pricing shared": "green", Query: "amber", "Hold/Delete": "grey", "In progress": "blue", Others: "blue" };
const psf = v => (v ? `₹${Math.round(v).toLocaleString("en-IN")}` : "");

// `statuses` limits the list to a stage of the Lands menu; `tabs` are the stage views shown under the heading.
// The list of lands. Inside the Lands page (`embedded`) the page draws the heading and the view tabs once; this draws
// only the table, and keeps the last table on screen while the next view loads, so changing view does not redraw the page.
export function OpportunityList({ statuses = null, project = null, title = "Land opportunities", sub = null, tabs = null, embedded = false, adding: addingAsked = false, onAdded = () => {} }) {
  const t = useT(), { version } = useUi(), { signedIn } = useSession(), { actor, query, act } = useActor(), navigate = useNavigate();
  const [f, setF] = useState({ q: "", status: "", landHead: "" }), [addingHere, setAdding] = useState(false), adding = addingHere || addingAsked;
  const { data: fresh, error } = useApi(`/opportunities${query ? `${query}&` : "?"}${new URLSearchParams(Object.entries({ ...f, status: f.status || (statuses ?? []).join(","), project: project ?? "" }).filter(([, v]) => v))}`, version);
  // On the Projects view each land shows its acquisition project's progress.
  const progress = Object.fromEntries((useApi(project === "yes" ? `/projects${query}` : "", version).data?.items ?? []).map(p => [p.id, p]));
  const last = useRef(null), viewKey = `${(statuses ?? []).join(",")}|${project ?? ""}`, [shown, setShown] = useState({ view: viewKey, rows: 100 });
  // The latest 100 are drawn first; more on request. Changing view starts again at 100.
  const rowsShown = shown.view === viewKey ? shown.rows : 100;
  if (fresh) last.current = fresh;
  const data = fresh ?? last.current, loading = !fresh && !!data;
  if (!data) return <Loading error={error} />;
  const c = data.counts, sum = list => list.reduce((n, s) => n + (c[s] ?? 0), 0);
  return <>
    {!embedded && <><Heading title={title} sub={sub ?? "Every piece of land offered or found, from lead to acquisition. Each pricing request belongs to one; its acquisition project starts once it is approved for pursuit."}>
      <button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ Land")}</button>
    </Heading>
    {tabs}
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    <Stats items={[["Being evaluated", sum(["Lead", "Screening", "Pricing", "Field investigation", "Evaluation"]), "Lead to evaluation", "◷"], ["Approved for pursuit", sum(["Approved for pursuit", "Negotiation"]), "Including in negotiation", "✓"], ["Acquired", sum(["Partially acquired", "Acquired"]), "Fully or partly", "■"], ["On hold or closed", sum(["On hold", "Rejected", "Dropped"]), "On hold, rejected, dropped", "▤"]]} /></>}
    {adding && <Card title="New opportunity" className="mb"><OpportunityForm t={t} statuses={data.statuses} priorities={data.priorities} sources={data.sources} query={query} onSaved={o => navigate(`/land/${o.id}${query}`)} onCancel={() => { setAdding(false); onAdded(); }} /></Card>}
    <Card title={loading ? t("Loading…") : `${data.total} ${t(data.total === 1 ? "land" : "lands")}`} className={loading ? "dimmed" : ""} aside={<CsvButton name="opportunities" headers={["ID", "Land", "Village", "Extent (acres)", "Deal type", "Land head", "Manager", "Status", "Priority", "Pricing evaluations", "Latest pricing", "Project"]}
      rows={() => data.items.map(o => [o.id, o.name, o.village, o.extentAcres, o.dealType, o.landHead, o.manager, o.status, o.priority, o.evaluations, o.latestOutcome, o.projectId])} />}>
      <div className="searchrow filters wrap">
        <input value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder={t("Search land, village, land head or manager")} aria-label={t("Search")} />
        <select value={f.status} onChange={e => setF({ ...f, status: e.target.value })} aria-label={t("Status")}><option value="">{t("All statuses")}</option>{data.statuses.map(s => <option key={s} value={s}>{t(s)} ({c[s] ?? 0})</option>)}</select>
        <select value={f.landHead} onChange={e => setF({ ...f, landHead: e.target.value })} aria-label={t("Land head")}><option value="">{t("All land heads")}</option>{data.landHeads.map(s => <option key={s}>{s}</option>)}</select>
      </div>
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Land", "Extent", "Deal", "Land head", "Manager", "Status", ...(project === "yes" ? ["Project", "Steps done", "Overdue", "Project status"] : ["Pricing", "Project"])].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{data.items.slice(0, rowsShown).map(o => <tr key={o.id} className="clickable" onClick={() => navigate(`/land/${o.id}${query}`)}>
          <td><Link to={`/land/${o.id}${query}`} onClick={e => e.stopPropagation()}>{o.name}</Link><small className="block">{o.id}{o.village && ` · ${o.village}`}</small></td>
          <td>{o.extentAcres !== null ? `${o.extentAcres} ac` : ""}</td><td>{o.dealType}</td><td>{o.landHead}</td><td>{o.manager}</td>
          <td><Pill tone={statusTone(o.status)}>{t(o.status)}</Pill></td>
          {project === "yes" ? (() => { const pr = progress[o.projectId]; return <>
            <td><Link to={`/projects/${o.projectId}${query}`} onClick={e => e.stopPropagation()}>{o.projectId}</Link></td>
            <td>{pr ? `${pr.approved} ${t("of")} ${pr.total}` : ""}</td><td>{pr?.overdue ? <Pill tone="red">{`${pr.overdue}`}</Pill> : pr ? "0" : ""}</td><td>{pr && <Pill>{t(pr.status)}</Pill>}</td>
          </>; })() : <>
          <td>{o.evaluations > 0 && <><Pill tone={outcomeTone[o.latestOutcome]}>{t(o.latestOutcome)}</Pill> {psf(o.latestPrice)}{o.evaluations > 1 && <small className="block">{o.evaluations} {t("evaluations")}</small>}</>}</td>
          <td>{o.projectId}</td></>}
        </tr>)}</tbody>
      </table></div>
      {data.items.length > rowsShown && <p><button type="button" className="btn" onClick={() => setShown({ view: viewKey, rows: rowsShown + 100 })}>{t("Show 100 more")}</button> <small className="statfoot">{rowsShown} {t("of")} {data.items.length} {t("shown")}</small></p>}
      {data.total > data.items.length && <p className="statfoot">{t("The latest 500 are listed; search or filter to find the others.")}</p>}
    </Card>
  </>;
}

function OpportunityForm({ o = {}, t, statuses, priorities, sources, query, onSaved, onCancel }) {
  const { toast, changed } = useUi(), { signedIn } = useSession(), { actor } = useActor(), [dups, setDups] = useState([]);
  const submit = async e => {
    e.preventDefault();
    try {
      const saved = await post(`/opportunities${query}`, { ...formValues(e.target), ...(o.id ? { id: o.id } : {}), ...(signedIn ? {} : actor ? { as: actor } : {}) });
      changed(); toast(t(o.id ? "Saved" : "Opportunity recorded")); setDups(saved.duplicates ?? []); onSaved?.(saved);
    } catch (err) { toast(err.message); }
  };
  return <form className="form" onSubmit={submit} key={o.id ?? "new"}>
    {dups.length > 0 && <div className="hint full" role="note"><b>{t("Possible duplicates")}</b><ul>{dups.map(d => <li key={d.id}><Link to={`/land/${d.id}${query}`}>{d.id} {d.name}</Link> · {d.reasons.join(", ")}</li>)}</ul></div>}
    <label>{t("Land")}<span className="need"> *</span><input name="name" required defaultValue={o.name} /></label>
    <label>{t("Status")}<select name="status" defaultValue={o.status ?? "Lead"}>{statuses.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
    <label>{t("Village")}<input name="village" defaultValue={o.village} /></label>
    <label>{t("Taluk")}<input name="taluk" defaultValue={o.taluk} /></label>
    <label>{t("District")}<input name="district" defaultValue={o.district} /></label>
    <label>{t("PIN code")}<input name="pinCode" inputMode="numeric" defaultValue={o.pinCode} /></label>
    <label>{t("Coordinates (latitude, longitude)")}<input name="coordinates" defaultValue={o.coordinates} /></label>
    <label>{t("Total extent (acres)")}<input name="extentAcres" inputMode="decimal" defaultValue={o.extentAcres ?? ""} /></label>
    <label>{t("Road width")}<input name="roadWidth" defaultValue={o.roadWidth} /></label>
    <label>{t("Road access")}<input name="roadAccess" defaultValue={o.roadAccess} placeholder={t("Tar road, mud road…")} /></label>
    <label>{t("Land classification")}<input name="landClassification" defaultValue={o.landClassification} placeholder={t("Agricultural, converted…")} /></label>
    <label>{t("Deal type")}<input name="dealType" defaultValue={o.dealType} placeholder="OR, JD, JV" /></label>
    <label>{t("Source")}<select name="source" defaultValue={o.source ?? "Land head"}>{sources.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
    <label>{t("Land head")}<input name="landHead" defaultValue={o.landHead} /></label>
    <label>{t("Acquisition manager")}<input name="manager" defaultValue={o.manager} /></label>
    <label>{t("Priority")}<select name="priority" defaultValue={o.priority ?? "Medium"}>{priorities.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
    <label>{t("Initial expected price (₹)")}<input name="expectedPrice" inputMode="numeric" defaultValue={o.expectedPrice ?? ""} /></label>
    <label>{t("Date identified")}<input type="date" name="identifiedOn" defaultValue={o.identifiedOn} /></label>
    <label className="full">{t("Initial recommendation")}<input name="recommendation" defaultValue={o.recommendation} /></label>
    <label className="full">{t("Notes")}<textarea name="notes" rows={2} defaultValue={o.notes} /></label>
    <div className="actions full"><button className="btn primary">{t(o.id ? "Save" : "Record the opportunity")}</button>{onCancel && <button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>}</div>
  </form>;
}

export function OpportunityWorkspace() {
  // The section is part of the address (/land/OPP-00001/pricing), so a link or My Work can open it directly.
  const t = useT(), { id, section } = useParams(), { version, changed, toast } = useUi(), { signedIn } = useSession(), { actor, query, act } = useActor();
  const tab = ["overview", "land", "pricing", "visits", "brokers", "history"].includes(section) ? section : "overview";
  const { data, error } = useApi(`/opportunities/${id}${query}`, version);
  if (!data) return <Loading error={error} />;
  const o = data.opportunity ?? data, as = signedIn ? {} : actor ? { as: actor } : {};
  const send = async (path, body, note) => { try { const r = await post(`${path}${query}`, { ...body, ...as }); changed(); toast(t(note)); return r; } catch (e) { toast(e.message); return null; } };
  return <>
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    {tab === "overview" && <Card><OpportunityForm o={o} t={t} statuses={data.statuses} priorities={data.priorities} sources={data.sources} query={query} />
      {!data.project && !data.canMakeProject && <p className="statfoot mt">{t("To approve the land for pursuit, first record its survey numbers on the Parcels tab. The acquisition project can then be started.")}</p>}</Card>}
    {tab === "visits" && <SiteVisits id={o.id} t={t} query={query} as={as} />}
    {tab === "land" && <OpportunityLand id={o.id} t={t} query={query} as={as} version={version} />}
    {tab === "pricing" && <Card title="Pricing evaluations" aside={<Link className="btn" to={`/land/pricing${query}`}>{t("Pricing register")}</Link>}>
      <p className="statfoot">{t("Each time the land is sent to the pricing team. Open one on the pricing desk to change it or issue its land assessment report.")}</p>
      {data.evaluations.map(r => <div className="listrow" key={r.id}><div><b>{r.id} · {r.land}</b><small>{t("Received")} {day(r.receivedOn)}{r.revertOn && ` · ${t("revert")} ${day(r.revertOn)}`}{r.tat !== null && r.tat >= 0 && ` · ${r.tat} ${t("working days")}`}{r.evaluator && ` · ${r.evaluator}`}</small>{r.outcome === "Query" && <small className="warn-text">{t("Query waiting for the land head's answer")}</small>}{r.parcelIds?.length > 0 && <small>{t("Parcels")}: {r.parcelIds.join(", ")}</small>}</div>
        <div className="rowend"><Pill tone={outcomeTone[r.outcome]}>{t(r.outcome)}</Pill>{r.indicative && <Pill tone="amber">{t("Indicative: survey numbers not yet recorded")}</Pill>}{psf(r.price)}<a className="btn" href={`${import.meta.env.BASE_URL}pricing-report/${r.id}${query}`} target="_blank" rel="noopener noreferrer">{t("Report")}</a></div></div>)}
      <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await send("/pricing-desk", { land: o.name, opportunityId: o.id, coordinates: o.coordinates, extentAcres: o.extentAcres ?? "", roadWidth: o.roadWidth, dealType: o.dealType, landHead: o.landHead, ...formValues(e.target) }, "Sent for pricing")) e.target.reset(); }}>
        <label>{t("Request received on")}<input type="date" name="receivedOn" required /></label>
        <label>{t("Proposed product")}<input name="product" placeholder={t("Apartment, villa, plot")} /></label>
        <button className="btn primary">{t("Send for pricing again")}</button>
      </form>
    </Card>}
    {tab === "brokers" && <Card title="Brokers">
      {data.brokers.map(b => <div className="listrow" key={b.id}><div><b>{b.name}</b><small>{[b.firm, b.contact, b.terms].filter(Boolean).join(" · ")}</small><small>{t("Added")} {day(b.addedOn)} · {b.addedBy}</small></div></div>)}
      {!data.brokers.length && <p className="statfoot">{t("No broker recorded.")}</p>}
      <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await send(`/opportunities/${o.id}/brokers`, formValues(e.target), "Broker added")) e.target.reset(); }}>
        <label>{t("Name")}<span className="need"> *</span><input name="name" required /></label><label>{t("Firm")}<input name="firm" /></label>
        <label>{t("Contact")}<input name="contact" /></label><label>{t("Terms")}<input name="terms" placeholder={t("e.g. 1% on registration")} /></label>
        <button className="btn primary">{t("Add the broker")}</button>
      </form>
    </Card>}
    {tab === "history" && <Card title="History">{data.history.map((h, i) => <div className="listrow" key={i}><div><b>{h.action}</b><small>{new Date(h.at).toLocaleString("en-IN")} · {h.actor}{h.detail && ` · ${h.detail}`}</small></div></div>)}</Card>}
  </>;
}
