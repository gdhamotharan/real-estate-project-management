// How this project's plan works: who approves what, who stands in for whom, who sees only some parcels, work added to
// every new parcel, the photos a site visit must take, and the project's own holidays. The project manager sets these.
import { useState } from "react";
import { Card } from "../../components.jsx";
import { Empty, day, formValues } from "./kit.jsx";

export function PlanSettings({ plan, send, t }) {
  const can = plan.can.manage, team = [...new Set(plan.meta.members.map(m => m.name))].sort(), roles = plan.meta.roles;
  if (!can) return <Card title="Settings"><Empty text="The project manager sets how the plan works." /></Card>;
  return <>
    <Routes plan={plan} send={send} t={t} team={team} roles={roles} />
    <div className="grid two mt">
      <Delegations plan={plan} send={send} t={t} team={team} />
      <Scopes plan={plan} send={send} t={t} />
    </div>
    <div className="grid two mt">
      <Card title="Work added to every new parcel">
        <form className="form" onSubmit={e => { e.preventDefault(); send("settings", { extraWork: new FormData(e.target).get("extraWork") }, "Saved"); }}>
          <p className="statfoot full">{t("Each parcel gets the standard activities for its deal type (outright purchase, joint development, joint venture or redevelopment). Lines here are added after its site inspection, one after another. Parcels already added keep their work.")}</p>
          <label className="full">{t("One line each: name | working days | workstream")}<textarea name="extraWork" rows={5} defaultValue={plan.extraWork.map(l => [l.name, l.days, l.stream].filter(x => x !== "").join(" | ")).join("\n")} placeholder={"Check the village map | 2 | Survey and Boundary\nMeet the village panchayat | 1"} /></label>
          <button className="btn primary">{t("Save")}</button>
        </form>
      </Card>
      <Card title="Photos a site visit must take">
        <form className="form" onSubmit={e => { e.preventDefault(); send("settings", { photos: String(new FormData(e.target).get("photos")).split("\n").map(x => x.trim()).filter(Boolean) }, "Saved"); }}>
          <p className="statfoot full">{t("The field app asks for each of these, with the position, direction and time it was taken.")}</p>
          <label className="full">{t("One photo a line")}<textarea name="photos" rows={5} defaultValue={plan.photos.join("\n")} /></label>
          <button className="btn primary">{t("Save")}</button>
        </form>
      </Card>
    </div>
    <Holidays plan={plan} send={send} t={t} />
  </>;
}

function Routes({ plan, send, t, team, roles }) {
  const [routes, setRoutes] = useState(() => JSON.parse(JSON.stringify(plan.routes)));
  const set = (kind, i, k, v) => setRoutes(r => ({ ...r, [kind]: r[kind].map((s, j) => (j === i ? { ...s, [k]: v, ...(k === "person" && v ? { role: "" } : k === "role" && v ? { person: "" } : {}) } : s)) }));
  return <Card title="Approval routes">
    <p className="statfoot">{t("Each step names a person on the team or a project role. An item is approved when every step has approved it, in order. With no steps the project manager decides. Nobody decides what they asked for.")}</p>
    <div className="routes">{Object.entries(plan.meta.routeKinds).map(([kind, label]) => <div key={kind}>
      <h3>{t(label)}</h3>
      {(routes[kind] ?? []).map((s, i) => <div className="routerow" key={i}>
        <label>{t("Step")}<input value={s.name} onChange={e => set(kind, i, "name", e.target.value)} placeholder={t("Legal review")} /></label>
        <label>{t("Person")}<select value={s.person} onChange={e => set(kind, i, "person", e.target.value)}><option value="">—</option>{team.map(p => <option key={p}>{p}</option>)}</select></label>
        <label>{t("or role")}<select value={s.role} onChange={e => set(kind, i, "role", e.target.value)}><option value="">—</option>{roles.map(r => <option key={r} value={r}>{t(r)}</option>)}</select></label>
        <button type="button" className="btn" onClick={() => setRoutes(r => ({ ...r, [kind]: r[kind].filter((_, j) => j !== i) }))}>{t("Remove")}</button>
      </div>)}
      {!(routes[kind] ?? []).length && <p className="statfoot">{t("The project manager decides.")}</p>}
      <button type="button" className="btn" onClick={() => setRoutes(r => ({ ...r, [kind]: [...(r[kind] ?? []), { name: "", person: "", role: "" }] }))}>{t("＋ Add step")}</button>
    </div>)}</div>
    <button type="button" className="btn primary mt" onClick={() => send("settings", { routes }, "Routes saved")}>{t("Save routes")}</button>
  </Card>;
}

