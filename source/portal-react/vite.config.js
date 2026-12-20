import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { scrub } from "./demo-names.js";

// Builds that other people will see carry made-up names (demo-names.js).
const demoNames = {
  name: "demo-names",
  enforce: "pre",
  transform: (code, id) => (/[\\/](src|server)[\\/][^?]*\.jsx?$/.test(id) ? { code: scrub(code), map: null } : null),
};

// `--mode release` builds the screens for a server others use: like the static build, it carries the made-up
// names and the made-up agreement, never the details transcribed from a real deed.
export default defineConfig(({ mode }) => ({
  plugins: [(mode === "static" || mode === "release" || process.env.DEMO_NAMES) && demoNames, react()],
  // The dev server shows the real data: the .NET API on port 5080, with sign-in. `npm run dev:mock` uses the mock API
  // on port 4000 instead, which has no sign-in and keeps its own data. API_URL points it anywhere else.
  server: { port: 5173, proxy: { "/api": process.env.API_URL || (mode === "mock" ? "http://127.0.0.1:4000" : "http://127.0.0.1:5080") } },
  // The static and release builds are seen by others, so they get the made-up agreement instead of the real one.
  resolve: mode === "static" || mode === "release" ? { alias: { "./agreement-sample.js": fileURLToPath(new URL("server/agreement-sample.public.js", import.meta.url)) } } : {},
}));
