"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Segmented } from "@/components/motion/Segmented";
import { cx } from "@/lib/cx";

type Co = "prepproof" | "google" | "zeta" | "earlier";
type Filter = "all" | Co;

const COLOR: Record<Co, string> = {
  prepproof: "var(--viz-green)",
  google: "var(--viz-blue)",
  zeta: "var(--viz-pink)",
  earlier: "var(--viz-purple)",
};

const ICON = {
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  pulse: "M3 12h4l2-5 4 10 2-5h6",
  ledger: "M4 5h16v14H4zM4 10h16M10 10v9",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  nodes: "M4 4h5v5H4zM15 4h5v5h-5zM9.5 15h5v5h-5zM9 6.5h6M6.5 9l4 6M17.5 9l-4 6",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z",
  search: "M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.2-4.2",
  play: "M4 5h16v14H4zM10 9v6l5-3z",
  access: "M12 3.5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM5 9l7 1.5L19 9M12 10.5V15M12 15l-3 5.5M12 15l3 5.5",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  chat: "M4 5h16v11H9l-5 4zM9 10.5h.01M12 10.5h.01M15 10.5h.01",
  bars: "M5 20V11M12 20V4M19 20v-6",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  phone: "M8 3h8v18H8zM11 18h2",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  doc: "M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h4",
};

type Item = {
  co: Co;
  org: string;
  title: string;
  text: string;
  icon: keyof typeof ICON;
  stat?: { v: string; l: string };
};

