// The land assessment report, laid out as the pricing team's Nandi Hills report: cover, site summary with photos,
// competition map with the summary table and resale prices, pricing table with ticket size, and the full comparison,
// five projects a page. /pricing-report/{id} shows the report as it would be issued now; /pricing-report/{id}/{version}
// an issued version, which does not change. Printed from the browser as landscape pages ("Save as PDF").
import { useApi } from "../../api.js";
import { Loading } from "../../components.jsx";
import "./report.css";

const inr = v => (v === null || v === undefined || v === "" ? "" : `₹${Math.round(v).toLocaleString("en-IN")}`);
const num = (v, d = 0) => (v === null || v === undefined || v === "" ? "" : Number(v).toFixed(d));
const pct = v => (v === null || v === undefined ? "" : `${Number(v).toFixed(2)}%`);
const month = d => (d ? new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" }).replace(" ", "-") : "");
const acres = r => (r.extentAcres !== null && r.extentAcres !== undefined ? `${r.extentAcres} acres` : r.extentText);

export default function PricingReport() {
  const [, , id, version] = window.location.pathname.split("/"), query = window.location.search;
  const live = useApi(version ? "" : `/pricing-desk/${id}/report${query}`), issued = useApi(version ? `/pricing-desk/${id}/reports/${version}${query}` : "");
  const state = version ? issued : live;
  if (!state.data) return <div className="signin"><Loading error={state.error} /></div>;
  const d = version ? state.data.data : state.data.preview;
  const stamp = version ? `Version ${state.data.version} · issued ${new Date(state.data.at).toLocaleDateString("en-IN")} by ${state.data.by}` : "Preview, not issued";
  const photo = p => `${import.meta.env.BASE_URL}api/pricing-desk/photos/${p.id}${query}`;
  const pages = [];
  for (let i = 0; i < d.competitors.length; i += 5) pages.push(d.competitors.slice(i, i + 5));
  document.title = `${d.title} – land assessment`;
  const Foot = ({ n }) => <footer className="rp-foot"><span>{d.team}</span><span>{stamp}</span><span>{n}</span></footer>;
  let page = 0;
  return <div className="rp">
    <div className="rp-bar"><b>{d.title}</b><span>{stamp}</span><button type="button" onClick={() => window.print()}>Print or save as PDF</button></div>

    <section className="rp-slide rp-cover"><div><h1>{d.title.toUpperCase()}</h1><h2>{(acres(d) || "").toUpperCase()}</h2>{d.mapLink && <a href={d.mapLink}>{d.mapLink}</a>}
        {d.indicative && <p className="rp-indicative">INDICATIVE PRICING: no survey numbers were on record for this land when this assessment was made.</p>}</div>
      <div className="rp-band"><b>{d.team.toUpperCase()}</b></div><Foot n={++page} /></section>

    <section className="rp-slide"><div className="rp-site">
      <table className="rp-table rp-facts"><thead><tr><th>Sl. No</th><th>Description</th><th>Details</th></tr></thead>
        <tbody>{[["Location", d.coordinates ? d.coordinates.split(",").map(v => Number(v).toFixed(6)).join(", ") : ""], ["Land Extent", acres(d)], ["Road Width", d.roadWidth], ["Deal type", d.dealType], ["Product type", d.product]].map(([k, v], i) => <tr key={k}><td>{i + 1}</td><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
      <div className="rp-photos">{d.photos.slice(0, 4).map(p => <figure key={p.id}><img src={photo(p)} alt={p.label} /><figcaption>{p.label.toUpperCase()}</figcaption></figure>)}
        {!d.photos.length && <p className="rp-note">No site photo in this report.</p>}</div>
    </div><Foot n={++page} /></section>

    <section className="rp-slide"><h2 className="rp-h">COMPETITION ANALYSIS</h2><div className="rp-map-row">
      <CompetitionMap d={d} />
      <div><table className="rp-table"><thead><tr><th>Sl No.</th><th>Competition</th><th>Type</th><th>Distance</th><th>Price</th></tr></thead>
        <tbody>{d.competitors.map(c => <tr key={c.id}><td>{c.n}</td><td>{c.name.toUpperCase()}</td><td>{c.type}</td><td>{num(c.distanceKm, 1)}</td><td>{num(c.allInPerSqft)}</td></tr>)}
          {d.resale.length > 0 && <><tr><td colSpan="5" className="rp-sub">RESALE</td></tr>{d.resale.map((r, i) => <tr key={i}><td colSpan="5">{r.project}{r.portal && ` – ${r.portal}`}{(r.low || r.high) && ` – ${[r.low, r.high].filter(Boolean).join(" - ")}`}</td></tr>)}</>}</tbody></table>
        <p className="rp-note">Price: all-inclusive rupees a sq ft, from each project's latest survey.</p></div>
    </div><Foot n={++page} /></section>

    <section className="rp-slide"><h2 className="rp-h">COMPETITION ANALYSIS</h2>
      <table className="rp-table rp-wide"><thead><tr><th>Sl No.</th><th>Competition</th><th>Category</th><th>Distance (kms)</th><th>Quoted Basic Price</th><th>RBP Basic Price</th><th>RBP All in Price</th><th>Ticket Size</th></tr></thead>
        <tbody>{d.competitors.map(c => <tr key={c.id}><td>{c.n}</td><td>{c.name.toUpperCase()}</td><td>{c.type}</td><td>{num(c.distanceKm, 1)}</td><td>{num(c.quotedPrice)}</td><td>{num(c.negotiatedPrice)}</td><td>{num(c.allInPerSqft)}</td><td>{c.ticket}</td></tr>)}</tbody></table>
      <Foot n={++page} /></section>

    {pages.map((list, i) => <section className="rp-slide" key={i}><h2 className="rp-h">COMPETITION ANALYSIS</h2>
      <table className="rp-table rp-matrix"><tbody>
        {[["PROJECT", c => c.name.toUpperCase(), "head"], ["DEVELOPER", c => (c.developer || "").toUpperCase(), "head"], ["Start Date", c => month(c.startOn)], ["Possession", c => month(c.possessionOn)], ["Distance from Site", c => num(c.distanceKm, 2)],
          ["Land Extent (Acre)", c => c.landAcres ?? ""], ["Total Supply (units)", c => c.totalUnits ?? ""], ["Launched Units", c => c.launchedUnits ?? ""], ["Sold till date", c => c.soldUnits ?? ""], ["Sold (%)", c => pct(c.soldPercent), "hi"],
          ["Avg Monthly sales", c => num(c.monthlySales, 2), "hi"], ["DENSITY (Units / Acre)", c => num(c.density, 2), "hi"], ["Product Typology", c => c.type], ["Configuration", c => c.configuration || "-"], ["Unit Size (sft)", c => c.unitSizes],
          ["Total Floors", c => c.floors], ["Stage of construction", c => c.stage], ["Survey Month", c => month(c.surveyOn), "b"], ["GST", c => (c.gstPercent === null ? "" : `${c.gstPercent}%`)], ["Enquired Size (Sft)", c => c.enquiredSize ?? ""],
          ["Launch Price (₹)", c => inr(c.launchPrice) || "-"], ["Quoted Base Price (₹/sft)", c => inr(c.quotedPrice), "b"], ["RBP (Base price) (₹/sft)", c => inr(c.negotiatedPrice), "b"], ["Base cost (₹) - (A)", c => inr(c.baseCost)],
          ["Variable Charges (₹)", c => inr(c.variableCharges)], ["Fixed Charges (₹)", c => inr(c.fixedCharges)], ["Car parking (₹)", c => inr(c.parking)], ["Variable GST (₹)", c => inr(c.gst)],
          ["Total Other Costs - (B)", c => (c.allIn ? inr(c.allIn - (c.baseCost ?? 0)) : "")], ["All inclusive price - (A + B)", c => inr(c.allIn), "hi"], ["All inclusive price per sft", c => inr(c.allInPerSqft), "hi"],
        ].map(([label, get, kind]) => <tr key={label} className={kind ?? ""}><th>{label}</th>{list.map(c => <td key={c.id}>{get(c)}</td>)}</tr>)}
      </tbody></table><Foot n={++page} /></section>)}
  </div>;
}

// The site "A" and the numbered competitors, placed by their coordinates (not a street map), with a scale.
function CompetitionMap({ d }) {
  const site = d.coordinates ? d.coordinates.split(",").map(Number) : null;
  const pts = d.competitors.filter(c => c.location).map(c => ({ n: c.n, at: c.location.split(",").map(Number) }));
  const all = [...(site ? [site] : []), ...pts.map(p => p.at)];
  if (all.length < 2) return <div className="rp-map rp-empty"><p>The site or the competitors have no coordinates, so there is no map.</p></div>;
  const W = 560, H = 440, pad = 34, lat0 = all.reduce((s, p) => s + p[0], 0) / all.length, k = Math.cos((lat0 * Math.PI) / 180);
  const xs = all.map(p => p[1] * k), ys = all.map(p => p[0]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((W - 2 * pad) / Math.max(1e-6, x1 - x0), (H - 2 * pad) / Math.max(1e-6, y1 - y0));
  const xy = p => [pad + (p[1] * k - x0) * s + ((W - 2 * pad) - (x1 - x0) * s) / 2, H - pad - (p[0] - y0) * s - ((H - 2 * pad) - (y1 - y0) * s) / 2];
  const kmPx = s / 111.32, bar = [1, 2, 5, 10, 20].find(km => km * kmPx > 60) ?? 20;
  return <figure className="rp-map"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The site and the competing projects, placed by their coordinates">
    <rect width={W} height={H} className="rp-map-bg" />
    {site && pts.map(p => { const [a, b] = xy(site), [c, e] = xy(p.at); return <line key={p.n} x1={a} y1={b} x2={c} y2={e} className="rp-ray" />; })}
    {pts.map(p => { const [x, y] = xy(p.at); return <g key={p.n}><circle cx={x} cy={y} r="11" className="rp-pin" /><text x={x} y={y + 4} textAnchor="middle" className="rp-pin-t">{p.n}</text></g>; })}
    {site && (() => { const [x, y] = xy(site); return <g><circle cx={x} cy={y} r="14" className="rp-site-pin" /><text x={x} y={y + 5} textAnchor="middle" className="rp-site-t">A</text></g>; })()}
    <g transform={`translate(${pad},${H - 14})`}><line x1="0" y1="0" x2={bar * kmPx} y2="0" className="rp-scale" /><text x={bar * kmPx + 6} y="4" className="rp-scale-t">{bar} km</text></g>
  </svg><figcaption>A: the site. Numbers: the projects in the table. Placed by coordinates; not a street map.{d.competitors.length > pts.length && ` ${d.competitors.length - pts.length} without coordinates are not shown.`}</figcaption></figure>;
}
