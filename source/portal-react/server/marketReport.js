// The competition report as an Excel file. Node only (server/xlsx.js); registered before /api/competitors/:id.
import { competitionReport, competitorOut } from "./market.js";
import { forTenants, inTenant } from "./tenants.js";
import { workbook } from "./xlsx.js";

const place = v => { const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(String(v ?? "")); return m ? [Number(m[1]), Number(m[2])] : null; };

export function marketReportRoutes(server, store) {
  // Within the organization of the request, as every other route.
  const app = forTenants(server, store);
  // ?market= one micro-market; ?near=lat,lng&radius=km the projects around a site, with their distance from it.
  app.get("/api/competitors/report.xlsx", (req, res) => {
    const from = req.query.near ? place(req.query.near) : null, radius = Number(req.query.radius) || 15, market = String(req.query.market ?? "");
    const items = store.competitors().filter(inTenant).map(c => competitorOut(c, from))
      .filter(c => (!market || c.microMarket === market) && (!from || (c.distanceKm !== null && c.distanceKm <= radius)))
      .sort((a, b) => (from ? a.distanceKm - b.distanceKm : a.name < b.name ? -1 : 1));
    if (!items.length) return res.status(404).json({ error: "No competing project to report" });
    const name = `competition-${(market || (from ? "near-site" : "all")).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.xlsx`;
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
    res.send(workbook(competitionReport(items)));
  });
}
