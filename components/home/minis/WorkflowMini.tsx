import { Fragment, type CSSProperties } from "react";
import { SiteLogo } from "@/components/site/Logos";
import v from "./visuals.module.css";

/** Home-card visual for the multi-agent workflow: the shared request sheet, the row the agent is on, what it read, and the login code it’s waiting for. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

const ROWS = [
  { n: 12, note: "remove 6047, owner sold it", status: "Done", tone: v.stOk },
  { n: 13, owner: "Bayview Homes", note: "please add home 5208 on Site A and Site B", status: "Needs a code", tone: v.stWarn, on: true },
  { n: 14, note: "new owner, 3 homes, see Tuesday’s email", status: "Queued", tone: v.stIdle },
  { n: 15, note: "Site B login broken again??", status: "Queued", tone: v.stIdle },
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

function House() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path
        d="M2.4 7.4 8 2.6l5.6 4.8v5.8a.9.9 0 0 1-.9.9H9.7V10.2H6.3v3.9H3.3a.9.9 0 0 1-.9-.9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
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

export function WorkflowMini() {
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
            <span className={v.frozen}>Owner</span>
            <span className={v.frozen}>Note</span>
            <span className={v.frozen}>Status</span>
            {ROWS.map((r) => (
              <Fragment key={r.n}>
                <span className={`${v.rn} ${r.on ? v.on : ""}`}>{r.n}</span>
                <span className={r.on ? v.on : undefined}>{r.owner ?? <i className={v.redact} aria-label="Owner hidden" />}</span>
                <span className={r.on ? `${v.on} ${v.sel}` : undefined}>
                  {r.on && <em className={v.flag}>Coordinator agent</em>}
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
          <p className={v.kicker}>Row 13, understood as</p>
          <dl>
            <div>
              <dt>Ask</dt>
              <dd>Add a home</dd>
            </div>
            <div>
              <dt>
                <House /> Home
              </dt>
              <dd className={v.mono}>5208</dd>
            </div>
            <div>
              <dt>
                <SiteLogo site="Site A" /> Site A
              </dt>
              <dd className={v.okT}>Already set up</dd>
            </div>
            <div>
              <dt>
                <SiteLogo site="Site B" /> Site B
              </dt>
              <dd>Add it</dd>
            </div>
            <div>
              <dt>How sure</dt>
              <dd className={v.mono}>94%</dd>
            </div>
          </dl>
        </div>

        <div className={v.phone} style={at(2)}>
          <div className={v.notif}>
            <SiteLogo site="Site B" />
            <div>
              <p className={v.notifTop}>
                <b>Site B</b>
                <span>now</span>
              </p>
              <p>
                Your verification code is <span className={v.mono}>••••••</span>
              </p>
            </div>
          </div>
          <p className={v.paused}>
            <Pause /> Paused at step 5, place saved
          </p>
        </div>
      </div>
    </div>
  );
}
