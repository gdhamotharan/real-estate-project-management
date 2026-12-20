import { useRef, useState } from "react";
import { upload } from "./api.js";
import { useT } from "./i18n/index.jsx";

// Reads a scanned document with an AI service and suggests what to type. Nothing is saved until the person
// checks the fields and saves.
export function ScanFill() {
  const t = useT(), box = useRef(null), picker = useRef(null);
  const [agreed, setAgreed] = useState(false), [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");

  const read = async event => {
    const file = event.target.files[0];
    event.target.value = ""; // The same file can be chosen again.
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return setError("The file is larger than 10 MB");
    setBusy(true); setError(""); setResult(null);
    try {
      const form = new FormData();
      form.append("consent", "yes");
      form.append("file", file);
      const answer = await upload("/scan-reading", form);
      const { elements } = box.current.closest("form");
      let filled = 0;
      // Only what was found is written, so anything already typed is not wiped.
      for (const [name, value] of Object.entries(answer.fields))
        if (value && elements[name]) { elements[name].value = value.slice(0, 200); filled++; }
      setResult({ ...answer, filled });
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  const { documentType, documentNumber, documentDate } = result?.fields ?? {};
  const about = [documentType, documentNumber, documentDate].filter(Boolean).join(" · ");

  return (
    <div className="full ec-fill" ref={box}>
      <p><b>{t("Read a scanned document with AI")}</b></p>
      <label className="check"><input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />{t("I agree to send this file to an outside AI service (Anthropic) to be read, and I have permission to share it.")}</label>
      <button type="button" className="btn" disabled={!agreed || busy} onClick={() => picker.current.click()}>{t(busy ? "Reading the document…" : "⇪ Upload scan (PDF or photo)")}</button>
      <input ref={picker} type="file" accept="application/pdf,image/png,image/jpeg,.pdf,.png,.jpg,.jpeg" hidden onChange={read} />
      {error && <p className="error" role="alert">{t(error)}</p>}
      {result && <>
        <p className="statfoot" role="status">{t(result.filled ? "Fields filled by AI. It can be wrong: check every one against the document before saving." : "No property details were found in this document.")}</p>
        {about && <p className="statfoot">{t("Document")}: {about}</p>}
        {result.unclear.length > 0 && <div className="statfoot"><b>{t("Check these:")}</b><ul>{result.unclear.map((u, i) => <li key={i}>{u}</li>)}</ul></div>}
        <details><summary>{t("Text read from the document")}</summary>{result.pages.map((page, i) => <pre className="readtext" key={i}>{page}</pre>)}</details>
      </>}
    </div>
  );
}
