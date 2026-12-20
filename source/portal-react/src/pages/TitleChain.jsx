import { useState } from "react";
import DeedHistory from "./DeedHistory.jsx";
import { Link } from "react-router-dom";
import { post, useApi } from "../api.js";
import { Card, Loading, Modal, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { parts } from "../agreement/format.js";
import "./titles.css";

const day = iso => parts(iso)?.short ?? iso;

// A form in a dialog that posts to the API and shows any refusal.
function FormModal({ title, fields, initial, path, submit, onClose }) {
  const t = useT(), { toast, changed } = useUi(), { signedIn } = useSession();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const send = async event => {
    event.preventDefault();
    try {
      await post(path, values);
      changed();
      toast("Saved.");
      onClose();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <Modal title={title} onClose={onClose}>
      <form className="title-form" onSubmit={send}>
        {fields.filter(([name]) => !(signedIn && name === "actor")).map(([name, label, type = "text", options]) => {
          const props = { name, value: values[name] ?? "", onChange: e => setValues(v => ({ ...v, [name]: e.target.value })) };
          return (
            <label key={name}>{t(label)}
              {type === "select" ? <select {...props}>{options.map(o => <option key={o} value={o}>{t(o)}</option>)}</select>
                : type === "textarea" ? <textarea rows="2" {...props} />
                  : <input type={type} {...props} />}
            </label>
          );
        })}
        {error && <p className="error" role="alert">{t(error)}</p>}
        <button className="btn primary">{t(submit)}</button>
      </form>
    </Modal>
  );
}

function Entry({ item, onDecide }) {
  const t = useT();
  const facts = [["Document number", item.documentNo], ["Registration office", item.office], ["Survey number", item.survey], ["Land extent (sq.ft)", item.extent], ["Supporting document", item.evidence], ["Recorded by", item.recordedBy], ["Checked by", item.verifiedBy]];
  return (
    <li className="chain-step">
      <div className="chain-parties"><b>{item.from.join(", ")}</b><span aria-hidden="true">→</span><b>{item.to.join(", ")}</b></div>
      <div className="chain-head"><span>{t(item.type)} · {day(item.date)} · {item.id}</span><Pill>{item.status}</Pill></div>
      <dl>{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{v}</dd></div>)}</dl>
      <div className="chain-actions">
        {item.status === "Pending verification" && <>
          <button type="button" className="btn" onClick={() => onDecide(item, "Verified")}>{t("Verify")}</button>
          <button type="button" className="btn" onClick={() => onDecide(item, "Disputed")}>{t("Dispute")}</button>
        </>}
        <button type="button" className="btn" onClick={() => onDecide(item, "Withdrawn")}>{t("Withdraw")}</button>
      </div>
    </li>
  );
}

export default function TitleChain({ property, children }) {
  const t = useT(), { version } = useUi(), { signedIn } = useSession();
  const path = `/titles/${property.id}`;
  const { data, error } = useApi(path, version);
  const [adding, setAdding] = useState(false);
  const [deciding, setDeciding] = useState(null);
  if (!data) return <Loading error={error} />;

  const fields = [
    ["type", "Type of instrument", "select", data.types], ["from", "Previous owner (separate several with ;)"], ["to", "New owner (separate several with ;)"],
    ["date", "Date of transfer", "date"], ["documentNo", "Document number"], ["office", "Registration office"], ["survey", "Survey number"],
    ["extent", "Land extent (sq.ft)", "number"], ["evidence", "Supporting document"], ["actor", "Your name"],
  ];
  const names = list => list.join(", ") || "—";
  return (
    <>
      <Card title="Recorded title chain" aside={<button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ Add ownership transfer")}</button>}>
        <p className="statfoot">{t(signedIn ? "Oldest first." : "Oldest first. There is no sign-in yet, so names are not verified.")}{!data.persistent && <> {t("Entries are lost when the page is reloaded.")}</>}</p>
        {data.chain.length
          ? <ol className="chain">{data.chain.map(item => <Entry key={item.id} item={item} onDecide={(entry, decision) => setDeciding({ entry, decision })} />)}</ol>
          : <p>{t("No ownership transfer has been recorded.")}</p>}
        {!!data.withdrawn.length && <p className="statfoot">{t("Withdrawn entries")}: {data.withdrawn.map(w => w.id).join(", ")}</p>}
      </Card>

      {!!data.chain.length && <>
        <Card className="mt" title="Title observations" aside="For professional review; not a finding on title">
          {data.observations.length
            ? data.observations.map((o, i) => <div className="listrow" key={i}><div><b>{t(o.text)}</b><small>{o.detail}</small></div><Pill>{o.severity}</Pill></div>)
            : <p className="statfoot">{t("The checks found nothing to raise. This does not clear the title.")}</p>}
        </Card>
        <Card className="mt" title="Owners and relationships" aside="People, documents and other properties">
          <div className="tablewrap"><table>
            <thead><tr>{["Person", "Position", "Acquired by", "Transferred by", "Other properties"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
            <tbody>{data.parties.map(p => (
              <tr key={p.name}>
                <td><strong>{p.name}</strong></td>
                <td>{t(p.current ? "Current holder" : "Earlier owner")}</td>
                <td>{names(p.acquired)}</td>
                <td>{names(p.transferred)}</td>
                <td>{p.otherProperties.length ? p.otherProperties.map(id => <Link key={id} to={`/properties/${id}/ownership`}>{id} </Link>) : "—"}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </Card>
      </>}

      {/* The earlier sample layout stays until the property has a recorded chain. */}
      {!data.chain.length && children}

      {adding && <FormModal title="Add ownership transfer" fields={fields} path={path} submit="Record transfer" onClose={() => setAdding(false)}
        initial={{ type: data.types[0], survey: property.survey }} />}
      {deciding && <FormModal title={`${deciding.decision === "Verified" ? "Verify" : deciding.decision === "Disputed" ? "Dispute" : "Withdraw"} ${deciding.entry.id}`}
        fields={[["actor", "Your name"], ["comment", deciding.decision === "Verified" ? "Note" : "Reason", "textarea"]]}
        path={`${path}/${deciding.entry.id}`} submit="Confirm" initial={{ decision: deciding.decision }} onClose={() => setDeciding(null)} />}
      {signedIn && <DeedHistory path={`/deed-history/${property.id}`} withRelated />}
    </>
  );
}
