import { createContext, useContext, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useT } from "./i18n/index.jsx";

export const UiContext = createContext(null);
export const useUi = () => useContext(UiContext);

const tones = {
  green: ["Verified", "Completed", "Active", "Issued", "Indexed", "Reviewed", "Drafted", "Complete", "Match deed", "Low", "Ready for review", "Archived"],
  red: ["Adverse finding", "Rejected", "Disputed", "High", "Missing", "Missing link", "Needs review", "Investigate", "Open", "Overdue"],
  blue: ["Not available", "Withdrawn", "Superseded", "To verify", "Not assessed", "Not started", "Not initiated", "To be assigned", "Data source required", "Not uploaded", "Workflow step", "To assess", "Valuation scheduled", "Verification in progress", "In progress", "Invited", "Data required"],
};
export function Pill({ children, tone }) {
  const t = useT();
  // The tone is chosen from the English value; only the label is translated.
  const auto = Object.keys(tones).find(key => tones[key].includes(children)) || "amber";
  return <span className={`pill ${tone || auto}`}>{t(children)}</span>;
}

export function Heading({ title, sub, children }) {
  const t = useT();
  return (
    <div className="heading">
      <div><div className="eyebrow">{t("Property Intelligence Platform")}</div><h1>{t(title)}</h1><p>{t(sub)}</p></div>
      <div className="actions">{children}</div>
    </div>
  );
}

export function Stats({ items }) {
  const t = useT();
  return (
    <div className="grid stats">
      {items.map(([label, value, foot, icon]) => (
        <div className="card" key={label}>
          <div className="statlabel">{t(label)}<span className="staticon" aria-hidden="true">{icon}</span></div>
          <div className="statnum">{t(value)}</div>
          <div className="statfoot">{t(foot)}</div>
        </div>
      ))}
    </div>
  );
}

// Marks the place where something is being entered or changed, so it does not look like what is only shown.
export function EditPanel({ title, name, onClose, children }) {
  const t = useT();
  return (
    <section className="editpanel" aria-label={`${t(title)}${name ? `: ${name}` : ""}`}>
      <div className="editbar"><b><span aria-hidden="true">✎</span> {t(title)}{name && `: ${name}`}</b>
        {onClose && <button type="button" className="btn" onClick={onClose}>{t("Close")}</button>}</div>
      {children}
    </section>
  );
}

export function Card({ title, aside, className = "", id, children }) {
  const t = useT();
  return (
    <div className={`card ${className}`} id={id}>
      {title && <div className="sectionhead"><h2>{t(title)}</h2>{typeof aside === "string" ? <span>{t(aside)}</span> : aside}</div>}
      {children}
    </div>
  );
}

// rows: arrays of cells. `status` lists the columns to show as pills.
export function Table({ headers, rows, status = [] }) {
  const t = useT();
  return (
    <div className="tablewrap">
      <table>
        <thead><tr>{headers.map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => <td key={j}>{status.includes(j) ? <Pill>{cell}</Pill> : j === 0 ? <strong>{t(cell)}</strong> : t(cell)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="statfoot">{t("Nothing to show.")}</p>}
    </div>
  );
}

export function Rows({ items, tone, label }) {
  const t = useT();
  return items.map(item => {
    const [text, status] = Array.isArray(item) ? item : [item, label];
    return <div className="listrow" key={text}><span>{t(text)}</span><Pill tone={tone}>{status}</Pill></div>;
  });
}

export function Facts({ items }) {
  const t = useT();
  // Particulars that do not apply to this property, such as a flat number for farmland, are left out.
  const optional = ["Sub-division", "Plot number", "Flat number", "Building", "Door number"];
  return <div className="keyvalue">{items.filter(([k, v]) => v || !optional.includes(k)).map(([k, v]) => <div className="kv" key={k}><small>{t(k)}</small><b>{t(v) || "—"}</b></div>)}</div>;
}

export function Meter({ label, value, suffix = "%" }) {
  const t = useT();
  return (
    <div className="listrow" style={{ display: "block" }}>
      <div className="statlabel"><b>{t(label)}</b><span>{value}{suffix}</span></div>
      <div className="progress"><span style={{ width: `${value}%` }} /></div>
    </div>
  );
}

export function Events({ items }) {
  const t = useT();
  return (
    <div className="activity">
      {items.map(([title, detail, when]) => <div className="event" key={title}><b>{t(title)}</b><small>{t(detail)} · {t(when)}</small></div>)}
    </div>
  );
}

// A button for features that have no backend yet.
export function Demo({ children, primary }) {
  const { toast } = useUi(), t = useT();
  return <button type="button" className={`btn unavailable ${primary ? "primary" : ""}`} aria-disabled="true" title={t("Not connected yet: demo only.")} onClick={() => toast("Not connected yet: demo only.")}>{t(children)}</button>;
}

export function Loading({ error }) {
  const t = useT();
  // What could not be loaded may load on a second try: the page is asked for again.
  return error ? <p className="error" role="alert">{t(error)} <button type="button" className="btn" onClick={() => window.location.reload()}>{t("Try again")}</button></p> : <p role="status">{t("Loading…")}</p>;
}

export const PropertyLink = ({ id, children }) => <Link to={`/properties/${id}`}>{children}</Link>;

export function Modal({ title, onClose, children }) {
  const ref = useRef(null), t = useT();
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={t(title)}>
      <div className="sectionhead"><h2>{t(title)}</h2><button type="button" className="btn" onClick={onClose} aria-label={t("Close")}>✕</button></div>
      {children}
    </dialog>
  );
}
