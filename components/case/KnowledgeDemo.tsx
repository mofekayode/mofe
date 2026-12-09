"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { Segmented } from "@/components/motion/Segmented";
import { cx } from "@/lib/cx";
import { DocIcon, LockIcon, PlayIcon, PrinterIcon, ReplayIcon, VideoIcon } from "@/components/site/Icons";

type Role = "supervisor" | "contractor";
type Rev = "4" | "5";
type Claim = "queue" | "tile" | null;

const STAGES = ["Resolve role and scope", "Retrieve authorized evidence", "Fuse and rerank", "Verify every citation"];
const CLIP_START = 131; // 02:11
const CLIP_END = 139; // 02:19
const STILL = 134; // 02:14

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function KnowledgeDemo({ trace = false }: { trace?: boolean }) {
  const [role, setRole] = useState<Role>("supervisor");
  const [rev, setRev] = useState<Rev>("4");
  const [stage, setStage] = useState(-1);
  const [hot, setHot] = useState<Claim>(null);
  const [run, setRun] = useState(0);
  const [t, setT] = useState(STILL);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();

  // Every change re-asks the question and walks the retrieval stages.
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setStage(STAGES.length);
      return;
    }
    setStage(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setStage(i);
      if (i >= STAGES.length) window.clearInterval(id);
    }, 380);
    return () => window.clearInterval(id);
  }, [inView, role, rev, run, reduce]);

  const playClip = () => {
    if (playing) return;
    setPlaying(true);
    setHot("tile");
    animate(CLIP_START, CLIP_END, {
      duration: reduce ? 0 : 4.2,
      ease: "linear",
      onUpdate: (v) => setT(v),
      onComplete: () => {
        setPlaying(false);
        setT(STILL);
        setHot(null);
      },
    });
  };

  const dest = rev === "4" ? "Site Support" : "Operations Desk";
  const done = stage >= STAGES.length;
  const media = role === "supervisor";
  const tileVisible = !playing || t >= STILL;

  // A render helper, not a component, so hover state changes never remount the mark (keeps focus).
  const claim = (k: Exclude<Claim, null>, n: number, children: ReactNode) => (
    <mark
      className={cx("claim", hot === k && "is-hot")}
      tabIndex={0}
      onPointerEnter={() => setHot(k)}
      onPointerLeave={() => setHot(null)}
      onFocus={() => setHot(k)}
      onBlur={() => setHot(null)}
    >
      {children}
      <sup aria-label={`citation ${n}`}>{n}</sup>
    </mark>
  );

  const status =
    role === "contractor"
      ? `Contractor without media access: the routing fact (${dest}) comes from the permitted procedure. The tile is withheld because no authorized evidence supports it.`
      : rev === "5"
        ? "Revision 5 is published: the destination is now Operations Desk and citation 1 points to revision 5. Revision 4 no longer appears in current answers."
        : "West supervisor, revision 4: the procedure establishes the destination; the training video still at 02:14 establishes the tile.";

  return (
    <div className="demo kd" ref={ref} data-spot="">
      <div className="demo-bar">
        <div className="demo-ctrl">
          <span className="demo-ctrl-k">Ask as</span>
          <Segmented
            id="kd-role"
            label="Ask as"
            size="sm"
            value={role}
            onChange={setRole}
            options={[
              { value: "supervisor", label: "West supervisor" },
              { value: "contractor", label: "Contractor · no media access" },
            ]}
          />
        </div>
        <div className="demo-ctrl">
          <span className="demo-ctrl-k">Policy source</span>
          <Segmented
            id="kd-rev"
            label="Policy source"
            size="sm"
            value={rev}
            onChange={setRev}
            options={[
              { value: "4", label: "Revision 4" },
              { value: "5", label: "Publish revision 5" },
            ]}
          />
        </div>
        <button type="button" className="demo-btn" onClick={() => setRun((r) => r + 1)}>
          <ReplayIcon />
          Ask again
        </button>
      </div>

      <div className="kd-body">
        <div className="kd-chat">
          <div className="kd-q">
            <span className="kd-av" aria-hidden>
              {media ? "WS" : "TC"}
            </span>
            <div>
              <small>{media ? "West supervisor" : "Temporary contractor"} · covering site W17</small>
              <p>“I’m covering a West site. Where do I send a label reprint now, and which tile do I use?”</p>
            </div>
          </div>

          <ol className="kd-stages" aria-label="Retrieval stages">
            {STAGES.map((s, i) => (
              <li key={s} className={cx("kd-stage", stage > i && "is-done", stage === i && "is-on")}>
                <i aria-hidden />
                {s}
              </li>
            ))}
          </ol>

          <div className="kd-answer-slot">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key={`${role}-${rev}-${run}`}
                  className="kd-a"
                  initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.15 } }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="kd-a-k">Answer · every claim cites its evidence</span>
                  {media ? (
                    <p>
                      For West sites, submit the request to{" "}
                      {claim("queue", 1, dest)}
                      . In the portal choose{" "}
                      {claim("tile", 2, "Labels → Reprint")}
                      , the tile with the blue printer icon. The West procedure names {dest} as the destination. The
                      training recording shows the tile at{" "}
                      {claim("tile", 2, "02:14")}
                      .
                    </p>
                  ) : (
                    <p>
                      For West sites, submit the request to{" "}
                      {claim("queue", 1, dest)}
                      . I can verify the queue, but I don’t have evidence for the tile in your view.
                      <span className="kd-partial">Partial answer · by design</span>
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div key="loading" className="kd-a kd-a--loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <span className="sk" />
                  <span className="sk" />
                  <span className="sk short" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="kd-evidence">
          <article
            className={cx("ev", hot === "queue" && "is-hot")}
            onPointerEnter={() => setHot("queue")}
            onPointerLeave={() => setHot(null)}
          >
            <header className="ev-head">
              <span className="ev-ico ev-ico--pdf">
                <DocIcon />
              </span>
              <div>
                <b>West Reprint Procedure</b>
                <small>
                  Revision {rev} · p. 3 · Routing
                </small>
              </div>
              <span className="ev-n">1</span>
            </header>
            <div className="ev-page">
              <span className="ev-line" />
              <span className="ev-line short" />
              <p className="ev-hl">
                Label reprint requests for West-region sites are routed to{" "}
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.b
                    key={dest}
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  >
                    {dest}
                  </motion.b>
                </AnimatePresence>
                .
              </p>
              <span className="ev-line" />
              <span className="ev-line shorter" />
            </div>
            <dl className="ev-meta">
              <div>
                <dt>Effective</dt>
                <dd>{rev === "4" ? "3 Nov 2026" : "7 Dec 2026"}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>West Ops process owner</dd>
              </div>
            </dl>
            <AnimatePresence initial={false}>
              {rev === "5" && (
                <motion.p
                  className="ev-super"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  Supersedes revision 4 · retired from current answers
                </motion.p>
              )}
            </AnimatePresence>
            <p className="ev-role">
              Answers <b>where to send it</b>. The procedure is the only source allowed to decide routing.
            </p>
          </article>

          <AnimatePresence mode="popLayout" initial={false}>
            {media ? (
              <motion.article
                key="video"
                className={cx("ev", hot === "tile" && "is-hot")}
                onPointerEnter={() => setHot("tile")}
                onPointerLeave={() => !playing && setHot(null)}
                initial={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
                transition={{ duration: 0.4 }}
              >
                <header className="ev-head">
                  <span className="ev-ico ev-ico--vid">
                    <VideoIcon />
                  </span>
                  <div>
                    <b>Training video · Reprint walkthrough</b>
                    <small>{playing ? `Playing the cited clip · ${mmss(t)}` : "Cited clip 02:11–02:19 · frame at 02:14"}</small>
                  </div>
                  <span className="ev-n">2</span>
                </header>
                <div className="ev-still">
                  <div className="portal" aria-hidden>
                    <div className="portal-bar">
                      <i />
                      <span>Site portal · Labels</span>
                    </div>
                    <div className="portal-grid">
                      <span className="ptile">
                        <PrinterIcon />
                        Print
                      </span>
                      <span className={cx("ptile ptile--target", tileVisible && "is-ring")}>
                        <PrinterIcon />
                        Reprint
                      </span>
                      <span className="ptile">Void</span>
                      <span className="ptile">Templates</span>
                    </div>
                    {playing && (
                      <motion.span
                        className="pcursor"
                        style={{
                          left: `${88 - Math.min(1, (t - CLIP_START) / (STILL - CLIP_START)) * 26}%`,
                          top: `${86 - Math.min(1, (t - CLIP_START) / (STILL - CLIP_START)) * 40}%`,
                        }}
                      />
                    )}
                  </div>
                  <div className="scrub">
                    <button type="button" className="scrub-play" onClick={playClip} aria-label="Play the cited clip, 02:11 to 02:19" disabled={playing}>
                      <PlayIcon />
                    </button>
                    <div className="scrub-track">
                      <span className="scrub-mark" style={{ left: `${((STILL - CLIP_START) / (CLIP_END - CLIP_START)) * 100}%` }} />
                      <span className="scrub-head" style={{ left: `${((t - CLIP_START) / (CLIP_END - CLIP_START)) * 100}%` }} />
                    </div>
                    <span className="scrub-time num">{mmss(t)}</span>
                  </div>
                </div>
                <p className="ev-role">
                  Answers <b>which button to press</b>: at 02:14 the video shows the Reprint tile.{" "}
                  {rev === "5"
                    ? "The narrator still says “Site Support”, which is out of date, so the answer takes only the button from the video and the routing from the procedure."
                    : "Press play to watch the eight seconds it cites."}
                </p>
              </motion.article>
            ) : (
              <motion.article
                key="withheld"
                className="ev ev--withheld"
                initial={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
                transition={{ duration: 0.4 }}
              >
                <header className="ev-head">
                  <span className="ev-ico">
                    <LockIcon />
                  </span>
                  <div>
                    <b>Tile not verified</b>
                    <small>No authorized visual evidence for this role</small>
                  </div>
                </header>
                <p className="ev-withheld-p">
                  The routing fact still comes from the permitted procedure. Nothing about other sources leaks into
                  this session: no title, no thumbnail, no count.
                </p>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>

      {trace && (
        <div className="kd-trace">
          <span className="kd-trace-k">Evidence packet · illustrative trace, event shape only</span>
          <pre>
            <code>
              {JSON.stringify({
                case: "knowledge-demo-01",
                event: "evidence_selected",
                policy: `west-reprint:r${rev}:p3`,
                visual: media ? "walkthrough:v2:134s" : null,
                scope: media ? "west-supervisor" : "west-contractor",
                index: rev === "4" ? "pilot-a" : "pilot-b",
              })}
              {"\n"}
              {JSON.stringify({
                case: "knowledge-demo-01",
                event: "answer_verified",
                claims: [
                  { fact: "queue", evidence: `west-reprint:r${rev}:p3` },
                  ...(media ? [{ fact: "tile", evidence: "walkthrough:v2:134s" }] : []),
                ],
                ...(media ? {} : { partial: "tile_unverified" }),
              })}
            </code>
          </pre>
        </div>
      )}

      <p className="demo-foot" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
