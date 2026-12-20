// Patta details: from the copied government page, beside a scanned copy, or typed. With sign-in they are saved as a
// record of the property that a second person verifies; without it they are only previewed.
import { useEffect, useState } from "react";
import { post, useApi } from "../api.js";
import { Card, Loading, Pill, useUi } from "../components.jsx";
import { useSession } from "../session.jsx";
import { when } from "../../server/clock.js";
import { useT } from "../i18n/index.jsx";
import { readPattaText, relationList } from "../pattaText.js";

const SITE = "https://eservices.tn.gov.in/eservices/login/ViewChitta.html";
const ways = [["page", "From TN Patta page"], ["scan", "From scanned copy"], ["manual", "Enter manually"]];
const units = ["Hectare - Are", "Square metre", "Square foot", "Cent", "Acre"];
const landTypes = ["Wet (Nanjai)", "Dry (Punjai)", "Natham", "Other"];
const fields = [
  ["district", "District", true], ["taluk", "Taluk", true], ["village", "Village", true], ["pattaNo", "Patta number", true],
  ["reference", "Reference number"], ["signedBy", "Signed by"], ["signedOn", "Signed on"],
];
const emptyOwner = { name: "", relation: "", relative: "" };
const emptyLine = { survey: "", subdivision: "", landType: "", extent: "", tax: "" };
const empty = { district: "", taluk: "", village: "", pattaNo: "", reference: "", signedBy: "", signedOn: "", unit: "", owners: [emptyOwner], lines: [emptyLine] };

// The chosen file is shown from this computer. It is not sent anywhere.
function Copy() {
  const t = useT();
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) return setUrl("");
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return (
    <>
      <label className="full">{t("Scanned copy (PDF, JPG or PNG)")}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files[0] ?? null)} /></label>
      {url && (file.type === "application/pdf"
        ? <iframe className="patta-copy" src={url} title={file.name} />
        : <img className="patta-copy" src={url} alt={file.name} />)}
    </>
  );
}

// The person fetches the Patta on the government site with their own OTP, then pastes that page here.
function FromPage({ onFill }) {
  const t = useT();
  const [state, setState] = useState("");
  const read = text => {
    if (!text.trim()) return setState("");
    const found = readPattaText(text);
    if (!found.pattaNo && !found.owners.length && !found.lines.length) return setState("unread");
    onFill({ ...found, owners: found.owners.length ? found.owners : [emptyOwner], lines: found.lines.length ? found.lines : [emptyLine] });
    setState(found.district && found.taluk && found.village && found.pattaNo && found.owners.length && found.lines.length ? "read" : "part");
  };
  return (
    <div className="form mb">
      <ol className="full">
        <li><a href={SITE} target="_blank" rel="noopener noreferrer">{t("Open TN Patta site")}</a> {t("and view your Patta with your mobile number and OTP.")}</li>
        <li>{t("On the page that shows the Patta, press Ctrl+A and then Ctrl+C.")}</li>
        <li>{t("Click in the box below and press Ctrl+V. The details fill in by themselves.")}</li>
      </ol>
      <label className="full">{t("Copied Patta page")}<textarea rows={6} onChange={e => read(e.target.value)} /></label>
      {state === "unread" && <p className="error full" role="alert">{t("This does not look like the Patta page. Copy the whole page and paste it again.")}</p>}
      {state === "read" && <p className="full" role="status"><span className="pill">{t("Filled from your Patta page. Check each value.")}</span></p>}
      {state === "part" && <p className="full" role="status"><span className="pill amber">{t("Only part of the page was read. Fill the empty boxes yourself.")}</span></p>}
    </div>
  );
}

const sources = { page: "TN Patta page", scan: "Scanned copy", manual: "Manual entry" };

