import type { CSSProperties } from "react";
import { SiteLogo } from "@/components/site/Logos";
import v from "./visuals.module.css";

/**
 * Home-card visual for the retrieval layer: the payout ledger and the owner statement give two figures,
 * the ledger’s is quoted, and every sentence is cited.
 */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

function Sigma() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M12 3H4l4.5 5L4 13h8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Doc() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <path d="M4 1.8h5.5L12.5 5v9.2H4z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 8h4.5M6 10.8h4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function Lock() {
  return (
    <svg className={v.glyph} viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="7" width="10" height="7.5" rx="1.8" fill="currentColor" />
      <path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function LedgerMini() {
  return (
    <div className="mock">
      <div className={`${v.stage} stagger`}>
        <div className={`${v.panel} ${v.q}`} style={at(0)}>
          <span className={v.av} aria-hidden>
            O
          </span>
          <p>“How much did my Pinecrest cabin earn in October? Show me the proof.”</p>
        </div>

        <div className={`${v.panel} ${v.src} ${v.ledger}`} style={at(1)}>
          <p className={v.srcHead}>
            <Sigma /> Payout ledger
          </p>
          <p className={`${v.fn} ${v.mono}`}>get_totals · Pinecrest · Oct</p>
          <p className={v.big}>$13,980</p>
          <p className={`${v.note} ${v.okT}`}>Exact, to the cent</p>
        </div>

        <div className={`${v.panel} ${v.src} ${v.recap}`} style={at(2)}>
          <p className={v.srcHead}>
            <Doc /> October statement
          </p>
          <div className={v.txt} aria-hidden>
            <i style={{ width: "92%" }} />
            <i style={{ width: "64%" }} />
          </div>
          <p className={`${v.big} ${v.struck}`}>$12,430</p>
          <p className={`${v.note} ${v.warnT}`}>Generated before late payouts</p>
        </div>

        <div className={`${v.panel} ${v.answer}`} style={at(3)}>
          <p>
            Pinecrest earned <b>$13,980</b> in October.<sup>1 2 3</sup>
          </p>
          <div className={v.cites}>
            <span className={v.cite}>
              <b>1</b> <SiteLogo site="Site A" /> Payout notice · 3F7B9C25
            </span>
            <span className={v.cite}>
              <b>2</b> <SiteLogo site="Site C" /> Payout notice · H6TQ2
            </span>
            <span className={v.cite}>
              <b>3</b> Guest message
            </span>
          </div>
          <p className={v.scope}>
            <Lock /> Scoped to this owner’s homes. Anyone else’s come back as 0 rows.
          </p>
        </div>
      </div>
    </div>
  );
}
