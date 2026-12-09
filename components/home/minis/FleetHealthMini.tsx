import type { CSSProperties } from "react";
import { AppLogo } from "@/components/site/Logos";
import v from "./visuals.module.css";

/** Home-card visual for fleet health: orders kept coming while disputes stopped, and the portal screenshot that says why. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

// 13 weeks. Orders hold steady; disputes run at their usual rate, then stop for the last five weeks.
const ORDERS = [74, 79, 72, 77, 81, 75, 78, 73, 76, 80, 74, 77, 75];
const DISPUTES = [2, 1, 2, 2, 1, 2, 1, 2, 0, 0, 0, 0, 0];

function Warn() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M8 1.8 15 14H1z" fill="currentColor" />
      <path d="M8 6v3.6M8 11.6v.4" stroke="#fdecea" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function FleetHealthMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} stagger`}>
        <div className={`${v.panel} ${v.chart}`} style={at(0)}>
          <div className={v.head}>
            <span>
              <AppLogo app="DoorDash" />
              <b>Store 30418</b>
            </span>
            <span className={v.kicker}>Monday sweep</span>
          </div>
          <div className={v.weeks} aria-hidden>
            <div className={v.silence}>
              <span>0 disputes in 5 weeks</span>
            </div>
            {ORDERS.map((o, i) => (
              <div key={i} className={v.week} style={{ gridColumn: i + 1 }}>
                <span className={v.bar} style={{ "--h": `${(o / 90) * 82}%` } as CSSProperties} />
                <span className={v.disp}>
                  {DISPUTES[i] === 0 ? <i className={v.zero} /> : Array.from({ length: DISPUTES[i] }, (_, k) => <i key={k} />)}
                </span>
              </div>
            ))}
          </div>
          <p className={v.axis}>
            <span>Orders, weekly</span>
            <span>Disputes</span>
          </p>
          <p className={v.stat}>152 orders in two weeks · ≈8 disputes expected · 0 filed · under 1 in 400</p>
        </div>

        <div className={v.shot} style={at(1)}>
          <div className={v.shotBar} aria-hidden>
            <i />
            <i />
            <i />
            <span>Merchant portal · store 30418</span>
          </div>
          <div className={v.shotBody}>
            <div className={v.side} aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className={v.portal}>
              <p className={v.portalTitle}>Store 30418</p>
              <p className={v.banner}>
                <Warn /> This store has been deactivated.
                <span className={v.vbox} aria-hidden>
                  <span className={v.vtag}>Vision read</span>
                </span>
              </p>
              <i className={v.ln} style={{ width: "90%" }} />
              <i className={v.ln} style={{ width: "70%" }} />
            </div>
          </div>
          <p className={v.read}>
            <span>Status 4 + banner</span>
            <b>Deactivated by platform</b>
          </p>
        </div>
      </div>
    </div>
  );
}
