// The land of a project: parcels, their survey numbers and subdivisions, owners, payments and how they adjoin.
// A parcel's stage, its title, its owners' agreements and its registrations are separate records, shown side by side.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, Pill } from "../../components.jsx";
import { useApi } from "../../api.js";
import { Bar, CsvButton, Drawer, Empty, ExtentInput, LandMap, day, ext, formValues, rupees, useConfirm } from "./kit.jsx";

const legalTone = { Cleared: "green", "Cleared with conditions": "amber", "Not clear": "red", "In review": "blue", "Not started": "grey" };
const techTone = { Feasible: "green", "Feasible with conditions": "amber", "Not feasible": "red", "Not assessed": "grey" };

export function Land({ plan, send, t, unit, query }) {
  const { hash } = useLocation(), [open, setOpen] = useState(null), [adding, setAdding] = useState(false);
  const [q, setQ] = useState(""), [stage, setStage] = useState(""), [showDropped, setShowDropped] = useState(false);
  useEffect(() => { const id = decodeURIComponent(hash.slice(1)); if (plan.parcels.some(p => p.id === id)) setOpen(id); }, [hash]);
  const rows = useMemo(() => plan.parcels.filter(p => (showDropped || p.stage !== "Dropped") && (!stage || p.stage === stage)
    && (!q || `${p.id} ${p.name} ${p.village} ${p.surveys.map(s => s.number).join(" ")} ${p.owners.map(o => o.name).join(" ")}`.toLowerCase().includes(q.toLowerCase()))), [plan.parcels, q, stage, showDropped]);
  const parcel = plan.parcels.find(p => p.id === open), l = plan.land.totals;
  return <>
    {plan.land.duplicates.length > 0 && <Card className="mb apart" title="Survey numbers entered twice">
      {plan.land.duplicates.map((d, i) => <p key={i}><Pill tone="red">Duplicate</Pill> {t("Sy. No.")} <b>{d.survey}</b>{d.village && `, ${d.village}`}: {d.first.parcel}{d.first.project && ` (${d.first.project})`} {t("and")} {d.second.parcel}</p>)}
    </Card>}
    {plan.land.overlaps.length > 0 && <Card className="mb apart" title="Boundaries that overlap">
      {plan.land.overlaps.map(o => <p key={`${o.a}-${o.b}`}><Pill tone="red">Overlap</Pill> {o.names}. {t("Check the survey sketches: the recorded points may be rough, or the same land may be claimed twice.")}</p>)}
    </Card>}
    <Card title="Parcels" aside={<span className="actions">
      <CsvButton name={`${plan.project.id}-parcels`} headers={["Parcel", "Village", "Survey numbers", "Extent (acres)", "Stage", "Deal", "Owners", "Signed %", "Registered %", "Title cleared", "Technical", "Readiness"]}
        rows={() => plan.parcels.map(p => [p.name, p.village, p.surveys.map(x => x.number).join(" "), (p.extent / 43560).toFixed(4), p.stage, p.dealType, p.owners.map(o => o.name).join("; "), p.readiness.commercial, p.readiness.registered, `${p.cleared}/${p.surveys.length}`, p.technical, p.readiness.score])} />
      {plan.can.manage && <button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ Add parcel")}</button>}</span>}>
      <div className="searchrow">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("Search parcel, village, survey number or owner")} aria-label={t("Search parcels")} />
        <select value={stage} onChange={e => setStage(e.target.value)} aria-label={t("Stage")}><option value="">{t("All stages")}</option>{plan.meta.pipeline.map(s => <option key={s} value={s}>{t(s)}</option>)}</select>
        <label className="check"><input type="checkbox" checked={showDropped} onChange={e => setShowDropped(e.target.checked)} /> {t("Show dropped")}</label>
      </div>
      {!plan.parcels.length ? <Empty text="No parcel is recorded yet. Add each parcel being acquired, then its survey numbers and owners." /> :
        <div className="tablewrap"><table className="compact">
          <thead><tr>{["Parcel", "Village", "Extent", "Survey numbers", "Stage", "Deal", "Owners agreed", "Signed", "Registered", "Title cleared", "Technical", "Readiness"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{rows.map(p => <tr key={p.id} id={p.id} className={`clickable ${open === p.id ? "selected" : ""}`} onClick={() => setOpen(p.id)}>
            <td><b>{p.name}</b><small className="block">{p.id}{p.mismatches.length > 0 && " · ⚠ " + t("extents disagree")}</small></td><td>{p.village}</td>
            <td>{ext(p.extent, unit)}{!p.verified && <small className="block">{t("claimed")}</small>}</td><td>{p.surveys.length}</td><td>{t(p.stage)}</td><td>{t(p.dealType)}</td>
            <td>{p.owners.filter(o => o.commercial === "Agreed").length}/{p.owners.length}</td><td>{p.readiness.commercial}%</td><td>{p.readiness.registered}%</td>
            <td><Pill tone={p.cleared === p.surveys.length && p.surveys.length ? "green" : "grey"}>{`${p.cleared}/${p.surveys.length}`}</Pill></td>
            <td><Pill tone={techTone[p.technical]}>{p.technical}</Pill></td>
            <td><span className="readiness"><Bar value={p.readiness.score} total={100} tone={p.readiness.blockedBy.length ? "red" : ""} /> {p.readiness.score}</span></td>
          </tr>)}</tbody>
          <tfoot><tr><th scope="row" colSpan={2}>{t("Total identified")}</th><td>{ext(l.identified, unit)}</td><td colSpan={9}>{t("Usable")} {ext(l.usable, unit)} · {t("registered")} {ext(l.registered, unit)} · {t("title cleared")} {ext(l.cleared, unit)}</td></tr></tfoot>
        </table></div>}
    </Card>
    <Card title="Map" className="mt"><LandMap parcels={plan.parcels} overlaps={plan.land.overlaps} selected={open} onPick={setOpen} /></Card>
    <Card title="Largest owners" className="mt">
      {plan.land.holders.map(h => <div className="countrow" key={h.name}><span>{h.name}</span><Bar value={h.extent} total={l.identified || 1} /><b>{h.share}%</b></div>)}
      {!plan.land.holders.length && <p className="statfoot">{t("No owner is recorded yet.")}</p>}
    </Card>
    {adding && <Drawer title="Add parcel" onClose={() => setAdding(false)}><ParcelForm plan={plan} t={t} unit={unit} onSave={async v => { if (await send("parcels", v, "Parcel added")) setAdding(false); }} /></Drawer>}
    {parcel && <ParcelDrawer key={parcel.id} parcel={parcel} plan={plan} send={send} t={t} unit={unit} query={query} onClose={() => setOpen(null)} />}
  </>;
}

function ParcelForm({ plan, parcel: given = {}, t, unit, onSave }) {
  const can = plan.can.manage, [parcel, setParcel] = useState(given), [form, setForm] = useState(0), others = plan.parcels.filter(p => p.id !== parcel.id && p.stage !== "Dropped");
  // Filled from a property already registered here, so its particulars are not typed twice.
  const fill = id => { const x = plan.meta.properties.find(q => q.id === id); if (x) { setParcel({ ...parcel, propertyId: x.id, name: parcel.name || x.name, village: x.village || parcel.village, taluk: x.taluk || parcel.taluk, district: x.district || parcel.district, location: x.location || parcel.location }); setForm(f => f + 1); } };
  return <form key={form} className="form" onSubmit={e => { e.preventDefault(); const v = formValues(e.target); onSave({ ...v, id: parcel.id, adjoins: others.filter(o => v[`adj-${o.id}`]).map(o => o.id) }); }}>
    <fieldset disabled={!can} className="formset">
      {plan.meta.properties.length > 0 && <label className="full">{t("Registered property (links its title chain, legal registers and documents)")}
        <select name="propertyId" defaultValue={parcel.propertyId ?? ""} onChange={e => fill(e.target.value)}><option value="">{t("Not linked")}</option>{plan.meta.properties.map(x => <option key={x.id} value={x.id}>{x.id} · {x.name}{x.survey && ` · Sy. No. ${x.survey}`}{x.village && ` · ${x.village}`}</option>)}</select></label>}
      <label>{t("Name")}<span className="need"> *</span><input name="name" required defaultValue={parcel.name} maxLength={150} /></label>
      <label>{t("Village")}<input name="village" defaultValue={parcel.village} /></label>
      <label>{t("Taluk")}<input name="taluk" defaultValue={parcel.taluk} /></label>
      <label>{t("District")}<input name="district" defaultValue={parcel.district} /></label>
      <label>{t("Stage")}<select name="stage" defaultValue={parcel.stage ?? "Lead"}>{plan.meta.pipeline.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
      <label>{t("Deal type")}<select name="dealType" defaultValue={parcel.dealType}>{plan.meta.dealTypes.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
      <ExtentInput name="claimed" label="Claimed extent" value={parcel.claimed} unit={unit} />
      <ExtentInput name="verified" label="Verified extent (by survey)" value={parcel.verified} unit={unit} />
      {!parcel.surveys?.length && <ExtentInput name="kharab" label="Kharab (not usable)" value={parcel.kharab} unit={unit} />}
      <label>{t("Location (latitude, longitude)")}<input name="location" defaultValue={parcel.location} placeholder="13.278638, 77.711768" /></label>
      <label>{t("Evaluated on")}<input type="date" name="evaluatedOn" defaultValue={parcel.evaluatedOn} /></label>
      <label>{t("Approved for pursuit on")}<input type="date" name="approvedOn" defaultValue={parcel.approvedOn} /></label>
      <label>{t("Technical feasibility")}<select name="technical" defaultValue={parcel.technical ?? "Not assessed"}>{plan.meta.technicalStates.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
      <label>{t("Technical note")}<input name="technicalNote" defaultValue={parcel.technicalNote} placeholder={t("Conditions or reason")} /></label>
      {["Joint venture", "Joint development"].includes(parcel.dealType) && <><label>{t("Area share")}<input name="areaShare" defaultValue={parcel.areaShare} /></label><label>{t("Revenue share")}<input name="revenueShare" defaultValue={parcel.revenueShare} /></label></>}
      {others.length > 0 && <fieldset className="full checks wide"><legend>{t("Adjoins (touches) these parcels")}</legend>
        {others.map(o => <label key={o.id} className="check"><input type="checkbox" name={`adj-${o.id}`} defaultChecked={parcel.adjoins?.includes(o.id)} /> {o.name}</label>)}</fieldset>}
      <label className="full">{t("Boundary corners, one 'latitude, longitude' a line, walked or read off a map")}<textarea name="boundary" rows={4} defaultValue={(parcel.boundary ?? []).map(q => q.join(", ")).join("\n")} placeholder={"13.278638, 77.711768\n13.279450, 77.712600\n..."} />
        {parcel.boundaryArea > 0 && <small className="statfoot">{t("Area inside the boundary")}: {ext(parcel.boundaryArea, unit)} · {t("not a survey")}</small>}</label>
      <label className="full">{t("Note")}<textarea name="note" rows={2} defaultValue={parcel.note} placeholder={t("A dropped parcel needs the reason here")} /></label>
      {can && <button className="btn primary">{t("Save parcel")}</button>}
    </fieldset>
  </form>;
}

function ParcelDrawer({ parcel: p, plan, send, t, unit, query, onClose }) {
  const [tab, setTab] = useState("surveys"), confirm = useConfirm(), can = plan.can.manage;
  const visits = (plan.visits ?? []).filter(v => v.parcelId === p.id);
  const tabs = [["surveys", `${t("Survey numbers")} (${p.surveys.length})`], ["visits", `${t("Site visits")} (${visits.length})`], ["pricing", t("Pricing")], ["owners", `${t("Owners")} (${p.owners.length})`], ["details", t("Particulars")], ["readiness", t("Readiness")], ["reshape", t("Split or merge")], ["log", t("History")]];
  return <Drawer wide title={p.name} sub={`${p.id} · ${t(p.stage)} · ${ext(p.extent, unit)}${p.mergedInto ? ` · ${t("merged")}` : ""}`} onClose={onClose}>
    {p.mismatches.map((m, i) => <p key={i} className="hint" role="note">⚠ {t(m.kind)}: {ext(m.a, unit)} / {ext(m.b, unit)}</p>)}
    {p.risks.length > 0 && <p>{p.risks.map(r => <Pill key={r.id} tone={r.band === "High" ? "red" : "amber"}>{`${r.id} ${r.title}`}</Pill>)}</p>}
    {p.property && <div className="dims"><div><small>{t("Registered property")}</small><b><Link to={`/properties/${p.property.id}`}>{p.property.id} · {p.property.name}</Link></b></div>
      <div><small>{t("Owner on record")}</small><b>{p.property.owner || "—"}</b></div><div><small>{t("Survey on record")}</small><b>{p.property.survey || "—"}</b></div>
      <div><small>{t("Title chain entries")}</small><b>{p.property.titleEntries}</b></div><div><small>{t("Legal records")}</small><b>{p.property.legalRecords}</b></div><div><small>{t("Documents")}</small><b>{p.property.documents}</b></div></div>}
    <nav className="property-tabs inline subtabs">{tabs.map(([k, label]) => <button key={k} type="button" className={tab === k ? "active" : ""} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>)}</nav>
    {tab === "details" && <ParcelForm plan={plan} parcel={p} t={t} unit={unit} onSave={v => send("parcels", v, "Saved")} />}
    {tab === "surveys" && <Surveys p={p} plan={plan} send={send} t={t} unit={unit} confirm={confirm} />}
    {tab === "owners" && <Owners p={p} plan={plan} send={send} t={t} unit={unit} confirm={confirm} />}
    {tab === "readiness" && <>
      <p className="statfoot">{t("Readiness is counted from the records below; each part can be checked.")}</p>
      <table className="compact"><tbody>{p.readiness.parts.map(x => <tr key={x.label}><td>{t(x.label)}</td><td>{x.points} / {x.weight}</td></tr>)}<tr><th scope="row">{t("Total")}</th><th>{p.readiness.score} / 100</th></tr></tbody></table>
      <h3>{t("Separate dimensions")}</h3>
      <div className="dims">
        <div><small>{t("Title cleared")}</small><b>{p.readiness.legal}%</b></div><div><small>{t("Under signed agreement")}</small><b>{p.readiness.commercial}%</b></div>
        <div><small>{t("Registered")}</small><b>{p.readiness.registered}%</b></div><div><small>{t("Technical")}</small><b>{t(p.readiness.technical)}</b></div>
        <div><small>{t("Tasks done")}</small><b>{p.work.percent === null ? "—" : `${p.work.done}/${p.work.total}`}</b></div>
      </div>
    </>}
    {tab === "reshape" && (can ? <Reshape p={p} plan={plan} send={send} t={t} onClose={onClose} /> : <p className="statfoot">{t("The project manager splits and merges parcels.")}</p>)}
    {tab === "pricing" && <Pricing p={p} plan={plan} send={send} t={t} query={query} />}
    {tab === "visits" && <Visits visits={visits} p={p} plan={plan} send={send} t={t} unit={unit} query={query} />}
    {tab === "log" && <ul className="plainlist">{[...p.history].reverse().map((h, i) => <li key={i}><b>{day(h.at)}</b> · {h.by}: {h.text}</li>)}</ul>}
  </Drawer>;
}

function Surveys({ p, plan, send, t, unit, confirm }) {
  const [edit, setEdit] = useState(null), can = plan.can.manage;
  const save = async (e, s) => {
    e.preventDefault(); const v = formValues(e.target), form = e.target;
    const subdivisions = [...form.querySelectorAll(".subrow")].map(r => ({ id: r.dataset.id, hissa: r.querySelector("[data-k=hissa]").value, extent: r.querySelector("input[type=hidden]").value }));
    const documents = (s?.documents ?? plan.meta.documents.map(name => ({ name }))).filter(d => v[`doc-${d.name}`]).map(d => d.name);
    if (await send(`parcels/${p.id}/surveys`, { ...v, id: s?.id, subdivisions, documents }, s ? "Saved" : "Survey number added")) setEdit(null);
  };
  return <>
    {p.surveys.map(s => <div key={s.id} className="surveycard">
      <div className="stephead"><div><b>{t("Sy. No.")} {s.number}</b> · {ext(s.extent, unit)}{s.kharab > 0 && ` · ${t("kharab")} ${ext(s.kharab, unit)}`} · {s.village}</div><Pill tone={legalTone[s.legal]}>{s.legal}</Pill></div>
      {s.subdivisions.length > 0 && <p className="statfoot">{t("Subdivisions")}: {s.subdivisions.map(x => `${s.number}/${x.hissa} (${ext(x.extent, unit)})`).join(", ")}</p>}
      <p className="statfoot">{t("Documents")}: {s.documents.filter(d => d.received).length}/{s.documents.length} {t("received")}{s.legalNote && ` · ${s.legalNote}`}</p>
      {can && <div className="stepactions"><button type="button" className="btn" onClick={() => setEdit(edit === s.id ? null : s.id)}>{t(edit === s.id ? "Close" : "Edit")}</button>
        <button type="button" className="btn" onClick={() => confirm("Remove this survey number and its due diligence activities?") && send(`parcels/${p.id}/surveys/${s.id}/remove`, {}, "Removed")}>{t("Remove")}</button></div>}
      {edit === s.id && <SurveyForm s={s} plan={plan} t={t} unit={unit} onSubmit={e => save(e, s)} />}
    </div>)}
    {!p.surveys.length && <p className="statfoot">{t("No survey number yet. Each one gets its own record of rights, encumbrance and title opinion.")}</p>}
    {can && (edit === "new" ? <div className="surveycard"><SurveyForm plan={plan} t={t} unit={unit} onSubmit={e => save(e)} /></div>
      : <button type="button" className="btn primary mt" onClick={() => setEdit("new")}>{t("＋ Add survey number")}</button>)}
  </>;
}
function SurveyForm({ s = {}, plan, t, unit, onSubmit }) {
  const [subs, setSubs] = useState(s.subdivisions ?? []);
  const docs = s.documents ?? plan.meta.documents.map(name => ({ name, received: false }));
  return <form className="form editpanel" onSubmit={onSubmit}>
    <label>{t("Survey number")}<span className="need"> *</span><input name="number" required defaultValue={s.number} /></label>
    <label>{t("Village")}<input name="village" defaultValue={s.village} /></label>
    <label>{t("Hobli")}<input name="hobli" defaultValue={s.hobli} /></label>
    <label>{t("Taluk")}<input name="taluk" defaultValue={s.taluk} /></label>
    <ExtentInput name="extent" label="Extent" required value={s.extent} unit={unit} />
    <ExtentInput name="kharab" label="Kharab (not usable)" value={s.kharab} unit={unit} />
    <fieldset className="full checks wide"><legend>{t("Subdivisions (hissa)")}</legend>
      {subs.map((x, i) => <div key={x.id ?? i} className="subrow" data-id={x.id ?? ""}>
        <label>{t("Hissa")}<input data-k="hissa" defaultValue={x.hissa} placeholder="2A" /></label>
        <ExtentInput label="Extent" value={x.extent} unit={unit} name={`sub-${i}`} />
        <button type="button" className="btn" onClick={() => setSubs(subs.filter((_, j) => j !== i))}>{t("Remove")}</button>
      </div>)}
      <button type="button" className="btn" onClick={() => setSubs([...subs, { hissa: "", extent: 0 }])}>{t("＋ Add subdivision")}</button>
    </fieldset>
    <fieldset className="full checks wide"><legend>{t("Documents received")}</legend>
      {docs.map(d => <label key={d.name} className="check"><input type="checkbox" name={`doc-${d.name}`} defaultChecked={d.received} /> {t(d.name)}</label>)}</fieldset>
    <label>{t("Title (legal opinion)")}<select name="legal" defaultValue={s.legal ?? "Not started"}>{plan.meta.legalStates.map(x => <option key={x} value={x}>{t(x)}</option>)}</select></label>
    <label className="full">{t("Legal note: conditions or defects")}<textarea name="legalNote" rows={2} defaultValue={s.legalNote} /></label>
    <button className="btn primary">{t("Save survey number")}</button>
  </form>;
}

function Owners({ p, plan, send, t, unit, confirm }) {
  const [edit, setEdit] = useState(null), can = plan.can.manage && plan.can.money;
  const save = async (e, o) => {
    e.preventDefault(); const v = formValues(e.target);
    const payments = [...e.target.querySelectorAll(".payrow")].map(r => Object.fromEntries([...r.querySelectorAll("[data-k]")].map(x => [x.dataset.k, x.value])));
    if (await send(`parcels/${p.id}/owners`, { ...v, id: o?.id, payments }, o ? "Saved" : "Owner added")) setEdit(null);
  };
  return <>
    {p.owners.some(o => o.restricted) && <p className="hint" role="note">{t("Prices, payments and contact details are shown only to the project manager and finance roles.")}</p>}
    <div className="tablewrap"><table className="compact">
      <thead><tr>{["Owner", "Extent", "Share", "Commercial", "Agreement signed", "Registered", ...(p.owners.some(o => o.restricted) ? [] : ["Agreement", "Paid", "Outstanding"]), ""].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
      <tbody>{p.owners.map(o => <tr key={o.id}>
        <td><b>{o.name}</b>{o.contact && <small className="block">{o.contact}</small>}</td><td>{ext(o.extent, unit)}</td><td>{o.share ?? "—"}%</td><td>{t(o.commercial)}</td><td>{day(o.agreementOn)}</td><td>{day(o.registeredOn)}{o.registrationNo && <small className="block">{o.registrationNo}</small>}</td>
        {!o.restricted && <><td>{rupees(o.agreement)}</td><td>{rupees(o.paid)}</td><td>{rupees(o.outstanding)}</td></>}
        <td>{can && <button type="button" className="btn" onClick={() => setEdit(edit === o.id ? null : o.id)}>{t(edit === o.id ? "Close" : "Edit")}</button>}</td>
      </tr>)}</tbody>
    </table></div>
    {p.owners.map(o => edit === o.id && <div key={o.id}><OwnerForm o={o} t={t} unit={unit} plan={plan} onSubmit={e => save(e, o)} />
      <button type="button" className="btn mt" onClick={() => confirm("Remove this owner from the parcel?") && send(`parcels/${p.id}/owners/${o.id}/remove`, {}, "Removed")}>{t("Remove owner")}</button></div>)}
    {can && (edit === "new" ? <OwnerForm t={t} unit={unit} plan={plan} onSubmit={e => save(e)} /> : <button type="button" className="btn primary mt" onClick={() => setEdit("new")}>{t("＋ Add owner")}</button>)}
  </>;
}
function OwnerForm({ o = {}, plan, t, unit, onSubmit }) {
  const [pays, setPays] = useState(o.payments ?? []);
  return <form className="form editpanel" onSubmit={onSubmit}>
    <label>{t("Owner")}<span className="need"> *</span><input name="name" required defaultValue={o.name} /></label>
    <label>{t("Contact")}<input name="contact" defaultValue={o.contact} /></label>
    <ExtentInput name="extent" label="Extent held" required value={o.extent} unit={unit} />
    <label>{t("Commercial status")}<select name="commercial" defaultValue={o.commercial ?? "Not approached"}>{plan.meta.commercialStates.map(x => <option key={x} value={x}>{t(x)}</option>)}</select></label>
    {[["asking", "Asking price"], ["negotiated", "Negotiated price"], ["approved", "Approved price"], ["agreement", "Agreement amount"], ["advance", "Advance"]].map(([k, label]) =>
      <label key={k}>{t(label)} (₹)<input name={k} inputMode="numeric" defaultValue={o[k] || ""} /></label>)}
    <label>{t("Agreement signed on")}<input type="date" name="agreementOn" defaultValue={o.agreementOn} /></label>
    <label>{t("Registered on")}<input type="date" name="registeredOn" defaultValue={o.registeredOn} /></label>
    <label>{t("Registration document number")}<input name="registrationNo" defaultValue={o.registrationNo} /></label>
    <fieldset className="full checks wide"><legend>{t("Payment milestones")}</legend>
      {pays.map((x, i) => <div key={x.id ?? i} className="payrow">
        <input type="hidden" data-k="id" defaultValue={x.id ?? ""} />
        <label>{t("Milestone")}<input data-k="label" defaultValue={x.label} /></label><label>{t("Amount (₹)")}<input data-k="amount" inputMode="numeric" defaultValue={x.amount || ""} /></label>
        <label>{t("Due")}<input type="date" data-k="dueOn" defaultValue={x.dueOn} /></label><label>{t("Paid on")}<input type="date" data-k="paidOn" defaultValue={x.paidOn} /></label>
        <button type="button" className="btn" onClick={() => setPays(pays.filter((_, j) => j !== i))}>{t("Remove")}</button>
      </div>)}
      <button type="button" className="btn" onClick={() => setPays([...pays, { label: "", amount: "", dueOn: "", paidOn: "" }])}>{t("＋ Add payment")}</button>
    </fieldset>
    <label className="full">{t("Note")}<textarea name="note" rows={2} defaultValue={o.note} /></label>
    <button className="btn primary">{t("Save owner")}</button>
  </form>;
}

function Reshape({ p, plan, send, t, onClose }) {
  const others = plan.parcels.filter(x => x.id !== p.id && x.stage !== "Dropped");
  return <div className="grid two">
    <form className="form" onSubmit={async e => { e.preventDefault(); const v = formValues(e.target); const ids = p.surveys.filter(s => v[`s-${s.id}`]).map(s => s.id); if (await send(`parcels/${p.id}/split`, { name: v.name, surveyIds: ids }, "Parcel split")) onClose(); }}>
      <h3 className="full">{t("Split off some survey numbers")}</h3>
      <label className="full">{t("Name of the new parcel")}<input name="name" required /></label>
      <fieldset className="full checks">{p.surveys.map(s => <label key={s.id} className="check"><input type="checkbox" name={`s-${s.id}`} /> {s.number}</label>)}</fieldset>
      <button className="btn" disabled={p.surveys.length < 2}>{t("Split")}</button>
    </form>
    <form className="form" onSubmit={async e => { e.preventDefault(); if (await send(`parcels/${p.id}/merge`, { into: new FormData(e.target).get("into") }, "Parcels merged")) onClose(); }}>
      <h3 className="full">{t("Merge this parcel into another")}</h3>
      <label className="full">{t("Merge into")}<select name="into" required><option value="">{t("Choose…")}</option>{others.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
      <p className="statfoot full">{t("This parcel stays in the record as merged, with its history; its survey numbers, owners, risks and work move.")}</p>
      <button className="btn" disabled={!others.length}>{t("Merge")}</button>
    </form>
  </div>;
}

// Visits made with the field app, newest first: where the check-in was, how complete the visit is, what was seen,
// and its photos. A walked boundary can be taken as the parcel's boundary by the project manager.
function Visits({ visits, p, plan, send, t, unit, query }) {
  const src = id => `${import.meta.env.BASE_URL}api/projects/${plan.project.id}/plan/photos/${id}${query ?? ""}`;
  if (!visits.length) return <p className="statfoot">{t("No site visit yet. The owner of the site inspection records it with the field app")} (<a href={`${import.meta.env.BASE_URL}field`}>{t("open the field app")}</a>).</p>;
  return visits.map(v => <div key={v.id} className="surveycard">
    <div className="stephead"><div><b>{day(v.checkIn.at.slice(0, 10))}</b> · {v.by} · {v.activity}</div><Pill tone={v.completeness.score >= 80 ? "green" : v.completeness.score >= 50 ? "amber" : "red"}>{`${v.completeness.score}%`}</Pill></div>
    <p className="statfoot">{t("Checked in")} {new Date(v.checkIn.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} ±{v.checkIn.accuracy ?? "?"} m
      {v.checkIn.distance !== null && ` · ${v.checkIn.distance} m ${t("from the parcel")}`}{v.checkIn.outside && <> · <Pill tone="red">Outside the site</Pill> {v.checkIn.reason}</>}
      {v.checkOut ? ` · ${t("out")} ${new Date(v.checkOut.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` : ` · ${t("not checked out")}`}</p>
    <p className="statfoot">{t("Road")} {v.form.roadWidth ?? "—"} m · {t(v.form.access || "access not recorded")}{v.form.hazards.length > 0 && <> · {t("Hazards")}: <b>{v.form.hazards.map(t).join(", ")}</b></>}</p>
    {v.form.observations && <p>{v.form.observations}</p>}
    {v.completeness.missing.length > 0 && <p className="statfoot">{t("Missing")}: {v.completeness.missing.map(t).join(", ")}</p>}
    <div className="fa-thumbs visitthumbs">{v.photos.map(ph => ph.uploaded ? <a key={ph.id} href={src(ph.id)} target="_blank" rel="noopener noreferrer" title={`${ph.label} · ${ph.position ? ph.position.join(", ") : t("no position")} · ${ph.heading ?? "?"}°`}><img src={src(ph.id)} alt={ph.label} loading="lazy" /><small>{t(ph.label)}</small></a>
      : <span key={ph.id} className="pending">{t(ph.label)}<small>{t("not received yet")}</small></span>)}</div>
    {v.boundary.length >= 3 && <p className="statfoot">{t("Boundary walked")}: {v.boundary.length} {t("corners")}, {ext(v.boundaryArea, unit)}
      {plan.can.manage && <> <button type="button" className="btn" onClick={() => send("parcels", { id: p.id, boundary: v.boundary.map(q => q.join(", ")).join("\n") }, "Boundary taken from the visit")}>{t("Use as the parcel's boundary")}</button></>}</p>}
  </div>);
}

// The recommended first-year base price for each product on this parcel, with every revision kept, and the
// comparable projects it can be judged against: those within 15 km, or of the project's micro-market.
const psf = v => (v ? `₹${Math.round(v).toLocaleString("en-IN")}` : "—");
function Pricing({ p, plan, send, t, query }) {
  const pin = p.location || (p.boundary?.length ? `${p.boundary.reduce((s, q) => s + q[0], 0) / p.boundary.length},${p.boundary.reduce((s, q) => s + q[1], 0) / p.boundary.length}` : "");
  const market = plan.charter.microMarket, sep = query ? "&" : "?";
  const near = useApi(pin ? `/competitors${query ?? ""}${sep}near=${encodeURIComponent(pin)}&radius=15` : ""), same = useApi(market ? `/competitors${query ?? ""}${sep}market=${encodeURIComponent(market)}` : "");
  // Those within 15 km first, then the rest of the micro-market (many have no location yet, such as imported ones).
  const nearItems = near.data?.items ?? [], comps = [...nearItems, ...(same.data?.items ?? []).filter(c => !nearItems.some(x => x.id === c.id))], [picked, setPicked] = useState([]);
  const history = [...(p.pricing ?? [])].reverse(), latest = [...new Map((p.pricing ?? []).map(x => [x.product, x])).values()];
  return <>
    <div className="dims">{latest.map(x => <div key={x.product}><small>{t(x.product)}</small><b>{psf(x.price)}</b><small>{day(x.on)} · {x.by}</small></div>)}{!latest.length && <p className="statfoot">{t("No price recommended yet.")}</p>}</div>
    <form className="form editpanel mt" onSubmit={async e => { e.preventDefault(); const v = formValues(e.target); if (await send(`parcels/${p.id}/pricing`, { ...v, competitors: picked }, "Price recorded")) { e.target.reset(); setPicked([]); } }}>
      <label>{t("Product")}<select name="product">{["Apartment", "Villa", "Row villa", "Plot", "Commercial"].map(x => <option key={x} value={x}>{t(x)}</option>)}</select></label>
      <label>{t("First-year base price (₹/sq ft)")}<input name="price" inputMode="numeric" required /></label>
      <label className="full">{t("Basis")}<textarea name="basis" rows={2} required placeholder={t("For example: villas within 10 km sell at ₹9,100 to ₹12,600 all-in; this site is on an 80 ft road")} /></label>
      <p className="statfoot full">{t("Tick the comparable projects used below; they are kept with the price.")} {picked.length > 0 && `${picked.length} ${t("chosen")}`}</p>
      <button className="btn primary">{t("Record the price")}</button>
    </form>
    <h3>{t("Comparable projects")}{pin && ` · ${t("within 15 km")}`}{market && ` · ${market}`}</h3>
    {(pin || market) && comps.length > 0 && <p><a className="btn" download href={`${import.meta.env.BASE_URL}api/competitors/report.xlsx${query ? `${query}&` : "?"}${new URLSearchParams(pin ? { near: pin, radius: "15" } : { market })}`}>{t("Competition report (Excel)")}</a> <small className="statfoot">{pin ? t("Projects within 15 km, with their distance from this parcel.") : t("Projects of the micro-market.")}</small></p>}
    {!pin && !market && <p className="statfoot">{t("Set the parcel's location, or the micro-market in the charter, to see comparable projects.")}</p>}
    {comps.length > 0 && <div className="tablewrap"><table className="compact">
      <thead><tr>{["", "Project", "Product", "Distance", "Latest survey", "Sold", "Negotiated", "All-in ₹/sq ft"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
      <tbody>{comps.slice(0, 40).map(c => <tr key={c.id}><td><input type="checkbox" aria-label={c.name} checked={picked.includes(c.id)} onChange={e => setPicked(e.target.checked ? [...picked, c.id] : picked.filter(x => x !== c.id))} /></td>
        <td><b>{c.name}</b><small className="block">{c.developer}</small></td><td>{t(c.type)}</td><td>{c.distanceKm === null ? "—" : `${c.distanceKm} km`}</td><td>{c.latest ? day(c.latest.on) : "—"}</td>
        <td>{c.latest?.soldPercent ?? "—"}{c.latest?.soldPercent !== null && c.latest?.soldPercent !== undefined && "%"}</td><td>{psf(c.latest?.negotiatedPrice)}</td><td><b>{psf(c.latest?.allInPerSqft)}</b></td></tr>)}</tbody>
    </table></div>}
    {(near.data || same.data) && !comps.length && <p className="statfoot">{t("No competitor recorded nearby yet.")}</p>}
    <h3>{t("History")}</h3>
    {history.map(x => <div className="listrow" key={x.id}><div>{t(x.product)} · <b>{psf(x.price)}</b><small>{day(x.on)} · {x.by}{x.revises && ` · ${t("revision")}`} · {x.basis}{x.competitors?.length > 0 && ` · ${x.competitors.length} ${t("comparables")}`}</small></div></div>)}
    {!history.length && <p className="statfoot">{t("Nothing recorded.")}</p>}
  </>;
}
