// Uploaded document files of a property. Needs the .NET API; the mock and the online demo store no files.
import { when } from "../../server/clock.js";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { post, upload, useApi } from "../api.js";
import { Card, Loading, Modal, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { Extraction } from "./Extraction.jsx";

const uploaders = ["Administrator", "Operations", "Advocate", "Deed writer", "Surveyor", "Valuer"];
const reviewers = ["Administrator", "Advocate"];
const size = bytes => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

// A dialog that sends one request and shows any refusal.
function Ask({ title, submit, send, onClose, children }) {
  const t = useT(), { toast, changed } = useUi();
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const run = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await send(new FormData(event.target));
      changed();
      toast("Saved.");
      onClose();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={run}>
        {children}
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t(submit)}</button>
      </form>
    </Modal>
  );
}

// What the software read. It is shown for comparison and is not saved.
function ReadText({ path, item, onClose }) {
  const t = useT();
  const [state, setState] = useState({});
  // The reading is done by an outside AI service, so the file is sent only after the person agrees.
  const read = () => {
    setState({ busy: true });
    post(`${path}/${item.id}/text`, {}).then(text => setState({ text }), e => setState({ error: e.message }));
  };
  return (
    <Modal title={`${item.name} · ${item.id}`} onClose={onClose}>
      {!state.busy && !state.text && !state.error ? <>
        <p className="statfoot">{t("This file will be sent to an outside AI service to be read. Continue only if you have permission to share it.")}</p>
        <button type="button" className="btn primary" onClick={read}>{t("Send and read")}</button>
      </> : !state.text ? <Loading error={state.error} /> : (
        <>
          <p className="statfoot">{t("Read by software. Check every value against the document; nothing here has been recorded.")}</p>
          {state.text.fields.map((f, i) => <div className="listrow" key={i}><span>{f.name}: <b>{f.value}</b></span>{f.confidence != null && <small>{t("Confidence")} {Math.round(f.confidence * 100)}%</small>}</div>)}
          {state.text.pages.map((page, i) => <details key={i} open={!i}><summary>{t("Page")} {i + 1}</summary><pre className="readtext">{page}</pre></details>)}
        </>
      )}
    </Modal>
  );
}

function Stored({ property }) {
  const t = useT(), { version } = useUi(), { user } = useSession();
  const path = `/documents/${property.id}`;
  const { data, error } = useApi(path, version);
  const [adding, setAdding] = useState(null);      // {} for a new document, or the one being replaced
  const [deciding, setDeciding] = useState(null);
  const [reading, setReading] = useState(null), [extracting, setExtracting] = useState(null);
  // Arriving from Register property, the certificate it was registered from is opened for review.
  const [params, setParams] = useSearchParams(), asked = params.get("read");
  useEffect(() => {
    const item = asked && data?.items.find(i => i.id === asked);
    if (item) { setExtracting(item); setParams({}, { replace: true }); }
  }, [asked, data]);
  if (!data) return <Loading error={error} />;
  const mayUpload = uploaders.includes(user.role);
  const mayReview = reviewers.includes(user.role);

  const sendFile = async form => {
    // Checked here so a large file is refused before it is sent.
    if (form.get("file").size > data.maxBytes) throw new Error("The file is larger than 10 MB");
    if (adding.id) form.set("replaces", adding.id);
    await upload(path, form);
  };
  const decide = (item, decision) => <button type="button" className="btn" onClick={() => setDeciding({ item, decision })}>{t({ Verified: "Verify", Rejected: "Reject", Withdrawn: "Withdraw" }[decision])}</button>;

  return (
    <Card className="mb" title="Uploaded documents" aside={mayUpload && <button type="button" className="btn primary" onClick={() => setAdding({})}>{t("＋ Upload document")}</button>}>
      <p className="statfoot">{t(data.canReadText ? "PDF, JPG or PNG up to 10 MB." : "PDF, JPG or PNG up to 10 MB. An Encumbrance Certificate PDF from TNREGINET (category Encumbrance) can be read into records; other files are not read yet.")}</p>
      {!data.items.length && <p>{t("No document has been uploaded.")}</p>}
      {data.items.map(item => (
        <div className="listrow filerow" key={item.id}>
          <div>
            <b>{item.name}</b> <Pill>{item.status}</Pill>
            <small>{t(item.category)} · {t("Version")} {item.version} · {item.fileName} · {size(item.size)} · {item.id}</small>
            <small>{t("Uploaded by")} {item.uploadedBy} · {when(item.uploadedAt)}{item.reviewedBy && ` · ${t("Checked by")} ${item.reviewedBy}`}</small>
            {!!item.alsoOn.length && <small className="error">{t("The same file is also on")}: {item.alsoOn.join(", ")}</small>}
            <details>
              <summary>{t("History")} ({item.history.length})</summary>
              {item.history.map((h, i) => <small key={i}>{when(h.at)} · {h.actor} · {t(h.action)}{h.comment && ` · ${h.comment}`}</small>)}
            </details>
          </div>
          <div className="rowend">
            <a className="btn" href={`${import.meta.env.BASE_URL}api${path}/${item.id}/download`} download>{t("Download")}</a>
            {mayUpload && item.category === "Encumbrance" && ["Uploaded", "Verified"].includes(item.status) && item.fileName.toLowerCase().endsWith(".pdf") &&
              <button type="button" className="btn primary" onClick={() => setExtracting(item)}>{t("Read entries into records")}</button>}
            {mayUpload && <button type="button" className="btn" disabled={!data.canReadText} title={data.canReadText ? undefined : t("Text reading (OCR) is not set up yet")} onClick={() => setReading(item)}>{t("Read text")}</button>}
            {item.status === "Uploaded" && mayReview && item.uploadedBy !== user.name && <>{decide(item, "Verified")}{decide(item, "Rejected")}</>}
            {!["Superseded", "Withdrawn"].includes(item.status) && mayUpload && <>
              <button type="button" className="btn" onClick={() => setAdding(item)}>{t("New version")}</button>
              {(mayReview || item.uploadedBy === user.name) && decide(item, "Withdrawn")}
            </>}
          </div>
        </div>
      ))}

      {adding && (
        <Ask title={adding.id ? `${t("New version")}: ${adding.name}` : "Upload document"} submit="Upload" send={sendFile} onClose={() => setAdding(null)}>
          {!adding.id && <>
            <label className="full">{t("Document name")}<input name="name" required maxLength={150} /></label>
            <label className="full">{t("Category")}<select name="category">{data.categories.map(c => <option key={c} value={c}>{t(c)}</option>)}</select></label>
          </>}
          <label className="full">{t("File")}<input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png" required /></label>
        </Ask>
      )}
      {extracting && <Extraction path={path} item={extracting} onClose={() => setExtracting(null)} />}
      {reading && <ReadText path={path} item={reading} onClose={() => setReading(null)} />}
      {deciding && (
        <Ask title={`${deciding.item.name} · ${deciding.item.id}`} submit="Confirm" onClose={() => setDeciding(null)}
          send={form => post(`${path}/${deciding.item.id}`, { decision: deciding.decision, comment: form.get("comment") })}>
          <label className="full">{t(deciding.decision === "Verified" ? "Note" : "Reason")}<input name="comment" required={deciding.decision !== "Verified"} maxLength={1000} /></label>
        </Ask>
      )}
    </Card>
  );
}

export default function Files({ property }) {
  const t = useT(), { signedIn } = useSession();
  return signedIn ? <Stored property={property} /> : <p className="statfoot">{t("Uploading files needs the .NET version with sign-in. This version stores no files.")}</p>;
}
