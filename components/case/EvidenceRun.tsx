"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { SiteLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./EvidenceRun.module.css";

/**
 * One disputed stay, step by step, through the multimodal evidence chat.
 * The "Evidence found" control takes pieces away so the reader can watch the
 * answer change: a missing photo is named, an unclear clip is escalated.
 */

type Found = "all" | "nophoto" | "unclear";

const FOUND: Array<{ v: Found; label: string }> = [
  { v: "all", label: "All of it" },
  { v: "nophoto", label: "Photo missing" },
  { v: "unclear", label: "Clip unclear too" },
];

/* ---------- The clip: a 30-minute pull from the porch camera around check-in, 3:40 to 4:10 PM ---------- */

export type SceneKind = "door" | "caddy" | "linens" | "blocked" | "arrive" | "rush";
type Kf = { t: string; sec: number; cap: string; tags: string[]; scene: SceneKind; hit?: boolean; miss?: boolean };

const CLIP_SECS = 30 * 60;
const pct = (sec: number) => `${((sec / CLIP_SECS) * 100).toFixed(2)}%`;
const WIN = { from: 480, to: 1380, checkin: 1200 }; // 3:48 to 4:03, check-in 4:00

const KF_CLEAR: Kf[] = [
  { t: "3:49:20 PM", sec: 560, cap: "Front door opens; the cleaner steps out", tags: ["person", "door"], scene: "door" },
  { t: "3:50:35 PM", sec: 635, cap: "The supply caddy goes out to the car", tags: ["person", "caddy → cleaning supplies"], scene: "caddy" },
  { t: "3:51:10 PM", sec: 670, cap: "A bag of used sheets goes out to the car", tags: ["person", "bag → used linens"], scene: "linens", hit: true },
  { t: "4:01:05 PM", sec: 1265, cap: "Guests arrive with their luggage", tags: ["person ×2", "suitcase"], scene: "arrive" },
];

const KF_UNCLEAR: Kf[] = KF_CLEAR.map((k) =>
  k.hit
    ? { ...k, cap: "The cleaner’s back blocks the bag; contents not visible", tags: ["person", "bag"], scene: "blocked", hit: false, miss: true }
    : k,
);

/** A detection box. `below` puts the label under the box, where the camera label can’t cover it. */
type Box = [x: number, y: number, w: number, h: number, label: string, hit?: boolean, below?: boolean];

const BOXES: Record<SceneKind, Box[]> = {
  door: [
    [28, 26, 56, 92, "door", false, true],
    [36, 40, 42, 108, "person"],
  ],
  caddy: [
    [116, 40, 44, 108, "person"],
    [158, 90, 30, 30, "caddy → cleaning supplies"],
  ],
  linens: [
    [140, 40, 44, 108, "person"],
    [182, 68, 44, 62, "bag → used linens", true],
  ],
  blocked: [
    [170, 40, 44, 108, "person"],
    [208, 84, 18, 42, "bag"],
  ],
  arrive: [
    [118, 40, 44, 108, "person"],
    [158, 40, 44, 108, "person"],
    [198, 90, 28, 56, "suitcase"],
  ],
  rush: [[98, 40, 44, 108, "person"]],
};

const SKIN = "#565c63";
const LEGS = "#41464c";
const CLEANER_CAR = "#4a5056";
const GUEST_CAR = "#383e44";
const SIDING = [18, 28, 38, 48, 58, 68, 78, 88, 98, 108];
const BALUSTERS = [224, 234, 244, 254, 264, 274, 284, 294, 304, 314];

/** A standing figure. The cleaner wears a cap and an apron; guests don’t. */
function Person({ x, back, cleaner }: { x: number; back?: boolean; cleaner?: boolean }) {
  return (
    <g>
      <g fill={LEGS}>
        <rect x={x - 14} y={108} width={11} height={38} rx={3} />
        <rect x={x + 3} y={108} width={11} height={38} rx={3} />
      </g>
      <g fill={back ? "#4c5157" : SKIN}>
        <circle cx={x} cy={52} r={11} />
        <path d={`M${x - 19} 112 V84 Q${x - 19} 66 ${x} 66 Q${x + 19} 66 ${x + 19} 84 V112 Z`} />
      </g>
      {cleaner && !back && <rect x={x - 10} y={80} width={20} height={30} rx={2} fill="#6d747b" />}
      {cleaner && (
        <path
          d={`M${x - 11} 50 Q${x - 11} 40 ${x} 40 Q${x + 11} 40 ${x + 11} 50 Z${back ? "" : ` M${x + 3} 47 H${x + 17} V50.5 H${x + 3} Z`}`}
          fill="#3a4046"
        />
      )}
    </g>
  );
}

