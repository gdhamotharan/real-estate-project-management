// The dashboard's charts, in plain SVG and HTML: a donut, stacked columns by month, stacked bars by person, an ordinal
// column set and simple bars. Each mark shows its numbers on hover or focus; legends carry the counts, so no colour
// stands alone. The colours are the validated categorical order (outcomes) and one blue ramp (turnaround, stages).
import { useRef, useState } from "react";
import { useT } from "../i18n/index.jsx";

export const outcomeColors = { "Pricing shared": "var(--viz-1)", Query: "var(--viz-2)", "Hold/Delete": "var(--viz-3)", "In progress": "var(--viz-4)", Others: "var(--viz-5)" };
const n = v => Number(v ?? 0).toLocaleString("en-IN");

// One tooltip per chart: a mark binds its lines, and the tip follows the pointer (or sits by the focused mark).
function useTip() {
  const box = useRef(null), [tip, setTip] = useState(null);
  const place = (e, lines) => {
    const r = box.current?.getBoundingClientRect(); if (!r) return;
    const src = e.clientX !== undefined && e.type !== "focus" ? { x: e.clientX, y: e.clientY } : (() => { const b = e.currentTarget.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top }; })();
    setTip({ x: src.x - r.left, y: src.y - r.top, lines, flip: src.x - r.left > r.width * 0.6 });
  };
  const bind = lines => ({ tabIndex: 0, onMouseMove: e => place(e, lines), onMouseEnter: e => place(e, lines), onFocus: e => place(e, lines), onMouseLeave: () => setTip(null), onBlur: () => setTip(null), "aria-label": lines.join(", ") });
  const el = tip && <div className="viz-tip" role="tooltip" style={{ left: tip.x, top: tip.y, transform: `translate(${tip.flip ? "calc(-100% - 12px)" : "12px"}, calc(-100% - 8px))` }}>
    <b>{tip.lines[0]}</b>{tip.lines.slice(1).map((l, i) => <span key={i}>{l}</span>)}
  </div>;
  return { box, bind, el };
}

export function Legend({ items }) {
  const t = useT();
  return <ul className="viz-legend">{items.map(([label, color, value]) => <li key={label}><i style={{ background: color }} />{t(label)}{value !== undefined && <b>{n(value)}</b>}</li>)}</ul>;
}

/** A donut of parts of a whole, with the total in the middle. */
export function Donut({ parts, total, caption }) {
  const t = useT(), { box, bind, el } = useTip(), R = 70, W = 22, C = 2 * Math.PI * R, sum = parts.reduce((s, p) => s + p.value, 0) || 1;
  let at = 0;
  return <div className="viz viz-donut" ref={box}>
    <svg viewBox="0 0 180 180" role="img" aria-label={`${t(caption)}: ${n(total)}`}>
      <circle cx="90" cy="90" r={R} fill="none" stroke="var(--viz-track)" strokeWidth={W} />
      {parts.filter(p => p.value).map(p => {
        const len = (p.value / sum) * C, gap = parts.filter(x => x.value).length > 1 ? Math.min(2, len / 2) : 0, seg = <circle key={p.label} cx="90" cy="90" r={R} fill="none" stroke={p.color} strokeWidth={W}
          strokeDasharray={`${len - gap} ${C - len + gap}`} strokeDashoffset={-at} transform="rotate(-90 90 90)" className="viz-mark" {...bind([t(p.label), `${n(p.value)} · ${Math.round((p.value / sum) * 100)}%`])} />;
        at += len; return seg;
      })}
      <text x="90" y="88" textAnchor="middle" className="viz-hero">{n(total)}</text>
      <text x="90" y="110" textAnchor="middle" className="viz-sub">{t(caption)}</text>
    </svg>
    <Legend items={parts.map(p => [p.label, p.color, p.value])} />
    {el}
  </div>;
}

