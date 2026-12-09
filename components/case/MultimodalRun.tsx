"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AppLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./MultimodalRun.module.css";

/**
 * One disputed order, step by step, through the multimodal evidence chat.
 * The "Evidence found" control takes pieces away so the reader can watch the
 * answer change: a missing photo is named, an unclear clip is escalated.
 */

type Found = "all" | "nophoto" | "unclear";

const FOUND: Array<{ v: Found; label: string }> = [
  { v: "all", label: "All of it" },
  { v: "nophoto", label: "Photo missing" },
  { v: "unclear", label: "Clip unclear too" },
];

/* ---------- The clip: a 15-minute pull around pickup, 6:36 to 6:51 PM ---------- */

type SceneKind = "idle" | "open" | "fries" | "blocked" | "handoff" | "rush";
type Kf = { t: string; sec: number; cap: string; tags: string[]; scene: SceneKind; hit?: boolean; miss?: boolean };

const CLIP_SECS = 15 * 60;
const pct = (sec: number) => `${((sec / CLIP_SECS) * 100).toFixed(2)}%`;
const WIN = { from: 60, to: 480, pickup: 420 }; // 6:37 to 6:44, pickup 6:43

const KF_CLEAR: Kf[] = [
  { t: "6:37:20 PM", sec: 80, cap: "Ticket in; a worker at the bagging station", tags: ["person"], scene: "idle" },
  { t: "6:41:55 PM", sec: 355, cap: "Bag opened on the counter, drink added", tags: ["person", "bag", "cup → drink"], scene: "open" },
  { t: "6:42:10 PM", sec: 370, cap: "A fries carton goes into the bag", tags: ["bag", "carton → fries"], scene: "fries", hit: true },
  { t: "6:43:05 PM", sec: 425, cap: "Bag handed to the courier", tags: ["person ×2", "bag"], scene: "handoff" },
];

const KF_UNCLEAR: Kf[] = KF_CLEAR.map((k) =>
  k.hit
    ? { ...k, cap: "The worker’s back blocks the bag; contents not visible", tags: ["person", "bag"], scene: "blocked", hit: false, miss: true }
    : k,
);

type Box = [x: number, y: number, w: number, h: number, label: string, hit?: boolean];

const BOXES: Record<SceneKind, Box[]> = {
  idle: [[64, 40, 56, 80, "person"]],
  open: [
    [64, 40, 56, 80, "person"],
    [150, 72, 50, 48, "bag"],
    [202, 72, 26, 48, "cup"],
  ],
  fries: [
    [150, 72, 50, 48, "bag"],
    [160, 38, 32, 46, "carton → fries", true],
  ],
  blocked: [
    [148, 38, 60, 82, "person"],
    [204, 78, 22, 42, "bag"],
  ],
  handoff: [
    [122, 38, 56, 82, "person"],
    [236, 36, 54, 84, "person"],
    [190, 74, 44, 42, "bag"],
  ],
  rush: [[64, 40, 56, 80, "person"]],
};

const BAG = "#7a6a52";
const BAG_TOP = "#8b7b61";
const SKIN = "#565c63";

function Person({ x, back }: { x: number; back?: boolean }) {
  return (
    <g fill={back ? "#4c5157" : SKIN}>
      <circle cx={x} cy={56} r={13} />
      <path d={`M${x - 26} 120 V92 Q${x - 26} 72 ${x} 72 Q${x + 26} 72 ${x + 26} 92 V120 Z`} />
    </g>
  );
}

function ClosedBag({ x, y = 78 }: { x: number; y?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={40} height={118 - y} rx={2} fill={BAG} />
      <rect x={x} y={y - 6} width={40} height={8} rx={1.5} fill={BAG_TOP} />
      <rect x={x + 8} y={y + 4} width={1.5} height={118 - y - 8} fill="#6a5b46" />
    </g>
  );
}

