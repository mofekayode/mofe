import { Fragment, type CSSProperties } from "react";
import { AppLogo } from "@/components/site/Logos";
import v from "./visuals.module.css";

/** Home-card visual for onboarding: the shared sheet, the row the agent is on, what it read, and the login code it’s waiting for. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

const ROWS = [
  { n: 12, note: "remove 2290, closed for good", status: "Done", tone: v.stOk },
  { n: 13, client: "Corner Burger", note: "please add store 4127 for DoorDash and Uber Eats", status: "Needs a code", tone: v.stWarn, on: true },
  { n: 14, note: "new client, 3 stores, see Tuesday’s email", status: "Queued", tone: v.stIdle },
  { n: 15, note: "UE login broken again??", status: "Queued", tone: v.stIdle },
];

function SheetIcon() {
  return (
    <svg className={v.sheetIcon} viewBox="0 0 16 20" aria-hidden>
      <path d="M2 0h8.5L16 5.5V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" fill="#1e9e5a" />
      <path d="M10.5 0 16 5.5h-3.5a2 2 0 0 1-2-2z" fill="#8fd3b0" />
      <path d="M3.6 9.2h8.8v6.6H3.6zM3.6 11.4h8.8M3.6 13.6h8.8M7.3 9.2v6.6" fill="none" stroke="#fff" strokeWidth="1.1" />
    </svg>
  );
}

function Pause() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <rect x="4" y="3" width="2.6" height="10" rx="1" fill="currentColor" />
      <rect x="9.4" y="3" width="2.6" height="10" rx="1" fill="currentColor" />
    </svg>
  );
}

function Cursor() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M3 2l10 5.2-4.4 1.2L6.8 13z" fill="currentColor" />
    </svg>
  );
}

export function OnboardMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} ${v.ob} stagger`}>
        <div className={`${v.panel} ${v.sheet}`} style={at(0)}>
          <div className={v.sheetBar}>
            <SheetIcon />
            <b>Onboarding</b>
            <span className={v.sheetMeta}>Pending rows</span>
            <span className={v.editing}>
              <Cursor /> Agent editing
            </span>
          </div>
          <div className={v.cells} role="presentation">
            <span className={v.hd} />
            <span className={v.hd}>A</span>
            <span className={v.hd}>B</span>
            <span className={v.hd}>C</span>
            <span className={`${v.rn} ${v.frozen}`}>1</span>
            <span className={v.frozen}>Client</span>
            <span className={v.frozen}>Note</span>
            <span className={v.frozen}>Status</span>
            {ROWS.map((r) => (
              <Fragment key={r.n}>
                <span className={`${v.rn} ${r.on ? v.on : ""}`}>{r.n}</span>
                <span className={r.on ? v.on : undefined}>{r.client ?? <i className={v.redact} aria-label="Client hidden" />}</span>
                <span className={r.on ? `${v.on} ${v.sel}` : undefined}>
                  {r.on && <em className={v.flag}>Onboarding agent</em>}
                  <span>{r.note}</span>
                </span>
                <span className={r.on ? v.on : undefined}>
                  <span className={r.tone}>{r.status}</span>
                </span>
              </Fragment>
            ))}
          </div>
        </div>

        <div className={`${v.panel} ${v.parse}`} style={at(1)}>
          <p className={v.kicker}>Row 13, read as</p>
          <dl>
            <div>
              <dt>Ask</dt>
              <dd>Add a store</dd>
            </div>
            <div>
              <dt>Store</dt>
              <dd className={v.mono}>4127</dd>
            </div>
            <div>
              <dt>
                <AppLogo app="DoorDash" /> DoorDash
              </dt>
              <dd className={v.okT}>Already mapped</dd>
            </div>
            <div>
              <dt>
                <AppLogo app="Uber Eats" /> Uber Eats
              </dt>
              <dd>Add it</dd>
            </div>
            <div>
              <dt>Confidence</dt>
              <dd className={v.mono}>0.94</dd>
            </div>
          </dl>
        </div>

        <div className={v.phone} style={at(2)}>
          <div className={v.notif}>
            <AppLogo app="Uber Eats" />
            <div>
              <p className={v.notifTop}>
                <b>Uber Eats</b>
                <span>now</span>
              </p>
              <p>
                Your verification code is <span className={v.mono}>••••••</span>
              </p>
            </div>
          </div>
          <p className={v.paused}>
            <Pause /> Run paused at step 5, checkpoint saved
          </p>
        </div>
      </div>
    </div>
  );
}
