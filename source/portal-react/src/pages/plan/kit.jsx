// Pieces every screen of a plan uses: loading and saving the plan, amounts, extents, forms and side panels.
import { useCallback, useEffect, useRef, useState } from "react";
import { post, useApi } from "../../api.js";
import { Pill, useUi } from "../../components.jsx";
import { shownDay } from "../../dates.js";
import { useT } from "../../i18n/index.jsx";
import { join, shown, split, unitSystems } from "../../../server/plan/units.js";

// The plan of a project, and `send` to change it. Each change carries the version the page holds, so a change made by
// someone else meanwhile is not overwritten, and a key, so a request sent twice counts once.
export function usePlan(projectId, query, as) {
  const { toast, changed } = useUi(), [version, setVersion] = useState(0), [fresh, setFresh] = useState(null);
  const { data, error } = useApi(`/projects/${projectId}/plan${query}`, version);
  useEffect(() => { setFresh(null); }, [data]);
  const plan = fresh ?? data;
  const busy = useRef(false);
  const send = useCallback(async (path, body = {}, note) => {
    if (busy.current) return null;
    busy.current = true;
    try {
      const next = await post(`/projects/${projectId}/plan${path ? `/${path}` : ""}${query}`, { ...body, rev: plan?.rev, key: crypto.randomUUID(), ...(as ? { as } : {}) });
      setFresh(next); changed();
      if (note) toast(note);
      return next;
    } catch (e) {
      toast(e.message);
      // The plan changed under the page: show the latest.
      if (/Reload the page/.test(e.message)) setVersion(v => v + 1);
      return null;
    } finally { busy.current = false; }
  }, [projectId, query, as, plan?.rev, toast, changed]);
  return { plan, error, send, reload: () => setVersion(v => v + 1) };
}

// ₹ in the Indian way: 3.6 Cr, 12.5 L, or in full with grouping.
export function rupees(n, full = false) {
  if (n === null || n === undefined || n === "") return "—";
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  const sign = v < 0 ? "−" : "", a = Math.abs(v);
  if (full || a < 100000) return `${sign}₹${Math.round(a).toLocaleString("en-IN")}`;
  if (a >= 1e7) return `${sign}₹${(a / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Cr`;
  return `${sign}₹${(a / 1e5).toLocaleString("en-IN", { maximumFractionDigits: 2 })} L`;
}
export const day = d => (d ? shownDay(d) : "—");
export const ext = (sqft, unit) => shown(sqft, unit);
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// An extent typed as the project counts land (acres and guntas, hectares…) and sent as square feet.
export function ExtentInput({ name, label, value, unit = "acre-gunta", required, onChange }) {
  const t = useT(), system = unitSystems[unit] ?? unitSystems["acre-gunta"];
  const [parts, setParts] = useState(() => (value ? split(value, unit).map(String) : system.parts.map(() => "")));
  useEffect(() => { setParts(value ? split(value, unit).map(String) : system.parts.map(() => "")); }, [value, unit]);
  const sqft = join(parts, unit);
  const set = (i, v) => { const next = parts.map((p, j) => (j === i ? v : p)); setParts(next); onChange?.(join(next, unit)); };
  return (
    <label className="extent">{t(label)}{required && <span className="need" aria-hidden="true"> *</span>}
      <span className="extent-boxes">
        {system.parts.map(([part, short], i) => (
          <span key={part}><input inputMode="decimal" aria-label={`${t(label)} (${short})`} value={parts[i] ?? ""} onChange={e => set(i, e.target.value)} /><small>{short}</small></span>
        ))}
      </span>
      <input type="hidden" name={name} value={sqft ?? ""} />
      {sqft === null && <small className="error">{t(system.parts.length > 1 ? `The second box must be less than ${system.per}` : "Enter a number")}</small>}
    </label>
  );
}

