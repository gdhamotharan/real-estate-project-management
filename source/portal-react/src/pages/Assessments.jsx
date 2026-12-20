// Valuations, comparable sales and survey results. The API says which fields each kind has. Needs the .NET API.
import { when } from "../../server/clock.js";
import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, Loading, Modal, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { parts } from "../agreement/format.js";

export const assessmentTabs = { valuation: ["Valuation", "Comparable"], gis: ["Survey"] };

const show = (field, value) => {
  if (field.type === "date") return parts(value)?.short ?? value;
  if (field.type === "number" && !["latitude", "longitude"].includes(field.key)) return Number(value).toLocaleString("en-IN");
  return value;
};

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

function Input({ field }) {
  const t = useT();
  const common = { name: field.key, required: field.required };
  return (
    <label className={field.type === "long" ? "full" : ""}>{t(field.label)}
      {field.type === "select" ? <select {...common} defaultValue=""><option value="" disabled>—</option>{field.options.map(o => <option key={o} value={o}>{t(o)}</option>)}</select>
        : field.type === "long" ? <input {...common} maxLength={2000} />
          : <input {...common} type={field.type} step={field.type === "number" ? "any" : undefined} maxLength={200} />}
    </label>
  );
}

function Kind({ property, kind, data }) {
  const t = useT(), { user } = useSession();
  const path = `/assessments/${property.id}`;
  const [adding, setAdding] = useState(false);
  const [deciding, setDeciding] = useState(null);
  const definition = data.kinds[kind];
  const items = data.items.filter(i => i.record.kind === kind);

  return (
    <Card className="mb" title={definition.title} aside={definition.mayRecord && <button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ Add record")}</button>}>
      {!items.length && <p>{t("Nothing has been recorded.")}</p>}
      {items.map(({ record: r, values, document: file, history }) => (
        <div className="listrow filerow" key={r.id}>
          <div>
            <b>{r.id}</b> <Pill>{r.status}</Pill>
            <dl className="assess">{definition.fields.filter(f => values[f.key]).map(f => <div key={f.key}><dt>{t(f.label)}</dt><dd>{t(show(f, values[f.key]))}</dd></div>)}</dl>
            <small>{t("Supporting document")}: {file ? `${file.name} (${t(file.status)})` : "—"} · {t("Recorded by")} {r.recordedBy}{r.verifiedBy && ` · ${t("Checked by")} ${r.verifiedBy}`}</small>
            <details>
              <summary>{t("History")} ({history.length})</summary>
              {history.map((h, i) => <small key={i}>{when(h.at)} · {h.actor} · {t(h.action)}{h.comment && ` · ${h.comment}`}</small>)}
            </details>
          </div>
          <div className="rowend">
            {r.status === "Pending verification" && definition.mayRecord && r.recordedBy !== user.name && <button type="button" className="btn" onClick={() => setDeciding({ r, decision: "Verified" })}>{t("Verify")}</button>}
            {r.status !== "Withdrawn" && (definition.mayRecord || r.recordedBy === user.name) && <button type="button" className="btn" onClick={() => setDeciding({ r, decision: "Withdrawn" })}>{t("Withdraw")}</button>}
          </div>
        </div>
      ))}

      {adding && (
        <Ask title={definition.title} submit="Save" onClose={() => setAdding(false)} send={({ fileId, ...values }) => post(path, { kind, values, fileId })}>
          {definition.fields.map(f => <Input key={f.key} field={f} />)}
          <label className="full">{t("Supporting document")}
            <select name="fileId"><option value="">{t("None yet")}</option>{data.documents.map(d => <option key={d.id} value={d.id}>{d.name} · {t(d.status)}</option>)}</select>
          </label>
          {definition.needsDocument && <p className="statfoot full">{t("A record can be verified only when its supporting document has been uploaded and verified.")}</p>}
        </Ask>
      )}
      {deciding && (
        <Ask title={deciding.r.id} submit="Confirm" onClose={() => setDeciding(null)}
          send={values => post(`${path}/${deciding.r.id}`, { decision: deciding.decision, comment: values.comment })}>
          <label className="full">{t(deciding.decision === "Verified" ? "Note" : "Reason")}<input name="comment" required={deciding.decision === "Withdrawn"} maxLength={1000} /></label>
        </Ask>
      )}
    </Card>
  );
}

function Stored({ property, tab }) {
  const t = useT(), { version } = useUi();
  const { data, error } = useApi(`/assessments/${property.id}`, version);
  if (!data) return <Loading error={error} />;
  return (
    <>
      {tab === "gis" && !!data.observations.length && (
        <Card className="mb" title="Survey observations">
          {data.observations.map(o => <div className="listrow" key={o}><span>{o}</span><Pill>Requires review</Pill></div>)}
        </Card>
      )}
      {assessmentTabs[tab].map(kind => <Kind key={kind} property={property} kind={kind} data={data} />)}
    </>
  );
}

export default function Assessments({ property, tab }) {
  const { signedIn } = useSession(), t = useT();
  return signedIn ? <Stored property={property} tab={tab} /> : <p className="statfoot">{t("Valuation and survey records need the .NET version with sign-in.")}</p>;
}
