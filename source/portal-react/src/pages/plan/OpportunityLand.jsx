// The land of an opportunity: its parcels, survey numbers (with subdivision) and owners with their shares, put together
// (acquired against pending acres, owners, contiguity). A parcel that is in the project's plan is changed there.
import { useState } from "react";
import { Link } from "react-router-dom";
import { post, useApi } from "../../api.js";
import { Card, Loading, Pill, useUi } from "../../components.jsx";
import { ExtentInput, ext, formValues } from "./kit.jsx";

const UNIT = "acre-gunta";

export function OpportunityLand({ id, t, query, as, version }) {
  const { changed, toast } = useUi(), [tick, setTick] = useState(0), { data, error } = useApi(`/opportunities/${id}/land${query}`, version + tick);
  const [open, setOpen] = useState(null), [adding, setAdding] = useState(false), [pending, setPending] = useState(null);
  if (!data) return <Loading error={error} />;
  const s = data.summary;
  // A duplicate is refused unless a person says why it is not one; the reason is kept with the parcel's history.
  const send = async (path, body, note) => {
    try { const r = await post(`${path}${query}`, { ...body, ...as }); changed(); setTick(n => n + 1); toast(t(note)); setPending(null); return r; }
    catch (e) { if (/may already be recorded/.test(e.message)) setPending({ path, body, note, message: e.message }); else toast(e.message); return null; }
  };
  return <>
    <div className="dims mb">
      <div><small>{t("Total extent")}</small><b>{ext(s.total, UNIT)}</b></div>
      <div><small>{t("Acquired")}</small><b>{ext(s.acquired, UNIT)}</b></div>
      <div><small>{t("Pending")}</small><b>{ext(s.pending, UNIT)}</b></div>
      <div><small>{t("On hold")}</small><b>{ext(s.onHold, UNIT)}</b></div>
      <div><small>{t("Largest contiguous")}</small><b>{ext(s.largestContiguous, UNIT)}</b></div>
      <div><small>{t("Owners")}</small><b>{s.ownerCount}</b><small>{s.fragmentation} {t("per 10 acres")}</small></div>
    </div>
    {(s.surveysWithoutOwners > 0 || s.surveysOwnersShort > 0 || s.overlaps.length > 0) && <div className="hint mb" role="note"><b>{t("To check")}</b><ul>
      {s.surveysWithoutOwners > 0 && <li>{s.surveysWithoutOwners} {t("survey numbers have no owner recorded")}</li>}
      {s.surveysOwnersShort > 0 && <li>{s.surveysOwnersShort} {t("survey numbers have owners for less than their extent")}</li>}
      {s.overlaps.map(o => <li key={`${o.a}-${o.b}`}>{t("Boundaries overlap")}: {o.names}</li>)}
    </ul></div>}
    {pending && <div className="hint mb" role="alert"><b>{pending.message}</b>
      <form className="form" onSubmit={e => { e.preventDefault(); send(pending.path, { ...pending.body, allowDuplicate: true, reason: formValues(e.target).reason }, pending.note); }}>
        <label className="full">{t("If it is not a duplicate, say why (kept in the history)")}<input name="reason" required /></label>
        <div className="actions full"><button className="btn primary">{t("Record anyway")}</button><button type="button" className="btn" onClick={() => setPending(null)}>{t("Cancel")}</button></div>
      </form></div>}
    <Card title={`${data.parcels.length} ${t("parcels")}`} aside={<button type="button" className="btn primary" onClick={() => setAdding(!adding)}>{t("＋ Parcel")}</button>}>
      {adding && <ParcelForm t={t} statuses={data.statuses} others={data.parcels} onSave={async body => { if (await send(`/opportunities/${id}/parcels`, body, "Parcel recorded")) setAdding(false); }} />}
      <div className="tablewrap"><table className="compact">
        <thead><tr>{["Parcel", "Village", "Extent", "Survey numbers", "Owners", "Status", ""].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{data.parcels.map(p => <tr key={p.id} className="clickable" onClick={() => setOpen(open === p.id ? null : p.id)}>
          <td><b>{p.name}</b><small className="block">{p.id}{p.duplicates.length > 0 && <> · <span className="warn-text">{t("possible duplicate")}</span></>}</small></td>
          <td>{p.village}</td><td>{ext(p.claimed, UNIT)}</td><td>{p.surveys.map(sv => `${sv.number}${sv.subdivision ? `/${sv.subdivision}` : ""}`).join(", ")}</td>
          <td>{p.surveys.reduce((n, sv) => n + sv.owners.length, 0) + p.owners.length}</td>
          <td><Pill tone={["Registered", "Legally cleared"].includes(p.status) ? "green" : p.status === "On hold" ? "amber" : p.status === "Dropped" ? "grey" : "blue"}>{t(p.status)}</Pill></td>
          <td>{p.managedIn && <Link to={`/projects/${p.managedIn}/plan/land${query}`} onClick={e => e.stopPropagation()}>{t("In project")} {p.managedIn}</Link>}</td>
        </tr>)}</tbody>
      </table></div>
      {!data.parcels.length && <p className="statfoot">{t("No parcel yet. Add the parcels of this land, with their survey numbers and owners.")}</p>}
    </Card>
    {open && (() => { const p = data.parcels.find(x => x.id === open); return p && <ParcelDetail p={p} t={t} data={data} send={send} query={query} />; })()}
    {s.owners.length > 0 && <Card title="Owner-wise extent" className="mt"><div className="tablewrap"><table className="compact"><thead><tr><th scope="col">{t("Owner")}</th><th scope="col">{t("Extent")}</th><th scope="col">{t("Survey numbers")}</th></tr></thead>
      <tbody>{s.owners.map(o => <tr key={o.ownerId || o.name}><td>{o.name}</td><td>{ext(o.extent, UNIT)}</td><td>{o.surveys.join(", ")}</td></tr>)}</tbody></table></div></Card>}
  </>;
}

function ParcelForm({ p = {}, t, statuses, others, onSave }) {
  return <form className="form mb" onSubmit={e => { e.preventDefault(); const v = formValues(e.target); onSave({ ...v, ...(p.id ? { id: p.id } : {}), adjoins: others.filter(o => v[`adj-${o.id}`]).map(o => o.id) }); }}>
    <label>{t("Parcel name")}<span className="need"> *</span><input name="name" required defaultValue={p.name} /></label>
    <label>{t("Status")}<select name="status" defaultValue={p.status ?? "Lead"}>{statuses.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
    <label>{t("Village")}<input name="village" defaultValue={p.village} /></label><label>{t("Hobli")}<input name="hobli" defaultValue={p.hobli} /></label>
    <label>{t("Taluk")}<input name="taluk" defaultValue={p.taluk} /></label><label>{t("District")}<input name="district" defaultValue={p.district} /></label>
    <ExtentInput name="claimed" label="Extent" value={p.claimed} unit={UNIT} />
    <ExtentInput name="kharab" label="Kharab (not usable)" value={p.kharab} unit={UNIT} />
    <label>{t("Coordinates (latitude, longitude)")}<input name="coordinates" defaultValue={p.coordinates} /></label>
    {others.filter(o => o.id !== p.id).length > 0 && <fieldset className="full checks"><legend>{t("Adjoins")}</legend>{others.filter(o => o.id !== p.id).map(o => <label key={o.id} className="check"><input type="checkbox" name={`adj-${o.id}`} defaultChecked={(p.adjoins ?? []).includes(o.id)} /> {o.name}</label>)}</fieldset>}
    <label className="full">{t("Note")}<input name="note" defaultValue={p.note} /></label>
    <button className="btn primary">{t(p.id ? "Save the parcel" : "Record the parcel")}</button>
  </form>;
}

function ParcelDetail({ p, t, data, send, query = "" }) {
  const link = path => `${path}${query ? (path.includes("?") ? `&${query.slice(1)}` : query) : ""}`;
  const locked = !!p.managedIn;
  return <Card title={`${p.name} · ${p.id}`} className="mt">
    {locked && <p className="statfoot">{t("This parcel is in the project's plan: it is changed there, and its status here comes from the plan.")}</p>}
    {p.duplicates.length > 0 && <div className="hint" role="note"><b>{t("Possible duplicates")}</b><ul>{p.duplicates.map((d, i) => <li key={i}>{d.parcel} ({d.parcelId}, {d.opportunityId}): {d.reason}</li>)}</ul></div>}
    {!locked && <details><summary>{t("Change the parcel")}</summary><ParcelForm p={p} t={t} statuses={data.statuses} others={data.parcels} onSave={body => send(`/opportunities/${p.opportunityId}/parcels`, body, "Saved")} /></details>}
    <h4>{t("Survey numbers")}</h4>
    {p.surveys.map(sv => <div className="listrow" key={sv.id}><div><b>{sv.number}{sv.subdivision && `/${sv.subdivision}`}</b> · {ext(sv.extent, UNIT)} · {t(sv.legal)}
      <small>{sv.owners.length ? sv.owners.map(o => `${o.name}${o.share ? ` (${o.share})` : ""} ${ext(o.extent, UNIT)}`).join(" · ") : t("No owner recorded")}</small></div></div>)}
    {!locked && <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await send(`/land-parcels/${p.id}/surveys`, formValues(e.target), "Survey number added")) e.target.reset(); }}>
      <label>{t("Survey number")}<input name="number" required /></label><label>{t("Subdivision (hissa)")}<input name="subdivision" /></label>
      <ExtentInput name="extent" label="Extent" unit={UNIT} /><label>{t("Legal status")}<select name="legal">{data.legalStates.map(l => <option key={l} value={l}>{t(l)}</option>)}</select></label>
      <button className="btn">{t("Add the survey number")}</button></form>}
    <h4>{t("Owners")}</h4>
    {p.owners.map(o => <div className="listrow" key={o.ownerId}><div><b>{o.name}</b><small>{t("Of the parcel (survey number not known)")} · {ext(o.extent, UNIT)}</small></div></div>)}
    {!locked && <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await send(`/land-parcels/${p.id}/owners`, formValues(e.target), "Owner added")) e.target.reset(); }}>
      <label>{t("Owner")}<input name="name" list="land-owners" required /></label><datalist id="land-owners">{data.owners.map(o => <option key={o.id} value={o.name} />)}</datalist>
      <label>{t("Son, daughter or wife of")}<input name="relation" /></label>
      <label>{t("Survey number")}<select name="surveyId"><option value="">{t("Not known (of the parcel)")}</option>{p.surveys.map(sv => <option key={sv.id} value={sv.id}>{sv.number}{sv.subdivision && `/${sv.subdivision}`}</option>)}</select></label>
      <label>{t("Share")}<input name="share" placeholder="1/2" /></label><ExtentInput name="extent" label="Owner's extent" unit={UNIT} />
      <button className="btn">{t("Add the owner")}</button></form>}
    {/* The pricing requests that named this parcel (chosen on the request, on the pricing desk). */}
    <h4>{t("Pricing")}</h4>
    {(p.pricing ?? []).map(r => <div className="listrow" key={r.id}><div><Link to={link(`/pricing?request=${encodeURIComponent(r.id)}`)}><b>{r.id}</b></Link><small>{[t(r.outcome), r.recommendation, r.price ? `₹${Math.round(r.price).toLocaleString("en-IN")}` : "", r.revertOn && `${t("revert")} ${r.revertOn}`].filter(Boolean).join(" · ")}</small></div></div>)}
    {!(p.pricing ?? []).length && <p className="statfoot">{t("No pricing request names this parcel yet. Name it on the request, on the pricing desk.")}</p>}
    {!locked && <details className="mt"><summary>{t("Move to another opportunity")}</summary><form className="form" onSubmit={e => { e.preventDefault(); send(`/land-parcels/${p.id}/move`, formValues(e.target), "Moved"); }}>
      <label>{t("Opportunity ID")}<input name="opportunityId" placeholder="OPP-00012" required /></label><label>{t("Why")}<input name="reason" /></label><button className="btn">{t("Move")}</button></form></details>}
    <h4>{t("History")}</h4>{p.history.map((h, i) => <div className="listrow" key={i}><div><b>{h.action}</b><small>{new Date(h.at).toLocaleString("en-IN")} · {h.actor}{h.detail && ` · ${h.detail}`}</small></div></div>)}
  </Card>;
}
