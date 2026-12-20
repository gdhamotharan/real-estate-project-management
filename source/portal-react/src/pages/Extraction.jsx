// From a certificate to records: what the software read, for a person to correct, accept or reject, entry by entry.
import { useState } from "react";
import { post, useApi } from "../api.js";
import { Loading, Modal, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";

const fields = {
  title: [["type", "Type"], ["from", "From (separate names with ;)"], ["to", "To (separate names with ;)"], ["date", "Date", "date"], ["documentNo", "Document number"], ["office", "Office"], ["survey", "Survey number"], ["extent", "Extent (sq.ft)"]],
  legal: [["type", "Type"], ["finding", "Finding"], ["from", "From"], ["to", "To"], ["date", "Date", "date"], ["dateTo", "Searched up to", "date"], ["documentNo", "Document number"], ["office", "Office"], ["amount", "Amount (₹)"], ["notes", "Notes"]],
};

function Entry({ item, data, onDecide }) {
  const t = useT(), [values, setValues] = useState(item.values), [open, setOpen] = useState(false);
  const choices = { type: item.target === "title" ? data.types.title : data.types.legal, finding: data.types.findings };
  const may = item.target === "title" ? data.mayTitle : data.mayLegal;
  const changed = JSON.stringify(values) !== JSON.stringify(item.proposed);
  const label = item.target === "title" ? "Title entry" : item.target === "legal" ? "Encumbrance record" : "Not kept as a record";
  return (
    <div className="listrow roomy">
      <div>
        <b>{item.n}. {t(item.values.type || item.proposed.notes)}</b> <Pill tone={item.target === "none" ? "grey" : "blue"}>{label}</Pill>
        {item.decision && <> <Pill tone={item.decision === "Accepted" ? "green" : "grey"}>{item.decision}</Pill></>}
        {item.already && <> <Pill tone="green">{`${t("Already recorded as")} ${item.recordId}`}</Pill></>}
        <small>{[item.values.documentNo, item.values.date, [item.values.from, item.values.to].filter(Boolean).join(" → "), item.proposed.notes].filter(Boolean).join(" · ")}</small>
        {item.decision === "Accepted" && <small>{t("Recorded as")} {item.recordId} · {item.decidedBy}</small>}
        {open && <form className="form mt" onSubmit={e => { e.preventDefault(); onDecide(item.n, "Accepted", values); }}>
          {fields[item.target].map(([key, name, type]) => <label key={key} className={["notes", "from", "to"].includes(key) ? "full" : ""}>{t(name)}
            {choices[key] ? <select value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })}>{choices[key].map(c => <option key={c} value={c}>{t(c)}</option>)}</select>
              : <input type={type ?? "text"} value={values[key] ?? ""} onChange={e => setValues({ ...values, [key]: e.target.value })} />}
            {values[key] !== item.proposed[key] && <small className="statfoot">{t("Read")}: {item.proposed[key] || "—"}</small>}
          </label>)}
          <p className="statfoot full">{t(changed ? "Your corrections are kept with what was read." : "Check each value against the certificate before accepting.")}</p>
          <button className="btn primary">{t("Accept as a record")}</button>
          <button type="button" className="btn" onClick={() => { setValues(item.values); setOpen(false); }}>{t("Cancel")}</button>
        </form>}
      </div>
      {!item.decision && !item.already && !open && <div className="rowend">
        {item.target !== "none" && may && <button type="button" className="btn primary" onClick={() => setOpen(true)}>{t("Check and accept")}</button>}
        <button type="button" className="btn" onClick={() => onDecide(item.n, "Rejected")}>{t("Reject")}</button>
      </div>}
    </div>
  );
}

// Entries about this property first; those that may be, then those about other properties, folded away.
const groups = [
  ["mine", "This property", "The entries name this property's plot, flat or sub-division."],
  ["related", "Possibly related", "Same survey number, but the entry does not name a plot or flat. Check whether it covers this property."],
  ["share", "Other shares of this plot", "The plot is held in undivided shares; these deeds are about the shares of other people, not this property's owner."],
  ["other", "Other properties", "They name another plot, flat or sub-division, so they are not proposed for this property."],
];
const folded = ["share", "other"];