/** A laundry sack of stripped sheets, linens bunched out of the top. */
function LinenBag({ x, y = 82 }: { x: number; y?: number }) {
  return (
    <g>
      <path d={`M${x} ${y + 8} Q${x - 3} ${y + 38} ${x + 5} ${y + 44} L${x + 31} ${y + 44} Q${x + 39} ${y + 38} ${x + 36} ${y + 8} Z`} fill="#c3c8cd" />
      <path
        d={`M${x + 1} ${y + 10} Q${x + 5} ${y - 4} ${x + 13} ${y + 4} Q${x + 19} ${y - 8} ${x + 26} ${y + 3} Q${x + 34} ${y - 3} ${x + 35} ${y + 10} Z`}
        fill="#e6e9ec"
      />
      <path d={`M${x + 2} ${y + 12} Q${x + 18} ${y + 17} ${x + 34} ${y + 12}`} stroke="#8f969d" strokeWidth="1.2" fill="none" />
      <path d={`M${x + 9} ${y + 22} Q${x + 15} ${y + 30} ${x + 11} ${y + 38}`} stroke="#a7adb3" strokeWidth="1" fill="none" />
    </g>
  );
}

/** The cleaner’s supply caddy: a tray, a handle, two bottles. */
function Caddy({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x + 2} ${y} V${y - 10} H${x + 22} V${y}`} stroke="#9aa1a8" strokeWidth="1.5" fill="none" />
      <rect x={x + 4} y={y - 9} width={5} height={10} rx={1} fill="#c3c8cd" />
      <rect x={x + 5} y={y - 12} width={3} height={3} fill="#9aa1a8" />
      <rect x={x + 13} y={y - 7} width={6} height={8} rx={1.5} fill="#b3b9bf" />
      <rect x={x} y={y} width={24} height={12} rx={2} fill="#8f969d" />
    </g>
  );
}

function Suitcase({ x, y = 112 }: { x: number; y?: number }) {
  return (
    <g>
      <g fill="#7d858c">
        <rect x={x + 7} y={y - 16} width={2} height={17} />
        <rect x={x + 15} y={y - 16} width={2} height={17} />
        <rect x={x + 6} y={y - 18} width={12} height={3} rx={1.5} />
      </g>
      <rect x={x} y={y} width={24} height={30} rx={3} fill="#5c636a" />
      <rect x={x + 7} y={y + 4} width={1.5} height={22} fill="#4b5157" />
      <rect x={x + 15.5} y={y + 4} width={1.5} height={22} fill="#4b5157" />
      <circle cx={x + 5} cy={y + 32} r={2} fill="#1f2226" />
      <circle cx={x + 19} cy={y + 32} r={2} fill="#1f2226" />
    </g>
  );
}

function Car({ tone }: { tone: string }) {
  return (
    <g>
      <path d="M232 118 V100 Q232 94 238 93 L254 91 L266 79 Q269 76 274 76 L298 76 Q304 76 307 81 L316 92 Q320 94 320 100 V118 Z" fill={tone} />
      <path d="M258 91 L268 81 Q270 79 274 79 L284 79 L284 91 Z" fill="#6b737b" opacity=".7" />
      <path d="M288 79 L298 79 Q302 79 304 83 L310 91 L288 91 Z" fill="#6b737b" opacity=".7" />
      <circle cx="248" cy="116" r="8" fill="#151719" />
      <circle cx="300" cy="116" r="8" fill="#151719" />
    </g>
  );
}

/** A porch-camera still drawn in SVG: front door, window, porch rail, the driveway beyond. No real footage is shown on this site. */
export function Scene({ kind, boxes = true }: { kind: SceneKind; boxes?: boolean }) {
  const reduce = useReducedMotion();
  const open = kind === "door";
  return (
    <svg viewBox="0 0 320 180" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#1d2023" />

      {/* Past the porch: sky, trees, the driveway and whoever’s car is on it */}
      <rect x="214" width="106" height="118" fill="#454c53" />
      <g fill="#30363b">
        <circle cx="240" cy="52" r="20" />
        <circle cx="270" cy="40" r="26" />
        <circle cx="304" cy="50" r="22" />
        <rect x="214" y="54" width="106" height="20" />
      </g>
      <rect x="214" y="70" width="106" height="48" fill="#2b3035" />
      <Car tone={kind === "arrive" ? GUEST_CAR : CLEANER_CAR} />

      {/* The house: siding, front door with a keypad lock, porch light, window, planter */}
      <rect width="214" height="118" fill="#272b2f" />
      {SIDING.map((y) => (
        <rect key={y} y={y} width="214" height="1" fill="#2e3237" />
      ))}
      <rect x="28" y="26" width="56" height="92" fill="#3b4046" />
      {open ? (
        <>
          <rect x="33" y="31" width="46" height="87" fill="#111315" />
          <path d="M33 31 L41 35 L41 116 L33 118 Z" fill="#3a3f45" />
        </>
      ) : (
        <>
          <rect x="33" y="31" width="46" height="87" fill="#30353a" />
          <rect x="38" y="36" width="36" height="16" rx="1" fill="#b9bec4" opacity=".28" />
          <g fill="none" stroke="#3a3f45" strokeWidth="1.5">
            <rect x="38" y="58" width="15" height="24" rx="1" />
            <rect x="57" y="58" width="11" height="24" rx="1" />
            <rect x="38" y="88" width="15" height="24" rx="1" />
            <rect x="57" y="88" width="11" height="24" rx="1" />
          </g>
          <rect x="71" y="70" width="5" height="10" rx="1" fill="#4b5157" />
          <circle cx="73.5" cy="85" r="1.6" fill="#8f969d" />
        </>
      )}
      <rect x="89" y="40" width="12" height="3" fill="#3d4248" />
      <rect x="90" y="43" width="10" height="14" rx="1.5" fill="#c9ced3" opacity=".45" />
      <rect x="89" y="57" width="12" height="2.5" fill="#3d4248" />
      <rect x="110" y="32" width="74" height="62" fill="#3b4046" />
      <rect x="114" y="36" width="66" height="54" fill="#b9bec4" opacity=".16" />
      <rect x="146" y="36" width="2" height="54" fill="#3b4046" />
      <rect x="114" y="62" width="66" height="2" fill="#3b4046" />
      <rect x="108" y="94" width="78" height="4" fill="#3b4046" />
      <g fill="#3a433d">
        <circle cx="92" cy="100" r="7" />
        <circle cx="100" cy="97" r="6" />
        <circle cx="96" cy="92" r="5" />
      </g>
      <path d="M88 104 L104 104 L102 118 L90 118 Z" fill="#4a4540" />

      {/* Porch roof edge, post and rail */}
      <rect width="320" height="9" fill="#17191c" />
      <rect y="9" width="320" height="2" fill="#2f3439" />
      <rect x="210" y="11" width="9" height="107" fill="#40464c" />
      <rect x="219" y="90" width="101" height="4" fill="#4a5056" />
      {BALUSTERS.map((x) => (
        <rect key={x} x={x} y="94" width="3" height="21" fill="#40464c" />
      ))}
      <rect x="219" y="114" width="101" height="4" fill="#4a5056" />

      {/* Porch floor and doormat */}
      <rect y="118" width="320" height="62" fill="#353a3f" />
      <rect y="118" width="320" height="2.5" fill="#4d535a" />
      <rect y="132" width="320" height="1" fill="#2f3338" />
      <rect y="148" width="320" height="1" fill="#2f3338" />
      <rect y="166" width="320" height="1" fill="#2f3338" />
      <rect x="30" y="121" width="52" height="7" rx="1.5" fill="#2a2e32" />

      {kind === "door" && <Person x={57} cleaner />}
      {kind === "caddy" && (
        <>
          <Person x={138} cleaner />
          <path d="M154 78 L166 100" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <Caddy x={160} y={104} />
        </>
      )}
      {kind === "linens" && (
        <g className={reduce ? undefined : s.carry}>
          <Person x={162} cleaner />
          <path d="M178 78 L190 92" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <LinenBag x={186} />
        </g>
      )}
      {kind === "blocked" && (
        <>
          <path d="M206 90 Q212 88 222 92 L224 124 L208 124 Z" fill="#7b8289" />
          <Person x={192} back cleaner />
        </>
      )}
      {kind === "arrive" && (
        <>
          <Person x={140} />
          <Person x={180} />
          <path d="M196 80 L206 94" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <Suitcase x={200} />
        </>
      )}
      {kind === "rush" && (
        <>
          <Person x={120} cleaner />
          <path d="M136 78 L148 92" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <LinenBag x={144} />
          <Person x={238} />
          <Person x={274} />
          <Suitcase x={292} />
        </>
      )}

      {boxes &&
        BOXES[kind].map(([x, y, w, h, label, hit, below]) => {
          const tw = label.length * 4.9 + 6;
          const ty = below ? y + h : y - 10;
          return (
            <g key={label + x}>
              <rect className={cx(s.box, hit && s.boxHit)} x={x} y={y} width={w} height={h} rx="1.5" />
              <rect className={cx(s.boxTag, hit && s.boxTagHit)} x={x} y={ty} width={tw} height={10} rx="1.5" />
              <text className={s.boxTxt} x={x + 3} y={ty + 7.4}>
                {label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

/** The cleaner’s turnover photo, drawn: the main bedroom made up, towels folded on the bed, and the camera’s time stamp. */
export function PhotoArt({ mark = false }: { mark?: boolean }) {
  return (
    <svg viewBox="0 0 240 180" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="240" height="180" fill="#dcd6ca" />
      <rect y="122" width="240" height="58" fill="#b39876" />
      <g fill="#a68a69">
        <rect y="138" width="240" height="1" />
        <rect y="156" width="240" height="1" />
        <rect y="172" width="240" height="1" />
      </g>
      <rect y="119" width="240" height="3" fill="#eeeae2" />

      <rect x="94" y="16" width="52" height="30" rx="1" fill="#8c7b66" />
      <rect x="97" y="19" width="46" height="24" fill="#f1efe9" />
      <path d="M97 43 L112 31 L122 38 L131 29 L143 41 V43 Z" fill="#9fb0a0" />
      <circle cx="134" cy="25" r="3" fill="#e8c98a" />

      <rect x="10" y="94" width="34" height="34" rx="2" fill="#9b7f61" />
      <rect x="10" y="109" width="34" height="1.5" fill="#86694d" />
      <rect x="24" y="84" width="6" height="10" fill="#7d6a58" />
      <path d="M17 84 L37 84 L33 66 L21 66 Z" fill="#f3ede0" />
      <rect x="196" y="94" width="34" height="34" rx="2" fill="#9b7f61" />
      <rect x="196" y="109" width="34" height="1.5" fill="#86694d" />
      <rect x="210" y="84" width="6" height="10" fill="#7d6a58" />
      <path d="M203 84 L223 84 L219 66 L207 66 Z" fill="#f3ede0" />

      <rect x="50" y="52" width="140" height="52" rx="7" fill="#8b9097" />
      <g fill="#7c8188">
        <circle cx="78" cy="66" r="1.3" />
        <circle cx="106" cy="66" r="1.3" />
        <circle cx="134" cy="66" r="1.3" />
        <circle cx="162" cy="66" r="1.3" />
      </g>
      <ellipse cx="120" cy="164" rx="94" ry="6" fill="#000" opacity=".14" />
      <rect x="62" y="76" width="54" height="25" rx="9" fill="#fbfbf9" />
      <rect x="124" y="76" width="54" height="25" rx="9" fill="#fbfbf9" />
      <path d="M70 97 Q89 93 108 97 M132 97 Q151 93 170 97" stroke="#e2e2dc" strokeWidth="1.2" fill="none" />

      <path d="M44 98 L196 98 L208 148 L32 148 Z" fill="#f6f6f3" />
      <path d="M32 148 L208 148 L208 159 L32 159 Z" fill="#e3e3de" />
      <path d="M44 106 L196 106" stroke="#e4e4df" strokeWidth="1.4" />
      <path d="M38 124 L202 124 L205 138 L35 138 Z" fill="#5f7184" />

      <rect x="132" y="115" width="42" height="12" rx="3" fill="#ffffff" />
      <rect x="134" y="107" width="38" height="10" rx="3" fill="#f2f4f6" />
      <rect x="134" y="115" width="38" height="1" fill="#d9dde1" />
      <rect x="178" y="117" width="16" height="9" rx="4.5" fill="#ffffff" />

      <rect x="150" y="26" width="84" height="13" rx="2" fill="#000" opacity=".35" />
      <text x="154" y="35.5" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fill="#ffb347">
        NOV 21 · 3:42 PM
      </text>
      {mark && <rect x="147.5" y="23.5" width="89" height="18" rx="2" fill="none" stroke="#2997ff" strokeWidth="1.5" />}
    </svg>
  );
}

function Frame({ kf, small, boxes = true }: { kf: Kf; small?: boolean; boxes?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className={cx(s.frame, small && s.frameSm)}>
      <Scene kind={kf.scene} boxes={boxes && !small} />
      {!small && (
        <span className={cx(s.hud, s.hudTl)}>
          <span className={cx(s.dot, !reduce && s.live)} aria-hidden />
          Porch cam · Home 3172
        </span>
      )}
      {!small && <span className={cx(s.hud, s.hudTr)}>Nov 21</span>}
      <span className={cx(s.hud, s.hudBl)}>{kf.t}</span>
    </div>
  );
}

function Footage({ found }: { found: Found }) {
  const kfs = found === "unclear" ? KF_UNCLEAR : KF_CLEAR;
  const [sel, setSel] = useState(2);
  const k = kfs[sel];
  return (
    <div className={s.clip}>
      <div className={s.clipTop}>
        <Frame kf={k} />
        <ol className={s.kfs} aria-label="Keyframes in the check-in window">
          {kfs.map((x, i) => (
            <li key={x.t}>
              <button
                type="button"
                aria-pressed={i === sel}
                className={cx(s.kf, i === sel && s.kfOn, x.hit && s.kfHit, x.miss && s.kfMiss)}
                onClick={() => setSel(i)}
              >
                <span className={s.kfT}>{x.t}</span>
                <span>{x.cap}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.scrub}>
        <div className={s.track} aria-hidden>
          <span className={s.win} style={{ left: pct(WIN.from), width: pct(WIN.to - WIN.from) }} />
          {kfs.map((x) => (
            <span key={x.t} className={cx(s.tick, x.hit && s.tickHit)} style={{ left: pct(x.sec) }} />
          ))}
          <span className={s.checkin} style={{ left: pct(WIN.checkin) }} />
          <span className={s.head} style={{ left: pct(k.sec) }} />
        </div>
        <div className={s.scale}>
          <span>3:40 PM</span>
          <span>
            <b>30-minute clip.</b> Searched: 3:48 to 4:03 PM
          </span>
          <span>4:10 PM</span>
        </div>
        <div className={s.key}>
          <span>
            <i className={s.keyWin} />
            Searched window
          </span>
          <span>
            <i className={s.keyIn} />
            Check-in, 4:00 PM
          </span>
          <span>
            <i className={s.keyKf} />
            Keyframe
          </span>
        </div>
      </div>
      <p className={s.tags}>
        Detected at {k.t}:
        {k.tags.map((t) => (
          <span key={t} className={cx(s.tag, k.hit && t.includes("linens") && s.tagHit)}>
            {t}
          </span>
        ))}
      </p>
    </div>
  );
}

/* ---------- Steps ---------- */

type Step = {
  key: string;
  title: string;
  owner: string;
  does: ReactNode;
  until: ReactNode;
  screen: ReactNode;
};

const Ok = () => <CheckIcon className="obr-ok" aria-hidden />;
const SA = () => <SiteLogo site="Site A" />;

const CITE_QUOTE = "“The sheets weren’t changed before we got here.”";

function steps(found: Found): Step[] {
  const photo = found === "all";
  const clear = found !== "unclear";

  return [
    {
      key: "ask",
      title: "Read the question",
      owner: "Query parser",
      does: (
        <>
          An associate asks in plain words. The parser pulls out the booking code, the home and the claim. 8E4F2A17 is
          eight hex characters, Site A’s format and no other site’s, so the booking site comes for free. A booking code is
          an identity: it’s looked up, never searched for by similarity.
        </>
      ),
      until: "A booking code and its site are found, so the exact-booking path runs.",
      screen: (
        <div className={s.ask}>
          <div className={s.bubble}>
            <span className={s.av} aria-hidden>
              A
            </span>
            <p>“The guest on booking 8E4F2A17 at home 3172 says the sheets weren’t changed before they arrived. Show me the proof.”</p>
          </div>
          <dl className={s.parse}>
            <div>
              <dt>Booking code</dt>
              <dd className={s.mono}>8E4F2A17</dd>
            </div>
            <div>
              <dt>Site</dt>
              <dd>
                <SA /> Site A
                <small>Matched by format</small>
              </dd>
            </div>
            <div>
              <dt>Home</dt>
              <dd>3172</dd>
            </div>
            <div>
              <dt>Claim</dt>
              <dd>
                bed linens · not cleaned
                <small>Item and issue, normalized</small>
              </dd>
            </div>
          </dl>
          <p className={s.route}>
            Path: <b>exact booking lookup</b>
            <s>similarity search to find the booking</s>
          </p>
        </div>
      ),
    },
    {
      key: "scope",
      title: "Check who’s asking",
      owner: "Scope check",
      does: (
        <>
          Before anything is fetched, the asker becomes a list of homes they may see. It’s the same check that guards
          disputes, cancellations and owner statements, reused unchanged. An associate sees every home. An owner sees only
          their own. An owner with no homes gets nothing, never “no filter”.
        </>
      ),
      until: "The booking’s home is inside the asker’s scope. If not: no rows, and no sign the booking exists.",
      screen: (
        <ul className={s.scope}>
          <li className={s.on}>
            <b>Associate or admin</b>
            <span>Every home</span>
            <span className={cx(s.pill, s.info)}>This question</span>
          </li>
          <li>
            <b>Owner</b>
            <span>Only their homes, filtered in the same query as the search</span>
            <span className={cx(s.pill, s.neutral)}>Scoped</span>
          </li>
          <li className={s.none}>
            <b>Owner with no homes</b>
            <span>No rows at all</span>
            <span className={cx(s.pill, s.neutral)}>Empty</span>
          </li>
        </ul>
      ),
    },
    {
      key: "booking",
      title: "Find the booking",
      owner: "Booking lookup",
      does: (
        <>
          One indexed lookup on booking code and site returns the dispute: the home, the check-in time in the home’s own
          time zone, and what Site A refunded the guest and took from the owner’s payout. From the check-in time it sets a
          footage window around check-in.
        </>
      ),
      until: "Exactly one booking matches on code and site.",
      screen: (
        <div>
          <div className={s.rec}>
            <div className={s.recH}>
              <span>Dispute</span>
              <span>1 match on (booking code, site)</span>
            </div>
            <dl>
              <div>
                <dt>Booking</dt>
                <dd>
                  <SA /> <span className={s.mono}>8E4F2A17</span>
                </dd>
              </div>
              <div>
                <dt>Home</dt>
                <dd>
                  3172 <span className={cx(s.pill, s.ok)}>Camera pilot home</span>
                </dd>
              </div>
              <div>
                <dt>Check-in</dt>
                <dd>4:00 PM, home time</dd>
              </div>
              <div>
                <dt>Refunded for</dt>
                <dd>Cleaning · sheets not changed</dd>
              </div>
              <div>
                <dt>Time to contest</dt>
                <dd>14 days or less</dd>
              </div>
            </dl>
          </div>
          <div className={s.derive}>
            <div>
              <small>Footage window</small>
              <b>3:48 to 4:03 PM</b>
            </div>
            <div>
              <small>Photos and message</small>
              <b>Joined on the booking code</b>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "clip",
      title: "Watch the check-in window",
      owner: "Video index",
      does: clear ? (
        <>
          The porch camera kept a 30-minute clip around check-in. The index already split it into scenes and kept
          keyframes where something changes, so the search reads a few described frames instead of 54,000 raw ones. At
          3:51:10 PM the cleaner carries a bag of used sheets out to her car. Click a keyframe to look.
        </>
      ) : (
        <>
          The porch camera kept a 30-minute clip around check-in, already split into scenes with keyframes where something
          changes. At 3:51:10 PM, as the cleaner leaves, her back blocks the bag she carries. The frames show a bag, not
          what’s in it. Click a keyframe to look.
        </>
      ),
      until: clear
        ? "A frame in the window shows the item the guest names."
        : "Nothing in the window shows the item. That gap is carried forward, not filled in.",
      screen: <Footage found={found} />,
    },
    {
      key: "photo",
      title: "Match the photo",
      owner: "Photo index",
      does: photo ? (
        <>
          The cleaner photographed each room at the end of the turnover, in the turnover app. Each photo is tagged with the
          turnover job, and so with the booking it was for, so this is an exact match, not a guess. The vision pass
          described the main bedroom: the bed made with fresh sheets and towels folded on top, at 3:42 PM.
        </>
      ) : (
        <>
          No turnover photo exists for this stay. Photos are optional in the turnover app, so this is normal. The gap is
          recorded so the answer can name it instead of quietly leaving it out.
        </>
      ),
      until: photo ? "The photo’s booking code equals the booking’s." : "The missing photo is recorded as a gap.",
      screen: photo ? (
        <div className={s.photoRow}>
          <div className={s.photo}>
            <PhotoArt mark />
            <span className={s.photoTag}>Cleaner’s photo</span>
            <span className={s.joinBar}>
              Turnover for <b>8E4F2A17</b>
              <span>Exact match</span>
            </span>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Taken by</dt>
              <dd>The cleaner, at the end of the turnover</dd>
            </div>
            <div>
              <dt>Joined on</dt>
              <dd>The booking code, from the turnover job</dd>
            </div>
            <div>
              <dt>Vision pass</dt>
              <dd>Bed made with fresh sheets; towels folded on top</dd>
            </div>
            <div>
              <dt>Adds</dt>
              <dd>What the home looked like before check-in</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className={s.photoRow}>
          <div className={s.empty}>
            <b>No turnover photo</b>
            <span>for booking 8E4F2A17</span>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Looked up by</dt>
              <dd>The booking code, exactly</dd>
            </div>
            <div>
              <dt>Found</dt>
              <dd>Nothing. The app asks for a photo of each room; none were uploaded.</dd>
            </div>
            <div>
              <dt>Carried forward</dt>
              <dd>“No photo for this stay”</dd>
            </div>
          </dl>
        </div>
      ),
    },
    {
      key: "text",
      title: "Read the message, report, review and audio",
      owner: "Text index",
      does: (
        <>
          Every text chunk was stored with its booking, home, site and date in front of it, and its item and issue pulled
          out. So “linens” in the report, “the sheets” in the guest’s message and a bag of used sheets on camera resolve to
          the same item. There’s no review for this stay and no usable audio on the clip. Both are normal, and neither is
          needed.
        </>
      ),
      until: "The guest’s message confirms which item was claimed: the bed linens.",
      screen: (
        <div className={s.snips}>
          <div className={s.snip}>
            <p className={s.snipH}>
              <SA /> Guest message
            </p>
            <q>The sheets weren’t changed before we got here. The place wasn’t cleaned.</q>
            <span className={s.ext}>
              <span className={s.tag}>item: bed linens</span>
              <span className={s.tag}>issue: not cleaned</span>
            </span>
            <small>Adds: what the guest was refunded for</small>
          </div>
          <div className={s.snip}>
            <p className={s.snipH}>
              <SA /> Report
            </p>
            <p>
              Guest refund · <span className={s.mono}>8E4F2A17</span> · Cleaning: linens · taken from the owner’s payout
            </p>
            <small>Adds: the structured record behind the refund</small>
          </div>
          <div className={cx(s.snip, s.gap)}>
            <p className={s.snipH}>
              Review <span className={cx(s.pill, s.neutral)}>None</span>
            </p>
            <p>No review for this stay.</p>
            <small>Would add: the guest’s public account</small>
          </div>
          <div className={cx(s.snip, s.gap)}>
            <p className={s.snipH}>
              Audio <span className={cx(s.pill, s.neutral)}>Silent</span>
            </p>
            <p>No usable audio. Porch clips usually have none.</p>
            <small>Would add: what was said at the door</small>
          </div>
        </div>
      ),
    },
    {
      key: "verify",
      title: "Check the evidence against the claim",
      owner: "Verifier",
      does: clear ? (
        <>
          Before answering, it compares what each piece of evidence shows with the claim. A bag at the door doesn’t prove
          what’s in the bag, so only a frame or photo that shows the linens counts.{" "}
          {photo ? "Two independent sources show the sheets were changed before check-in." : "The clip shows it; the missing photo is named, not hidden."}
        </>
      ) : (
        <>
          Before answering, it compares what each piece of evidence shows with the claim. A bag at the door doesn’t prove
          what’s in the bag. Here nothing shows the sheets either way, so it will not turn “unclear” into “the sheets were
          changed”.
        </>
      ),
      until: clear
        ? "The evidence clears the bar for this specific claim."
        : "It doesn’t clear the bar, so the gap is labeled and the booking goes to an associate.",
      screen: (
        <div>
          <p className={s.claim}>
            The claim: <span className={s.tag}>bed linens · not cleaned</span>
          </p>
          <ul className={s.vt}>
            <li className={s.vtH}>
              <span>Evidence</span>
              <span>What it shows</span>
              <span>Sheets changed?</span>
            </li>
            <li>
              <span>Clip, 3:51:10 PM</span>
              <span>{clear ? "A bag of used sheets goes out to the car" : "Bag behind the cleaner; contents not visible"}</span>
              <span className={cx(s.pill, clear ? s.ok : s.warn)}>{clear ? "Yes" : "Can’t tell"}</span>
            </li>
            <li>
              <span>Turnover photo</span>
              <span>{photo ? "Bed made with fresh sheets, 3:42 PM" : "No photo for this stay"}</span>
              <span className={cx(s.pill, photo ? s.ok : s.neutral)}>{photo ? "Yes" : "Missing"}</span>
            </li>
            <li>
              <span>Message, report</span>
              <span>Refund for sheets not changed</span>
              <span className={cx(s.pill, s.neutral)}>The claim</span>
            </li>
            <li>
              <span>Review, audio</span>
              <span>None</span>
              <span className={cx(s.pill, s.neutral)}>Not needed</span>
            </li>
          </ul>
          <p className={cx(s.verdict, clear ? s.verdictOk : s.verdictWarn)}>
            <b>{clear ? "Supported" : "Not enough to contest"}</b>
            {found === "all" && "The clip and the photo both show the sheets were changed before the guests arrived."}
            {found === "nophoto" && "The clip shows the used sheets going out. The answer will say there’s no photo."}
            {found === "unclear" && "The answer will show what exists, say so plainly, and hand it to an associate."}
          </p>
        </div>
      ),
    },
    {
      key: "answer",
      title: "Answer with the evidence",
      owner: clear ? "Answer, then an associate" : "Answer, then an associate takes over",
      does: clear ? (
        <>
          The answer is built only from what was retrieved, and each claim cites the clip, photo or message it rests on.
          Media opens through a short-lived link minted after the scope check. The associate checks it and files the
          dispute. The text never carries internal ids, because a booking site may read it.
        </>
      ) : (
        <>
          The answer shows what exists and says the footage doesn’t clearly show the sheets. Nothing goes to Site A; the
          booking goes to an associate. A confident wrong answer would lose the dispute and the team’s credibility with the
          booking site.
        </>
      ),
      until: clear
        ? "Every claim points at a clip, photo or message the associate can open."
        : "An associate picks it up. Refusing here is the feature.",
      screen: (
        <div className={s.answer}>
          <p className={s.ansH}>
            Answer
            {clear ? (
              <span className={cx(s.pill, s.ok)}>
                <Ok /> Ready for an associate to file
              </span>
            ) : (
              <span className={cx(s.pill, s.warn)}>Sent to an associate</span>
            )}
          </p>
          <p className={s.ans}>
            {found === "all" && (
              <>
                The porch footage shows the cleaner carrying a bag of used sheets out at 3:51:10 PM<sup>1</sup>, and her
                photo of the main bedroom at 3:42 PM shows the bed made with fresh sheets<sup>2</sup>. Both are before the
                4:00 PM check-in. Site A refunded the guest for a cleaning claim about the sheets<sup>3</sup>.
              </>
            )}
            {found === "nophoto" && (
              <>
                The porch footage shows the cleaner carrying a bag of used sheets out at 3:51:10 PM<sup>1</sup>, before the
                4:00 PM check-in. <span className={s.gapTxt}>There’s no turnover photo for this stay.</span> Site A refunded
                the guest for a cleaning claim about the sheets<sup>2</sup>.
              </>
            )}
            {found === "unclear" && (
              <>
                <span className={s.gapTxt}>The footage doesn’t clearly show the sheets.</span> At 3:51:10 PM the cleaner
                leaves with a bag, but her back blocks it<sup>1</sup>. There’s no turnover photo for this stay. Site A
                refunded the guest for a cleaning claim about the sheets<sup>2</sup>.
              </>
            )}
          </p>
          <ol className={cx(s.cites, !photo && s.two)} aria-label="Cited evidence">
            <li className={s.cite}>
              <Frame kf={(clear ? KF_CLEAR : KF_UNCLEAR)[2]} small />
              <p>
                <span className={s.citeN}>1</span>
                <b>Clip</b> · opens at 3:51:10 PM
              </p>
            </li>
            {photo && (
              <li className={s.cite}>
                <div className={cx(s.photo, s.thumbPhoto)}>
                  <PhotoArt />
                </div>
                <p>
                  <span className={s.citeN}>2</span>
                  <b>Turnover photo</b> · 3:42 PM
                </p>
              </li>
            )}
            <li className={s.cite}>
              <span className={s.quoteTile}>{CITE_QUOTE}</span>
              <p>
                <span className={s.citeN}>{photo ? 3 : 2}</span>
                <b>Site A guest message</b>
              </p>
            </li>
          </ol>
        </div>
      ),
    },
  ];
}

/** After the clip, an unclear clip turns the run amber: it ends with a person, not a filing. */
const clearFor = (found: Found, key: string) => found !== "unclear" || !["verify", "answer"].includes(key);

export function EvidenceRun() {
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [found, setFound] = useState<Found>("all");
  const list = steps(found);
  const step = list[at];
  const last = at === list.length - 1;

  const next = () => setAt(last ? 0 : at + 1);

  return (
    <div className="demo obr">
      <div className="demo-bar">
        <span className="demo-ctrl-k">
          Step {at + 1} of {list.length}
        </span>
        <div className={s.pick}>
          <span className={s.pickK} id="evr-found">
            Evidence found
          </span>
          <div className={s.seg} role="group" aria-labelledby="evr-found">
            {FOUND.map((f) => (
              <button key={f.v} type="button" aria-pressed={found === f.v} onClick={() => setFound(f.v)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="demo-btn" onClick={next}>
          {last && <ReplayIcon />}
          {last ? "Run it again" : "Next step"}
        </button>
      </div>
      <div className="obr-body">
        <ol className="obr-list" aria-label="Steps in this run">
          {list.map((x, i) => (
            <li key={x.key}>
              <button
                type="button"
                className={cx("obr-item", i === at && "is-on", i < at && "is-done", i === at && !clearFor(found, x.key) && "is-wait")}
                aria-current={i === at ? "step" : undefined}
                onClick={() => setAt(i)}
              >
                <span className="obr-n">{i < at ? <CheckIcon aria-hidden /> : i + 1}</span>
                <span className="obr-t">
                  {x.title}
                  <small>{x.owner}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="obr-panel" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${step.key}-${found}`}
              initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? undefined : { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.12 } }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="obr-owner">{step.owner}</p>
              <h3 className="obr-title">{step.title}</h3>
              <div className="obr-screen">{step.screen}</div>
              <p className="obr-does">{step.does}</p>
              <p className="obr-until">
                <b>Continues when</b> {step.until}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="demo-foot">
        This runs on the team’s own clips, photos, guest messages and reports, behind the same scope check as the rest of
        the product. The frames and photo are drawn; the booking code, home and times are changed.
      </p>
    </div>
  );
}
