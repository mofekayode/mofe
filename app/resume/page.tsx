import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PrintButton } from "@/components/site/PrintButton";
import { cases, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Mofe Kayode: former Google engineer and co-founder and CTO of PrepProof. Experience at PrepProof, Google, Zeta and CleavePay; available for independent projects.",
  alternates: { canonical: "/resume" },
};

const experience = [
  {
    org: "PrepProof",
    role: "Co-founder & CTO, now on contract",
    when: "May 2023 to now",
    about: "Revenue recovery, reconciliation and uptime software for restaurant operators on DoorDash, Uber Eats, Grubhub and SkipTheDishes.",
    points: [
      "Grew from no customers to hundreds of franchise operators across thousands of locations; built the MVP and most of the original code.",
      "Co-raised $800,000 in angel financing. Led technology through acquisitions in 2024 and 2026 and stayed on as CTO.",
      "Built automated dispute recovery, Always-On uptime monitoring and accounting reconciliation, helping operators recover millions of dollars in delivery revenue.",
      "Added driver wait-time recovery, cancellation recovery and reputation management. Architected marketplace ingestion with browser-session management and multi-organization accounts.",
    ],
  },
  {
    org: "Google",
    role: "Software Engineer, Support Platform",
    when: "Jun 2022 to Sep 2023",
    about: "Search, AI, analytics, accessibility and backend work across Google Help.",
    points: [
      "Built and improved Google Help and Support Search; started video-based Help and brought instructional videos into search.",
      "Lead accessibility reviewer for Help and Support work; co-developed the Help feedback mechanism and worked on analytics integration.",
      "Contributed to the relational-database migration, a backend migration from C++ to Java, and backend scaling behind Google Support.",
      "Worked on an early Gemini integration for Help resources; built an AI help chatbot as a 20% project and mentored junior engineers.",
    ],
  },
  {
    org: "Zeta",
    role: "Software Engineer, Frontend Lead",
    when: "Aug 2021 to Apr 2022",
    about: "Consumer fintech for couples and households.",
    points: [
      "Led mobile A/B tests associated with a 30% increase in account funding and revenue.",
      "Built rapid marketing prototypes to test customer interest before full product builds.",
      "Led the migration from Expo to React Native CLI; improved CI/CD and reduced technical debt.",
    ],
  },
  {
    org: "CleavePay",
    role: "Lead Software Engineer",
    when: "2019 to 2021",
    about: "Shared payments.",
    points: ["Built payment-splitting APIs across cards and customers, gift-card payments, and Firebase authentication, storage and hosting."],
  },
  {
    org: "Earnz",
    role: "Frontend Lead, contract",
    when: "Apr to Aug 2021",
    about: "Restaurant rewards app, later known as Find.",
    points: ["Led the frontend team and built most of the React Native app’s features."],
  },
  {
    org: "Techstep",
    role: "Full-Stack Lead, contract",
    when: "Feb to Apr 2021",
    about: "Web platform with content, search and backend services.",
    points: ["Built the React and Gatsby front end on a headless CMS, with GraphQL, Node.js services and Elasticsearch search."],
  },
];

type Ref = { label: string; href: string };
type Entry = { org: string; role: string; text: string; refs?: Ref[] };

const service: Entry[] = [
  {
    org: "Forbes Technology Council",
    role: "Member and author, 2025",
    text: "Original author and expert-panel contributor on AI and engineering practice.",
    refs: [
      {
        label: "AI Is Transforming Entrepreneurship",
        href: "https://www.forbes.com/councils/forbestechcouncil/2025/05/06/ai-is-transforming-entrepreneurship-whats-changing-and-what-comes-next/",
      },
      {
        label: "Agentic AI panel",
        href: "https://www.forbes.com/councils/forbestechcouncil/2025/10/06/agentic-ai-20-surprising-ways-it-is-or-may-soon-be-applied/",
      },
      {
        label: "Smart patching panel",
        href: "https://www.forbes.com/councils/forbestechcouncil/2025/10/31/smart-patching-strategies-that-minimize-security-risk-and-downtime/",
      },
    ],
  },
  {
    org: "MassChallenge",
    role: "Judge and mentor, since 2023",
    text: "Judged the U.S. Early Stage Healthcare panel in 2025 and mentored a startup cohort.",
  },
];