export function Extraction({ path, item, onClose }) {
  const t = useT(), { changed, toast } = useUi(), [version, setVersion] = useState(0), [error, setError] = useState("");
  const [read, setRead] = useState(null);
  const shown = useApi(`${path}/${item.id}/extraction`, version);
  const data = read ?? shown.data;
  const start = async () => { setError(""); try { setRead(await post(`${path}/${item.id}/extract`, {})); } catch (e) { setError(e.message); } };
  const [busy, setBusy] = useState(false);
  // Each one as it was read; the person has checked them against the certificate first.
  const acceptAll = items => async () => {
    if (!window.confirm(t("Accept these entries as read? Check them against the certificate first. Each becomes a record pending verification."))) return;
    setBusy(true); setError("");
    let last = null;
    for (const i of items) {
      try { last = await post(`${path}/${item.id}/extraction/${i.n}`, { decision: "Accepted" }); }
      catch (e) { setError(`${i.n}: ${e.message}`); break; }
    }
    if (last) { setRead(last); changed(); toast("Recorded. It waits for a second person to verify it."); }
    setBusy(false);
  };
  // Entries that may be about the property, once checked one by one: the rest are set aside together.
  const rejectAll = items => async () => {
    if (!window.confirm(t("Reject the entries not yet decided in this group? Do this only after checking that none of them is about this property."))) return;
    setBusy(true); setError("");
    let last = null;
    for (const i of items) {
      try { last = await post(`${path}/${item.id}/extraction/${i.n}`, { decision: "Rejected" }); }
      catch (e) { setError(`${i.n}: ${e.message}`); break; }
    }
    if (last) { setRead(last); changed(); toast("Rejected."); }
    setBusy(false);
  };
  const decide = async (n, decision, values) => {
    setError("");
    try { setRead(await post(`${path}/${item.id}/extraction/${n}`, { decision, values })); changed(); toast(decision === "Accepted" ? "Recorded. It waits for a second person to verify it." : "Rejected."); }
    catch (e) { setError(e.message); setVersion(v => v + 1); }
  };
  return (
    <Modal title={`${item.name} · ${item.id}`} onClose={onClose}>
      {!data && !shown.error && <Loading />}
      {!data && shown.error && <>
        <p className="statfoot">{t("The entries of an Encumbrance Certificate downloaded from TNREGINET can be read here. Nothing is recorded until you accept an entry.")}</p>
        <button type="button" className="btn primary" onClick={start}>{t("Read the entries")}</button>
      </>}
      {data && <>
        <p className="statfoot">{[data.certificate.sro, data.certificate.village, data.certificate.survey && `${t("Survey")} ${data.certificate.survey}`, data.certificate.period].filter(Boolean).join(" · ")}</p>
        {data.warning && <p className="error" role="alert">{t(data.warning)}</p>}
        <p className="statfoot">{t("Read by software. Open the certificate next to this and check each entry. What you accept is recorded as pending verification; a second person verifies it.")} <a href={`${import.meta.env.BASE_URL}api${path}/${item.id}/download`} target="_blank" rel="noreferrer">{t("Open the certificate")}</a></p>
        {groups.map(([relation, title, note]) => {
          const own = data.items.filter(i => i.relation === relation);
          if (!own.length) return null;
          const list = own.map(i => <Entry key={`${data.id}-${i.n}-${i.decision}`} item={i} data={data} onDecide={decide} />);
          const waiting = own.filter(i => !i.decision && !i.already && i.target !== "none" && (i.target === "title" ? data.mayTitle : data.mayLegal));
          const head = <h3>{t(title)} ({own.length})</h3>;
          const undecided = own.filter(i => !i.decision && !i.already);
          return folded.includes(relation)
            ? <details key={relation}><summary>{t(title)} ({own.length}) · {t(note)}</summary>{list}</details>
            : <section key={relation}>{head}<p className="statfoot">{t(note)}</p>
                {relation === "mine" && waiting.length > 1 && <button type="button" className="btn primary" disabled={busy} onClick={acceptAll(waiting)}>{t("Accept all for this property")} ({waiting.length})</button>}
                {relation === "related" && undecided.length > 1 && <button type="button" className="btn" disabled={busy} onClick={rejectAll(undecided)}>{t("Reject the rest")} ({undecided.length})</button>}
                {list}</section>;
        })}
        {data.open === 0 && <p className="statfoot">{t("Every entry about this property has been decided.")} <button type="button" className="linklike" onClick={start}>{t("Read again")}</button></p>}
      </>}
      {error && <p className="error" role="alert">{t(error)}</p>}
    </Modal>
  );
}