// The Pattas recorded for the property, newest first, and what differs from the property's own particulars.
function Recorded({ property, data, reload }) {
  const t = useT(), { toast, changed } = useUi(), { user } = useSession();
  const decide = async (r, decision) => {
    const comment = decision === "Withdrawn" ? window.prompt(t("Reason")) : "";
    if (decision === "Withdrawn" && !comment?.trim()) return;
    try { await post(`/patta/${property.id}/${r.id}`, { decision, comment }); changed(); reload(); toast("Saved."); } catch (e) { toast(e.message); }
  };
  return (
    <Card className="mb" title="Patta register">
      <p className="statfoot">{t("Entered by your team from the government page or a copy. Nothing is fetched from the government site.")}</p>
      {data.differences.map(d => <p className="error" key={d}>{d}</p>)}
      {!data.items.length && <p>{t("No Patta has been recorded for this property.")}</p>}
      {data.items.map(({ record: r, owners, lines, history }) => (
        <div className="listrow roomy" key={r.id}>
          <div>
            <b>{t("Patta number")} {r.pattaNo}</b> <Pill>{r.status}</Pill>
            <small>{[r.id, r.village, r.taluk, r.district, t(r.source)].filter(Boolean).join(" · ")}</small>
            <small>{t("Owner")}: {owners.map(o => [o.name, o.relation && `${t(o.relation)} ${o.relative}`].filter(Boolean).join(", ")).join("; ")}</small>
            <small>{lines.map(l => `${l.survey}${l.subdivision ? `/${l.subdivision}` : ""} · ${l.landType ? `${t(l.landType)} · ` : ""}${l.extent} ${t(r.unit)}`).join("; ")}</small>
            <small>{t("Recorded by")} {r.recordedBy} · {when(r.recordedAt)}{r.verifiedBy && ` · ${t("Checked by")} ${r.verifiedBy}`}</small>
            <details><summary>{t("History")} ({history.length})</summary>{history.map((h, i) => <small key={i}>{when(h.at)} · {h.actor} · {t(h.action)}{h.comment && ` · ${h.comment}`}</small>)}</details>
          </div>
          <div className="rowend">
            {r.status === "Pending verification" && data.mayVerify && r.recordedBy !== user.name && <button type="button" className="btn primary" onClick={() => decide(r, "Verified")}>{t("Verify")}</button>}
            {r.status !== "Withdrawn" && (data.mayVerify || r.recordedBy === user.name) && <button type="button" className="btn" onClick={() => decide(r, "Withdrawn")}>{t("Withdraw")}</button>}
          </div>
        </div>
      ))}
    </Card>
  );
}

