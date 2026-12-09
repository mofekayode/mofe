import type { CSSProperties } from "react";
import { AppLogo } from "@/components/site/Logos";
import v from "./visuals.module.css";

/** Home-card visual for always-on monitoring: one sweep across the fleet, one store dark, and what happened to it. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

const HIT = 55;
const OFF = new Set([7, 23, 31, 48, 62, 66, 79, 84, 93]);

function Check() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AlwaysOnMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} stagger`}>
        <div className={`${v.panel} ${v.fleet}`} style={at(0)}>
          <div className={v.head}>
            <b>Sweep, 2:07 pm</b>
            <span className={v.kicker}>Every 15 minutes</span>
          </div>
          <div className={v.dots} aria-hidden>
            {Array.from({ length: 100 }, (_, i) => (
              <i key={i} className={i === HIT ? v.hit : OFF.has(i) ? v.off : undefined} />
            ))}
          </div>
          <p className={v.legend}>
            <span style={{ "--sw": "color-mix(in srgb, var(--ok) 42%, transparent)" } as CSSProperties}>Taking orders</span>
            <span style={{ "--sw": "var(--line-2)" } as CSSProperties}>Closed today, left alone</span>
            <span style={{ "--sw": "var(--warn)" } as CSSProperties}>Paused</span>
          </p>
        </div>

        <div className={`${v.panel} ${v.incident}`} style={at(1)}>
          <div className={v.incHead}>
            <AppLogo app="DoorDash" />
            <div>
              <b>Sunset Wings · store 2186</b>
              <small>“Store marked paused by merchant.”</small>
            </div>
            <span className={v.backOn}>Back on</span>
          </div>
          <div className={v.strip} aria-hidden>
            <i style={{ left: "12%" }} />
            <i style={{ left: "37%" }} />
            <i style={{ left: "62%" }} />
            <i style={{ left: "87%" }} />
          </div>
          <div className={v.events}>
            <p>
              <b className={v.warnT}>2:00 pm</b>
              <span>Paused, nobody told</span>
            </p>
            <p>
              <b>2:07 pm</b>
              <span>Found, safe to fix, turned on</span>
            </p>
            <p>
              <b className={v.okT}>+1 min</b>
              <span>Verified ON by bot</span>
            </p>
          </div>
          <p className={v.checks}>
            <span>
              <Check /> +5 min
            </span>
            <span>
              <Check /> +10 min
            </span>
            <span>Closed without paging anyone</span>
          </p>
        </div>
      </div>
    </div>
  );
}
