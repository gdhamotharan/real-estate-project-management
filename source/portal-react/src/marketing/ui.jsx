// Small building blocks shared by the public pages.
import { useEffect, useRef } from "react";

const paths = {
  records: "M4 5h16v14H4zM4 10h16M9 10v9",
  scale: "M12 4v16M6 20h12M5 8h14M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z",
  scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 9h10M7 12h10M7 15h6",
  insight: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  users: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500",
  key: "M14 10a4 4 0 1 0-3.800 4H12v2h2v2h2v2h4v-4l-6.200-6.200zM9 9h.01",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  check: "M5 12.500l4.500 4.500L19 7",
  share: "M6 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM18 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM18 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8.200 11l7.600-4.200M8.200 13l7.600 4.200",
  pin: "M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);

const tones = { Verified: "ok", Received: "ok", Approved: "ok", Match: "ok", Pending: "wait", "Requires review": "warn", Differs: "warn", "Adverse finding": "bad", "Not available": "none", Blocked: "bad" };
export const Status = ({ children }) => <span className={`mk-status ${tones[children] || "none"}`}>{children}</span>;

export const Tag = ({ live }) => <span className={`mk-tag ${live ? "live" : ""}`}>{live ? "Available" : "Planned"}</span>;

// Sections below the screen fade in as they are reached. Nothing is hidden for people who prefer less motion.
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove("mk-hide"); watch.unobserve(e.target); }
    }), { rootMargin: "0px 0px -60px" });
    for (const item of ref.current.querySelectorAll(".mk-reveal")) {
      if (item.getBoundingClientRect().top > window.innerHeight) { item.classList.add("mk-hide"); watch.observe(item); }
    }
    return () => watch.disconnect();
  }, []);
  return ref;
}

export function Section({ id, tone = "", eyebrow, title, text, badge, children }) {
  return (
    <section id={id} className={`mk-section ${tone}`} aria-labelledby={`${id}-title`}>
      <div className="mk-wrap">
        <header className="mk-head mk-reveal">
          {eyebrow && <p className="mk-eyebrow">{eyebrow}{badge}</p>}
          <h2 id={`${id}-title`}>{title}</h2>
          {text && <p className="mk-lead">{text}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
