import type { DemoProposal } from "./types";

/** SAMPLE. Halden Freight and everything in its demo are made up; the demo labels its data as simulated. */
export const haldenFreight: DemoProposal = {
  kind: "demo",
  slug: "halden-freight",
  code: "7Q2M4K",
  date: "2026-12-20",
  expires: "2027-01-31",
  client: { name: "Halden Freight" },

  hero: {
    title: "Check every carrier invoice before it’s paid.",
    intro:
      "I put together a small interactive example of how I’d approach your invoice reconciliation. Try running it against three sample invoices below.",
  },

  demo: {
    component: "invoice-check",
    tryThis: "Then open the third invoice, load 4821: fuel billed on an all-in rate. An email from the carrier doesn’t clear the $120. A signed amendment does.",
  },

  build: {
    title: "The agent checks. Your team decides.",
    points: [
      { title: "Read every invoice", text: "Pull each charge out of the PDF, scan or email as structured data." },
      { title: "Find what was agreed", text: "Match it to the load’s signed rate confirmation, amendments and proof of delivery." },
      { title: "Apply your rules", text: "Check detention, fuel and other charges with fixed rules, so every dollar figure can be traced." },
      { title: "Send exceptions to a person", text: "Anything that doesn’t match goes to your team with the evidence and a draft ready." },
    ],
    technical: [
      ["Reading invoices", "A vision model turns each PDF, scan or email into a typed record. Fields it isn’t sure of go to a person, not into the check.", "Carrier invoices vary too much for templates."],
      ["Matching", "Exact lookup by load number in the TMS; when the number is wrong or missing, a match on carrier, dates and amount, shown as a suggestion.", "Most mismatches start with a bad load number."],
      ["Rules", "Detention, accessorial and fuel rules as code, tested against real invoices. The model explains; it never sets a dollar amount.", "Every number can be reproduced and audited."],
      ["Amendments", "A signed amendment replaces the original rate. Emails and phone agreements don’t; they trigger a request for the signed copy.", "It matches how disputes are usually settled."],
      ["Access", "Read-only TMS credentials, and drafts only: the agent can’t send, pay or reject.", "Nothing irreversible happens without a person."],
      ["Running it", "Runs in your cloud account, with a log of every check, its documents and its rule, and alerts when a source stops arriving.", "You own the data, the code and the history."],
    ],
  },

  credibility: [
    "I built the dispute recovery software behind thousands of restaurant locations. It reconciles transactions across delivery platforms, identifies money owed to operators and assembles the evidence needed to recover it.",
    "The industry is different, but the engineering challenge is remarkably similar.",
  ],

  question:
    "Can a dispatcher approve an extra charge by email, or does your team need a revised rate confirmation?",

  cases: ["grounded-retrieval", "multi-agent-workflows"],
};
