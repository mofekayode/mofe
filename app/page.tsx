import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { CaseCards } from "@/components/home/CaseCards";
import { PrepProofSuite } from "@/components/home/PrepProofSuite";
import { HelpVideo } from "@/components/home/HelpVideo";
import { WorkRail } from "@/components/home/WorkRail";
import { Keys } from "@/components/home/Keys";
import { Classical } from "@/components/home/Classical";
import { Chess } from "@/components/home/Chess";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { Magnetic } from "@/components/motion/Magnetic";
import { CopyEmail } from "@/components/site/CopyEmail";
import { LinkedInIcon, MailIcon } from "@/components/site/Icons";
import { GoogleLogo } from "@/components/site/Logos";
import { site } from "@/lib/site";


const takeOn = [
  {
    say: "Our team can’t find answers in our own documents, and the chatbot we tried makes things up.",
    fix: "Retrieval (RAG)",
    own: "Build search over your documents, tickets and data so every answer cites its source, respects who is asking, and says so when the answer isn’t there. Then test it against real questions.",
    done: "Google Help and Support Search; an early Gemini integration for Help resources.",
  },
  {
    say: "Someone reads every request, checks three systems, and decides what happens next.",
    fix: "AI agents",
    own: "Build agents that read the request, look things up and take the next step, with a person approving anything risky and a record of every decision.",
    done: "PrepProof’s onboarding agents, in production.",
  },
  {
    say: "We copy data between tools by hand, and some of them have no API.",
    fix: "Workflow automation",
    own: "Connect the APIs, script the browser steps where there’s no API, and give your team a simple way to see and fix anything that fails.",
    done: "PrepProof’s browser automation across the DoorDash, Uber Eats and Grubhub merchant portals.",
  },
  {
    say: "The product works, but it slows down as usage grows.",
    fix: "Scaling",
    own: "Find the bottleneck, fix the slow queries, add queues and caching where they pay off, and roll the changes out while the product stays live.",
    done: "PrepProof, from MVP to thousands of restaurant locations; backend scaling behind Google Support.",
  },
  {
    say: "Every new feature breaks something else, and nobody is sure how the pieces fit.",
    fix: "System architecture",
    own: "Map how the system really works, draw clear lines between services and data, and add the tests and monitoring that let the team change it safely.",
    done: "PrepProof’s marketplace ingestion and multi-organization accounts, through two acquisitions.",
  },
  {
    say: "We need to move off an old database, framework or cloud without taking the product down.",
    fix: "Migration",
    own: "Move in stages, run old and new side by side, check that the data matches, and switch over without stopping the business.",
    done: "Google Support’s database migration and a C++ to Java move; Zeta’s move from Expo to React Native CLI.",
  },
];

const films = [
  { t: "Interstellar", y: "2014", d: "Christopher Nolan", img: "interstellar" },
  { t: "Silo", y: "2023", d: "Graham Yost", img: "silo", series: true },
  { t: "Inception", y: "2010", d: "Christopher Nolan", img: "inception" },
  { t: "Severance", y: "2022", d: "Dan Erickson", img: "severance", series: true },
  { t: "The Prestige", y: "2006", d: "Christopher Nolan", img: "prestige" },
  { t: "For All Mankind", y: "2019", d: "Ronald D. Moore, Matt Wolpert and Ben Nedivi", img: "for-all-mankind", series: true },
  { t: "Predestination", y: "2014", d: "The Spierig Brothers", img: "predestination" },
  { t: "How I Met Your Mother", y: "2005", d: "Carter Bays and Craig Thomas", img: "himym", series: true },
  { t: "Iron Man", y: "2008", d: "Jon Favreau", img: "iron-man" },
  { t: "Dexter", y: "2006", d: "James Manos Jr.", img: "dexter", series: true, credit: "developed" },
  { t: "mother!", y: "2017", d: "Darren Aronofsky", img: "mother" },
  { t: "The Originals", y: "2013", d: "Julie Plec", img: "originals", series: true },
  { t: "Avengers: Infinity War", y: "2018", d: "Anthony and Joe Russo", img: "infinity-war" },
];

