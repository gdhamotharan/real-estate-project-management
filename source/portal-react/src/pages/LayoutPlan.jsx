import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Loading, Pill } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { geometry, tints } from "../layoutGeo.js";

const short = (s, n = 16) => (s && s.length > n ? `${s.slice(0, n - 1)}…` : s || "");
const sizeText = (z, t) => (z?.ew && z?.ns ? `${z.ew} × ${z.ns} ft` : z?.ew ? `${z.ew} ft ${t("wide")}` : z?.ns ? `${z.ns} ft ${t("deep")}` : t("size not stated"));
const sides = [["N", "North"], ["S", "South"], ["E", "East"], ["W", "West"]];

// One block drawn to scale: 1 unit = 1 foot, north up. Taken from PropDesk (web/src/pages/ScalePlan.jsx).
function ScalePlan({ b, tint, label }) {
  const t = useT(), g0 = geometry(b), one = g0.plots.length === 1 ? g0.plots[0] : null, pad = one ? 48 : 26;
  // A road runs on past a single plot.
  const g = one ? { ...g0, roads: g0.roads.map(r => (r.upright ? { ...r, y: r.y - 30, h: r.h + 60 } : { ...r, x: r.x - 30, w: r.w + 60 })), minX: g0.minX - 30, maxX: g0.maxX + 30, minY: g0.minY - 30, maxY: g0.maxY + 30 } : g0;
  const fit = r => Math.max(3, Math.min(9, (r.upright ? r.w : r.h) * 0.45, ((r.upright ? r.h : r.w) * 0.92) / (r.label.length * 0.62)));
  const x0 = g.minX - pad, y0 = g.minY - pad, W = g.maxX - g.minX + pad * 2, H = g.maxY - g.minY + pad * 2, bar = W > 400 ? 100 : 50;
  return <div className="splan-scroll">
    <svg className="splan" viewBox={`${x0} ${y0} ${W} ${H}`} style={one ? { maxWidth: "460px", margin: "0 auto" } : { minWidth: `${Math.min(W * 2.1, 2400)}px`, maxWidth: `${Math.max(520, W * 3)}px`, margin: "0 auto" }} role="img" aria-label={label}>
      {g.roads.map((r, i) => <g key={`r${i}`}><rect x={r.x} y={r.y} width={r.w} height={r.h} className="sp-road" />
        <text x={r.x + r.w / 2} y={r.y + r.h / 2} className="sp-roadtext" transform={r.upright ? `rotate(-90 ${r.x + r.w / 2} ${r.y + r.h / 2})` : undefined} fontSize={fit(r)}>{r.label.toUpperCase()}</text></g>)}
      {g.edges.map((e, i) => <rect key={`e${i}`} x={e.x} y={e.y} width={e.w} height={e.h} className="sp-edge"><title>{e.label}</title></rect>)}
      {g.plots.map(p => {
        const cx = p.x + p.w / 2, fs = Math.max(4, Math.min(12, p.w / 3.4)), small = Math.min(5.2, p.w / 8), top = p.y + Math.min(p.h / 2, fs + 6);
        return <g key={p.key} className={`sp-plot ${p.known ? "" : "ghost"} ${p.mine ? "mine" : ""}`} data-plot={p.plot}>
          <title>{`${t("Plot")} ${p.plot} · ${p.survey ? `S.No. ${p.survey}` : t("S.No. not known")} · ${sizeText(p.size, t)}${p.holder ? ` · ${p.holder}` : ""}${p.known ? ` · ${p.docs} ${t("deeds")}` : ` · ${t("named only as a neighbour")}`}`}</title>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={p.known ? tint(p) : "#f8f9fa"} strokeDasharray={p.guess ? "3 2" : undefined} />
          <text x={cx} y={top} className="sp-no" fontSize={fs}>{p.plot}</text>
          {p.h > 24 && <text x={cx} y={top + small + 3} className={`sp-small sp-sv ${p.survey ? "" : "none"}`} fontSize={small}>{p.survey ? `S.No. ${p.survey.replace(/\/PART$/, " (part)")}` : t("S.No. not known")}</text>}
          {p.h > 36 && p.size && <text x={cx} y={top + small * 2 + 6} className="sp-small" fontSize={small}>{sizeText(p.size, t)}</text>}
          {p.h > 48 && p.holder && <text x={cx} y={top + small * (p.size ? 3 : 2) + (p.size ? 9 : 6)} className="sp-small" fontSize={small}>{short(p.holder, Math.floor(p.w / 2.6))}</text>}
          {p.mine && <text x={p.x + p.w - 2} y={p.y + p.h - 2.5} className="sp-mine" fontSize={small}>{t("this property")}</text>}
        </g>;
      })}
      {one && Object.entries(one.near || {}).filter(([d]) => !one.roads?.[d]).map(([d, text]) => {
        const cx = one.x + one.w / 2, cy = one.y + one.h / 2, at = { N: [cx, g.minY - 9, 0], S: [cx, g.maxY + 12, 0], W: [g.minX - 9, cy, -90], E: [g.maxX + 9, cy, 90] }[d];
        return <text key={d} x={at[0]} y={at[1]} className="sp-near" fontSize="5.5" transform={at[2] ? `rotate(${at[2]} ${at[0]} ${at[1]})` : undefined}>{short(text, d === "N" || d === "S" ? 40 : 24)}</text>;
      })}
      <g transform={`translate(${g.maxX + pad - 12} ${g.minY - pad + 14})`}><polygon points="0,-9 5,5 0,2 -5,5" className="sp-n" /><text y="14" className="sp-ntext" fontSize="8">N</text></g>
      <g transform={`translate(${g.minX} ${g.maxY + pad - 8})`}><rect width={bar} height="3" className="sp-bar" /><rect width={bar / 2} height="3" className="sp-bar2" />
        <text x="0" y="-3" fontSize="6.5" className="sp-bartext">0</text><text x={bar} y="-3" fontSize="6.5" className="sp-bartext">{bar} ft</text></g>
    </svg>
  </div>;
}

