// Runs the mock API inside the browser, for hosting that serves only files.
// Changes are kept in memory, so reloading the page starts again from the sample data.
import { registerRoutes } from "../server/routes.js";

const routes = [];
const add = method => (path, handler) => routes.push({ method, parts: path.split("/"), handler });
registerRoutes({ get: add("GET"), post: add("POST") });

export function call(address, { method = "GET", body } = {}) {
  const url = new URL(address, "http://local");
  const parts = url.pathname.split("/").map(decodeURIComponent);
  const route = routes.find(r => r.method === method && r.parts.length === parts.length && r.parts.every((x, i) => x.startsWith(":") || x === parts[i]));
  if (!route) return { ok: false, body: { error: "Unknown endpoint" } };

  let status = 200, answer = null;
  const res = {
    status(code) { status = code; return res; },
    // Copied through JSON, so pages never share objects with the stored data.
    json(value) { answer = JSON.parse(JSON.stringify(value)); return res; },
  };
  const params = Object.fromEntries(route.parts.flatMap((x, i) => (x.startsWith(":") ? [[x.slice(1), parts[i]]] : [])));
  route.handler({ params, query: Object.fromEntries(url.searchParams), body: body ? JSON.parse(body) : {} }, res);
  return { ok: status < 400, body: answer };
}
