// The frame of a land: its header and one tab bar stay in place while the tab below changes, whether the tab is the
// land's own (overview, parcels, pricing, brokers, history) or its project's (workflow and team, plan, status report).
// Only the content under the tab bar is drawn again; the page does not jump to the top.
import { createContext, useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useApi } from "../../api.js";
import { useSession } from "../../session.jsx";
import { LandHeader, landOfProject } from "./LandHeader.jsx";

const Framed = createContext(false);
/** True on a page shown inside a land's frame: the page leaves out its own heading. */
export const useLandFrame = () => useContext(Framed);

export function LandLayout() {
  const { pathname, search } = useLocation(), { signedIn } = useSession();
  const actor = signedIn ? "" : new URLSearchParams(search).get("as") || "", query = actor ? `?as=${encodeURIComponent(actor)}` : "";
  const land = /^\/land\/([^/]+)(?:\/([^/]+))?/.exec(pathname), project = /^\/projects\/([^/]+)(?:\/(plan|status))?/.exec(pathname);
  const projectId = project?.[1] ?? "", known = projectId ? landOfProject.get(projectId) : "";
  // A project opened by its address: its land is asked for once; after that it is known.
  const { data } = useApi(projectId && !known ? `/projects/${projectId}${query}` : "");
  const id = land?.[1] ?? known ?? data?.opportunity?.id ?? "";
  const active = land ? (land[2] ?? "overview") : project?.[2] === "plan" ? "plan" : project?.[2] === "status" ? "status" : "project";
  const waiting = projectId && !known && !data;
  return <Framed.Provider value={!!id || !!waiting}>
    {id && <div className="noprint"><LandHeader id={id} active={active} query={query} as={actor ? { as: actor } : {}} /></div>}
    {/* At least a screen tall, so the page keeps its place while a tab loads. */}
    <div style={{ minHeight: "100vh" }}><Outlet /></div>
  </Framed.Provider>;
}
