// Frame of the public website: navigation, pages and footer.
import { year } from "../../server/clock.js";
import { useEffect, useRef, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./Landing.jsx";
import DemoRequest from "./DemoRequest.jsx";
import Legal from "./Legal.jsx";
import { Icon } from "./ui.jsx";
import "./site.css";

export const sectionPaths = ["platform", "solutions", "capabilities", "services", "resources"];
const nav = [["/platform", "Platform"], ["/solutions", "Solutions"], ["/capabilities", "Capabilities"], ["/services", "Professional Services"], ["/resources", "Resources"]];

// Set these when building to show real contact details and the public address. Nothing is invented when unset.
const { VITE_CONTACT_EMAIL: email, VITE_CONTACT_PHONE: phone, VITE_SITE_URL: siteUrl } = import.meta.env;

const footer = [
  ["Platform", [["/platform", "Property Intelligence"], ["/capabilities", "Digital Property Passport"], ["/platform?at=documents", "Document Management"], ["/platform?at=legal", "Legal Due Diligence"], ["/platform?at=valuation", "Valuation"], ["/platform?at=platform", "GIS & Survey"], ["/platform?at=platform", "Reports"]]],
  ["Services", [["/services", "Patta Services"], ["/services", "Deed Writing"], ["/platform?at=documents", "Document Verification"], ["/services", "Professional Services"]]],
  ["Solutions", [["/solutions", "Property Owners"], ["/solutions", "Developers"], ["/solutions", "Legal Professionals"], ["/solutions", "Valuers"], ["/solutions", "Financial Institutions"]]],
  ["Company", [["/?at=value", "About PropIntel"], ["/contact", "Contact"], ["/request-demo", "Request a Demo"]]],
  ["Legal", [["/legal/privacy", "Privacy Notice"], ["/legal/data-protection", "Data Protection"], ["/legal/disclaimer", "Disclaimer"]]],
];

const Brand = () => (
  <Link className="mk-brand" to="/" aria-label="PropIntel home">
    <span aria-hidden="true">P</span><div><b>PropIntel</b><small>Property intelligence</small></div>
  </Link>
);

function Head() {
  const { pathname } = useLocation();
  useEffect(() => {
    const title = pathname === "/request-demo" ? "Request a Demo" : pathname === "/contact" ? "Contact" : pathname.startsWith("/legal/") ? "Legal" : "";
    document.title = title ? `${title} | PropIntel` : "PropIntel | Property Due Diligence & Intelligence Platform";
    if (!siteUrl) return;
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) document.head.append(link = Object.assign(document.createElement("link"), { rel: "canonical" }));
    link.href = siteUrl.replace(/\/$/, "") + pathname;
  }, [pathname]);
  return null;
}

export default function Site() {
  const { pathname, search, key } = useLocation();
  const [solid, setSolid] = useState(false);
  const drawer = useRef(null);
  const main = useRef(null);

  useEffect(() => {
    const scrolled = () => setSolid(window.scrollY > 8);
    scrolled();
    window.addEventListener("scroll", scrolled, { passive: true });
    return () => window.removeEventListener("scroll", scrolled);
  }, []);

  // /platform and the like open the landing page at that section.
  useEffect(() => {
    drawer.current?.close();
    const at = new URLSearchParams(search).get("at") ?? sectionPaths.find(p => pathname === `/${p}`);
    const target = at && document.getElementById(at);
    if (target) {
      target.querySelectorAll(".mk-hide").forEach(e => e.classList.remove("mk-hide"));
      target.scrollIntoView();
    } else window.scrollTo(0, 0);
  }, [pathname, search, key]);

  const links = () => nav.map(([to, label]) => <Link key={to} to={to} aria-current={pathname === to ? "page" : undefined}>{label}</Link>);

  return (
    <div className="mk" lang="en">
      <Head />
      <button type="button" className="mk-skip" onClick={() => main.current.focus()}>Skip to content</button>
      <header className={`mk-header ${solid ? "solid" : ""}`}>
        <div className="mk-wrap mk-bar-row">
          <Brand />
          <nav aria-label="Main" className="mk-nav">{links()}</nav>
          <div className="mk-header-actions">
            <Link className="mk-signin" to="/login">Sign In</Link>
            <Link className="mk-btn small" to="/request-demo">Request a Demo</Link>
            <button type="button" className="mk-burger" aria-label="Open menu" onClick={() => drawer.current.showModal()}><Icon name="menu" size={22} /></button>
          </div>
        </div>
      </header>

      <dialog ref={drawer} className="mk-drawer" aria-label="Menu" onClick={e => e.target === drawer.current && drawer.current.close()}>
        <div>
          <button type="button" className="mk-burger" aria-label="Close menu" onClick={() => drawer.current.close()}><Icon name="close" size={22} /></button>
          <nav aria-label="Main">{links()}<Link to="/login">Sign In</Link></nav>
          <Link className="mk-btn" to="/request-demo">Request a Demo</Link>
        </div>
      </dialog>

      <main ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/request-demo" element={<DemoRequest key="demo" />} />
          <Route path="/contact" element={<DemoRequest key="contact" contact />} />
          <Route path="/legal/:page" element={<Legal />} />
          <Route path="*" element={<Landing />} />
        </Routes>
      </main>

      <footer className="mk-footer">
        <div className="mk-wrap">
          <div className="mk-footer-top">
            <div className="mk-footer-brand">
              <Brand />
              <p>Intelligent property due diligence. Every property has a story; understand every detail.</p>
              {email && <p><a href={`mailto:${email}`}>{email}</a></p>}
              {phone && <p><a href={`tel:${phone}`}>{phone}</a></p>}
            </div>
            {footer.map(([title, items]) => (
              <nav key={title} aria-label={title}><h3>{title}</h3>{items.map(([to, label]) => <Link key={label} to={to}>{label}</Link>)}</nav>
            ))}
          </div>
          <p className="mk-copy">© {year()} PropIntel. Previews show made-up sample data.</p>
        </div>
      </footer>
    </div>
  );
}
