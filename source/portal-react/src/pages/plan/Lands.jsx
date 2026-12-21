// Lands: the one menu item for the one business object. Every land, from the first enquiry to its project, in views
// by stage; each opens the same land page. "Projects" is the view of acquired land whose project is made.
import { Link, useSearchParams } from "react-router-dom";
import { useT } from "../../i18n/index.jsx";
import { OpportunityList } from "./Opportunities.jsx";
import { ProjectList } from "../Projects.jsx";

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
  closed: "Lands on hold, rejected or dropped, with their reasons.",
};

export function Lands() {
  const t = useT(), [params] = useSearchParams(), view = landViews.some(([k]) => k === params.get("view")) ? params.get("view") : "all";
  const as = params.get("as"), keep = as ? `&as=${encodeURIComponent(as)}` : "";
  const tabs = <nav className="property-tabs" aria-label={t("Lands")}>{landViews.map(([k, label]) =>
    <Link key={k} to={`/lands?view=${k}${keep}`} className={k === view ? "active" : ""} aria-current={k === view ? "page" : undefined}>{t(label)}</Link>)}</nav>;
  if (view === "projects") return <ProjectList title="Lands" sub="Projects: acquired land and the work on it. Each opens its land page, with the project's tabs." tabs={tabs} />;
  return <OpportunityList key={view} title="Lands" sub={subs[view]} statuses={landViews.find(([k]) => k === view)[2]} tabs={tabs} />;
}
