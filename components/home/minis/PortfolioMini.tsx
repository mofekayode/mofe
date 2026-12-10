import type { CSSProperties } from "react";
import { SiteLogo } from "@/components/site/Logos";
import v from "./visuals.module.css";
import p from "./PortfolioMini.module.css";

/** Home-card visual for portfolio health: nearby homes kept booking while this home's Site B bookings stopped, and the dashboard screenshot that says why. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

// 13 weeks. Similar homes nearby book steadily on Site B; home 6034 takes about two a week, then none for the last three.
const NEARBY = [31, 34, 30, 33, 36, 32, 35, 31, 33, 34, 32, 35, 33];
const HOME = [2, 3, 2, 1, 2, 2, 3, 2, 1, 2, 0, 0, 0];

function Warn() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M8 1.8 15 14H1z" fill="currentColor" />
      <path d="M8 6v3.6M8 11.6v.4" stroke="#fdecea" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PortfolioMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} stagger`}>
        <div className={`${v.panel} ${v.chart}`} style={at(0)}>
          <div className={v.head}>
            <span>
              <SiteLogo site="Site B" />
              <b>Home 6034</b>
            </span>
            <span className={v.kicker}>Monday sweep</span>
          </div>
          <div className={v.weeks} aria-hidden>
            <div className={p.quiet}>
              <span>0 in 3 weeks</span>
            </div>
            {NEARBY.map((n, i) => (
              <div key={i} className={v.week} style={{ gridColumn: i + 1 }}>
                <span className={v.bar} style={{ "--h": `${(n / 40) * 82}%` } as CSSProperties} />
                <span className={v.disp}>
                  {HOME[i] === 0 ? <i className={v.zero} /> : Array.from({ length: HOME[i] }, (_, k) => <i key={k} />)}
                </span>
              </div>
            ))}
          </div>
          <p className={v.axis}>
            <span>Similar homes nearby, weekly</span>
            <span>Home 6034</span>
          </p>
          <p className={v.stat}>Nearby homes kept booking · ≈6 expected here · 0 came</p>
        </div>

        <div className={v.shot} style={at(1)}>
          <div className={v.shotBar} aria-hidden>
            <i />
            <i />
            <i />
            <span>Site B host dashboard · home 6034</span>
          </div>
          <div className={v.shotBody}>
            <div className={v.side} aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className={v.portal}>
              <p className={`${v.portalTitle} ${p.titleRow}`}>
                Home 6034
                <span className={p.listed}>Listed</span>
              </p>
              <p className={v.banner}>
                <Warn /> Calendar sync stopped.
                <span className={v.vbox} aria-hidden>
                  <span className={v.vtag}>Vision read</span>
                </span>
              </p>
              <div className={p.cal} aria-hidden>
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
          </div>
          <p className={v.read}>
            <span>Status + screenshot</span>
            <b>Calendar sync broken</b>
          </p>
        </div>
      </div>
    </div>
  );
}