/** Columns by month, each stacked by the keys in order; the latest months on the right. */
export function MonthColumns({ months, keys, colors }) {
  const t = useT(), { box, bind, el } = useTip(), max = Math.max(1, ...months.map(m => m.received)), H = 150;
  const nice = Math.ceil(max / 10) * 10, ticks = [0, nice / 2, nice];
  const label = m => new Date(`${m}-01T00:00:00Z`).toLocaleString("en-IN", { month: "short", timeZone: "UTC" });
  return <div className="viz" ref={box}>
    <div className="viz-cols" style={{ height: H }}>
      <div className="viz-grid" aria-hidden="true">{ticks.map(v => <span key={v} style={{ bottom: `${(v / nice) * 100}%` }}><em>{v}</em></span>)}</div>
      {months.map(m => <div className="viz-col" key={m.month} {...bind([`${label(m.month)} ${m.month.slice(0, 4)}`, `${n(m.received)} ${t("received")}`, ...keys.filter(k => m[k]).map(k => `${t(k)}: ${n(m[k])}`)])}>
        <div className="viz-stack" style={{ height: `${(m.received / nice) * 100}%` }}>
          {keys.filter(k => m[k]).map(k => <i key={k} style={{ flexGrow: m[k], background: colors[k] }} />)}
        </div>
        <small>{label(m.month)}{m.month.endsWith("-01") || m === months[0] ? <><br />{m.month.slice(2, 4)}</> : null}</small>
      </div>)}
    </div>
    <Legend items={keys.map(k => [k, colors[k]])} />
    {el}
  </div>;
}

/** One row per name, a bar stacked by the keys, scaled to the busiest; the total at the end. */
export function PeopleBars({ rows, keys, colors, extra }) {
  const t = useT(), { box, bind, el } = useTip(), max = Math.max(1, ...rows.map(r => r.received));
  return <div className="viz" ref={box}>
    <div className="viz-rows">{rows.map(r => <div className="viz-row" key={r.name}>
      <span className="viz-name" title={r.name}>{r.name}</span>
      <span className="viz-track"><span className="viz-stack h" style={{ width: `${(r.received / max) * 100}%` }} {...bind([r.name, `${n(r.received)} ${t("received")}`, ...keys.filter(k => r[k]).map(k => `${t(k)}: ${n(r[k])}`), ...(extra ? [extra(r)] : [])])}>
        {keys.filter(k => r[k]).map(k => <i key={k} style={{ flexGrow: r[k], background: colors[k] }} />)}
      </span></span>
      <b className="viz-num">{n(r.received)}</b>
      {extra && <small className="viz-extra">{extra(r)}</small>}
    </div>)}</div>
    <Legend items={keys.map(k => [k, colors[k]])} />
    {el}
  </div>;
}

/** Ordered buckets as columns on one blue ramp, light to dark, each with its count and share on top. */
export function BucketColumns({ buckets, ramp, note }) {
  const t = useT(), { box, bind, el } = useTip(), total = buckets.reduce((s, [, v]) => s + v, 0) || 1, max = Math.max(1, ...buckets.map(([, v]) => v));
  return <div className="viz" ref={box}>
    <div className="viz-buckets">{buckets.map(([label, v], i) => <div className="viz-bucket" key={label} {...bind([t(label), `${n(v)} · ${Math.round((v / total) * 100)}%`])}>
      <b>{n(v)}<small> · {Math.round((v / total) * 100)}%</small></b>
      <span className="viz-bar-v"><i style={{ height: `${(v / max) * 100}%`, background: ramp[i] }} /></span>
      <small>{t(label)}</small>
    </div>)}</div>
    {note && <p className="statfoot">{note}</p>}
    {el}
  </div>;
}

/** Simple horizontal bars, one colour: a label, the bar, the value and a note. */
export function Bars({ rows, color = "var(--viz-1)" }) {
  const { box, bind, el } = useTip(), max = Math.max(1, ...rows.map(r => r.value));
  return <div className="viz" ref={box}>
    <div className="viz-rows">{rows.map(r => <div className="viz-row" key={r.label}>
      <span className="viz-name">{r.label}</span>
      <span className="viz-track"><span className="viz-stack h" style={{ width: `${Math.max(0.6, (r.value / max) * 100)}%` }} {...bind([r.label, ...r.tip])}><i style={{ flexGrow: 1, background: color }} /></span></span>
      <b className="viz-num">{r.shown ?? n(r.value)}</b>
      {r.note !== undefined && <small className="viz-extra">{r.note}</small>}
    </div>)}</div>
    {el}
  </div>;
}
