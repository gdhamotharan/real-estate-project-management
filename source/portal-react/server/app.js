import { marketReportRoutes } from "./marketReport.js";
import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { registerRoutes } from "./routes.js";
import { readEcPdf } from "./ec.js";
import { projectFileRoutes } from "./projects.js";
import { readScan, scanType } from "./scan.js";
import { memoryStore } from "./store/memory.js";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

export function createApp({ store = memoryStore() } = {}) {
  const app = express();
  // Workbook imports carry many rows (as the .NET API allows for these two routes); everything else stays small.
  app.use(["/api/pricing-desk/import", "/api/competitors/import"], express.json({ limit: "16mb" }));
  app.use(express.json({ limit: "256kb" }));
  const fail = (res, code, error) => res.status(code).json({ error });

  // An uploaded form, accepted only with the header that another website cannot add.
  const form = limit => express.raw({ type: "multipart/form-data", limit });
  const formOf = req => (req.get("X-PropIntel") !== "upload" || !Buffer.isBuffer(req.body) ? Promise.resolve(null)
    : new Response(req.body, { headers: { "content-type": req.get("content-type") } }).formData().catch(() => null));
  // Field photos are uploaded to the plan; the files-only build has no uploads, so it gets none of this.
  registerRoutes(app, store, { upload: form("8mb"), formOf });
  marketReportRoutes(app, store);
  projectFileRoutes(app, store, { upload: form("11mb"), formOf });

  // Reads an Encumbrance Certificate so the Register property form can be filled. Nothing is kept.
  app.post("/api/ec-reading", form("5mb"), async (req, res) => {
    const sent = await formOf(req);
    if (!sent) return fail(res, 415, "Invalid request");
    const file = sent.get("file");
    if (!file?.size) return fail(res, 400, "Choose a file");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.subarray(0, 5).toString() !== "%PDF-") return fail(res, 400, "Choose the PDF downloaded from TNREGINET");
    const ec = await readEcPdf(bytes).catch(() => null);
    if (!ec?.certificate || !ec.entries.length)
      return fail(res, 422, "No entries could be read. Use the certificate PDF as downloaded, not a scan or photo.");
    res.json(ec);
  });

  // Reads a scanned document with an AI service, which is outside this computer, so the person must agree first.
  app.post("/api/scan-reading", form("11mb"), async (req, res) => {
    const sent = await formOf(req);
    if (!sent) return fail(res, 415, "Invalid request");
    if (sent.get("consent") !== "yes") return fail(res, 400, "Agree to send the file to the AI service first");
    const file = sent.get("file");
    if (!file?.size) return fail(res, 400, "Choose a file");
    const bytes = Buffer.from(await file.arrayBuffer()), type = scanType(bytes);
    if (!type) return fail(res, 400, "Upload a PDF, JPG or PNG file");
    if (bytes.length > (type === "application/pdf" ? 10 : 5) * 1024 * 1024) return fail(res, 400, "The file is too large: 10 MB for a PDF, 5 MB for a picture");
    try {
      res.json(await readScan(bytes, type));
    } catch (error) {
      if (!error.status) throw error;
      fail(res, error.status, error.message);
    }
  });

  app.use("/api", (req, res) => fail(res, 404, "Unknown endpoint"));

  // After `npm run build`, this server also serves the React app.
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.use((req, res, next) => (req.method === "GET" ? res.sendFile("index.html", { root: dist }) : next()));
  }

  app.use((err, req, res, next) => fail(res, err.status || 500, err.status ? "Invalid request" : "Server error"));
  return app;
}
