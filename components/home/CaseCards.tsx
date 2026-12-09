import Link from "next/link";
import { cases } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";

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
        <div className="mini-a" style={{ "--i": 1 } as React.CSSProperties}>
          <p>
            Submit to <mark>Site Support</mark>. Choose <mark>Labels → Reprint</mark>, the blue printer tile.
          </p>
        </div>
        <div className="mini-cites" style={{ "--i": 2 } as React.CSSProperties}>
          <span className="cite">
            <i>1</i>West Reprint Procedure · rev 4 · p. 3
          </span>
          <span className="cite">
            <i>2</i>Walkthrough · 02:14
          </span>
        </div>
      </div>
    </div>
  );
}

function QuoteMini() {
  return (
    <div className="mock mini">
      <div className="glass-panel mini-panel stagger">
        <div className="mini-mail" style={{ "--i": 0 } as React.CSSProperties}>
          <small>Inbound · email + sheet</small>
          <p>
            “Please quote <mark>twelve rolls</mark> of LS-42 label stock for our West site.”
          </p>
        </div>
        <div className="mini-flag" style={{ "--i": 1 } as React.CSSProperties}>
          <span className="chip chip--warn">Needs clarification</span>
          <small>Sheet says 12 CS · 4 rolls per case</small>
        </div>
        <div className="mini-opts" style={{ "--i": 2 } as React.CSSProperties}>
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
