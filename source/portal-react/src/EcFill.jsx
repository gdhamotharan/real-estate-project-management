import { useRef, useState } from "react";
import { upload } from "./api.js";
import { ecFields, ecPlace, latest, matches, transfers } from "./ecFields.js";
import { useT } from "./i18n/index.jsx";

// Reads a downloaded Encumbrance Certificate through the API and fills the form around it.
// Nothing is saved until the person checks the fields and saves.
export function EcFill() {
  const t = useT(), box = useRef(null), picker = useRef(null);
  const [ec, setEc] = useState(null), [search, setSearch] = useState(""), [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState("");

  const fill = (certificate, entry) => {
    const { elements } = box.current.closest("form");
    const values = entry ? ecFields(certificate, entry) : ecPlace(certificate);
    for (const [name, value] of Object.entries(values)) if (elements[name] && value) elements[name].value = String(value).slice(0, 200);
  };

  // One certificate or several, chosen or dropped. Their entries are read together, so the form can be filled from any
  // of them; the same deed in two certificates counts once. All the files are kept with the property when it is saved.
  const take = async chosenFiles => {
    // The same file chosen twice is read once.
    const files = [...new Map([...chosenFiles].filter(f => /\.pdf$/i.test(f.name) || f.type === "application/pdf").map(f => [`${f.name}|${f.size}|${f.lastModified}`, f])).values()];
    if (!files.length) return setError("Choose PDF files");
    if (files.some(f => f.size > 5 * 1024 * 1024)) return setError("The file is larger than 5 MB");
    setBusy(true); setError(""); setEc(null); setSearch(""); setChosen("");
    const read = [], refused = [];
    for (const file of files) {
      try {
        const form = new FormData();
        form.append("file", file);
        read.push({ file, ec: await upload("/ec-reading", form) });
      } catch (e) { refused.push(`${file.name}: ${t(e.message)}`); }
    }
    if (read.length) {
      // The certificate searched last says where the land is now; entries are numbered again across all of them.
      const newest = read.reduce((best, r) => (String(r.ec.period).slice(-4) >= String(best.ec.period).slice(-4) ? r : best)).ec, seen = new Set(), entries = [];
      for (const r of read) for (const e of r.ec.entries) {
        // The same deed about the same property, whichever certificate prints it.
        const key = [e.number, e.date, e.plot, e.survey, e.flat].map(x => String(x ?? "").replace(/\s+/g, "").toUpperCase()).join("|");
        if (!seen.has(key)) { seen.add(key); entries.push({ ...e, serial: entries.length + 1 }); }
      }
      const all = { ...newest, entries, period: read.length === 1 ? newest.period : `${read.length} ${t("certificates")}`, files: read.length };
      setEc(all);
      // Kept with the form: with sign-in, the certificates are stored with the property when it is saved.
      const form = box.current.closest("form");
      form.ecFiles = read.map(r => ({ file: r.file, period: r.ec.period }));
      form.ecFile = form.ecFiles[0];
      // Filled at once: where the certificate was searched, and the latest sale as the first guess of the property.
      fill(all, null);
      const guess = latest(entries);
      if (guess) { setChosen(`${guess.serial}`); fill(all, guess); }
    }
    if (refused.length) setError(refused.join(" · "));
    setBusy(false);
  };
  const read = event => { const files = [...event.target.files]; event.target.value = ""; if (files.length) take(files); };
  const [over, setOver] = useState(false);
  const drop = event => { event.preventDefault(); setOver(false); if (!busy && event.dataTransfer.files.length) take(event.dataTransfer.files); };

  const choose = number => {
    setChosen(number);
    const entry = ec.entries.find(e => `${e.serial}` === number);
    if (entry) fill(ec, entry);
  };

  const list = ec ? transfers(ec.entries).filter(e => matches(e, search) || `${e.serial}` === chosen) : [];

  return (
    <div className={`full ec-fill dropzone ${over ? "over" : ""}`} ref={box} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <button type="button" className="btn" disabled={busy} onClick={() => picker.current.click()}>{t(busy ? "Reading the certificate…" : "⇪ Upload EC (PDF)")}</button>
      <input ref={picker} type="file" accept="application/pdf,.pdf" multiple hidden aria-label={t("Encumbrance Certificate files")} onChange={read} />
      <span className="statfoot"> {t("or drop the PDF files here. Several can be chosen together.")}</span>
      <p className="statfoot">{t("Use the PDF downloaded from TNREGINET. It fills this form, and is kept with the property when you save it; its entries are then shown for review.")}</p>
      {error && <p className="error" role="alert">{t(error)}</p>}
      {ec && <>
        <p className="statfoot" role="status">{t("Entries read")}: {ec.entries.length} · {ec.period}</p>
        {chosen && <p className="hint" role="status">{t("The form below is filled from the latest sale in the certificate. If that is not your property, choose your entry here; the form changes with it.")}</p>}
        <label>{t("Find your entry")}
          <input value={search} placeholder={t("Document number, plot or name")} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && e.preventDefault()} />
        </label>
        <label>{t("Entry")}
          <select value={chosen} onChange={e => choose(e.target.value)}>
            <option value="">{t("Choose your entry")} ({list.length})</option>
            {list.map(e => <option key={e.serial} value={e.serial}>{[e.number, e.date, e.flat || (e.plot && `${t("Plot")} ${e.plot}`), e.buyers.join(", ")].filter(Boolean).join(" · ")}</option>)}
          </select>
        </label>
        {chosen && <p className="statfoot" role="status">{t("Fields filled. Check each one before saving. The PIN code is not in the EC.")}</p>}
      </>}
    </div>
  );
}