function Delegations({ plan, send, t, team }) {
  const [list, setList] = useState(plan.delegations);
  const set = (i, k, v) => setList(l => l.map((d, j) => (j === i ? { ...d, [k]: v } : d)));
  return <Card title="Who stands in for whom">
    <p className="statfoot">{t("While away, an approver's steps can be taken by someone else on the team. The history says who acted for whom.")}</p>
    {list.map((d, i) => <div className="routerow" key={i}>
      <label>{t("Approver")}<select value={d.from} onChange={e => set(i, "from", e.target.value)}><option value="">—</option>{team.map(p => <option key={p}>{p}</option>)}</select></label>
      <label>{t("Stands in")}<select value={d.to} onChange={e => set(i, "to", e.target.value)}><option value="">—</option>{team.map(p => <option key={p}>{p}</option>)}</select></label>
      <label>{t("From")}<input type="date" value={d.fromDay} onChange={e => set(i, "fromDay", e.target.value)} /></label>
      <label>{t("To")}<input type="date" value={d.toDay} onChange={e => set(i, "toDay", e.target.value)} /></label>
      <button type="button" className="btn" onClick={() => setList(l => l.filter((_, j) => j !== i))}>{t("Remove")}</button>
    </div>)}
    <div className="actions mt"><button type="button" className="btn" onClick={() => setList([...list, { from: "", to: "", fromDay: "", toDay: "" }])}>{t("＋ Add")}</button>
      <button type="button" className="btn primary" onClick={() => send("settings", { delegations: list }, "Saved")}>{t("Save")}</button></div>
  </Card>;
}

function Scopes({ plan, send, t }) {
  const [list, setList] = useState(plan.scopes), parcels = plan.parcels.filter(p => p.stage !== "Dropped");
  return <Card title="People who see only some parcels">
    <p className="statfoot">{t("Useful for an outside advocate or surveyor: they see the chosen parcels, their work and risks, and the project-wide work, nothing else. The server enforces this.")}</p>
    {list.map((x, i) => <div key={i} className="surveycard">
      <div className="routerow"><label>{t("Person")}<select value={x.person} onChange={e => setList(l => l.map((y, j) => (j === i ? { ...y, person: e.target.value } : y)))}><option value="">—</option>{plan.meta.people.map(p => <option key={p}>{p}</option>)}</select></label>
        <span /><span /><button type="button" className="btn" onClick={() => setList(l => l.filter((_, j) => j !== i))}>{t("Remove")}</button></div>
      <div className="actions">{parcels.map(p => <label key={p.id} className="check"><input type="checkbox" checked={x.parcelIds.includes(p.id)} onChange={e => setList(l => l.map((y, j) => (j === i ? { ...y, parcelIds: e.target.checked ? [...y.parcelIds, p.id] : y.parcelIds.filter(id => id !== p.id) } : y)))} /> {p.name}</label>)}</div>
    </div>)}
    {!parcels.length && <p className="statfoot">{t("Add parcels first.")}</p>}
    <div className="actions mt"><button type="button" className="btn" onClick={() => setList([...list, { person: "", parcelIds: [] }])} disabled={!parcels.length}>{t("＋ Add")}</button>
      <button type="button" className="btn primary" onClick={() => send("settings", { scopes: list }, "Saved")}>{t("Save")}</button></div>
  </Card>;
}

function Holidays({ plan, send, t }) {
  const list = plan.calendar.holidays ?? [];
  return <Card title="Project holidays" className="mt" aside={`${plan.meta.holidays} ${t("organization holidays also apply")}`}>
    <p className="statfoot">{t("Days off for this project only, such as a local festival. Sundays, the national holidays and the organization's holidays always count.")}</p>
    {list.map(h => <div className="listrow" key={h.day}><span>{day(h.day)} · {h.name}</span><button type="button" className="btn" onClick={() => send("settings", { holidays: list.filter(x => x.day !== h.day) }, "Removed")}>{t("Remove")}</button></div>)}
    <form className="actions mt" onSubmit={e => { e.preventDefault(); const v = formValues(e.target); send("settings", { holidays: [...list, { day: v.day, name: v.name }] }, "Holiday added"); e.target.reset(); }}>
      <input type="date" name="day" required aria-label={t("Date")} /><input name="name" required placeholder={t("Name")} aria-label={t("Name")} className="grow" /><button className="btn primary">{t("Add holiday")}</button>
    </form>
    <h3>{t("Days of the week off besides Sunday")}</h3>
    <form className="actions" onSubmit={e => { e.preventDefault(); const v = formValues(e.target); send("charter", { weekend: [1, 2, 3, 4, 5, 6].filter(n => v[`w${n}`]) }, "Saved"); }}>
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => <label key={d} className="check"><input type="checkbox" name={`w${i + 1}`} defaultChecked={plan.calendar.weekend?.includes(i + 1)} /> {t(d)}</label>)}
      <button className="btn">{t("Save")}</button>
    </form>
  </Card>;
}
