// The signed-in application: menu, top bar and pages.
import { year } from "../server/clock.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { chooseTenant, post, tenantCode, useApi } from "./api.js";
import { Heading, UiContext } from "./components.jsx";
import { useSession } from "./session.jsx";
import { ChangePassword } from "./pages/SignIn.jsx";
import Settings from "./pages/Settings.jsx";
import { LanguageSelect, useT } from "./i18n/index.jsx";
import { NewRequest, RegisterProperty, ServiceRequest } from "./forms.jsx";
import Agreement from "./pages/Agreement.jsx";
import ReportBuilder from "./pages/ReportBuilder.jsx";
import Apps from "./pages/Apps.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { ProjectList, ProjectPage, ValuationReport } from "./pages/Projects.jsx";
import { ProjectTypes } from "./pages/ProjectTypes.jsx";
import { People } from "./pages/People.jsx";
import { Organizations } from "./pages/Organizations.jsx";
import PropertyWorkspace from "./pages/PropertyWorkspace.jsx";
import { Admin, Partners, ReportCenter, Reports } from "./pages/GlobalPages.jsx";
import { Requests } from "./pages/Requests.jsx";
import { Tasks } from "./pages/Tasks.jsx";
import { StatusReport } from "./pages/StatusReport.jsx";
import { Notices } from "./Notices.jsx";
import { Help } from "./pages/Help.jsx";
import { SearchPage } from "./pages/Search.jsx";
import PlanPage from "./pages/plan/Plan.jsx";
import { Portfolio, ResourcesPage } from "./pages/plan/Portfolio.jsx";
import { Market } from "./pages/plan/Market.jsx";
import { PricingDesk } from "./pages/plan/Pricing.jsx";
import { OpportunityList, OpportunityWorkspace } from "./pages/plan/Opportunities.jsx";

