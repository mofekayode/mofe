import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PrintButton } from "@/components/site/PrintButton";
import { cases, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Mofe Kayode, software engineer and co-founder of PrepProof. Experience at PrepProof, Google and Zeta; available for independent projects.",
  alternates: { canonical: "/resume" },
};

const experience = [
  {
    org: "PrepProof",
    role: "Co-founder & CTO",
    when: "Current",
    about: "Revenue recovery from delivery disputes for US restaurants.",
    points: [
      "Built the integrations, processing pipelines and operator dashboard behind the platform.",
      "Brought disputes, supporting evidence and outcomes into one place for restaurant operators, now serving thousands of locations across the US.",
    ],
  },
  {
    org: "Google",
    role: "Software Engineer",
    when: "Previously",
    about: "Google Help Centers.",
    points: ["Shipped features that improved customer-support efficiency across Help Centers."],
  },
  {
    org: "Zeta",
    role: "Full-stack Engineer",
    when: "Before Google",
    about: "Shared finances for couples.",
    points: ["Built payment and budgeting features that simplify shared finances for couples."],
  },
];

const service = [
  { org: "Forbes Technology Council", role: "Member", text: "Writes on AI automation and vertical SaaS." },
  { org: "MassChallenge", role: "Judge and mentor", text: "Evaluates startups and guides founders on product strategy." },
  { org: "Mentoring", role: "Early-career engineers", text: "Passing it forward." },
];

const focus = ["Integrations", "Workflow automation", "Browser automation", "AI applications", "Search and retrieval", "Human review and approvals"];

export default function Resume() {
  return (
    <div className="resume">
      <header className="container resume-wrap resume-head">
        <Reveal className="resume-id">
          <Image className="resume-photo" src="/mofe.jpg" alt="" width={144} height={144} priority />
          <div>
            <h1>{site.name}</h1>
            <p className="resume-role">{site.role}</p>
          </div>
        </Reveal>
        <Reveal className="resume-contact" delay={1}>
          <ul>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                linkedin.com/in/mofekayode
              </a>
            </li>
            <li>United States · Remote, US hours</li>
          </ul>
          <PrintButton />
        </Reveal>
      </header>

      <div className="container resume-wrap">
        <Reveal as="section" className="resume-sec" aria-labelledby="r-summary">
          <h2 id="r-summary">Summary</h2>
          <div className="resume-body">
            <p className="resume-lede">
              I built the technology behind PrepProof, which helps thousands of US restaurant locations recover revenue
              from delivery disputes. Before that, I worked on Google’s Help Centers and built payments and budgeting
              features at Zeta.
            </p>
            <p>
              I’m available for independent projects with agencies, fractional CTOs, and product teams: integrations,
              browser and workflow automation, and AI applications.
            </p>
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-exp">
          <h2 id="r-exp">Experience</h2>
          <div className="resume-body">
            {experience.map((e) => (
              <article key={e.org} className="resume-entry">
                <header>
                  <h3>
                    {e.org}
                    <span>{e.role}</span>
                  </h3>
                  <span className="resume-when">{e.when}</span>
                </header>
                <p className="resume-about">{e.about}</p>
                <ul>
                  {e.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-designs">
          <h2 id="r-designs">AI system designs</h2>
          <div className="resume-body">
            <p className="resume-note">Reference designs with a business walkthrough and the engineering decisions behind each.</p>
            <ul className="resume-links">
              {cases.map((c) => (
                <li key={c.slug}>
                  <Link href={`/work/${c.slug}`} className="link-arrow">
                    {c.card}
                  </Link>
                  <Link href={`/work/${c.slug}?view=technical`} className="resume-sub">
                    Technical design
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-focus">
          <h2 id="r-focus">Focus</h2>
          <div className="resume-body">
            <ul className="resume-tags">
              {focus.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-edu">
          <h2 id="r-edu">Education</h2>
          <div className="resume-body">
            <article className="resume-entry">
              <header>
                <h3>
                  Northeastern University<span>Mechanical Engineering</span>
                </h3>
              </header>
            </article>
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-service">
          <h2 id="r-service">Memberships and service</h2>
          <div className="resume-body">
            {service.map((s) => (
              <article key={s.org} className="resume-entry">
                <header>
                  <h3>
                    {s.org}
                    <span>{s.role}</span>
                  </h3>
                </header>
                <p className="resume-about">{s.text}</p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-outside">
          <h2 id="r-outside">Outside work</h2>
          <div className="resume-body">
            <p>Jazz piano, classical music (Bach and Debussy most of all), film, and chess (1700 in bullet on Chess.com).</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
