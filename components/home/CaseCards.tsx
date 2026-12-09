import Link from "next/link";
import { cases } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";

const SOURCES = [
  { k: "pdf", label: "PDF", t: "Procedure · rev 4", cite: 1 },
  { k: "vid", label: "Video", t: "Frame · 02:14", cite: 2 },
  { k: "scan", label: "Scan", t: "Request form · OCR" },
  { k: "sheet", label: "Sheet", t: "Site list · W17" },
  { k: "chat", label: "Chat", t: "#west-ops" },
  { k: "deck", label: "Slides", t: "Old deck", old: true },
];

function KnowledgeMini() {
  return (
    <div className="mock mini">
      <div className="glass-panel mini-panel stagger">
        <div className="mini-q" style={{ "--i": 0 } as React.CSSProperties}>
          <span className="mini-av" aria-hidden>
            W
          </span>
          <p>I’m covering a West site. Where do I send a label reprint, and which tile do I use?</p>
        </div>
        <div className="mini-srcs" style={{ "--i": 1 } as React.CSSProperties}>
          <small>Searched {SOURCES.length} sources, {SOURCES.length} formats</small>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.k} className={`msrc msrc--${s.k}${s.cite ? " is-cited" : ""}${s.old ? " is-old" : ""}`}>
                <b>{s.label}</b>
                {s.t}
                {s.cite && <i>{s.cite}</i>}
              </li>
            ))}
          </ul>
        </div>
        <div className="mini-a" style={{ "--i": 2 } as React.CSSProperties}>
          <p>
            Submit to <mark>Site Support</mark>
            <sup>1</sup>. Choose <mark>Labels → Reprint</mark>
            <sup>2</sup>, the blue printer tile.
          </p>
        </div>
      </div>
    </div>
  );
}

const AGENTS = [
  { k: "req", n: "R", name: "Requirements agent", out: "Email says 12 rolls · sheet says 12 CS", chip: "Conflict", tone: "warn" },
  { k: "cat", n: "C", name: "Catalog agent", out: "LS-42 label stock · 4 rolls per case", chip: "Matched", tone: "ok" },
  { k: "wf", n: "W", name: "Workflow", out: "Asks before pricing · a rep approves", chip: "Paused", tone: "info" },
];

function QuoteMini() {
  return (
    <div className="mock mini">
      <div className="glass-panel mini-panel stagger">
        <ol className="mini-agents">
          {AGENTS.map((g, i) => (
            <li key={g.k} style={{ "--i": i } as React.CSSProperties}>
              <span className={`ag ag--${g.k}`} aria-hidden>
                {g.n}
              </span>
              <span className="mini-agent-t">
                <b>{g.name}</b>
                <small>{g.out}</small>
              </span>
              <span className={`chip chip--${g.tone}`}>{g.chip}</span>
            </li>
          ))}
        </ol>
        <div className="mini-opts" style={{ "--i": 3 } as React.CSSProperties}>
          <div>
            <b>$144</b>
            <small>12 rolls = 3 cases</small>
          </div>
          <span aria-hidden>or</span>
          <div>
            <b>$576</b>
            <small>12 cases</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CaseCards() {
  return (
    <div className="bento">
      {cases.map((c, i) => (
        <Reveal key={c.slug} className="bento-item span-6" delay={i}>
          <article className="card case-card" style={{ "--c1": c.c1, "--c2": c.c2 } as React.CSSProperties}>
            <div className="card-visual">{c.n === "01" ? <KnowledgeMini /> : <QuoteMini />}</div>
            <div className="card-copy">
              <h3 className="card-title">
                <Link href={`/work/${c.slug}`} className="stretched">
                  {c.card}
                </Link>
              </h3>
              <p className="case-card-sub">{c.sub}</p>
              <p className="card-text">{c.blurb}</p>
              <div className="case-card-links">
                <span className="link-arrow">Business walkthrough</span>
                <Link href={`/work/${c.slug}?view=technical`} className="tech-link lift">
                  Technical design
                </Link>
              </div>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
