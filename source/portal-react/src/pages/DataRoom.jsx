// The transaction data room, shown on the property's Transactions tab.
import { when } from "../../server/clock.js";
import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, Loading, Modal, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import "./titles.css";

const levelNames = { none: "No access", view: "Preview only", download: "Preview and download" };

// A one-line form. `fields` are [name, placeholder, type, options]; clears itself after a successful send.
function Add({ fields, label, onSend }) {
  const t = useT();
  const start = () => Object.fromEntries(fields.map(([name, , , options]) => [name, options?.[0]?.[0] ?? ""]));
  const [values, setValues] = useState(start);
  const submit = async event => {
    event.preventDefault();
    if (await onSend(values)) setValues(start());
  };
  return (
    <form className="room-add" onSubmit={submit}>
      {fields.map(([name, hint, type = "text", options]) => {
        const props = { key: name, name, "aria-label": t(hint), value: values[name], onChange: e => setValues(v => ({ ...v, [name]: e.target.value })) };
        if (type === "select") return <select {...props}>{options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}</select>;
        return <input {...props} type={type} placeholder={t(hint)} title={t(hint)} />;
      })}
      <button className="btn">{t(label)}</button>
    </form>
  );
}

// What one participant sees: only the documents shared with them.
function ParticipantView({ roomId, participant, onClose, send }) {
  const t = useT(), { version } = useUi();
  const { data, error } = useApi(`/rooms/${roomId}/as/${participant.id}`, version);
  const [preview, setPreview] = useState(null);
  const open = async doc => { if (await send("open", { participant: participant.id, document: doc.id })) setPreview(doc); };
  return (
    <Modal title="Participant view" onClose={onClose}>
      {!data ? <Loading error={error} /> : <>
        <h3>{participant.name} · {t(participant.role)}</h3>
        <p className="statfoot">{t("Only the documents shared with this participant appear here.")}</p>
        {data.documents.length ? data.documents.map(d => (
          <div className="listrow" key={d.id}>
            <div><b>{d.name}</b><small>{t(levelNames[d.level])}</small></div>
            <button type="button" className="btn" onClick={() => open(d)}>{t("Preview")}</button>
          </div>
        )) : <p>{t("Nothing is shared with this participant.")}</p>}
        {preview && (
          <div className="room-preview" data-mark={`${participant.name} · ${data.id}`}>
            <b>{preview.name}</b>
            <p>{t("No file is stored yet, so there is nothing to show or download. This is where the watermarked document will appear.")}</p>
          </div>
        )}
      </>}
    </Modal>
  );
}

