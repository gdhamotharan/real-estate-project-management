// Layout geometry in feet (x east, y south, north up). Taken from PropDesk (web/src/layoutGeo.js).
const DEF_W = 40, DEF_D = 60;
const med = a => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : null);
export const roadFt = label => { const m = /(\d{1,3})\s*ft/.exec(label || ""); return m ? Number(m[1]) : 20; };

// Plots are placed by the neighbour grid; each is drawn at the size its deeds state. A size no deed states is taken from its
// row or column and drawn dashed.
export function geometry(b) {
  const all = b.rows.flatMap(r => r.cells);
  const wAll = med(all.map(c => c.size?.ew).filter(Boolean)) || DEF_W, dAll = med(all.map(c => c.size?.ns).filter(Boolean)) || DEF_D;
  const colW = Array.from({ length: b.cols }, (_, i) => med(all.filter(c => c.col === i).map(c => c.size?.ew).filter(Boolean)) || wAll);
  const X = [0]; colW.forEach((w, i) => X.push(X[i] + w));
  const plots = [], roads = []; let y = 0;
  b.rows.forEach((r, ri) => {
    if (!r.cells.length) return;
    const cols = r.cells.map(c => c.col), c0 = Math.min(...cols), c1 = Math.max(...cols), span = { x: X[c0], w: X[c1 + 1] - X[c0] };
    if (ri === 0 && r.north) { const h = roadFt(r.north); roads.push({ ...span, y, h, label: r.north }); y += h; }
    else if (r.north && r.northCols) { const h = roadFt(r.north), [a, z] = r.northCols, prev = b.rows[ri - 1]; if (!prev?.south) roads.push({ x: X[a], w: X[z + 1] - X[a], y: y - h, h, label: r.north }); }
    const depth = Math.max(...r.cells.map(c => c.size?.ns || 0)) || dAll;
    for (const c of r.cells) plots.push({ ...c, x: X[c.col], y, w: c.size?.ew || colW[c.col], h: c.size?.ns || depth, guess: !c.size?.ew || !c.size?.ns });
    if (r.west) { const w = roadFt(r.west); roads.push({ x: X[c0] - w, y, w, h: depth, label: r.west, upright: true }); }
    if (r.east) { const w = roadFt(r.east); roads.push({ x: X[c1 + 1], y, w, h: depth, label: r.east, upright: true }); }
    y += depth;
    if (r.south) { const h = roadFt(r.south); roads.push({ ...span, y, h, label: r.south }); y += h; }
  });
  // A road stated for one plot only: a strip along that side, unless a road is drawn there already.
  const touches = (p, d) => roads.some(q => (d === "N" ? Math.abs(q.y + q.h - p.y) < 1 : d === "S" ? Math.abs(q.y - (p.y + p.h)) < 1 : false) && q.x < p.x + p.w && q.x + q.w > p.x)
    || roads.some(q => (d === "W" ? Math.abs(q.x + q.w - p.x) < 1 : d === "E" ? Math.abs(q.x - (p.x + p.w)) < 1 : false) && q.y < p.y + p.h && q.y + q.h > p.y);
  const edges = [];
  for (const p of plots) for (const [d, label] of Object.entries(p.roads || {})) if (!touches(p, d)) {
    const t = 6; edges.push({ label, x: d === "E" ? p.x + p.w : d === "W" ? p.x - t : p.x, y: d === "S" ? p.y + p.h : d === "N" ? p.y - t : p.y, w: d === "E" || d === "W" ? t : p.w, h: d === "N" || d === "S" ? t : p.h });
  }
  const box = [...plots, ...roads, ...edges];
  return { plots, roads, edges, minX: Math.min(...box.map(q => q.x)), minY: Math.min(...box.map(q => q.y)), maxX: Math.max(...box.map(q => q.x + q.w)), maxY: Math.max(...box.map(q => q.y + q.h)) };
}

// Colours by sub-division, so that plots of one survey number read as one group.
const TINTS = ["#fff3c4", "#fde2e2", "#dff3e4", "#efe3ff", "#e0f2f7", "#fde8d4", "#e9ecef"];
export function tints(blocks) {
  const m = new Map();
  for (const b of blocks) for (const r of b.rows) for (const c of r.cells) { const s = c.surveys.find(x => x.includes("/")) || c.surveys[0] || ""; if (s && !m.has(s)) m.set(s, TINTS[m.size % TINTS.length]); }
  return { of: c => m.get(c.surveys.find(x => x.includes("/")) || c.surveys[0] || "") || "#f1f3f5", list: [...m] };
}
