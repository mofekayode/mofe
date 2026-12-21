import { CaseCards } from "@/components/home/CaseCards";
import { Reveal } from "@/components/motion/Reveal";

/** upwork.mofekayode.com: who I am in a line, and the case studies. Proposals are reached by their own links. */
export default function UpworkHome() {
  return (
    <>
      <section className="case-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Mofe Kayode · Former Google engineer · Co-founder and CTO of PrepProof</p>
            <h1 className="h-xl">AI systems I’ve built and run in production.</h1>
            <p className="lead case-lead">
              Agents, retrieval and automation, each with a walkthrough you can step through and the engineering
              decisions behind it. If I sent you a proposal, its link opens it directly.
            </p>
          </Reveal>
        </div>
      </section>
      <section className="section" id="systems" style={{ paddingTop: 24 }}>
        <div className="container">
          <Reveal className="section-head">
            <h2 className="h-lg">AI case studies</h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Agent systems I built, all in production. Client and industry details are changed.
            </p>
          </Reveal>
          <CaseCards />
        </div>
      </section>
    </>
  );
}
