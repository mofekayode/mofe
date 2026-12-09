import type { CSSProperties } from "react";
import { AppLogo } from "@/components/site/Logos";
import { PhotoArt, Scene } from "@/components/case/MultimodalRun";
import v from "./visuals.module.css";

/** Home-card visual for multimodal intelligence: the camera frame, the photo and the complaint, joined on one order. Drawn, not real footage. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;
// Same clock as the case page: a 15-minute clip, the pickup window at 60 to 480 s, keyframes at 355, 370 and 425 s.
const pct = (s: number) => `${(s / 900) * 100}%`;

function Check() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MultimodalMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} ${v.mm} stagger`}>
        <div style={at(0)}>
          <div className={v.frame}>
            <Scene kind="fries" />
            <span className={`${v.hud} ${v.hudTl}`}>
              <i className={v.rec} aria-hidden /> CAM 2 · Lakeside
            </span>
            <span className={`${v.hud} ${v.hudBl}`}>6:42:10 PM</span>
          </div>
          <div className={v.scrub} aria-hidden>
            <span className={v.track} />
            <span className={v.window} style={{ left: pct(60), width: pct(420) }} />
            <i className={v.kf} style={{ left: pct(355) }} />
            <i className={v.kf} style={{ left: pct(425) }} />
            <i className={v.playhead} style={{ left: pct(370) }} />
          </div>
          <p className={v.scrubLbl}>
            <span>Pickup window, 6:37 to 6:44</span>
          </p>
        </div>

        <div className={`${v.panel} ${v.complaint}`} style={at(1)}>
          <p className={v.head}>
            <AppLogo app="DoorDash" />
            <b>Order 8E4F2A17</b>
          </p>
          <p>
            “Customer reported missing item: <b>Large Fries</b>.”
          </p>
        </div>

        <div className={v.photo} style={at(2)}>
          <PhotoArt />
          <p>
            Photo
            <span>
              #8E4F2A17 <Check />
            </span>
          </p>
        </div>

        <p className={v.verdict} style={at(3)}>
          <Check /> The clip shows the fries going into the bag at 6:42:10 PM.
        </p>
      </div>
    </div>
  );
}