const platformMenu = [["Platform", [["/organizations", "Organizations", "▦"]]]];
// Seven destinations, the same for everyone (docs/NAVIGATION-ARCHITECTURE.md §2). The pages that used to be separate
// menu items are sections of a destination, shown as tabs above the page. Administration is for administrators only.
const destinations = [
  ["/dashboard", "Home", "⌂"], ["/my-work", "My Work", "✓"], ["/land", "Land", "◇"], ["/portfolio", "Portfolio", "◩"],
  ["/market", "Market", "◈"], ["/reports", "Reports", "▥"], ["/admin", "Administration", "⚙"],
];
const groups = [["", destinations]];
const sections = {
  "/land": [["/land", "Opportunities"], ["/land/pricing", "Pricing register"]],
  "/portfolio": [["/portfolio", "Overview"], ["/projects", "Projects and properties"], ["/people-load", "People's load"], ["/requests", "Verification requests"], ["/partners", "Customers & partners"]],
  "/reports": [["/reports", "Analytics"], ["/report-center", "Documentation"], ["/report-builder", "Report builder"]],
  "/admin": [["/admin", "Accounts and settings"], ["/people", "People, roles and skills"], ["/project-types", "Project types"]],
};
// The destination a page belongs to, and its section if it has one. Pages opened from a project or a property
// (workspace, deeds, plan) belong to Portfolio, where projects are listed.
function placeOf(pathname) {
  for (const [home, tabs] of Object.entries(sections)) {
    const tab = tabs.find(([to]) => pathname === to);
    if (tab) return { home, tab: tab[1], tabs };
  }
  if (pathname.startsWith("/land/")) return { home: "/land", tab: "" };
  if (/^\/(projects|properties)\/./.test(pathname) || pathname === "/agreements") return { home: "/portfolio", tab: /^\/properties\//.test(pathname) ? "Property Workspace" : pathname === "/agreements" ? "Deeds & Documents" : "Project" };
  const d = destinations.find(([to]) => pathname === to || pathname.startsWith(`${to}/`));
  return d ? { home: d[0], tab: "" } : { home: "", tab: pathname === "/help" ? "Help" : pathname === "/search" ? "Search" : pathname === "/apps" ? "Field app (wireframe)" : pathname === "/organizations" ? "Organizations" : "" };
}
// Old addresses lead to the new place, keeping what was asked (?q=, ?as=).
function Moved({ to }) {
  const { search } = useLocation(), { id } = useParams();
  return <Navigate to={`${to.replace(":id", id ?? "")}${search}`} replace />;
}
const dialogs = { register: RegisterProperty, request: NewRequest, service: ServiceRequest };

// Choose the organization to work in. Each has its own projects and project types.
function Organization() {
  const platform = new URLSearchParams(useLocation().search).get("as") === "@platform";
  const { signedIn, user } = useSession();
  const t = useT(), { data } = useApi("/tenants"), current = tenantCode() || "demo";
  // With sign-in the organization is that of the account.
  if (signedIn) return <b>{user.organization || t(user.role)}</b>;
  if (import.meta.env.MODE === "static" || !data) return <>{t("DEMO ORGANIZATION")}</>;
  const change = async value => {
    if (value === "+") {
      const name = window.prompt(t("Name of the new organization"));
      if (!name?.trim()) return;
      try { value = (await post("/tenants", { name, as: "@platform" })).code; } catch (e) { window.alert(t(e.message)); return; }
    }
    chooseTenant(value === "demo" ? "" : value);
    window.location.assign(import.meta.env.BASE_URL);
  };
  return (
    <label>{t("Organization")}
      <select value={current} onChange={e => change(e.target.value)}>
        {data.items.map(x => <option key={x.code} value={x.code}>{t(x.name)}</option>)}
        {platform && <option value="+">{t("＋ New organization")}</option>}
      </select>
    </label>
  );
}

export default function Shell() {
  const { pathname, search: asked } = useLocation(), navigate = useNavigate(), t = useT();
  const [menu, setMenu] = useState(false);
  const [message, setMessage] = useState("");
  const [dialog, setDialog] = useState(null);
  const [version, setVersion] = useState(0);
  const [password, setPassword] = useState(false);
  const { signedIn, user, signOut, isAdmin, isOwner, isParticipant, isPlatform } = useSession();
  const timer = useRef();

  const toast = useCallback(text => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }, []);
  const ui = useMemo(() => ({
    toast, version,
    open: (type, props) => setDialog({ type, props }),
    changed: () => setVersion(v => v + 1),
  }), [toast, version]);

  const place = placeOf(pathname), home = destinations.find(([to]) => to === place.home)?.[1] ?? "";
  const title = place.tab || home || "Not found";
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  // A tab left open keeps the screens it loaded. On each change of page it asks whether a newer version is out, and if so reloads.
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === "static") return;
    const mine = document.querySelector('script[type="module"][src*="assets/"]')?.getAttribute("src");
    fetch(`${import.meta.env.BASE_URL}index.html`, { cache: "no-cache" }).then(r => r.text()).then(html => {
      const latest = /src="([^"]*assets\/[^"]+\.js)"/.exec(html)?.[1];
      if (mine && latest && latest !== mine) window.location.reload();
    }).catch(() => {});
  }, [pathname]);
  useEffect(() => { document.title = `${t(title)} | LandIntel`; }, [title, t]);

  const search = event => {
    event.preventDefault();
    // One search over everything this person may see (server/search.js); demo mode keeps the chosen person.
    const as = new URLSearchParams(asked).get("as");
    navigate(`/search?q=${encodeURIComponent(new FormData(event.target).get("q"))}${as ? `&as=${encodeURIComponent(as)}` : ""}`);
  };
  const Dialog = dialog && dialogs[dialog.type];
  // The menu offers only what this person can open. The API refuses the rest in any case.
  const allowed = to => to !== "/admin" || !signedIn || isAdmin;
  // Properties are handled on the Projects page; old links and searches are sent there.
  const projects = [
    <Route key="properties" path="/properties" element={<Navigate to={`/projects${asked}`} replace />} />,
    <Route key="list" path="/projects" element={<ProjectList />} />,
    <Route key="people" path="/people" element={!signedIn || isAdmin ? <People /> : <p>{t("You do not have permission to do this")}</p>} />,
    <Route key="attrs" path="/attributes" element={<Navigate to="/people" replace />} />,
    <Route key="types" path="/project-types" element={!signedIn || isAdmin ? <ProjectTypes /> : <p>{t("You do not have permission to do this")}</p>} />,
    <Route key="page" path="/projects/:projectId" element={<ProjectPage />} />,
    <Route key="status" path="/projects/:projectId/status" element={<StatusReport />} />,
    <Route key="plan" path="/projects/:projectId/plan/:section?" element={<PlanPage />} />,
    <Route key="report" path="/projects/:projectId/valuation/:key" element={<ValuationReport />} />,
  ];
  // A project participant or a property owner works only in their projects.
  const menus = isPlatform ? platformMenu : isParticipant || isOwner ? [["", [["/projects", "Projects", "◫"]]]]
    : groups.map(([label, links]) => [label, links.filter(([to]) => allowed(to))]).filter(([, links]) => links.length);
  const tabs = place.tabs?.filter(([to]) => !sections["/admin"].some(([a]) => a === to) || allowed("/admin"));
  const initials = user ? user.name.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase() : "LI";

  return (
    <UiContext.Provider value={ui}>
      <div className="shell">
        {/* Someone using the keyboard goes past the menu to the page at once. */}
        <a className="skip" href="#page">{t("Skip to the page")}</a>
        <aside className={`sidebar ${menu ? "open" : ""}`}>
          <Link className="brand" to="/dashboard"><div className="brandmark">L</div><div><b>LandIntel</b><small>{t("Land intelligence")}</small></div></Link>
          <nav className="nav">
            {menus.map(([label, links]) => (
              <div key={label}>
                {label && <div className="navlabel">{t(label)}</div>}
                {links.map(([to, text, icon]) => (
                  <NavLink key={to} to={to} onClick={() => setMenu(false)} className={() => (to === place.home || (to === "/projects" && /^\/(projects|properties)/.test(pathname)) ? "active" : "")}><span className="ico" aria-hidden="true">{icon}</span>{t(text)}</NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="sidefoot"><Organization /><br />{t("Enterprise workspace")}<br />© {year()} LandIntel</div>
        </aside>
        <main className="main" id="page" tabIndex={-1}>
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button type="button" className="hamb" aria-label={t("Menu")} aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</button>
              <div className="crumb">{home && place.tab ? <><Link className="crumbroot" to={place.home}>{t(home)}</Link> / </> : null}<b>{t(title)}</b></div>
            </div>
            <div className="topright">
              {!isParticipant && !isPlatform && <form onSubmit={search}><input className="global-search" name="q" aria-label={t("Search")} placeholder={t("⌕ Search land, survey no., owner…")} /></form>}
              {!isPlatform && <Notices />}
              <LanguageSelect />
              <Link className="btn help" to="/help">{t("Help")}</Link>
              {signedIn ? (
                <div className="who">
                  <div className="avatar" aria-hidden="true">{initials}</div>
                  <div><b>{user.name}</b><small>{t(user.role)}</small></div>
                  <button type="button" className="btn" onClick={() => setPassword(true)}>{t("Password")}</button>
                  <button type="button" className="btn" onClick={signOut}>{t("Sign out")}</button>
                </div>
              ) : <div className="avatar">{initials}</div>}
            </div>
          </header>
          <section className="content">
            {tabs && tabs.length > 1 && !isParticipant && !isOwner && <nav className="property-tabs section-tabs" aria-label={t(home)}>{tabs.map(([to, text]) => <Link key={to} to={to} className={to === pathname ? "active" : ""} aria-current={to === pathname ? "page" : undefined}>{t(text)}</Link>)}</nav>}
            {isPlatform ? (
              <Routes>
                <Route path="/organizations" element={<Organizations />} />
                <Route path="*" element={<Navigate to="/organizations" replace />} />
              </Routes>
            ) : isParticipant ? (
              <Routes>
                {projects}
                <Route path="*" element={<Navigate to="/projects" replace />} />
              </Routes>
            ) : isOwner ? (
              <Routes>
                {projects}
                <Route path="/properties/:id/:tab?" element={<PropertyWorkspace />} />
                <Route path="*" element={<Navigate to="/projects" replace />} />
              </Routes>
            ) : <Routes>
              {projects}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/properties/:id/:tab?" element={<PropertyWorkspace />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/people-load" element={<ResourcesPage />} />
              <Route path="/market" element={<Market />} />
              <Route path="/land" element={<OpportunityList />} />
              <Route path="/land/pricing" element={<PricingDesk />} />
              <Route path="/land/:id/:section?" element={<OpportunityWorkspace />} />
              <Route path="/my-work" element={<Tasks />} />
              <Route path="/requests" element={<Requests />} />
              {/* Addresses of the old menu. */}
              <Route path="/opportunities" element={<Moved to="/land" />} />
              <Route path="/opportunities/:id" element={<Moved to="/land/:id" />} />
              <Route path="/pricing" element={<Moved to="/land/pricing" />} />
              <Route path="/tasks" element={<Moved to="/my-work" />} />
              <Route path="/partners" element={<Partners />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/report-center" element={<ReportCenter />} />
              <Route path="/admin" element={!signedIn ? <Admin /> : isAdmin ? <Settings /> : <p>{t("You do not have permission to do this")}</p>} />
              <Route path="/agreements" element={<Agreement />} />
              <Route path="/report-builder" element={<ReportBuilder />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/help" element={<Help />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="*" element={<><Heading title="Page not found" sub="This address does not lead to a page. It may have been typed wrongly, or the page has moved." /><p><Link className="btn primary" to="/dashboard">{t("Go to the dashboard")}</Link> <Link className="btn" to="/projects">{t("Projects")}</Link></p></>} />
            </Routes>}
          </section>
        </main>
      </div>
      {Dialog && <Dialog {...dialog.props} onClose={() => setDialog(null)} />}
      {password && <ChangePassword onClose={() => setPassword(false)} />}
      <div className={`toast ${message ? "show" : ""}`} role="status">{t(message)}</div>
    </UiContext.Provider>
  );
}
