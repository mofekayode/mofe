"use client";

import { DocIcon } from "./Icons";
import { site } from "@/lib/site";

/**
 * Opens the browser's print dialog; the page's print styles lay it out as a two-page
 * résumé. The title is swapped while printing because browsers name the PDF after it.
 */
export function PrintButton() {
  const print = () => {
    const before = document.title;
    document.title = `${site.name} Résumé`;
    window.addEventListener("afterprint", () => (document.title = before), { once: true });
    window.print();
  };
  return (
    <button type="button" className="btn btn--ghost resume-print" onClick={print}>
      <DocIcon />
      Download PDF
    </button>
  );
}
