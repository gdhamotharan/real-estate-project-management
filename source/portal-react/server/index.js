import express from "express";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createApp } from "./app.js";
import { sqliteStore } from "./store/sqlite.js";

const port = Number(process.env.PORT) || 4000;
// This computer only unless HOST says otherwise: the API has no authentication.
const host = process.env.HOST || "127.0.0.1";
// Set BASE_PATH=/propcare when the app is served from that folder. It must match the build.
const base = `/${(process.env.BASE_PATH || "").replace(/^\/+|\/+$/g, "")}`;
// Reports and registered properties are kept here. Set DATA_DIR to move it, and back it up.
const dataDir = process.env.DATA_DIR || fileURLToPath(new URL("../data", import.meta.url));
const portal = createApp({ store: sqliteStore(join(dataDir, "propintel.db")) });
const app = base === "/" ? portal : express().use(base, portal);

app.listen(port, host, error => {
  if (error) throw error;
  console.log(`LandIntel on http://${host}:${port}${base}`);
});