function Room({ id, roles, actor }) {
  const t = useT(), { version, toast, changed } = useUi();
  const { data: room, error } = useApi(`/rooms/${id}`, version);
  const [seeing, setSeeing] = useState(null);
  if (!room) return <Loading error={error} />;
  const closed = room.status === "Closed";
  const send = async (action, body) => {
    try {
      await post(`/rooms/${id}/${action}`, { actor, ...body });
      changed();
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    }
  };
  const documentName = docId => room.documents.find(d => d.id === docId)?.name ?? "";
  return (
    <>
      {!room.persistent && <p className="statfoot">{t("Entries are lost when the page is reloaded.")}</p>}

      <h3>{t("Participants")}</h3>
      {room.participants.map(p => (
        <div className="listrow" key={p.id}>
          <div><b>{p.name}</b><small>{t(p.role)} · {p.expires ? `${t("Access until")} ${p.expires}` : t("No expiry")}</small></div>
          <div className="rowend">
            {p.expired && <Pill>Access expired</Pill>}
            <button type="button" className="btn" disabled={closed || p.expired} onClick={() => setSeeing(p)}>{t("View as")}</button>
            <button type="button" className="btn" disabled={closed} onClick={() => window.confirm(t("Remove this participant?")) && send("remove", { participant: p.id })}>{t("Remove")}</button>
          </div>
        </div>
      ))}
      {!closed && <Add label="Add participant" onSend={v => send("participant", v)} fields={[["name", "Participant name"], ["role", "Role", "select", roles.map(r => [r, r])], ["expires", "Access until", "date"]]} />}
      <p className="statfoot">{t("No invitation is sent. Email is not connected.")}</p>

      <h3>{t("Documents and permissions")}</h3>
      {room.documents.length ? (
        <div className="tablewrap"><table>
          <thead><tr><th scope="col">{t("Document")}</th>{room.participants.map(p => <th key={p.id} scope="col">{p.name}</th>)}</tr></thead>
          <tbody>{room.documents.map(d => (
            <tr key={d.id}>
              <td><strong>{d.name}</strong>{d.category && <small> · {d.category}</small>}</td>
              {room.participants.map(p => (
                <td key={p.id}>
                  <select className="room-level" aria-label={`${d.name} · ${p.name}`} disabled={closed} value={room.access[p.id]?.[d.id] ?? "none"} onChange={e => send("access", { participant: p.id, document: d.id, level: e.target.value })}>
                    {Object.entries(levelNames).map(([value, name]) => <option key={value} value={value}>{t(name)}</option>)}
                  </select>
                </td>
              ))}
            </tr>
          ))}</tbody>
        </table></div>
      ) : <p className="statfoot">{t("No document listed yet. Nothing is shared until you give permission.")}</p>}
      {!closed && <Add label="List document" onSend={v => send("document", v)} fields={[["name", "Document name"], ["category", "Category"]]} />}

      <h3>{t("Document request checklist")}</h3>
      {room.requests.map(r => (
        <div className="listrow" key={r.id}>
          <div><b>{r.text}</b>{r.documentId && <small>{documentName(r.documentId)}</small>}</div>
          {r.documentId ? <Pill tone="green">Received</Pill>
            : !closed && room.documents.length
              ? <select className="room-level" aria-label={t("Answer with")} value="" onChange={e => send("fulfil", { request: r.id, document: e.target.value })}>
                <option value="">{t("Answer with")}…</option>
                {room.documents.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              : <Pill>Pending</Pill>}
        </div>
      ))}
      {!closed && <Add label="Request document" onSend={v => send("request", v)} fields={[["text", "Document needed"]]} />}

      <h3>{t("Comments")}</h3>
      {room.comments.map((c, i) => <div className="listrow" key={i}><div><b>{c.text}</b><small>{c.by} · {when(c.at)}{c.documentId && ` · ${documentName(c.documentId)}`}</small></div></div>)}
      {!closed && <Add label="Add comment" onSend={v => send("comment", v)} fields={[["text", "Comment"], ["document", "About", "select", [["", "Whole transaction"], ...room.documents.map(d => [d.id, d.name])]]]} />}

      <details>
        <summary>{t("Access history")} ({room.log.length})</summary>
        {[...room.log].reverse().map((h, i) => <div className="listrow" key={i}><div><b>{t(h.action)}</b><small>{h.actor} · {when(h.at)} · {h.detail}</small></div></div>)}
      </details>

      {!closed && <p><button type="button" className="btn" onClick={() => window.confirm(t("Close the transaction? Participants lose access and nothing more can be changed.")) && send("close", {})}>{t("Close transaction")}</button></p>}
      {seeing && <ParticipantView roomId={id} participant={seeing} send={send} onClose={() => setSeeing(null)} />}
    </>
  );
}

export default function DataRoom({ property }) {
  const t = useT(), { version, toast, changed } = useUi(), { signedIn } = useSession();
  const { data, error } = useApi(`/rooms?propertyId=${property.id}`, version);
  const [chosen, setChosen] = useState("");
  const [actor, setActor] = useState("");
  if (!data) return <Loading error={error} />;
  const room = data.items.find(r => r.id === chosen) ?? data.items.at(-1);
  const create = async values => {
    try {
      const made = await post("/rooms", { ...values, propertyId: property.id, actor });
      setChosen(made.id);
      changed();
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    }
  };
  return (
    <Card className="mb" title="Transaction data room" aside={room && <Pill tone={room.status === "Open" ? "blue" : "green"}>{room.status === "Open" ? "Open data room" : "Closed"}</Pill>}>
      <p className="statfoot">{t(signedIn ? "No files are stored yet, and participants cannot sign in: staff preview what each participant would see." : "Demonstration only: there is no sign-in or file storage yet, so these permissions do not protect real documents.")}</p>
      <div className="room-add">
        {!signedIn && <input aria-label={t("Your name")} placeholder={t("Your name")} value={actor} onChange={e => setActor(e.target.value)} />}
        {data.items.length > 1 && (
          <select aria-label={t("Data room")} value={room.id} onChange={e => setChosen(e.target.value)}>
            {data.items.map(r => <option key={r.id} value={r.id}>{r.id} · {r.name}</option>)}
          </select>
        )}
      </div>
      <Add label="Create data room" onSend={create} fields={[["name", "Name of the new data room"], ["purpose", "Purpose", "select", data.purposes.map(p => [p, p])]]} />
      {/* Which room this is, so nobody works in the wrong one. */}
      {room && <h3 className="roomname">{room.name} <small className="statfoot">{room.id}{room.purpose && ` · ${t(room.purpose)}`}</small></h3>}
      {room && <Room key={room.id} id={room.id} roles={data.roles} actor={actor} />}
    </Card>
  );
}
