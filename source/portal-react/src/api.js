import { useEffect, useState } from "react";

export const UNREACHABLE = "The server could not be reached. Check the connection, then try again.";

async function request(path, options) {
  if (import.meta.env.MODE === "static") {
    const { call } = await import("./static-api.js");
    const { ok, body } = call(`/api${path}`, options);
    if (!ok) throw new Error(body?.error);
    return body;
  }
  const tenant = tenantCode();
  let response;
  // No answer at all: the network or the server is down. Said in plain words, not as the browser's message.
  try { response = await fetch(`${import.meta.env.BASE_URL}api${path}`, tenant ? { ...options, headers: { ...options?.headers, "X-Tenant": tenant } } : options); }
  catch (e) { if (e.name === "AbortError") throw e; throw new Error(UNREACHABLE); }
  const body = await response.json().catch(() => null);
  if (response.status === 401 && path !== "/login") window.dispatchEvent(new Event("propintel:signed-out"));
  if (!response.ok || body === null) throw new Error(body?.error || UNREACHABLE);
  return body;
}

// The organization (tenant) the person works in. It is sent with every request.
export const tenantCode = () => { try { return localStorage.getItem("propintel.tenant") || ""; } catch { return ""; } };
export const chooseTenant = code => { try { code ? localStorage.setItem("propintel.tenant", code) : localStorage.removeItem("propintel.tenant"); } catch { /* storage not available */ } };

export const post = async (path, data) => {
  const body = await request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  // The reminders in the top bar may have changed.
  window.dispatchEvent(new Event("propintel:saved"));
  return body;
};

// Loads once, outside a page (the field app's sync).
export const getJson = path => request(path);

// A file goes as a form. The header shows the request came from this app.
export const upload = (path, form) => request(path, { method: "POST", headers: { "X-PropIntel": "upload" }, body: form });

// Loads `path`; `version` changes after a save so the data is loaded again.
export function useApi(path, version = 0) {
  const [state, setState] = useState({ path });
  useEffect(() => {
    // No address yet: nothing is asked for.
    if (!path) return;
    const controller = new AbortController();
    request(path, { signal: controller.signal })
      .then(data => setState({ path, data }))
      .catch(error => error.name !== "AbortError" && setState({ path, error: error.message }));
    return () => controller.abort();
  }, [path, version]);
  // Never hand a page the data belonging to the previous address.
  return state.path === path ? state : {};
}
