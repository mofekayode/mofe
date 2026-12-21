import type { QuotationProposal } from "./types";

/**
 * A private quotation walkthrough for a freight forwarder: can a manager catch a change in margin before
 * the wrong price reaches Odoo? Served behind its own access code, like every proposal. Every party,
 * time, price and term in it is fictional.
 */
export const freightQuotation: QuotationProposal = {
  kind: "quotation",
  slug: "freight-quotation",
  code: "XJ34YP",
  date: "2026-12-21",
  expires: "2027-02-28",

  note: "A fictional example, not a client result. All times, money, parties and pricing terms are illustrative, not market rates.",

  build: {
    lines: [
      "Microsoft Graph reads one test mailbox.",
      "A worker extracts the fields and validates them against the sources.",
      "PostgreSQL stores every quote version, and the server checks the manager’s authority.",
      "A separate Odoo connector writes a draft in the sandbox and reads back the total.",
    ],
    note: "The live APIs are outside this walkthrough. Nothing here connects to Outlook or Odoo.",
  },
};
