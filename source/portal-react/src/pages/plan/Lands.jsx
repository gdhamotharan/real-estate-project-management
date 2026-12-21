// Lands: the one menu item for the one business object. Every land in views by stage; each land is in exactly one
// view, and each opens the same land page. A land whose acquisition project has started (the tasks of acquiring it,
// managed with a manager and field workers) is under "Projects", whatever its status; the others go by status.
// The heading and the view tabs are drawn once and stay; changing view changes only the table under them.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApi } from "../../api.js";
import { Heading, useUi } from "../../components.jsx";
import { useT } from "../../i18n/index.jsx";
import { OpportunityList } from "./Opportunities.jsx";
import { ActingAs, useActor } from "../Projects.jsx";

export const landViews = [
  ["all", "All lands", null],
  ["evaluating", "Being evaluated", ["Lead", "Screening", "Pricing", "Field investigation", "Evaluation"]],
  ["approved", "Approved", ["Approved for pursuit", "Negotiation"]],
  ["acquisition", "Being acquired", ["Partially acquired", "Acquired"]],
  ["projects", "Projects", null],
  ["closed", "On hold or closed", ["On hold", "Rejected", "Dropped"]],
];
const subs = {
  all: "Every land, from the first enquiry to its project. Each opens the same land page.",
  evaluating: "Lands being screened, priced, visited and evaluated.",
  approved: "Lands approved for pursuit, including those in negotiation.",
  acquisition: "Lands being bought from their owners, partly or fully acquired.",
  projects: "Lands whose acquisition project has started: its tasks, team, plan and progress. Each opens its land page, with the project's tabs.",
  closed: "Lands on hold, rejected or dropped, with their reasons.",
};

export function Lands() {
  const t = useT(), { version } = useUi(), [params] = useSearchParams(), { signedIn, actor, query, act } = useActor();
  const view = landViews.some(([k]) => k === params.get("view")) ? params.get("view") : "all", [adding, setAdding] = useState(false);
  // How many lands each view holds, from the land at each stage (each land once).
  const { data: stages } = useApi(`/land-portfolio${query}`, version);
  const count = k => { const list = landViews.find(([x]) => x === k)[2]; if (!stages) return null; if (k === "all") return stages.lands; if (k === "projects") return stages.projects; return list.reduce((n, x) => n + (stages.withoutProject?.[x] ?? 0), 0); };
  const keep = actor ? `&as=${encodeURIComponent(actor)}` : "";
  return <>
    <Heading title="Lands" sub={subs[view]}>
      <button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ Land")}</button>
    </Heading>
    <nav className="property-tabs" aria-label={t("Lands")}>{landViews.map(([k, label]) => {
      const n = count(k);
      return <Link key={k} to={`/lands?view=${k}${keep}`} className={k === view ? "active" : ""} aria-current={k === view ? "page" : undefined}>{t(label)}{n !== null && ` (${n})`}</Link>;
    })}</nav>
    {!signedIn && <ActingAs actor={actor} act={act} people={[]} />}
    <OpportunityList embedded statuses={landViews.find(([k]) => k === view)[2]} project={view === "all" ? null : view === "projects" ? "yes" : "no"} adding={adding} onAdded={() => setAdding(false)} />
  </>;
}