// The form fields of a register (server/plan/registers.js) or any list of the same shape.
export function Fields({ fields, values = {}, meta, plan, unit, only }) {
  const t = useT();
  const people = meta.people ?? [], parcels = plan.parcels.filter(p => p.stage !== "Dropped"), leaves = plan.activities.filter(a => !a.hasChildren);
  return fields.filter(f => !only || only.includes(f.name)).map(f => {
    const v = values[f.name] ?? "", common = { name: f.name, required: f.required, defaultValue: v };
    const head = <>{t(f.label)}{f.required && <span className="need" aria-hidden="true"> *</span>}</>;
    switch (f.type) {
      case "long": return <label key={f.name} className="full">{head}<textarea rows={3} maxLength={4000} {...common} /></label>;
      case "day": return <label key={f.name}>{head}<input type="date" {...common} /></label>;
      case "pick": return <label key={f.name}>{head}<select {...common}>{!f.required ? null : <option value="">{t("Choose…")}</option>}{f.options.map(o => <option key={o} value={o}>{t(o)}</option>)}</select></label>;
      case "person": return <label key={f.name}>{head}<select {...common}><option value="">{t("Nobody yet")}</option>{people.map(p => <option key={p}>{p}</option>)}</select></label>;
      case "parcel": return <label key={f.name}>{head}<select {...common}><option value="">{t("Whole project")}</option>{parcels.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>;
      case "activity": return <label key={f.name}>{head}<select {...common}><option value="">{t("None")}</option>{leaves.map(a => <option key={a.id} value={a.id}>{a.code} {a.name}</option>)}</select></label>;
      case "line": return <label key={f.name}>{head}<select {...common}><option value="">{t("None")}</option>{(plan.money?.lines ?? []).map(l => <option key={l.id} value={l.id}>{l.category} · {l.name}</option>)}</select></label>;
      case "score": return <label key={f.name}>{head}<select {...common}><option value="">—</option>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} · {t(["Rare", "Unlikely", "Possible", "Likely", "Almost certain"][n - 1])}</option>)}</select></label>;
      case "bool": return <label key={f.name} className="check full"><input type="checkbox" name={f.name} defaultChecked={!!v} /> {t(f.label)}</label>;
      case "signedExtent": return <ExtentDelta key={f.name} field={f} value={v} unit={unit} />;
      case "money": case "signed": return <label key={f.name}>{head} (₹)<input inputMode="numeric" {...common} /></label>;
      case "number": return <label key={f.name}>{head}<input type="number" min={f.min} max={f.max} step="any" {...common} /></label>;
      default: return <label key={f.name}>{head}<input maxLength={200} list={f.suggestions ? `${f.name}-list` : undefined} {...common} />{f.suggestions && <datalist id={`${f.name}-list`}>{f.suggestions.map(s => <option key={s} value={s} />)}</datalist>}</label>;
    }
  });
}
function ExtentDelta({ field, value, unit }) {
  const t = useT(), [sign, setSign] = useState(Number(value) < 0 ? "-" : "+"), [abs, setAbs] = useState(Math.abs(Number(value) || 0));
  return <div className="full extentdelta">
    <label>{t(field.label)}<select value={sign} onChange={e => setSign(e.target.value)}><option value="+">{t("Add")}</option><option value="-">{t("Take away")}</option></select></label>
    <ExtentInput label="Extent" value={abs} unit={unit} onChange={v => setAbs(v ?? 0)} />
    <input type="hidden" name={field.name} value={sign === "-" ? -abs : abs} />
  </div>;
}

// A form's values, with check boxes as true or false and nothing left out.
export const formValues = form => {
  const out = Object.fromEntries(new FormData(form));
  for (const box of form.querySelectorAll("input[type=checkbox][name]")) out[box.name] = box.checked;
  return out;
};

