import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { post, useApi } from "./api.js";
import { Loading } from "./components.jsx";
import { SessionContext } from "./session.jsx";
import SignIn from "./pages/SignIn.jsx";

// The website and the application are separate downloads: a visitor gets only the website.
const Site = lazy(() => import("./marketing/Site.jsx"));
const Shell = lazy(() => import("./Shell.jsx"));
// The field app is a phone screen of its own, without the office menu.
const FieldApp = lazy(() => import("./field/FieldApp.jsx"));
const PricingReport = lazy(() => import("./pages/plan/PricingReport.jsx"));
const publicPath = /^\/(platform|solutions|capabilities|services|resources|request-demo|contact|legal\/[a-z-]+)?\/?$/;

// Public pages open for anyone. The application asks for sign-in when the server requires it.
export default function App() {
  const { pathname } = useLocation();
  const [version, setVersion] = useState(0);
  const [session, setSession] = useState(null);
  const { data, error } = useApi("/me", version);
  useEffect(() => { if (data) setSession(data); }, [data]);
  useEffect(() => {
    // The server no longer knows this person: the sign-in form says so, and the page stays where it was.
    const ended = () => setSession(s => s && { ...s, user: null, ended: s.ended || !!s.user });
    window.addEventListener("propintel:signed-out", ended);
    return () => window.removeEventListener("propintel:signed-out", ended);
  }, []);
  const value = useMemo(() => session && {
    ...session,
    signOut: async () => { await post("/logout", {}).catch(() => {}); setSession(s => ({ ...s, user: null })); setVersion(v => v + 1); },
  }, [session]);

  const signedIn = !!value?.signInRequired && !!value.user;
  if (publicPath.test(pathname)) {
    // Someone already signed in goes from the front door to their work.
    if (pathname === "/" && signedIn) return <Navigate to="/dashboard" replace />;
    if (pathname !== "/" || value || error) return <Suspense fallback={null}><Site /></Suspense>;
    return null;
  }
  if (!value) return <div className="signin"><Loading error={error} /></div>;
  if (pathname === "/login" && (signedIn || !value.signInRequired)) return <Navigate to="/dashboard" replace />;
  if (value.signInRequired && !value.user) return <SignIn onSignedIn={setSession} ended={value.ended} />;
  // The land assessment report prints on its own, without the portal around it.
  if (/^\/pricing-report\//.test(pathname)) return <SessionContext.Provider value={value}><Suspense fallback={<div className="signin"><Loading /></div>}><PricingReport /></Suspense></SessionContext.Provider>;
  if (/^\/field\/?$/.test(pathname)) return <SessionContext.Provider value={value}><Suspense fallback={<div className="signin"><Loading /></div>}><FieldApp key={value.user?.email ?? ""} /></Suspense></SessionContext.Provider>;
  // A different person starts with a fresh screen.
  return <SessionContext.Provider value={value}>
    <Suspense fallback={<div className="signin"><Loading /></div>}><Shell key={value.user?.email ?? ""} /></Suspense>
  </SessionContext.Provider>;
}

