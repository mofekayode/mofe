import type { CSSProperties } from "react";
import { SiteLogo } from "@/components/site/Logos";
import { PhotoArt, Scene } from "@/components/case/EvidenceRun";
import v from "./visuals.module.css";

/** Home-card visual for multimodal intelligence: the porch-camera frame, the turnover photo and the guest’s message, joined on one booking. Drawn, not real footage. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;
// Same clock as the case page: a 30-minute clip, the check-in window at 480 to 1380 s, keyframes at 560, 670 and 1265 s.
const pct = (s: number) => `${(s / 1800) * 100}%`;

function Check() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EvidenceMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} ${v.mm} stagger`}>
        <div style={at(0)}>
          <div className={v.frame}>
            <Scene kind="linens" />
            <span className={`${v.hud} ${v.hudTl}`}>
              <i className={v.rec} aria-hidden /> Porch cam · Home 3172
            </span>
            <span className={`${v.hud} ${v.hudBl}`}>3:51:10 PM</span>
          </div>
          <div className={v.scrub} aria-hidden>
            <span className={v.track} />
            <span className={v.window} style={{ left: pct(480), width: pct(900) }} />
            <i className={v.kf} style={{ left: pct(560) }} />
            <i className={v.kf} style={{ left: pct(1265) }} />
            <i className={v.playhead} style={{ left: pct(670) }} />
          </div>
          <p className={v.scrubLbl}>
            <span>Check-in window, 3:48 to 4:03</span>
          </p>
        </div>

        <div className={`${v.panel} ${v.complaint}`} style={at(1)}>
          <p className={v.head}>
            <SiteLogo site="Site A" />
            <b>Booking 8E4F2A17</b>
          </p>
          <p>
            “The <b>sheets</b> weren’t changed before we got here.”
          </p>
        </div>

        <div className={v.photo} style={at(2)}>
          <PhotoArt mark />
          <p>
            Turnover
            <span>
              #8E4F2A17 <Check />
            </span>
          </p>
        </div>

        <p className={v.verdict} style={at(3)}>
          <Check /> The clip shows used sheets going out at 3:51:10 PM.
        </p>
      </div>
    </div>
  );
}
