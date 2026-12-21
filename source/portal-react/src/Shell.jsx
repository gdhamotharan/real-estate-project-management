// The signed-in application: menu, top bar and pages.
import { year } from "../server/clock.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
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
import { OpportunityWorkspace } from "./pages/plan/Opportunities.jsx";
import { Lands } from "./pages/plan/Lands.jsx";
import { LandLayout } from "./pages/plan/LandLayout.jsx";

const platformMenu = [["Platform", [["/organizations", "Organizations", "▦"]]]];
const groups = [
  ["Workspace", [["/dashboard", "Dashboard", "▦"], ["/portfolio", "Portfolio", "◩"], ["/lands", "Lands", "◇"], ["/pricing", "Pricing desk", "₹"], ["/market", "Market", "◈"], ["/people-load", "People's load", "♙"], ["/requests", "Due-diligence requests", "▤"], ["/tasks", "Tasks & Approvals", "✓"]]],
  ["Relationship & Insights", [["/partners", "Customers & Partners", "♙"], ["/reports", "Reports & Analytics", "▥"], ["/report-center", "Reports & Documentation", "▤"], ["/apps", "Apps", "▣"]]],
  // Setting up how the organization works. Only administrators see it.
  ["Administration", [["/people", "People, roles and skills", "♟"], ["/project-types", "Project types", "◫"], ["/admin", "Accounts and settings", "⚙"]]],
];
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
  const { pathname, search: asked, state: moved } = useLocation(), navigate = useNavigate(), t = useT(), keepScroll = !!moved?.keepScroll;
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

  const workspace = /^\/properties\/./.test(pathname);
  // The project types page belongs to Projects.
  // One business object, one menu item: a land, its project and its survey-number records are all under Lands.
  const section = pathname.startsWith("/land/pricing") ? "/pricing" : /^\/(lands?|projects|opportunities|properties)(\/|$)/.test(pathname) ? "/lands" : pathname === "/my-work" ? "/tasks" : pathname;
  const underProjects = workspace || pathname === "/report-builder" || pathname === "/agreements";
  const title = workspace ? "Property Workspace" : pathname === "/report-builder" ? "Report Builder" : pathname === "/agreements" ? "Deeds & Documents" : pathname === "/help" ? "Help" : pathname === "/search" ? "Search"
    : [...groups, ...platformMenu].flatMap(g => g[1]).find(([to]) => section.startsWith(to))?.[1] || "Not found";

  useEffect(() => {
    setMenu(false);
    // Changing a land's tab keeps the page where it is; any other page opens at the top.
    if (!keepScroll) window.scrollTo(0, 0);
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
    const as = new URLSearchParams(asked).get("as");
    navigate(`/search?q=${encodeURIComponent(new FormData(event.target).get("q"))}${as ? `&as=${encodeURIComponent(as)}` : ""}`);
  };
  const Dialog = dialog && dialogs[dialog.type];
  // The menu offers only what this person can open. The API refuses the rest in any case.
  const allowed = to => (isParticipant ? to === "/projects" : isOwner ? to === "/projects" : !["/admin", "/people", "/project-types"].includes(to) || !signedIn || isAdmin);
  // Properties are handled on the Projects page; old links and searches are sent there.
  const projects = [
    <Route key="properties" path="/properties" element={<Navigate to={`/projects${asked}`} replace />} />,
    <Route key="list" path="/projects" element={isParticipant || isOwner ? <ProjectList /> : <Navigate to={`/lands?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(asked)), view: "projects" })}`} replace />} />,
    <Route key="people" path="/people" element={!signedIn || isAdmin ? <People /> : <p>{t("You do not have permission to do this")}</p>} />,
    <Route key="attrs" path="/attributes" element={<Navigate to="/people" replace />} />,
    <Route key="types" path="/project-types" element={!signedIn || isAdmin ? <ProjectTypes /> : <p>{t("You do not have permission to do this")}</p>} />,
    <Route key="report" path="/projects/:projectId/valuation/:key" element={<ValuationReport />} />,
  ];
  // A project's own pages. For staff they sit in their land's frame (LandLayout), with the land's tabs.
  const projectPages = [
    <Route key="page" path="/projects/:projectId" element={<ProjectPage />} />,
    <Route key="status" path="/projects/:projectId/status" element={<StatusReport />} />,
    <Route key="plan" path="/projects/:projectId/plan/:section?" element={<PlanPage />} />,
  ];
  // A project participant or a property owner sees only their projects.
  const menus = isPlatform ? platformMenu : isParticipant || isOwner ? [["Workspace", [["/projects", "Projects", "◫"]]]] : groups.map(([label, links]) => [label, links.filter(([to]) => allowed(to))]).filter(([, links]) => links.length);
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
                <div className="navlabel">{t(label)}</div>
                {links.map(([to, text, icon]) => (
                  <NavLink key={to} to={to} onClick={() => setMenu(false)} className={({ isActive }) => (isActive || section === to || section.startsWith(`${to}/`) || (to === "/lands" && underProjects) || (to === "/projects" && /^\/(projects|properties)/.test(pathname)) ? "active" : "")}><span className="ico" aria-hidden="true">{icon}</span>{t(text)}</NavLink>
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
              <div className="crumb"><span className="crumbroot">{t("Workspace")} / </span>{underProjects && <><Link to="/lands">{t("Lands")}</Link> / </>}<b>{t(title)}</b></div>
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
            {isPlatform ? (
              <Routes>
                <Route path="/organizations" element={<Organizations />} />
                <Route path="*" element={<Navigate to="/organizations" replace />} />
              </Routes>
            ) : isParticipant ? (
              <Routes>
                {projects}{projectPages}
                <Route path="*" element={<Navigate to="/projects" replace />} />
              </Routes>
            ) : isOwner ? (
              <Routes>
                {projects}{projectPages}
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
              <Route path="/pricing" element={<PricingDesk />} />
              <Route path="/lands" element={<Lands />} />
              <Route path="/opportunities" element={<Navigate to={`/lands${asked}`} replace />} />
              <Route path="/opportunities/:id" element={<OpportunityWorkspace />} />
              <Route path="/requests" element={<Requests />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/my-work" element={<Tasks />} />
              <Route path="/land" element={<Navigate to={`/lands${asked}`} replace />} />
              <Route path="/land/pricing" element={<PricingDesk />} />
              <Route element={<LandLayout />}>
                <Route path="/land/:id/:section?" element={<OpportunityWorkspace />} />
                {projectPages}
              </Route>
              <Route path="/search" element={<SearchPage />} />
              <Route path="/partners" element={<Partners />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/report-center" element={<ReportCenter />} />
              <Route path="/admin" element={!signedIn ? <Admin /> : isAdmin ? <Settings /> : <p>{t("You do not have permission to do this")}</p>} />
              <Route path="/agreements" element={<Agreement />} />
              <Route path="/report-builder" element={<ReportBuilder />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/help" element={<Help />} />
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
