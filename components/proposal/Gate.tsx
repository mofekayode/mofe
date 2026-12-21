import Link from "next/link";
import s from "./Proposal.module.css";

/**
 * Asks for a proposal's access code. A plain GET form: it reloads the page as /<slug>?k=CODE,
 * the same address the PDF links to, so it works without JavaScript and there's one way in.
 */
export function Gate({ wrong }: { wrong?: boolean }) {
  return (
    <section className={s.gate}>
      <div className={s.gateCard}>
        <span className="brand-mark" aria-hidden="true">
          M
        </span>
        <h1>A private proposal</h1>
        <p>Enter the access code. It’s on the cover of the proposal PDF.</p>
        <form className={s.gateForm} method="get">
          <label htmlFor="k" className="sr-only">
            Access code
          </label>
          <input
            id="k"
            name="k"
            className={s.code}
            required
            maxLength={24}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus
            aria-invalid={wrong || undefined}
            aria-describedby={wrong ? "k-error" : undefined}
          />
          {wrong && (
            <p id="k-error" role="alert" className={s.error}>
              That code doesn’t match this proposal. Check it and try again.
            </p>
          )}
          <button className="btn" type="submit">
            Open the proposal
          </button>
        </form>
      </div>
    </section>
  );
}

/** Shown instead of the gate once a proposal is past its expiry date. */
export function Expired({ until }: { until: string }) {
  return (
    <section className={s.gate}>
      <div className={s.gateCard}>
        <span className="brand-mark" aria-hidden="true">
          M
        </span>
        <h1>This proposal has expired</h1>
        <p>It was valid until {until}. Send me a message on Upwork and I’ll bring it up to date.</p>
        <div className={s.gateForm}>
          <Link href="/" className="btn btn--ghost">
            See my case studies
          </Link>
        </div>
      </div>
    </section>
  );
}