// What the property's own deeds say lies on each side, and its size. Also for land that has no plot number.
function OwnSides({ own, lone }) {
  const t = useT();
  const b = lone && { cols: 1, plots: 1, rows: [{ cells: [{ ...lone, col: 0 }], north: lone.roads?.N || "", south: lone.roads?.S || "", west: lone.roads?.W || "", east: lone.roads?.E || "" }] };
  return <Card title="Boundaries as its deeds state them" className="mb">
    <p className="statfoot">{own.doc ? `${t("From the latest deed that states them")}: ${own.doc}${own.date ? ` · ${own.date}` : ""}. ${own.deeds} ${t("of its deeds state boundaries")}.` : t("Its deeds state no boundaries.")}
      {own.size && ` ${t("Size")}: ${sizeText(own.size, t)}${own.size.short ? ` (${t("written in the short form; check the deed")})` : ""}.`}</p>
    {sides.map(([d, name]) => {
      const s = own.sides[d], main = !s ? "—" : s.plots.length ? `${t("Plot")} ${s.plots.join(", ")}` : s.road || s.text;
      return <div className="listrow" key={d}><span><b>{t(name)}</b></span><span className="rowend"><span>{main}{s?.text && s.text !== main && <small className="block statfoot">{short(s.text, 90)}</small>}</span>
        {own.differ.includes(d) && <Pill tone="amber">{t("Its deeds differ on this side")}</Pill>}</span></div>;
    })}
    {b && <ScalePlan b={b} tint={() => "#dfe8ff"} label={t("The property drawn from the sizes in its deeds")} />}
  </Card>;
}

