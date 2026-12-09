import Link from "next/link";
import { cases, type CaseMeta } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";

const RUN = [
  { n: "1", k: "Read the note", out: "“please add store 4127 for DoorDash and Uber Eats”", chip: "Done", tone: "ok" },
  { n: "2", k: "Check what exists", out: "Already on DoorDash · add Uber Eats only", chip: "Done", tone: "ok" },
  { n: "3", k: "Open the portal", out: "Saved session replayed · login needed", chip: "Done", tone: "ok" },
  { n: "4", k: "Hand over the login", out: "Code went to a phone · window held for a person", chip: "Waiting on you", tone: "warn" },
  { n: "5", k: "Resume and verify", out: "Store live · one mapping added · row marked", chip: "Next", tone: "neutral" },
];

function OnboardMini() {
  return (
    <div className="mock mini">
      <div className="glass-panel mini-panel stagger">
        <ol className="mini-agents mini-run">
          {RUN.map((g, i) => (
            <li key={g.n} style={{ "--i": i } as React.CSSProperties} className={g.tone === "warn" ? "is-wait" : undefined}>
              <span className={`ag ${g.tone === "ok" ? "ag--cat" : g.tone === "warn" ? "ag--wait" : "ag--wf"}`} aria-hidden>
                {g.n}
              </span>
              <span className="mini-agent-t">
                <b>{g.k}</b>
                <small>{g.out}</small>
              </span>
              <span className={`chip chip--${g.tone}`}>{g.chip}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const VISUAL: Record<string, React.ReactNode> = {
  "onboarding-orchestrator": <OnboardMini />,
};

function CaseCard({ c, wide }: { c: CaseMeta; wide?: boolean }) {
  return (
    <article
      className={`card case-card${wide ? " card--feature case-card--wide" : ""}`}
      style={{ "--c1": c.c1, "--c2": c.c2 } as React.CSSProperties}
    >
      {!wide && <div className="card-visual">{VISUAL[c.slug]}</div>}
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
      {wide && <div className="card-visual">{VISUAL[c.slug]}</div>}
    </article>
  );
}

/** Real PrepProof systems. The first gets a full-width card; the rest pair up. */
export function CaseCards() {
  return (
    <div className="bento">
      {cases.map((c, i) => (
        <Reveal key={c.slug} className={`bento-item ${i === 0 ? "span-12" : "span-6"}`} delay={i % 2}>
          <CaseCard c={c} wide={i === 0} />
        </Reveal>
      ))}
    </div>
  );
}
