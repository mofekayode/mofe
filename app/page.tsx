import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { CaseCards } from "@/components/home/CaseCards";
import { DisputeFlow } from "@/components/home/DisputeFlow";
import { WorkRail } from "@/components/home/WorkRail";
import { Keys } from "@/components/home/Keys";
import { Classical } from "@/components/home/Classical";
import { Chess } from "@/components/home/Chess";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { Magnetic } from "@/components/motion/Magnetic";
import { CopyEmail } from "@/components/site/CopyEmail";
import { LinkedInIcon, MailIcon, SearchIcon } from "@/components/site/Icons";
import { site } from "@/lib/site";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;

const takeOn = [
  {
    say: "Our team copies information between systems all day.",
    own: "Map the workflow, connect the APIs, build the processing and exception handling, and give operators a way to see what happened.",
  },
  {
    say: "The tool we need has no API, so someone clicks through it by hand.",
    own: "Build browser automation that signs in, works through the screens, and pulls or enters the data, with retries and a record of every run.",
  },
  {
    say: "We have the answer somewhere, but nobody can find the current version.",
    own: "Build search across documents and training media, with source citations, permissions, and updates when the underlying material changes.",
  },
  {
    say: "We want AI to handle the first pass, but a person needs the final say.",
    own: "Build the intake, tool integrations, review screen, and recovery path so a person can inspect and approve the result.",
  },
];