function Cup({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x} 92 L${x + 2.5} 118 L${x + 15.5} 118 L${x + 18} 92 Z`} fill="#9aa1a8" />
      <rect x={x - 2} y={87} width={22} height={6} rx={2} fill="#b8bec4" />
      <rect x={x + 10} y={72} width={2.5} height={16} fill="#8f969d" />
    </g>
  );
}

/** A CCTV still drawn in SVG. No real footage is shown on this site. */
export function Scene({ kind, boxes = true }: { kind: SceneKind; boxes?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 320 180" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#1d2023" />
      <rect width="320" height="112" fill="#25292d" />
      <rect x="14" y="30" width="112" height="3" fill="#383d43" />
      <rect x="20" y="15" width="18" height="15" rx="2" fill="#30353a" />
      <rect x="44" y="19" width="24" height="11" rx="2" fill="#30353a" />
      <rect x="74" y="13" width="14" height="17" rx="2" fill="#30353a" />
      <rect x="94" y="18" width="22" height="12" rx="2" fill="#30353a" />
      <rect x="176" y="20" width="88" height="3" fill="#3d4248" />
      <rect x="190" y="23" width="13" height="18" fill="#b9bec4" opacity=".5" />
      <rect x="212" y="23" width="13" height="14" fill="#b9bec4" opacity=".35" />
      <rect x="234" y="23" width="13" height="16" fill="#b9bec4" opacity=".28" />
      <rect x="272" y="34" width="44" height="80" fill="#1a1d20" />
      <rect x="276" y="38" width="36" height="72" fill="#202428" />

      {kind === "idle" && (
        <>
          <Person x={92} />
          <rect x="150" y="108" width="34" height="10" rx="1.5" fill="#6b5d48" />
        </>
      )}
      {kind === "rush" && (
        <>
          <Person x={92} />
          <ClosedBag x={132} y={84} />
          <ClosedBag x={176} y={80} />
          <ClosedBag x={220} y={86} />
        </>
      )}
      {(kind === "open" || kind === "fries") && (
        <>
          <Person x={92} />
          <path d={kind === "fries" ? "M112 88 L164 70" : "M112 88 L150 102"} stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="176" cy="80" rx="21" ry="3.5" fill="#2e271e" />
          {kind === "fries" && (
            <g className={reduce ? undefined : s.drop}>
              <g fill="#b89a52">
                <rect x="167" y="48" width="3" height="14" />
                <rect x="172" y="45" width="3" height="16" />
                <rect x="177" y="47" width="3" height="14" />
                <rect x="182" y="50" width="3" height="11" />
              </g>
              <path d="M164 58 L188 58 L185 84 L167 84 Z" fill="#9b4a40" />
            </g>
          )}
          <rect x="155" y="80" width="42" height="38" rx="2" fill={BAG} />
          <rect x="163" y="84" width="1.5" height="30" fill="#6a5b46" />
          <Cup x={208} />
        </>
      )}
      {kind === "blocked" && (
        <>
          <rect x="182" y="82" width="40" height="36" rx="2" fill={BAG} />
          <Cup x={230} />
          <Person x={178} back />
        </>
      )}
      {kind === "handoff" && (
        <>
          <Person x={150} />
          <Person x={262} />
          <rect x="236" y="86" width="26" height="30" rx="3" fill="#5a3a37" />
          <path d="M170 90 L196 96" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <path d="M244 90 L230 96" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <ClosedBag x={192} y={82} />
        </>
      )}

      <rect y="118" width="320" height="62" fill="#353a3f" />
      <rect y="118" width="320" height="2.5" fill="#4d535a" />
      <rect y="120.5" width="320" height="8" fill="#2f3338" />

      {boxes &&
        BOXES[kind].map(([x, y, w, h, label, hit]) => {
          const tw = label.length * 4.9 + 6;
          return (
            <g key={label + x}>
              <rect className={cx(s.box, hit && s.boxHit)} x={x} y={y} width={w} height={h} rx="1.5" />
              <rect className={cx(s.boxTag, hit && s.boxTagHit)} x={x} y={y - 10} width={tw} height={10} rx="1.5" />
              <text className={s.boxTxt} x={x + 3} y={y - 2.6}>
                {label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

/** The capture photo, drawn: bag, fries carton, drink, and the receipt the order number is read from. */
export function PhotoArt({ ocr = true }: { ocr?: boolean }) {
  return (
    <svg viewBox="0 0 240 180" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="240" height="180" fill="#6c7379" />
      <rect y="112" width="240" height="68" fill="#8b9298" />
      <rect y="112" width="240" height="2" fill="#a6acb1" />
      <ellipse cx="116" cy="164" rx="62" ry="6" fill="#000" opacity=".18" />
      <g fill="#f2c14e">
        <rect x="96" y="26" width="5" height="20" rx="1" transform="rotate(-6 98 36)" />
        <rect x="103" y="22" width="5" height="22" rx="1" />
        <rect x="110" y="24" width="5" height="20" rx="1" transform="rotate(4 112 34)" />
        <rect x="117" y="21" width="5" height="23" rx="1" />
        <rect x="123" y="27" width="5" height="18" rx="1" transform="rotate(8 125 36)" />
      </g>
      <path d="M92 38 L132 38 L127 70 L97 70 Z" fill="#d8473a" />
      <path d="M72 66 L152 66 L146 58 L78 58 Z" fill="#7a5a3c" />
      <path d="M66 162 L72 66 L152 66 L158 162 Z" fill="#c49a6c" />
      <path d="M142 66 L152 66 L158 162 L148 162 Z" fill="#b0875b" />
      <rect x="84" y="92" width="52" height="46" rx="1.5" fill="#f4f4f2" />
      <rect x="89" y="97" width="30" height="2.5" fill="#c9c9c4" />
      <text x="89" y="110.5" fontFamily="ui-monospace, Menlo, monospace" fontSize="7.4" fill="#222">
        #8E4F2A17
      </text>
      <rect x="89" y="116" width="40" height="2" fill="#d4d4cf" />
      <rect x="89" y="121" width="34" height="2" fill="#d4d4cf" />
      <rect x="89" y="126" width="38" height="2" fill="#d4d4cf" />
      {ocr && <rect x="86.5" y="102.5" width="46" height="11" rx="1.5" fill="none" stroke="#2997ff" strokeWidth="1.5" />}
      <path d="M166 92 L170 162 L194 162 L198 92 Z" fill="#eef0f2" />
      <rect x="163" y="85" width="38" height="8" rx="3" fill="#cfd3d8" />
      <rect x="184" y="62" width="4" height="25" fill="#e0473c" />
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
          CAM 2 · Lakeside
        </span>
      )}
      {!small && <span className={cx(s.hud, s.hudTr)}>Nov 14</span>}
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
        <ol className={s.kfs} aria-label="Keyframes in the pickup window">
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
          <span className={s.pickup} style={{ left: pct(WIN.pickup) }} />
          <span className={s.head} style={{ left: pct(k.sec) }} />
        </div>
        <div className={s.scale}>
          <span>6:36 PM</span>
          <span>
            <b>15-minute clip.</b> Searched: 6:37 to 6:44 PM
          </span>
          <span>6:51 PM</span>
        </div>
        <div className={s.key}>
          <span>
            <i className={s.keyWin} />
            Pickup minus 6 min to plus 1
          </span>
          <span>
            <i className={s.keyPick} />
            Pickup, 6:43 PM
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
          <span key={t} className={cx(s.tag, k.hit && t.includes("fries") && s.tagHit)}>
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
const DD = () => <AppLogo app="DoorDash" />;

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
          An associate asks in plain words. The parser pulls out the order number, the store and the claim. 8E4F2A17 is
          eight hex characters, DoorDash’s format and no other app’s, so the platform comes for free. An order number is
          an identity: it’s looked up, never searched for by similarity.
        </>
      ),
      until: "An order number and its app are found, so the exact-order path runs.",
      screen: (
        <div className={s.ask}>
          <div className={s.bubble}>
            <span className={s.av} aria-hidden>
              A
            </span>
            <p>“The customer says the fries were missing on order 8E4F2A17 at Lakeside. Show me the proof.”</p>
          </div>
          <dl className={s.parse}>
            <div>
              <dt>Order number</dt>
              <dd className={s.mono}>8E4F2A17</dd>
            </div>
            <div>
              <dt>App</dt>
              <dd>
                <DD /> DoorDash
                <small className={s.mono}>[0-9A-F]{"{8}"}</small>
              </dd>
            </div>
            <div>
              <dt>Store</dt>
              <dd>Lakeside</dd>
            </div>
            <div>
              <dt>Claim</dt>
              <dd>
                fries · missing
                <small>Item and issue, normalized</small>
              </dd>
            </div>
          </dl>
          <p className={s.route}>
            Path: <b>exact order lookup</b>
            <s>similarity search to find the order</s>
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
          Before anything is fetched, the asker becomes a list of stores they may see. It’s the same check that guards
          disputes, cancellations and recaps, reused unchanged. An associate sees every store. A client sees only their
          own. A client with no stores gets nothing, never “no filter”.
        </>
      ),
      until: "The order’s store is inside the asker’s scope. If not: no rows, and no sign the order exists.",
      screen: (
        <ul className={s.scope}>
          <li className={s.on}>
            <b>Associate or admin</b>
            <span>Every store</span>
            <span className={cx(s.pill, s.info)}>This question</span>
          </li>
          <li>
            <b>Client</b>
            <span>Only their stores, filtered in the same query as the search</span>
            <span className={cx(s.pill, s.neutral)}>Scoped</span>
          </li>
          <li className={s.none}>
            <b>Client with no stores</b>
            <span>No rows at all</span>
            <span className={cx(s.pill, s.neutral)}>Empty</span>
          </li>
        </ul>
      ),
    },
    {
      key: "order",
      title: "Find the order",
      owner: "Order lookup",
      does: (
        <>
          One indexed lookup on order number and app returns the dispute: the store, the pickup time in the store’s own
          time zone, and what DoorDash charged the store for. From the pickup time it sets the footage window, six minutes
          before pickup to one minute after.
        </>
      ),
      until: "Exactly one order matches on number and app.",
      screen: (
        <div>
          <div className={s.rec}>
            <div className={s.recH}>
              <span>Dispute</span>
              <span>1 match on (order number, app)</span>
            </div>
            <dl>
              <div>
                <dt>Order</dt>
                <dd>
                  <DD /> <span className={s.mono}>8E4F2A17</span>
                </dd>
              </div>
              <div>
                <dt>Store</dt>
                <dd>
                  Lakeside <span className={cx(s.pill, s.ok)}>Camera pilot store</span>
                </dd>
              </div>
              <div>
                <dt>Picked up</dt>
                <dd>6:43 PM, store time</dd>
              </div>
              <div>
                <dt>Charged for</dt>
                <dd>Large Fries · missing item</dd>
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
              <b>6:37 to 6:44 PM</b>
            </div>
            <div>
              <small>Photos and complaint</small>
              <b>Joined on the order number</b>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "clip",
      title: "Watch the pickup window",
      owner: "Video index",
      does: clear ? (
        <>
          The camera pulled a 15-minute clip around pickup. The index already split it into scenes and kept keyframes
          where something changes, so the search reads a few described frames instead of 27,000 raw ones. At 6:42:10 PM a
          fries carton goes into the bag. Click a keyframe to look.
        </>
      ) : (
        <>
          The camera pulled a 15-minute clip around pickup, already split into scenes with keyframes where something
          changes. At 6:42:10 PM, when the bag is being packed, the worker’s back blocks it. The frames show a bag, not
          what’s in it. Click a keyframe to look.
        </>
      ),
      until: clear
        ? "A frame in the window shows the item the complaint names."
        : "Nothing in the window shows the item. That gap is carried forward, not filled in.",
      screen: <Footage found={found} />,
    },
    {
      key: "photo",
      title: "Match the photo",
      owner: "Photo index",
      does: photo ? (
        <>
          Store staff photographed the order at handoff through the QR capture flow. The order number was read off the
          receipt when the photo was uploaded, so this is an exact match, not a guess. The vision pass described it: a
          fries carton at the top of the bag, and a drink.
        </>
      ) : (
        <>
          No capture photo exists for this order. Capture is optional, so this is normal. The gap is recorded so the
          answer can name it instead of quietly skipping it.
        </>
      ),
      until: photo ? "The photo’s order number equals the order’s." : "The missing photo is recorded as a gap.",
      screen: photo ? (
        <div className={s.photoRow}>
          <div className={s.photo}>
            <PhotoArt />
            <span className={s.photoTag}>Store photo · 6:42 PM</span>
            <span className={s.ocr}>
              Read from photo <b>8E4F2A17</b>
              <span>Exact match</span>
            </span>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Taken by</dt>
              <dd>Store staff, at handoff</dd>
            </div>
            <div>
              <dt>Joined on</dt>
              <dd>The order number, read off the photo</dd>
            </div>
            <div>
              <dt>Vision pass</dt>
              <dd>Bag with a fries carton at the top; a drink</dd>
            </div>
            <div>
              <dt>Adds</dt>
              <dd>What the order looked like as it left</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className={s.photoRow}>
          <div className={s.empty}>
            <b>No capture photo</b>
            <span>for order 8E4F2A17</span>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Looked up by</dt>
              <dd>The order number, exactly</dd>
            </div>
            <div>
              <dt>Found</dt>
              <dd>Nothing. Up to three photos per order are possible; none were taken.</dd>
            </div>
            <div>
              <dt>Carried forward</dt>
              <dd>“No photo for this order”</dd>
            </div>
          </dl>
        </div>
      ),
    },
    {
      key: "text",
      title: "Read the complaint, report, review and audio",
      owner: "Text index",
      does: (
        <>
          Every text chunk was stored with its order, store, app and date in front of it, and its item and issue pulled
          out. So “Large Fries” in the report, “fries” in the complaint and a fries carton on camera resolve to the same
          item. There’s no review for this order and no usable audio on the clip. Both are normal, and neither is needed.
        </>
      ),
      until: "The complaint confirms which item was claimed: fries.",
      screen: (
        <div className={s.snips}>
          <div className={s.snip}>
            <p className={s.snipH}>
              <DD /> Complaint
            </p>
            <q>Customer reported missing item: Large Fries.</q>
            <span className={s.ext}>
              <span className={s.tag}>item: fries</span>
              <span className={s.tag}>issue: missing_item</span>
            </span>
            <small>Adds: what the store was charged for</small>
          </div>
          <div className={s.snip}>
            <p className={s.snipH}>
              <DD /> Report
            </p>
            <p>
              Missing or incorrect items · <span className={s.mono}>8E4F2A17</span> · Large Fries · charged to store
            </p>
            <small>Adds: the structured record behind the charge</small>
          </div>
          <div className={cx(s.snip, s.gap)}>
            <p className={s.snipH}>
              Review <span className={cx(s.pill, s.neutral)}>None</span>
            </p>
            <p>No review for this order.</p>
            <small>Would add: the customer’s own words</small>
          </div>
          <div className={cx(s.snip, s.gap)}>
            <p className={s.snipH}>
              Audio <span className={cx(s.pill, s.neutral)}>Silent</span>
            </p>
            <p>No usable audio. Pickup footage usually has none.</p>
            <small>Would add: what was said at the counter</small>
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
          Before answering, it compares what each piece of evidence shows with the claim. A bag on a counter doesn’t prove
          what’s in the bag, so only a frame or photo that shows the item counts. {photo ? "Two independent sources show the fries going out." : "The clip shows it; the missing photo is named, not hidden."}
        </>
      ) : (
        <>
          Before answering, it compares what each piece of evidence shows with the claim. A bag on a counter doesn’t prove
          what’s in the bag. Here nothing shows the fries either way, so it will not turn “unclear” into “the fries were
          there”.
        </>
      ),
      until: clear
        ? "The evidence clears the bar for this specific claim."
        : "It doesn’t clear the bar, so the gap is labeled and the order goes to an associate.",
      screen: (
        <div>
          <p className={s.claim}>
            The claim: <span className={s.tag}>fries · missing_item</span>
          </p>
          <ul className={s.vt}>
            <li className={s.vtH}>
              <span>Evidence</span>
              <span>What it shows</span>
              <span>Fries in the bag?</span>
            </li>
            <li>
              <span>Clip, 6:42:10 PM</span>
              <span>{clear ? "A fries carton goes into the bag" : "Bag behind the worker; contents not visible"}</span>
              <span className={cx(s.pill, clear ? s.ok : s.warn)}>{clear ? "Yes" : "Can’t tell"}</span>
            </li>
            <li>
              <span>Store photo</span>
              <span>{photo ? "Fries carton at the top of the bag" : "No photo for this order"}</span>
              <span className={cx(s.pill, photo ? s.ok : s.neutral)}>{photo ? "Yes" : "Missing"}</span>
            </li>
            <li>
              <span>Complaint, report</span>
              <span>Large Fries reported missing and charged</span>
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
            {found === "all" && "The clip and the photo both show the fries leaving the store."}
            {found === "nophoto" && "The clip shows the fries going in. The answer will say there’s no photo."}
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
          The answer is built only from what was retrieved, and each claim cites the clip, photo or complaint it rests on.
          Media opens through a short-lived link minted after the scope check. The associate checks it and files the
          dispute. The text never carries internal ids or PrepProof’s name, because a platform may read it.
        </>
      ) : (
        <>
          The answer shows what exists and says the footage doesn’t clearly show fries. Nothing goes to DoorDash; the
          order goes to an associate. A confident wrong answer would lose the dispute and the store’s credibility with
          the platform.
        </>
      ),
      until: clear
        ? "Every claim points at a clip, photo or complaint the associate can open."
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
                The footage shows a fries carton going into the bag at 6:42:10 PM<sup>1</sup>, and the store’s photo at
                handoff shows it at the top of the bag<sup>2</sup>. DoorDash charged the store for Large Fries reported
                missing<sup>3</sup>.
              </>
            )}
            {found === "nophoto" && (
              <>
                The footage shows a fries carton going into the bag at 6:42:10 PM<sup>1</sup>.{" "}
                <span className={s.gapTxt}>There’s no store photo for this order.</span> DoorDash charged the store for
                Large Fries reported missing<sup>2</sup>.
              </>
            )}
            {found === "unclear" && (
              <>
                <span className={s.gapTxt}>The footage doesn’t clearly show fries.</span> At 6:42:10 PM the bag is on the
                counter, but the worker blocks its contents<sup>1</sup>. There’s no store photo for this order. DoorDash
                charged the store for Large Fries reported missing<sup>2</sup>.
              </>
            )}
          </p>
          <ol className={cx(s.cites, !photo && s.two)} aria-label="Cited evidence">
            <li className={s.cite}>
              <Frame kf={(clear ? KF_CLEAR : KF_UNCLEAR)[2]} small />
              <p>
                <span className={s.citeN}>1</span>
                <b>Clip</b> · opens at 6:42:10 PM
              </p>
            </li>
            {photo && (
              <li className={s.cite}>
                <div className={cx(s.photo, s.thumbPhoto)}>
                  <PhotoArt ocr={false} />
                </div>
                <p>
                  <span className={s.citeN}>2</span>
                  <b>Store photo</b> · 6:42 PM
                </p>
              </li>
            )}
            <li className={s.cite}>
              <span className={s.quoteTile}>“Customer reported missing item: Large Fries.”</span>
              <p>
                <span className={s.citeN}>{photo ? 3 : 2}</span>
                <b>DoorDash complaint</b>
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

export function MultimodalRun() {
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
          <span className={s.pickK} id="mmr-found">
            Evidence found
          </span>
          <div className={s.seg} role="group" aria-labelledby="mmr-found">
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
        This runs on PrepProof’s own clips, photos, complaints and reports, behind the same scope check as the rest of the
        product. The frames and photo are drawn; the order number, store and times are changed.
      </p>
    </div>
  );
}