export default function Home() {
  return (
    <>
      <Hero />

      {/* ---------- Selected work ---------- */}
      <section className="section section--alt" id="work">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="h-lg">Selected work</h2>
          </Reveal>

          <div className="bento">
            <Reveal className="bento-item span-12">
              <article className="card card--feature card--lead">
                <div className="card-copy">
                  <p className="eyebrow">PrepProof · Co-founder & CTO, now on contract · 2023 to now</p>
                  <h3 className="card-title">How I built PrepProof’s recovery platform for 10,000+ restaurant locations.</h3>
                  <p className="card-text">
                    From the MVP to a platform hundreds of franchise operators use to recover the revenue they lose to
                    delivery apps. I stayed on as CTO through two acquisitions and now work with them on contract.
                  </p>
                  <dl className="pp-stats">
                    <div>
                      <dt>$800K</dt>
                      <dd>co-raised in angel financing</dd>
                    </div>
                    <div>
                      <dt>2</dt>
                      <dd>acquisitions, retained as CTO</dd>
                    </div>
                    <div>
                      <dt>Millions</dt>
                      <dd>recovered in delivery revenue</dd>
                    </div>
                    <div>
                      <dt>10K+</dt>
                      <dd>restaurants integrated</dd>
                    </div>
                  </dl>
                </div>
                <div className="card-visual">
                  <PrepProofSuite />
                </div>
              </article>
            </Reveal>

            <Reveal className="bento-item span-12">
              <article className="card card--feature card--lead is-rev">
                <div className="card-copy">
                  <p className="eyebrow eyebrow--brand">
                    <GoogleLogo className="eyebrow-logo" />
                    <span>Software Engineer, Support Platform</span>
                  </p>
                  <h3 className="card-title">Help you can watch.</h3>
                  <p className="card-text">
                    Brought YouTube instructional videos into Google Help Search, built Help and Support Search, and led
                    accessibility reviews for Help products.
                  </p>
                  <p className="card-text">
                    Also on the team: an early Gemini integration for Help resources, analytics integration, the Support
                    database migration, and moving backend services from C++ to Java.
                  </p>
                </div>
                <div className="card-visual">
                  <HelpVideo />
                </div>
              </article>
            </Reveal>
          </div>
        </div>

        <WorkRail />

        <div className="container">
          <Reveal className="work-more">
            <Link href="/resume" className="link-arrow">
              Full history on my résumé
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- AI case studies ---------- */}
      <section className="section" id="systems">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="h-lg">AI case studies</h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Agent systems I built, all in production at PrepProof. Client details are changed. Each has a business
              walkthrough and the engineering behind it.
            </p>
          </Reveal>
          <CaseCards />
        </div>
      </section>

      {/* ---------- What I can take on ---------- */}
      <section className="section section--alt" id="services">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="h-lg">What I can take on</h2>
          </Reveal>
          <div className="takeon">
            <div className="takeon-head" aria-hidden>
              <span>When a client says…</span>
              <span>What I can own</span>
            </div>
            <ul>
              {takeOn.map((r, i) => (
                <Reveal as="li" key={r.say} className="takeon-row" delay={i % 3}>
                  <q>{r.say}</q>
                  <div>
                    <p className="takeon-fix">{r.fix}</p>
                    <p>{r.own}</p>
                    <p className="takeon-done">Done before: {r.done}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="section about" id="about">
        <div className="container narrow">
          <Reveal as="p" className="eyebrow">
            About
          </Reveal>
          <ScrollWords
            className="statement-text"
            segments={[
              { text: "I’m a Nigerian-born engineer who studied" },
              { text: "mechanical engineering", hl: true },
              { text: "at Northeastern University in Boston, MA before moving into" },
              { text: "software.", hl: true },
              { text: "Since then I’ve worked on" },
              { text: "consumer finance, customer experience, and restaurant operations.", hl: true },
              { text: "Away from the keyboard, I play" },
              { text: "jazz piano", hl: true },
              { text: "and" },
              { text: "chess.", hl: true },
            ]}
          />
        </div>

        <div className="container about-extras">
          <div className="bento">
            <Reveal className="bento-item span-4">
              <div className="card card--pad card--small">
                <div>
                  <p className="eyebrow">Jazz piano</p>
                  <h3>Improvisation.</h3>
                  <p>Go on, play a few notes.</p>
                </div>
                <div className="beyond-visual">
                  <Keys />
                </div>
              </div>
            </Reveal>
            <Reveal className="bento-item span-4" delay={1}>
              <Classical />
            </Reveal>
            <Reveal className="bento-item span-4" delay={2}>
              <Chess />
            </Reveal>
            <Reveal className="bento-item span-12">
              <div className="card card--pad card--small card--film">
                <div>
                  <p className="eyebrow">Films & series</p>
                  <h3>Love watching films and series.</h3>
                  <p>A few I keep coming back to.</p>
                </div>
                <div className="beyond-visual">
                  <div className="film">
                    <ul className="film-track" aria-label="Favourite films and series">
                      {[...films, ...films].map((f, i) => {
                        const dup = i >= films.length;
                        return (
                          <li key={i} className="poster" aria-hidden={dup || undefined}>
                            <Image
                              src={`/films/${f.img}.jpg`}
                              alt={dup ? "" : `${f.t} (${f.y}), ${f.series ? `series ${"credit" in f ? f.credit : "created"}` : "directed"} by ${f.d}`}
                              width={112}
                              height={166}
                              sizes="112px"
                            />
                            <span className="poster-cap">
                              <b>{f.t}</b>
                              <small>
                                {f.series ? `Series · ${f.y}` : `${f.y} · ${f.d}`}
                              </small>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section className="section contact" id="contact">
        <Reveal className="container narrow">
          <p className="eyebrow">Contact</p>
          <h2 className="contact-title">Have a project that needs someone to own the build?</h2>
          <p className="lead">
            Since PrepProof’s acquisition I work with them on contract, so I have room for other clients: remote, with
            US-hours overlap. If you have a client brief, send it over, even if the scope is still rough.
          </p>
          <div className="contact-actions">
            <Magnetic>
              <a className="btn btn--lg" href={`mailto:${site.email}`}>
                <MailIcon />
                Email me
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn btn--lg btn--ghost" href={site.linkedin} target="_blank" rel="noopener noreferrer">
                <LinkedInIcon />
                LinkedIn
              </a>
            </Magnetic>
            <Magnetic>
              <Link className="btn btn--lg btn--ghost" href="/resume">
                Résumé
              </Link>
            </Magnetic>
          </div>
          <CopyEmail />
        </Reveal>
      </section>
    </>
  );
}
