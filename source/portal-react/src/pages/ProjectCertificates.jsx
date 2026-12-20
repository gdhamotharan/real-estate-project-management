// The Encumbrance Certificates of a project: uploaded once, read for every property in it. What they say together:
// the place, the years covered and missed, the plots and shares found (registered by sub-division), and the people.
// The ideas of coverage and of the property tree are PropDesk's.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { post, upload, useApi } from "../api.js";
import { Card, Loading, Pill, useUi } from "../components.jsx";
import { shownDay, shownWhen } from "../dates.js";
import { useT } from "../i18n/index.jsx";
import DeedPeople from "./DeedPeople.jsx";
import DeedHistory from "./DeedHistory.jsx";

const size = n => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

function Files({ data, path, onUploaded }) {
  const t = useT(), { toast } = useUi(), picker = useRef(null), [busy, setBusy] = useState(""), [refused, setRefused] = useState([]);
  // Several certificates are chosen at once; each is sent on its own, and one that is refused does not stop the rest.
  const send = async chosen => {
    // The same file chosen twice is sent once.
    const files = [...new Map([...chosen].map(f => [`${f.name}|${f.size}|${f.lastModified}`, f])).values()];
    const no = []; let had = 0;
    for (const [i, file] of files.entries()) {
      setBusy(`${i + 1} / ${files.length}`);
      const form = new FormData(); form.append("file", file);
      // One already uploaded for this project is simply there: its entries are counted once either way.
      try { await upload(path, form); } catch (e) { if (/already uploaded/.test(e.message)) had++; else no.push(`${file.name}: ${t(e.message)}`); }
    }
    setBusy(""); setRefused(no); onUploaded();
    const done = files.length - no.length - had;
    toast([done && `${done} ${t("uploaded")}`, had && `${had} ${t("already there")}`, no.length && `${no.length} ${t("not taken")}`].filter(Boolean).join(", "));
    if (picker.current) picker.current.value = "";
  };
  const [over, setOver] = useState(false);
  const drop = e => { e.preventDefault(); setOver(false); const files = [...e.dataTransfer.files].filter(f => /\.pdf$/i.test(f.name)); if (data.mayUpload && !busy && files.length) send(files); };
  return (
    <div className={data.mayUpload ? `dropzone plain ${over ? "over" : ""}` : ""} onDragOver={e => { if (data.mayUpload) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)} onDrop={drop}>
    <Card className="mb" title="Certificates of this project" aside={data.mayUpload && <>
      <input ref={picker} type="file" accept=".pdf" multiple hidden aria-label={t("Certificate files")} onChange={e => e.target.files.length && send(e.target.files)} />
      <button type="button" className="btn primary" disabled={!!busy} onClick={() => picker.current.click()}>{busy ? `${t("Uploading")} ${busy}…` : t("＋ Upload certificates")}</button>
    </>}>
      {data.mayUpload && <p className="droptext">{t(over ? "Drop the PDF files to upload them" : "Drag the certificate PDFs onto this box, or use the button. Several can be chosen together.")}</p>}
      <p className="statfoot">{t("Upload the Encumbrance Certificate PDFs from TNREGINET here once, several at a time. Every property of the project is read from them. A certificate uploaded on a property is counted too.")}</p>
      {data.files.some(f => f.missing) && <p className="error" role="alert">{t("The stored file of a certificate is missing on the server, so it cannot be read. Upload it again, or restore the documents folder from a backup.")}</p>}
      {refused.length > 0 && <div className="error" role="alert">{refused.map(r => <div key={r}>{r}</div>)}</div>}
      {!data.files.length && <p className="hint" role="note">{t("No certificate yet. Upload the certificates of the survey numbers this project is about.")}</p>}
      {data.files.length > 0 && <div className="tablewrap"><table>
        <thead><tr>{["Certificate", "Survey number", "Period searched", "Entries", "Uploaded", "Checked"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{data.files.map(f => <tr key={f.id}>
          <td><a href={`${import.meta.env.BASE_URL}api${path}/${f.id}/download`} download><b>{f.name}</b></a><small className="block statfoot">{f.fileName} · {size(f.size)}{f.property && <> · {t("on the property")} <Link to={`/properties/${f.propertyId}/documents`}>{f.property}</Link></>}</small></td>
          <td>{f.read ? f.survey : "—"}<small className="block statfoot">{f.sro}</small></td>
          <td>{f.read ? f.period : f.missing ? <Pill tone="red">File missing on the server</Pill> : <Pill tone="amber">Could not be read</Pill>}</td>
          <td>{f.read ? f.entries : "—"}</td>
          <td>{f.uploadedBy}<small className="block statfoot">{shownWhen(f.uploadedAt)}</small></td>
          <td className="nowrap"><Pill>{f.status}</Pill>{f.checkedBy && <small className="block statfoot">{t("Checked by")} {f.checkedBy}</small>}
            {f.mayVerify && <> <button type="button" className="btn" onClick={async () => { try { await post(`${path}/${f.id}/verify`, {}); onUploaded(); } catch (e) { toast(e.message); } }}>{t("Verify")}</button></>}</td>
        </tr>)}</tbody>
      </table></div>}
    </Card>
    </div>
  );
}

function Summary({ data }) {
  const t = useT(), gaps = data.coverage.reduce((n, c) => n + c.gaps.length, 0);
  if (!data.files.length) return null;
  return <div className="grid two">
    <Card title="What the certificates say">
      {data.facts.map(f => <div className="listrow" key={f.name}>
        <span><b>{t(f.name)}</b><br />{f.value}{f.others.length > 0 && <small className="block statfoot">{t("Others say")}: {f.others.join(", ")}</small>}</span>
        <span className="statfoot">{t("stated by")} {f.certificates} / {f.of}</span>
      </div>)}
    </Card>
    <Card title="Years covered" aside={<Pill tone={gaps ? "red" : "green"}>{gaps ? `${gaps} ${t(gaps === 1 ? "gap" : "gaps")}` : "No gap"}</Pill>}>
      <p className="statfoot">{t("A title is searched for 30 years, up to today. A period no certificate covers must be downloaded and uploaded.")}</p>
      {data.coverage.map(c => <div className="listrow" key={c.survey}>
        <span><b>{t("Survey")} {c.survey}</b><br /><small>{shownDay(c.from)} → {shownDay(c.to)} · {c.certificates} {t(c.certificates === 1 ? "certificate" : "certificates")}</small>
          {c.gaps.map(g => <small className="block error" key={g.from}>{t("Missing")}: {shownDay(g.from)} → {shownDay(g.to)} ({g.days} {t("days")})</small>)}</span>
        <Pill tone={c.gaps.length ? "red" : "green"}>{c.gaps.length ? `${c.gaps.length} ${t(c.gaps.length === 1 ? "gap" : "gaps")}` : "Covered"}</Pill>
      </div>)}
    </Card>
  </div>;
}

// The one decision is the sub-division: ticking it takes every plot in it as it stands. A single plot or one flat's
// share can still be chosen by opening the sub-division.
function Found({ data, path, onChanged, onPeople, onHistory }) {
  const t = useT(), { toast } = useUi(), [chosen, setChosen] = useState(() => new Set()), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const groups = [];
  for (const f of data.found) {
    const key = `G|${f.key.split("|")[1]}|${f.key.split("|")[2]}`;
    (groups.find(g => g.key === key) ?? groups[groups.push({ key, survey: f.survey, items: [] }) - 1]).items.push(f);
  }
  if (!data.files.length) return null;
  const toggle = key => setChosen(old => { const next = new Set(old); next.has(key) ? next.delete(key) : next.add(key); return next; });
  // What a sub-division brings: its plots, or its land where the deeds name no plot.
  const whole = g => (g.items.some(f => f.kind === "plot") ? g.items.filter(f => f.kind === "plot") : g.items);
  const open = g => whole(g).filter(f => !f.inProject);
  const all = groups.filter(g => open(g).length > 0);
  const register = async () => {
    setBusy(true); setError("");
    try {
      const r = await post(`${path}/register`, { keys: [...chosen] });
      toast(`${r.added.length} ${t(r.added.length === 1 ? "property added to the project" : "properties added to the project")}`);
      setChosen(new Set()); onChanged();
    } catch (e) { setError(e.message); }
    setBusy(false);
  };
  const state = f => f.inProject ? <Link to={`/properties/${f.registered}`}><Pill tone="green">In this project</Pill></Link> : f.registered ? <Pill tone="blue">{`${t("Registered")} ${f.registered}`}</Pill> : null;
  const row = (f, inGroup) => (
    <tr key={f.key} className={f.kind === "share" ? "sub" : ""}>
      <td>{data.mayRegister && !f.inProject && <input type="checkbox" aria-label={`${t("Choose")} ${f.kind === "land" ? f.survey : `${t("Plot")} ${f.plot}`} ${f.kind === "share" ? f.holder : ""}`} checked={chosen.has(f.key) || (inGroup && f.kind !== "share")} disabled={inGroup && f.kind !== "share"} onChange={() => toggle(f.key)} />}</td>
      <td><b>{f.kind === "land" ? t("Land without a plot number") : f.kind === "share" ? `${t(f.flat ? "Flat" : "Share")} ${f.flat}` : `${t("Plot")} ${f.plot}`}</b>{f.kind === "share" && <small className="block statfoot">{t("an undivided share of plot")} {f.plot}</small>}</td>
      <td>{f.holder || "—"}</td><td>{f.extent || "—"}</td><td>{f.deeds}</td><td>{f.years}</td>
      <td className="nowrap">{state(f)} <button type="button" className="linklike" onClick={() => onHistory(f.key)}>{t("History")}</button> {f.kind !== "land" && <button type="button" className="linklike" onClick={() => onPeople(f.key)}>{t("People")}</button>}</td>
    </tr>
  );
  return (
    <Card className="mt" title="Properties found in the certificates" aside={<span className="statfoot">{groups.length} {t(groups.length === 1 ? "sub-division" : "sub-divisions")} · {data.found.filter(f => f.kind === "plot").length} {t("plots")}</span>}>
      <p className="statfoot">{t(all.length > 1 ? "Tick the sub-divisions this project is about. Every plot in them is registered as it stands; open one to choose single plots or a flat's share." : "Every plot is registered as it stands; open the sub-division to choose single plots or a flat's share.")}</p>
      {!data.found.length && <p className="statfoot">{t("No plot or land could be read from the entries.")}</p>}
      {groups.map(g => {
        const picked = chosen.has(g.key), left = open(g).length, plots = g.items.filter(f => f.kind === "plot").length;
        return <details key={g.key} className="foundgroup">
          <summary>
            {data.mayRegister && left > 0 && <input type="checkbox" aria-label={`${t("Choose sub-division")} ${g.survey}`} checked={picked} onClick={e => e.stopPropagation()} onChange={() => toggle(g.key)} />}
            <b>{t("Survey")} {g.survey}</b> <span className="statfoot">· {plots ? `${plots} ${t(plots === 1 ? "plot" : "plots")}` : t("land, no plot numbers")} · {g.items.reduce((n, f) => n + f.deeds, 0)} {t("deeds")}</span>
            {left === 0 && <> <Pill tone="green">All in this project</Pill></>}
            <span className="grouplinks"><button type="button" className="linklike" onClick={e => { e.preventDefault(); onHistory(g.key); }}>{t("History")}</button> <button type="button" className="linklike" onClick={e => { e.preventDefault(); onPeople(g.key); }}>{t("People")}</button></span>
          </summary>
          <div className="tablewrap"><table>
            <thead><tr>{["", "Property", "Present holder on record", "Extent", "Deeds", "Years", ""].map((h, i) => <th key={i} scope="col">{t(h)}</th>)}</tr></thead>
            <tbody>{g.items.flatMap(f => [row(f, picked && whole(g).includes(f)), ...f.shares.map(s => row(s, false))])}</tbody>
          </table></div>
        </details>;
      })}
      {error && <p className="error" role="alert">{t(error)}</p>}
      {data.mayRegister && data.found.length > 0 && <p className="mt">
        {all.length === 1 && !chosen.size
          ? <button type="button" className="btn primary" disabled={busy} onClick={() => { setChosen(new Set([all[0].key])); }}>{`${t("Choose all of survey")} ${all[0].survey} (${open(all[0]).length})`}</button>
          : <button type="button" className="btn primary" disabled={busy || !chosen.size} onClick={register}>{busy ? t("Registering…") : t("Register the chosen in this project")}</button>}
        {chosen.size > 0 && <> <button type="button" className="btn" onClick={() => setChosen(new Set())}>{t("Clear")}</button></>}
      </p>}
    </Card>
  );
}

export default function ProjectCertificates({ projectId, query = "", onChanged }) {
  const t = useT(), [version, setVersion] = useState(0), [view, setView] = useState("summary"), [at, setAt] = useState("");
  const path = `/projects/${projectId}/certificates`;
  const { data, error } = useApi(`${path}${query}`, version);
  const [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const d = data ?? kept;
  if (!d) return <Loading error={error} />;
  const again = () => { setVersion(v => v + 1); onChanged?.(); };
  const people = key => { setAt(key); setView("people"); };
  const named = key => { const k = key.split("|"), s = k[2] ? `${k[1]}/${k[2]}` : k[1]; return k[0] === "G" ? `${t("Survey")} ${s}` : k[0] === "L" ? `${t("Land without a plot number")}, ${t("Survey")} ${s}` : `${t("Plot")} ${k[3]}, ${t("Survey")} ${s}`; };
  return <>
    <div className="searchrow">
      <span className="property-tabs inline" role="group" aria-label={t("Certificates")}>
        {[["summary", "Certificates and years covered"], ["found", `${t("Properties found")} (${d.found.filter(f => f.kind !== "land").length})`], ["history", "Deed history"], ["people", "People and who dealt with whom"]].map(([key, label]) =>
          <button key={key} type="button" className={view === key ? "active" : ""} aria-pressed={view === key} onClick={() => setView(key)}>{t(label)}</button>)}
      </span>
    </div>
    {view === "summary" && <><Files data={d} path={path} onUploaded={again} /><Summary data={d} /></>}
    {view === "found" && (d.files.length ? <Found data={d} path={path} onChanged={again} onPeople={people} onHistory={key => { setAt(key); setView("history"); }} /> : <Card><p className="statfoot">{t("No certificate yet. Upload the certificates of the survey numbers this project is about.")}</p></Card>)}
    {view === "history" && (at
      ? <><p className="hint" role="note">{t("Only the deeds of")} <b>{named(at)}</b>. <button type="button" className="linklike" onClick={() => setView("found")}>{t("Back to the properties found")}</button></p>
        <DeedHistory key={at} path={`${path}/history?at=${encodeURIComponent(at)}`} title="Deeds, oldest first" /></>
      : <Card><p className="statfoot">{t("Choose a sub-division or a plot under Properties found, and press History.")}</p></Card>)}
    {view === "people" && <>
      {at && <p className="hint" role="note">{t("Only the deeds of")} <b>{named(at)}</b>. <button type="button" className="linklike" onClick={() => setAt("")}>{t("Show everyone in all the certificates")}</button></p>}
      <DeedPeople key={at} path={`${path}/people${at ? `?at=${encodeURIComponent(at)}` : ""}`} />
    </>}
  </>;
}