// Everything here comes from the CV. No invented products, clients or numbers.
const ITEMS: Item[] = [
  {
    co: "prepproof",
    org: "PrepProof",
    icon: "receipt",
    title: "Automated dispute recovery",
    text: "Collects marketplace transactions, finds disputed charges, assembles the evidence, files the dispute, and reports what came back.",
    stat: { v: "Millions", l: "recovered in delivery revenue" },
  },
  {
    co: "prepproof",
    org: "PrepProof",
    icon: "pulse",
    title: "Always-On uptime",
    text: "Monitoring and automation that catch delivery storefronts going offline and help keep restaurants taking orders.",
  },
  {
    co: "prepproof",
    org: "PrepProof",
    icon: "ledger",
    title: "Accounting reconciliation",
    text: "Dashboards that put delivery-platform financials in one view, so operators can reconcile reports and chase discrepancies.",
  },
  {
    co: "prepproof",
    org: "PrepProof",
    icon: "clock",
    title: "Wait time, cancellations, reputation",
    text: "Driver wait-time recovery, cancellation recovery, and reputation management took PrepProof beyond refund disputes.",
  },
  {
    co: "prepproof",
    org: "PrepProof",
    icon: "nodes",
    title: "Marketplace ingestion",
    text: "Connects DoorDash, Uber Eats, Grubhub, and SkipTheDishes: browser sessions, transaction processing, and multi-org accounts for franchise groups.",
  },
  {
    co: "prepproof",
    org: "PrepProof",
    icon: "spark",
    title: "AI in operations",
    text: "Classification, anomaly detection, and decision support, with LLMs built into the automation stack.",
  },
  {
    co: "google",
    org: "Google",
    icon: "search",
    title: "Help and Support Search",
    text: "Built and improved the search that helps people find the right support resources across Google Help.",
  },
  {
    co: "google",
    org: "Google",
    icon: "play",
    title: "Video in Help Search",
    text: "Started video-based Help and brought instructional videos into search, so answers go beyond written articles.",
  },
  {
    co: "google",
    org: "Google",
    icon: "access",
    title: "Accessibility reviews",
    text: "Lead accessibility reviewer for Help and Support product work.",
  },
  {
    co: "google",
    org: "Google",
    icon: "flag",
    title: "Help feedback",
    text: "Co-developed the feedback mechanism that lets people flag problems with help content.",
  },
  {
    co: "google",
    org: "Google",
    icon: "db",
    title: "Support database migration",
    text: "Helped migrate and scale the relational database and backend behind Google Support.",
  },
  {
    co: "google",
    org: "Google",
    icon: "chat",
    title: "AI help chatbot",
    text: "A 20% project: a chatbot that guides people to the right help resources.",
  },
  {
    co: "zeta",
    org: "Zeta",
    icon: "bars",
    title: "Mobile A/B testing",
    text: "Led the mobile experiments for a fintech app built for couples.",
    stat: { v: "+30%", l: "account funding and revenue" },
  },
  {
    co: "zeta",
    org: "Zeta",
    icon: "bolt",
    title: "Rapid prototypes",
    text: "Marketing prototypes that tested customer interest and messaging before the team committed to a full build.",
  },
  {
    co: "zeta",
    org: "Zeta",
    icon: "phone",
    title: "Expo to React Native CLI",
    text: "Led the migration for full control of native capabilities and builds, and improved CI/CD along the way.",
  },
  {
    co: "earlier",
    org: "CleavePay",
    icon: "card",
    title: "Split payments",
    text: "APIs that split one payment across multiple cards and customers, plus gift-card payments.",
  },
  {
    co: "earlier",
    org: "Earnz",
    icon: "star",
    title: "Restaurant rewards app",
    text: "Led the frontend team and built most features of a React Native rewards app, later known as Find.",
  },
  {
    co: "earlier",
    org: "Techstep",
    icon: "doc",
    title: "Content platform",
    text: "React and Gatsby on a headless CMS, with GraphQL, Node.js services, and Elasticsearch search.",
  },
];

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "prepproof", label: "PrepProof" },
  { value: "google", label: "Google" },
  { value: "zeta", label: "Zeta" },
  { value: "earlier", label: "Earlier" },
];

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export function WorkRail() {
  const [filter, setFilter] = useState<Filter>("all");
  const [edge, setEdge] = useState({ start: true, end: false, p: 0 });
  const rail = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const items = filter === "all" ? ITEMS : ITEMS.filter((i) => i.co === filter);

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4, p: max > 0 ? el.scrollLeft / max : 1 });
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [filter, measure]);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".rail-card");
    const w = card ? card.offsetWidth + 16 : 320;
    const n = Math.max(1, Math.floor(el.clientWidth / w) - 1);
    el.scrollBy({ left: dir * w * n, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="rail-wrap">
      <div className="container rail-head">
        <div>
          <h3 className="rail-title">More I’ve shipped</h3>
          <p className="rail-sub">{ITEMS.length} products and features across four teams.</p>
        </div>
        <div className="rail-ctrl">
          <Segmented id="rail" size="sm" label="Filter by company" options={FILTERS} value={filter} onChange={setFilter} />
          <div className="rail-arrows">
            <button type="button" className="rail-arrow" aria-label="Scroll back" disabled={edge.start} onClick={() => step(-1)}>
              <Chevron flip />
            </button>
            <button type="button" className="rail-arrow" aria-label="Scroll forward" disabled={edge.end} onClick={() => step(1)}>
              <Chevron />
            </button>
          </div>
        </div>
      </div>

      <div ref={rail} className="rail" role="region" aria-label="Products and features" tabIndex={0} onScroll={measure}>
        <motion.ul
          key={filter}
          className="rail-track"
          initial="hide"
          animate="show"
          variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.045 } } }}
        >
          {items.map((it) => (
            <motion.li
              key={it.title}
              className="rail-card"
              style={{ "--c": COLOR[it.co] } as React.CSSProperties}
              variants={{
                hide: { opacity: 0, y: reduce ? 0 : 18 },
                show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
              }}
            >
              <div className="rail-top">
                <span className="rail-ico" aria-hidden>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={ICON[it.icon]} />
                  </svg>
                </span>
                <span className="rail-co">{it.org}</span>
              </div>
              <h4>{it.title}</h4>
              <p>{it.text}</p>
              {it.stat && (
                <div className="rail-stat">
                  <b>{it.stat.v}</b>
                  <span>{it.stat.l}</span>
                </div>
              )}
            </motion.li>
          ))}
        </motion.ul>
      </div>

      <div className="container">
        <div className="rail-progress" aria-hidden>
          <i style={{ transform: `scaleX(${Math.max(0.08, edge.p)})` }} className={cx(edge.p >= 0.999 && "is-end")} />
        </div>
      </div>
    </div>
  );
}