// A panel at the side for one record: what it shows and how it is changed.
export function Drawer({ title, sub, onClose, children, wide }) {
  const t = useT(), ref = useRef(null);
  useEffect(() => {
    const key = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    ref.current?.querySelector("input, select, textarea, button")?.focus();
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return <div className="drawer-back" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <aside className={`drawer ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={t(title)} ref={ref}>
      <header><div><h2>{t(title)}</h2>{sub && <small>{sub}</small>}</div><button type="button" className="btn" onClick={onClose} aria-label={t("Close")}>✕</button></header>
      <div className="drawer-body">{children}</div>
    </aside>
  </div>;
}

// Asks before something that cannot be undone.
export function useConfirm() {
  const t = useT();
  return words => window.confirm(t(words));
}

const healthTone = { Green: "green", Amber: "amber", Red: "red", "Not assessed": "blue" };
export const Health = ({ value }) => <Pill tone={healthTone[value] ?? "blue"}>{value}</Pill>;
const statusTone = { Completed: "green", "In progress": "blue", Delayed: "red", Blocked: "red", Waiting: "grey", "Not started": "grey", "Not scheduled": "grey" };
export const Status = ({ value }) => <Pill tone={statusTone[value]}>{value}</Pill>;

// A bar that says how much of a whole is done, with the figures beside it.
export function Bar({ value, total, tone = "", label }) {
  const p = total ? Math.min(100, (value / total) * 100) : 0;
  return <span className={`bar ${tone}`} role="img" aria-label={label ?? `${Math.round(p)}%`}><i style={{ width: `${p}%` }} /></span>;
}

// Nothing recorded yet: says what the list is for and offers the first step.
export function Empty({ text, children }) {
  const t = useT();
  return <div className="empty"><p>{t(text)}</p>{children}</div>;
}

// A table as a CSV file, which Excel and other spreadsheets open. Numbers stay numbers; text with commas is quoted.
export function downloadCsv(name, headers, rows) {
  const cell = v => { const s = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const text = "\ufeff" + [headers, ...rows].map(r => r.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
  a.href = url; a.download = `${name.replace(/[^\w.-]+/g, "-")}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function CsvButton({ name, headers, rows, label = "Export CSV" }) {
  const t = useT();
  return <button type="button" className="btn" onClick={() => downloadCsv(name, headers.map(h => t(h)), rows())}>{t(label)}</button>;
}

// Parcels on a plain drawing: each boundary as recorded, or a point where only a location is known. North is up.
// It is drawn from the team's points, not from survey sketches, and shows no streets: "Open in Google Maps" does that.
export function LandMap({ parcels, overlaps = [], selected, onPick, height = 420 }) {
  const t = useT();
  const shapes = parcels.filter(p => p.stage !== "Dropped").map(p => {
    const pts = p.boundary?.length >= 3 ? p.boundary : p.location ? [p.location.split(",").map(Number)] : [];
    return { p, pts };
  }).filter(s => s.pts.length);
  if (!shapes.length) return <p className="statfoot">{t("Record a location or a boundary on a parcel to see it on the map.")}</p>;
  const all = shapes.flatMap(s => s.pts), lat0 = all.reduce((a, q) => a + q[0], 0) / all.length, k = Math.cos(lat0 * Math.PI / 180);
  const xs = all.map(q => q[1] * k), ys = all.map(q => q[0]), minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 0.002), W = 760, H = height, pad = 40, scale = (Math.min(W, H) - 2 * pad) / span;
  const X = q => pad + (q[1] * k - minX) * scale + (W - 2 * pad - (maxX - minX) * scale) / 2, Y = q => H - pad - (q[0] - minY) * scale - (H - 2 * pad - (maxY - minY) * scale) / 2;
  const bad = new Set(overlaps.flatMap(o => [o.a, o.b])), metres = span * 111320 / 4, bar = metres > 1000 ? `${Math.round(metres / 100) / 10} km` : `${Math.round(metres)} m`;
  const tone = p => (bad.has(p.id) ? "lm-bad" : p.owners?.length && p.owners.every(o => o.registeredOn) ? "lm-done" : p.owners?.some(o => o.agreementOn) ? "lm-signed" : "lm-open");
  return <div>
    <svg viewBox={`0 0 ${W} ${H}`} className="landmap" role="img" aria-label={t("Map of the parcels")}>
      <rect x="0" y="0" width={W} height={H} className="lm-back" />
      {shapes.map(({ p, pts }) => pts.length >= 3
        ? <polygon key={p.id} points={pts.map(q => `${X(q)},${Y(q)}`).join(" ")} className={`${tone(p)} ${selected === p.id ? "on" : ""}`} onClick={() => onPick?.(p.id)}><title>{p.name}</title></polygon>
        : <circle key={p.id} cx={X(pts[0])} cy={Y(pts[0])} r="9" className={`${tone(p)} ${selected === p.id ? "on" : ""}`} onClick={() => onPick?.(p.id)}><title>{p.name}</title></circle>)}
      {shapes.map(({ p, pts }) => { const cx = pts.reduce((a, q) => a + X(q), 0) / pts.length, cy = pts.reduce((a, q) => a + Y(q), 0) / pts.length; return <text key={p.id} x={cx} y={cy - (pts.length < 3 ? 14 : 0)} className="lm-label">{p.name}</text>; })}
      <g className="lm-north"><path d={`M${W - 30} 18 l8 20 h-16z`} /><text x={W - 30} y="52">N</text></g>
      <g className="lm-scale"><line x1="20" x2={20 + (metres / 111320) * scale} y1={H - 16} y2={H - 16} /><text x="20" y={H - 22}>{bar}</text></g>
    </svg>
    <div className="timelegend"><span><i className="lm-k lm-open" />{t("Not signed")}</span><span><i className="lm-k lm-signed" />{t("Under agreement")}</span><span><i className="lm-k lm-done" />{t("Registered")}</span><span><i className="lm-k lm-bad" />{t("Overlap")}</span><span>{t("From points the team recorded, not survey sketches.")}</span></div>
  </div>;
}