export default function Patta({ property }) {
  const t = useT(), { signedIn } = useSession(), { toast, changed } = useUi();
  const [version, setVersion] = useState(0), [error, setError] = useState("");
  const saved = useApi(signedIn ? `/patta/${property.id}` : "/me", version);
  const [way, setWay] = useState("page");
  const [values, setValues] = useState(empty);
  const [review, setReview] = useState(null);

  const change = patch => { setValues(v => ({ ...v, ...patch })); setReview(null); };
  const row = (key, index, patch) => change({ [key]: values[key].map((x, i) => (i === index ? { ...x, ...patch } : x)) });
  const line = (index, patch) => row("lines", index, patch);
  const owner = (index, patch) => row("owners", index, patch);
  const restart = next => { setWay(next); setValues(empty); setReview(null); };
  const show = async event => {
    event.preventDefault();
    if (!signedIn) return setReview(values);
    setError("");
    try { await post(`/patta/${property.id}`, { ...values, source: sources[way] }); setValues(empty); setVersion(v => v + 1); changed(); toast("Patta recorded. It waits for a second person to verify it."); window.scrollTo({ top: 0 }); }
    catch (e) { setError(e.message); }
  };
  if (signedIn && !saved.data) return <Loading error={saved.error} />;
  const mayRecord = !signedIn || saved.data.mayRecord;

  return (
    <>
      {signedIn ? <Recorded property={property} data={saved.data} reload={() => setVersion(v => v + 1)} /> : <p className="statfoot">{t("Nothing is saved or sent yet. Filled values stay on this screen.")}</p>}
      {mayRecord && <Card className="mb" title="Register Patta">
        <div className="actions mb" role="group" aria-label={t("How to enter")}>
          {ways.map(([key, label]) => <button type="button" key={key} className={key === way ? "btn primary" : "btn"} aria-pressed={key === way} onClick={() => restart(key)}>{t(label)}</button>)}
        </div>

        {way === "scan" && (
          <div className="form mb">
            <Copy />
            <p className="statfoot full">{t("Reading the copy is not connected yet. Type the values while looking at it.")}</p>
          </div>
        )}
        {way === "page" && <FromPage onFill={next => change(next)} />}

        <form className="form" onSubmit={show}>
          {fields.map(([name, label, required]) => <label key={name}>{t(label)}<input value={values[name]} required={required} maxLength={200} onChange={e => change({ [name]: e.target.value })} /></label>)}
          {values.owners.map((o, i) => (
            <fieldset className="full patta-line" key={i}>
              <legend>{t("Owner")} {i + 1}</legend>
              <label>{t("Owner name")}<input value={o.name} required maxLength={200} onChange={e => owner(i, { name: e.target.value })} /></label>
              <label>{t("Relation")}
                <select value={o.relation} onChange={e => owner(i, { relation: e.target.value })}><option value="">—</option>{relationList.map(x => <option key={x} value={x}>{t(x)}</option>)}</select>
              </label>
              <label>{t("Relative's name")}<input value={o.relative} maxLength={200} onChange={e => owner(i, { relative: e.target.value })} /></label>
              {values.owners.length > 1 && <button type="button" className="btn" onClick={() => change({ owners: values.owners.filter((_, n) => n !== i) })}>{t("Remove")}</button>}
            </fieldset>
          ))}
          <button type="button" className="btn full" onClick={() => change({ owners: [...values.owners, emptyOwner] })}>{t("＋ Add owner")}</button>
          <label>{t("Unit of extent")}
            <select value={values.unit} required onChange={e => change({ unit: e.target.value })}><option value="" disabled>—</option>{units.map(u => <option key={u} value={u}>{t(u)}</option>)}</select>
          </label>
          {values.lines.map((l, i) => (
            <fieldset className="full patta-line" key={i}>
              <legend>{t("Survey number")} {i + 1}</legend>
              <label>{t("Survey number")}<input value={l.survey} required maxLength={20} onChange={e => line(i, { survey: e.target.value })} /></label>
              <label>{t("Subdivision")}<input value={l.subdivision} maxLength={20} onChange={e => line(i, { subdivision: e.target.value })} /></label>
              <label>{t("Land type")}
                <select value={l.landType} onChange={e => line(i, { landType: e.target.value })}><option value="">—</option>{landTypes.map(x => <option key={x} value={x}>{t(x)}</option>)}</select>
              </label>
              <label>{t("Extent")}<input value={l.extent} required maxLength={20} onChange={e => line(i, { extent: e.target.value })} /></label>
              <label>{t("Tax (rupees)")}<input value={l.tax} maxLength={20} onChange={e => line(i, { tax: e.target.value })} /></label>
              {values.lines.length > 1 && <button type="button" className="btn" onClick={() => change({ lines: values.lines.filter((_, n) => n !== i) })}>{t("Remove")}</button>}
            </fieldset>
          ))}
          <button type="button" className="btn full" onClick={() => change({ lines: [...values.lines, emptyLine] })}>{t("＋ Add survey number")}</button>
          {error && <p className="error full" role="alert">{t(error)}</p>}
          <button className="btn primary full">{t(signedIn ? "Save Patta" : "Preview")}</button>
        </form>
      </Card>}

      {review && (
        <Card className="mb" title="Preview (not saved)">
          <p>{t("Property")}: {property.id} · {property.name}</p>
          <dl className="assess">{[...fields, ["unit", "Unit of extent"]].filter(([name]) => review[name]).map(([name, label]) => <div key={name}><dt>{t(label)}</dt><dd>{name === "unit" ? t(review[name]) : review[name]}</dd></div>)}</dl>
          {review.owners.map((o, i) => <div className="listrow" key={i}><span>{o.name}</span><span>{o.relation && `${t(o.relation)} `}{o.relative}</span></div>)}
          {review.lines.map((l, i) => <div className="listrow" key={i}><span>{l.survey}{l.subdivision && `/${l.subdivision}`}</span><span>{l.landType && `${t(l.landType)} · `}{l.extent}{l.tax && ` · ₹${l.tax}`}</span></div>)}
        </Card>
      )}
    </>
  );
}
