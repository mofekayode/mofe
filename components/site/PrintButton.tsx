"use client";

import { DocIcon } from "./Icons";

/** Opens the browser's print dialog; the page's print styles turn it into a clean one-column PDF. */
export function PrintButton() {
  return (
    <button type="button" className="btn btn--ghost resume-print" onClick={() => window.print()}>
      <DocIcon />
      Download PDF
    </button>
  );
}
