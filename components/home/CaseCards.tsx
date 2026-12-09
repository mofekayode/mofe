import Link from "next/link";
import { cases, type CaseMeta } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { OnboardMini } from "./minis/OnboardMini";
import { AlwaysOnMini } from "./minis/AlwaysOnMini";
import { FleetHealthMini } from "./minis/FleetHealthMini";
import { RetrievalMini } from "./minis/RetrievalMini";
import { MultimodalMini } from "./minis/MultimodalMini";

const VISUAL: Record<string, React.ReactNode> = {
  "onboarding-orchestrator": <OnboardMini />,
  "always-on": <AlwaysOnMini />,
  "fleet-health": <FleetHealthMini />,
  "agent-retrieval": <RetrievalMini />,
  "multimodal-intelligence": <MultimodalMini />,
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
