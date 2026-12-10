import type { CSSProperties } from "react";
import { SiteLogo, type BookingSite } from "@/components/site/Logos";
import { CabinPhoto } from "@/components/case/ListingWatchRun";
import v from "./visuals.module.css";
import m from "./ListingWatchMini.module.css";

/** Home-card visual for listing monitoring: one sweep across every home on every booking site, one listing dark, and what happened to it. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

const SITES: BookingSite[] = ["Site A", "Site B", "Site C"];
const HOMES = 16;
// The paused listing: one home, on one site.
const HIT = { site: "Site B", home: 10 };
// Homes closed on purpose (an owner stay, the off-season) are grey on every site and left alone.
const CLOSED = new Set([3, 8, 14]);

function Check() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ListingWatchMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} stagger`}>
        <div className={`${v.panel} ${m.sweep}`} style={at(0)}>
          <div className={v.head}>
            <b>Sweep, 2:07 pm</b>
            <span className={v.kicker}>Every 15 minutes</span>
          </div>
          <div className={m.grid} aria-hidden>
            {SITES.map((site) => (
              <div key={site} className={m.row}>
                <SiteLogo site={site} />
                <span className={m.homes}>
                  {Array.from({ length: HOMES }, (_, i) => (
                    <i key={i} className={site === HIT.site && i === HIT.home ? m.hit : CLOSED.has(i) ? m.closed : undefined} />
                  ))}
                </span>
              </div>
            ))}
          </div>
          <p className={m.legend}>
            <span style={{ "--sw": "color-mix(in srgb, var(--ok) 42%, transparent)" } as CSSProperties}>Listed</span>
            <span style={{ "--sw": "var(--line-2)" } as CSSProperties}>Closed on purpose, left alone</span>
            <span style={{ "--sw": "var(--warn)" } as CSSProperties}>Paused</span>
          </p>
        </div>

        <div className={`${v.panel} ${v.incident}`} style={at(1)}>
          <div className={`${v.incHead} ${m.incHead}`}>
            <span className={m.pic}>
              <CabinPhoto />
              <SiteLogo site="Site B" />
            </span>
            <div>
              <b>Juniper Cabin · home 4417</b>
              <small>“Paused by the host.”</small>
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