const press: Entry[] = [
  {
    org: "ThisDay",
    role: "Interview, Nov 2024",
    text: "On applying AI to reduce cognitive and operational burdens in complex workflows.",
    refs: [
      {
        label: "Read the interview",
        href: "https://www.thisdaylive.com/2024/11/06/blessing-kayode-im-focused-on-applying-ai-to-reduce-cognitive-and-operational-burdens-in-complex-workflows/",
      },
    ],
  },
  {
    org: "Vanguard",
    role: "Profile, Jul 2025",
    text: "On engineering leadership and revenue-recovery automation at PrepProof.",
    refs: [
      { label: "Read the profile", href: "https://www.vanguardngr.com/2025/07/success-story-eyimofe-blessing-kayode-in-the-world-of-tech/" },
    ],
  },
];

const Refs = ({ refs }: { refs?: Ref[] }) =>
  refs?.length ? (
    <p className="resume-refs">
      {refs.map((r) => (
        <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer">
          {r.label}
          <span className="ref-arrow" aria-hidden> ↗</span>
        </a>
      ))}
    </p>
  ) : null;

const skills = [
  { k: "Build", v: ["TypeScript", "Python", "SQL", "React", "Next.js", "React Native", "Node.js", "GraphQL"] },
  { k: "Data and infra", v: ["Google Cloud", "AWS", "Azure", "Supabase", "Redis", "Docker", "Elasticsearch", "Vercel", "Stripe", "CI/CD"] },
  { k: "AI and automation", v: ["LLM applications", "Browser automation", "Marketplace integrations", "Classification", "Anomaly detection", "Data pipelines"] },
  { k: "Languages", v: ["English, fluent", "French, professional", "Mandarin, limited"] },
];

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
            <li className="print-only">
              <a href={site.url}>{site.url.replace("https://", "")}</a>
            </li>
            <li>Oakland, CA · Remote, US hours</li>
          </ul>
          <PrintButton />
        </Reveal>
      </header>

      <div className="container resume-wrap">
        <Reveal as="section" className="resume-sec" aria-labelledby="r-summary">
          <h2 id="r-summary">Summary</h2>
          <div className="resume-body">
            <p className="resume-lede">
              Former Google engineer and hands-on CTO. I built PrepProof from its MVP into a platform for hundreds of
              restaurant operators across thousands of locations, co-raised $800,000, and led its technology through two
              acquisitions.
            </p>
            <p>
              Since the acquisition I work with PrepProof on contract, so I take on independent projects alongside it:
              agencies, fractional CTOs, and product teams, on integrations, browser and workflow automation, and AI
              applications.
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
          <h2 id="r-designs">AI case studies</h2>
          <div className="resume-body">
            <p className="resume-note">
              Agent systems I built at PrepProof, running in production with client details changed. Each has a
              business walkthrough and the engineering decisions behind it.
            </p>
            <ul className="resume-links">
              {cases.map((c) => (
                <li key={c.slug}>
                  <Link href={`/work/${c.slug}`} className="link-arrow">
                    {c.card}
                  </Link>
                  <Link href={`/work/${c.slug}?view=technical`} className="resume-sub">
                    Technical design
                  </Link>
                  <span className="print-only resume-url">
                    {site.url.replace("https://", "")}/work/{c.slug}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-skills">
          <h2 id="r-skills">Skills</h2>
          <div className="resume-body resume-skills">
            {skills.map((g) => (
              <div key={g.k} className="resume-skill">
                <h3>{g.k}</h3>
                <ul className="resume-tags">
                  {g.v.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-edu">
          <h2 id="r-edu">Education</h2>
          <div className="resume-body">
            <article className="resume-entry">
              <header>
                <h3>
                  Northeastern University, Boston, MA<span>B.S. Mechanical Engineering, Mathematics minor</span>
                </h3>
                <span className="resume-when">2020</span>
              </header>
              <p className="resume-about">Dean’s List. Husky Startup Challenge winner (2019) for a cancer-imaging software capstone.</p>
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
                <Refs refs={s.refs} />
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-press">
          <h2 id="r-press">Press</h2>
          <div className="resume-body">
            {press.map((s) => (
              <article key={s.org} className="resume-entry">
                <header>
                  <h3>
                    {s.org}
                    <span>{s.role}</span>
                  </h3>
                </header>
                <p className="resume-about">{s.text}</p>
                <Refs refs={s.refs} />
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" className="resume-sec" aria-labelledby="r-outside">
          <h2 id="r-outside">Outside work</h2>
          <div className="resume-body">
            <p>Jazz piano, classical music (Bach and Debussy most of all), film, and chess (1700 in bullet and 1400 in rapid on Chess.com).</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
