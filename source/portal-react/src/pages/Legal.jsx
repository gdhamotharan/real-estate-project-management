// Encumbrance, litigation and approval registers, and the readiness checklist. Needs the .NET API.
import { when } from "../../server/clock.js";
import FromCertificates from "./FromCertificates.jsx";
import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, Loading, Meter, Modal, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { parts } from "../agreement/format.js";

const writers = ["Administrator", "Operations", "Advocate"];
const verifiers = ["Administrator", "Advocate"];
const titles = { Encumbrance: "Encumbrance register", Litigation: "Court case register", Approval: "Approval register" };
const day = iso => parts(iso)?.short ?? iso;

function Ask({ title, submit, send, onClose, children }) {
  const t = useT(), { toast, changed } = useUi();
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const run = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await send(Object.fromEntries(new FormData(event.target)));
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

function Register({ property, kind }) {
  const t = useT(), { version } = useUi(), { user } = useSession();
  const path = `/legal/${property.id}`;
  const { data, error } = useApi(path, version);
  const [adding, setAdding] = useState(false);
  const [deciding, setDeciding] = useState(null);
  if (!data) return <Loading error={error} />;
  const mayWrite = writers.includes(user.role), mayVerify = verifiers.includes(user.role);
  const items = data.items.filter(i => i.record.kind === kind);
  const encumbrance = kind === "Encumbrance";

  return (
    <Card className="mb" title={titles[kind]} aside={mayWrite && <button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ Add record")}</button>}>
      <p className="statfoot">{t("Entered by your team from documents. No registry or court is searched automatically.")}</p>
      {!items.length && <p>{t("Nothing has been recorded. This does not mean there is nothing to find.")}</p>}
      {items.map(({ record: r, document: file, history }) => (
        <div className="listrow filerow" key={r.id}>
          <div>
            <b>{t(r.type)}</b> <Pill>{r.status}</Pill> <Pill tone={r.finding === "Open" ? "red" : "blue"}>{r.finding}</Pill>
            <small>{r.id} · {r.authority}{r.reference && ` · ${r.reference}`} · {day(r.date)}{r.dateTo && ` – ${day(r.dateTo)}`}</small>
            {(r.party || r.amount != null) && <small>{r.party}{r.amount != null && ` · ₹${r.amount.toLocaleString("en-IN")}`}</small>}
            {r.notes && <small>{r.notes}</small>}
            <small>{t("Supporting document")}: {file ? `${file.name} (${t(file.status)})` : "—"} · {t("Recorded by")} {r.recordedBy}{r.verifiedBy && ` · ${t("Checked by")} ${r.verifiedBy}`}</small>
            <details>
              <summary>{t("History")} ({history.length})</summary>
              {history.map((h, i) => <small key={i}>{when(h.at)} · {h.actor} · {t(h.action)}{h.comment && ` · ${h.comment}`}</small>)}
            </details>
          </div>
          <div className="rowend">
            {r.status === "Pending verification" && mayVerify && r.recordedBy !== user.name && <button type="button" className="btn" onClick={() => setDeciding({ r, decision: "Verified" })}>{t("Verify")}</button>}
            {r.status !== "Withdrawn" && (mayVerify || r.recordedBy === user.name) && <button type="button" className="btn" onClick={() => setDeciding({ r, decision: "Withdrawn" })}>{t("Withdraw")}</button>}
          </div>
        </div>
      ))}

      {adding && (
        <Ask title={titles[kind]} submit="Save" send={values => post(path, { ...values, kind })} onClose={() => setAdding(false)}>
          <label>{t("Type")}<select name="type">{data.types[kind].map(x => <option key={x} value={x}>{t(x)}</option>)}</select></label>
          <label>{t("What was found")}<select name="finding" defaultValue="" required><option value="" disabled>—</option>{data.findings.map(x => <option key={x} value={x}>{t(x)}</option>)}</select></label>
          <label>{t(encumbrance ? "Registration office" : kind === "Litigation" ? "Court" : "Authority")}<input name="authority" required maxLength={200} /></label>
          <label>{t("Reference number")}<input name="reference" maxLength={80} /></label>
          <label>{t(encumbrance ? "Searched from" : "Date")}<input name="date" type="date" required /></label>
          <label>{t(encumbrance ? "Searched up to" : "Valid or decided until")}<input name="dateTo" type="date" required={encumbrance} /></label>
          <label>{t(encumbrance ? "In favour of" : "Parties")}<input name="party" maxLength={200} /></label>
          <label>{t("Amount (₹)")}<input name="amount" type="number" min="0" step="0.01" /></label>
          <label className="full">{t("Supporting document")}
            <select name="fileId"><option value="">{t("None yet")}</option>{data.documents.map(d => <option key={d.id} value={d.id}>{d.name} · {t(d.status)}</option>)}</select>
          </label>
          <label className="full">{t("Note")}<input name="notes" maxLength={1000} /></label>
          <p className="statfoot full">{t("A record can be verified only when its supporting document has been uploaded and verified.")}</p>
        </Ask>
      )}
      {deciding && (
        <Ask title={`${deciding.r.id} · ${t(deciding.r.type)}`} submit="Confirm" onClose={() => setDeciding(null)}
          send={values => post(`${path}/${deciding.r.id}`, { decision: deciding.decision, comment: values.comment })}>
          <label className="full">{t(deciding.decision === "Verified" ? "Note" : "Reason")}<input name="comment" required={deciding.decision === "Withdrawn"} maxLength={1000} /></label>
        </Ask>
      )}
    </Card>
  );
}

function Checklist({ property }) {
  const t = useT(), { version } = useUi();
  const { data, error } = useApi(`/legal/${property.id}`, version);
  if (!data) return <Loading error={error} />;
  const { items, done, total } = data.readiness;
  return (
    <Card className="mb" title="Transaction readiness checklist" aside={<Pill tone={done === total ? "green" : "amber"}>{done === total ? "All items recorded" : "Items outstanding"}</Pill>}>
      <p className="statfoot">{t("From records in this portal only. It is not a legal opinion or a clearance of title.")}</p>
      <Meter label="Checklist items complete" value={Math.round((done / total) * 100)} />
      {items.map(i => <div className="listrow" key={i.text}><span>{t(i.text)}</span><Pill tone={i.done ? "green" : "amber"}>{i.done ? "Done" : "Outstanding"}</Pill></div>)}
    </Card>
  );
}

export const registerTabs = { encumbrance: "Encumbrance", litigation: "Litigation", approvals: "Approval" };

export default function LegalTab({ property, tab }) {
  const { signedIn } = useSession(), t = useT();
  if (!signedIn) return <p className="statfoot">{t("Registers and the readiness checklist need the .NET version with sign-in.")}</p>;
  return tab === "risk" ? <Checklist property={property} /> : <>{tab === "encumbrance" && <FromCertificates property={property} />}<Register property={property} kind={registerTabs[tab]} /></>;
}