const films = [
  { t: "Interstellar", y: "2014", d: "Christopher Nolan", img: "interstellar" },
  { t: "Inception", y: "2010", d: "Christopher Nolan", img: "inception" },
  { t: "mother!", y: "2017", d: "Darren Aronofsky", img: "mother" },
  { t: "2001: A Space Odyssey", y: "1968", d: "Stanley Kubrick", img: "2001" },
  { t: "The Godfather", y: "1972", d: "Francis Ford Coppola", img: "godfather" },
  { t: "Parasite", y: "2019", d: "Bong Joon-ho", img: "parasite" },
  { t: "Spirited Away", y: "2001", d: "Hayao Miyazaki", img: "spirited-away" },
  { t: "Whiplash", y: "2014", d: "Damien Chazelle", img: "whiplash" },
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
                  <p className="eyebrow">PrepProof · Co-founder & CTO · 2023 to now</p>
                  <h3 className="card-title">Recovering the revenue restaurants lose to delivery apps.</h3>
                  <p className="card-text">
                    I built PrepProof from the MVP into a platform for hundreds of franchise operators across thousands of
                    locations, and stayed on as CTO and sole engineer through two acquisitions.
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
                      <dt>4</dt>
                      <dd>delivery marketplaces connected</dd>
                    </div>
                  </dl>
                </div>
                <div className="card-visual">
                  <DisputeFlow />
                </div>
              </article>
            </Reveal>

            <Reveal className="bento-item span-7">
              <article className="card card--stack">
                <div className="card-copy">
                  <p className="eyebrow">Google · Software Engineer, Support Platform</p>
                  <h3 className="card-title">Help that finds you first.</h3>
                  <p className="card-text">
                    Built Google Help and Support Search, brought instructional video into results, and led accessibility
                    reviews for Help products.
                  </p>
                </div>
                <div className="card-visual">
                  <span className="visual-tag">Illustrative</span>
                  <div className="mock">
                    <div className="glass-panel hc" aria-hidden>
                      <div className="hc-bar">
                        <b>Help Center</b>
                        <span className="hc-search">
                          <SearchIcon />
                          Search help articles
                        </span>
                      </div>
                      <div className="hc-body">
                        <div className="hc-article">
                          <span className="hc-crumb">Account › Sign-in</span>
                          <span className="hc-title">Reset your password</span>
                          <span className="hc-line w1" />
                          <span className="hc-line w2" />
                          <span className="hc-line w3" />
                          <div className="hc-vote">
                            <span>Was this helpful?</span>
                            <i className="hc-yes">Yes</i>
                            <i>No</i>
                          </div>
                        </div>
                        <ul className="hc-related">
                          <li className="hc-rk">Related</li>
                          <li>Recover your account</li>
                          <li>Change your email</li>
                          <li>Contact support</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal className="bento-item span-5" delay={1}>
              <article className="card card--stack">
                <div className="card-copy">
                  <p className="eyebrow">Zeta · Frontend Lead</p>
                  <h3 className="card-title">Money, together.</h3>
                  <p className="card-text">
                    Led mobile A/B tests associated with a 30% lift in account funding and revenue for a fintech app built
                    for couples.
                  </p>
                </div>
                <div className="card-visual">
                  <span className="visual-tag">Illustrative</span>
                  <div className="mock mock-rings">
                    <div className="rings-wrap">
                      <svg className="rings" viewBox="0 0 160 160" aria-hidden>
                        {[70, 52, 34].map((r) => (
                          <circle key={`bg${r}`} className="ring-bg" cx="80" cy="80" r={r} />
                        ))}
                        {[
                          [70, 22, "var(--viz-blue)"],
                          [52, 38, "var(--viz-green)"],
                          [34, 12, "var(--viz-pink)"],
                        ].map(([r, off, c], i) => (
                          <circle
                            key={`r${r}`}
                            className="ring"
                            cx="80"
                            cy="80"
                            r={r}
                            pathLength={100}
                            stroke="currentColor"
                            style={v({ "--off": off, "--i": i, color: c })}
                          />
                        ))}
                      </svg>
                      <div className="rings-center">
                        <div className="duo" aria-hidden>
                          <span>A</span>
                          <span>J</span>
                        </div>
                      </div>
                    </div>
                    <ul className="rings-legend">
                      <li style={v({ "--c": "var(--viz-blue)" })}>
                        <i />
                        Rent<small>78% funded</small>
                      </li>
                      <li style={v({ "--c": "var(--viz-green)" })}>
                        <i />
                        Groceries<small>62% funded</small>
                      </li>
                      <li style={v({ "--c": "var(--viz-pink)" })}>
                        <i />
                        Date night<small>88% funded</small>
                      </li>
                    </ul>
                  </div>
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

      {/* ---------- What I can take on ---------- */}
      <section className="section" id="services">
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
                <Reveal as="li" key={r.say} className="takeon-row" delay={i}>
                  <q>{r.say}</q>
                  <p>{r.own}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- AI system designs ---------- */}
      <section className="section section--alt" id="systems">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="h-lg">AI system designs</h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Two reference designs showing how I approach retrieval, automation, and human review. Each includes a
              business walkthrough and the engineering decisions behind it.
            </p>
          </Reveal>
          <CaseCards />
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
              { text: "I’m a Nigerian engineer who studied" },
              { text: "mechanical engineering", hl: true },
              { text: "at Northeastern before moving into" },
              { text: "software.", hl: true },
              { text: "Since then I’ve worked on" },
              { text: "consumer finance, customer support, and restaurant operations.", hl: true },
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
                  <p className="eyebrow">Film</p>
                  <h3>Study and critique.</h3>
                  <p>Every frame is a decision.</p>
                </div>
                <div className="beyond-visual">
                  <div className="film">
                    <ul className="film-track" aria-label="Favourite films">
                      {[...films, ...films].map((f, i) => {
                        const dup = i >= films.length;
                        return (
                          <li key={i} className="poster" aria-hidden={dup || undefined}>
                            <Image
                              src={`/films/${f.img}.jpg`}
                              alt={dup ? "" : `${f.t} (${f.y}), directed by ${f.d}`}
                              width={112}
                              height={166}
                              sizes="112px"
                            />
                            <span className="poster-cap">
                              <b>{f.t}</b>
                              <small>
                                {f.y} · {f.d}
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
            I’m available for remote contract work with US-hours overlap. If you have a client brief, feel free to send
            it over, even if the scope is still rough.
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