// The plots around a property, drawn from the boundaries printed in its certificates. Taken from PropDesk (web/src/pages/LayoutMap.jsx).
export default function LayoutPlan({ property }) {
  const t = useT(), { data, error } = useApi(`/layout/${property.id}`), [all, setAll] = useState(false), [allConflicts, setAllConflicts] = useState(false);
  if (!data) return <Loading error={error} />;
  const { layout, own, sources } = data;
  if (!sources.length) return <Card title="Layout plan"><p className="statfoot">{t("No certificate of this property has been read yet. Upload its Encumbrance Certificate under Documents: the layout is drawn from the boundaries printed in it (north, south, east, west).")}</p>
    <p><Link className="btn" to={`/properties/${property.id}/documents`}>{t("Open Documents")}</Link></p></Card>;
  const holds = b => b.mine > 0, mineBlocks = layout.blocks.filter(holds), blocks = all || !mineBlocks.length ? layout.blocks : mineBlocks;
  const lone = !mineBlocks.length && layout.alone.find(p => p.mine && (p.size || Object.keys(p.roads).length || Object.keys(p.near).length));
  const tint = tints(layout.blocks), conflicts = layout.conflicts.filter(c => allConflicts || c.mine || !mineBlocks.length);
  return <>
    <Card className="mb" title="Layout plan" aside={<span className="statfoot">{sources.length} {t("certificates")} · {layout.used} {t("descriptions with neighbours")}</span>}>
      <p className="statfoot">{t("Where each plot lies comes from the neighbours named in the deeds; its size from the lengths printed in them. A dashed outline means no deed gives the size and one was assumed from its row. This is a sketch from the records, not a survey: check it against the FMB sketch and the approved layout.")}</p>
      {!layout.blocks.length && !own && <p className="statfoot">{t("The certificates name no neighbouring plots, so no layout can be drawn.")}</p>}
      {property.plot && layout.blocks.length > 0 && !mineBlocks.length && <p className="hint" role="note">{t("The deeds of this property do not name its neighbouring plots, so it is not placed in the layout below.")}</p>}
      {layout.blocks.length > 0 && <div className="row gap wrap small legend">{tint.list.slice(0, 8).map(([s, c]) => <span key={s}><i className="lg" style={{ background: c }} /> {s}</span>)}<span><i className="lg mine-line" /> {t("this property")}</span><span><i className="lg guess" /> {t("size assumed")}</span></div>}
    </Card>
    {own && <OwnSides own={own} lone={lone} />}
    {blocks.map((b, i) => <Card key={b.rows[0].cells[0]?.key ?? i} className="mb" title={`${t("Block")} ${i + 1}${b.group ? ` · ${t("survey")} ${b.group}` : ""}`} aside={<span className="statfoot">{b.plots} {t("plots")}{b.mine ? ` · ${t("this property is here")}` : ""}</span>}>
      <ScalePlan b={b} tint={tint.of} label={`${t("Block")} ${i + 1}: ${t("plots drawn to scale from the sizes in the deeds")}`} />
    </Card>)}
    {mineBlocks.length > 0 && mineBlocks.length < layout.blocks.length && <p><button type="button" className="btn" onClick={() => setAll(!all)}>{all ? t("Show only the block of this property") : `${t("Show the other blocks")} (${layout.blocks.length - mineBlocks.length})`}</button></p>}
    {layout.alone.filter(p => p.known && !p.mine).length > 0 && <Card className="mb" title="Position not stated"><p className="statfoot">{t("These plots have no neighbour named in their deeds, so they cannot be placed.")}</p>
      <p>{layout.alone.filter(p => p.known && !p.mine).map(p => <span key={p.key} className="pill">{t("Plot")} {p.plot}{p.survey ? ` · ${p.survey}` : ""}</span>)}</p></Card>}
    {layout.conflicts.length > 0 && <Card className="mb" title="Boundaries that do not fit together">
      <p className="statfoot">{t("Where deeds disagree, the drawing follows the larger number of statements. Check these against the original deeds: some are typing slips, others may matter in a boundary dispute.")}</p>
      <ul>{conflicts.slice(0, allConflicts ? undefined : 20).map((c, i) => <li key={i}>{t("Plot")} {c.plot}: {t("deed")} {c.docs.slice(0, 4).join(", ")}{c.docs.length > 4 ? ` +${c.docs.length - 4}` : ""} {t("says")} {t("Plot")} {c.says} {t("is on its")} {t(c.side)}{c.drawn ? `; ${t("the drawing has")} ${t("Plot")} ${c.drawn} ${t("there")}` : ""}.</li>)}</ul>
      {!allConflicts && layout.conflicts.length > conflicts.slice(0, 20).length && <button type="button" className="btn" onClick={() => setAllConflicts(true)}>{t("Show all")} ({layout.conflicts.length})</button>}
    </Card>}
  </>;
}
