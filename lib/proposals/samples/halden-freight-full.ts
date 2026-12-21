import type { FullProposal } from "../types";

/**
 * SAMPLE of the full kind, for after discovery: problem, plan, prices and terms. Halden Freight, its
 * people and its numbers are made up; it matches the 9-page PDF in proposals/template. Served by the
 * dev server only (see index.ts): upwork.localhost:3001/halden-freight-full?k=FULL26.
 */
export const haldenFreightFull: FullProposal = {
  kind: "full",
  slug: "halden-freight-full",
  code: "FULL26",
  date: "2026-12-20",
  expires: "2027-01-31",
  client: { name: "Halden Freight", contact: "Dana Reyes", role: "VP of Operations" },

  hero: {
    title: "Check every carrier invoice before it’s paid.",
    sub: "An AI agent that matches each invoice to the rate confirmation and the proof of delivery, and drafts the dispute when they don’t agree.",
    lead: "Your AP team checks about 1,800 carrier invoices a month by hand. Most are right. The ones that aren’t get paid anyway, because nobody has time to check every line.",
  },
  facts: [
    ["Timeline", "8 weeks"],
    ["Investment", "$46,000"],
    ["Overcharges found", "$22,000 a month"],
    ["Start", "January 12"],
  ],

  demo: {
    component: "invoice-check",
    title: "Three invoices, checked the way your team would.",
    lead: "Run the agent on this morning’s inbox. It marks what matches, drafts a dispute for what doesn’t, and shows its evidence for both.",
    tryThis: "Then open the third invoice. A carrier saying “we agreed that on the phone” doesn’t clear a charge. A signed amendment does.",
  },

  problem: {
    title: "Small errors, paid at volume.",
    big: "No single invoice is hard to check. There are just too many, and each one means opening three documents in three systems.",
    body: [
      "To check an invoice properly, someone finds the load in the TMS, opens the rate confirmation, opens the proof of delivery, and compares them line by line. That takes six to eight minutes. At 1,800 invoices a month, your team checks the big ones and approves the rest.",
      "Most of the errors aren’t fraud. They’re detention billed from the wrong timestamp, a fuel surcharge on a rate that already includes fuel, or the same lumper fee billed twice. Each one is small. Together they add up.",
    ],
    table: {
      head: ["What goes wrong", "How it happens", "In sample", "Est. a month"],
      rows: [
        ["Charges without proof", "Detention or lumper fees with no timestamps or receipt", "11", "$9,400"],
        ["Rate doesn’t match", "Line haul differs from the signed rate confirmation", "7", "$6,100"],
        ["Charged twice", "The same fee billed again on a later invoice", "3", "$3,800"],
        ["Fuel on an all-in rate", "A fuel surcharge on a rate that already includes fuel", "5", "$2,700"],
      ],
      foot: ["Total", "", "26\u00a0of\u00a0200", "$22,000"],
    },
    note: "From the 200 invoices your team shared on December 9, scaled to 1,800 a month. Week one checks it against three months of paid invoices.",
  },

  solution: {
    title: "Every invoice, checked the same way, every time.",
    lead: "The agent does the checking your team would do if it had the time. A person still makes every call that costs or saves money.",
    steps: [
      { title: "Read the invoice", text: "Picks up each invoice from the AP inbox and both factoring portals, and reads the load, the carrier and every charge, from PDFs, scans and emails." },
      { title: "Find what was agreed", text: "Looks up the load in your TMS, then pulls the signed rate confirmation, any signed amendments, and the proof of delivery with its timestamps." },
      { title: "Compare line by line", text: "Checks each charge with your rules for detention, layovers, lumpers and fuel. Dollar amounts come from the documents, never from the model’s guess." },
      { title: "Sort and draft", text: "Marks what matches as ready to approve. Everything else goes to your team with the reason and the evidence, and a dispute email ready to send." },
    ],
    guardrails: [
      { title: "Read-only in your TMS", text: "It can look things up, but it can’t change a load, a rate or a payment." },
      { title: "A person sends every dispute", text: "Nothing goes to a carrier until someone on your team approves it." },
      { title: "Every decision on record", text: "Each check is logged with its documents and the rule it used, for audits and for tuning." },
    ],
  },

  approach: {
    title: "How I’d build it.",
    lead: "For whoever reviews this on the technical side.",
    rows: [
      ["Reading invoices", "A vision model turns each PDF, scan or email into a typed record. Fields it isn’t sure of go to a person, not into the check.", "Carrier invoices vary too much for templates."],
      ["Matching", "Exact lookup by load number in the TMS; when the number is wrong or missing, a match on carrier, dates and amount, shown as a suggestion.", "Most mismatches start with a bad load number."],
      ["Rules", "Your detention, lumper and fuel rules as code, tested against real invoices. The model explains; it never sets a dollar amount.", "Every number can be reproduced and audited."],
      ["Amendments", "A signed amendment replaces the original rate. Emails and phone agreements don’t; they trigger a request for the signed copy.", "It’s how your team already decides disputes."],
      ["Access", "Read-only TMS credentials, and drafts only: the agent can’t send, pay or reject.", "Nothing irreversible happens without a person."],
      ["Running it", "Runs in your cloud account, with a log of every check, its documents and its rule, and alerts when a source stops arriving.", "You own the data, the code and the history."],
    ],
  },

  plan: {
    title: "Eight weeks, with something working every week.",
    lead: "Every Friday you get a demo on real invoices and a short note: what’s done, what’s next, and anything I need from you.",
    weeks: 8,
    phases: [
      { name: "Discovery", detail: "Rules and baseline", from: 1, len: 1, tone: "soft" },
      { name: "Read and match", detail: "Reader, matching, checks", from: 2, len: 3 },
      { name: "Review and disputes", detail: "Queue, drafts, reporting", from: 4, len: 3 },
      { name: "Pilot", detail: "Live invoices, side by side", from: 6, len: 2, tone: "accent" },
      { name: "Handover", detail: "Training and support", from: 8, len: 1, tone: "soft" },
    ],
  },

  options: [
    {
      name: "Pilot",
      price: "$18,000",
      sub: "4 weeks. The fee counts in full toward the Full build.",
      includes: ["Rules and baseline", "Reader, matching and checks", "A report of what it would flag"],
      excludes: ["Review queue and disputes"],
    },
    {
      name: "Full build",
      price: "$46,000",
      sub: "8 weeks. Everything on this page.",
      includes: ["Everything in Pilot", "Review queue and disputes", "Two-week live pilot", "Handover and support"],
      recommended: true,
    },
    {
      name: "Build and run",
      price: "$46,000",
      sub: "Full build, then $3,500 a month to keep it running.",
      includes: ["Everything in Full build", "Monitoring and next-day fixes", "New carriers and rules", "Monthly accuracy review"],
    },
  ],
  terms: "Three milestones on Upwork: 40% when the first invoices are checked, 30% when the pilot starts, 30% at go-live. Each is funded before work on it starts and released when you approve it. Model and hosting costs run in your accounts at cost, about $300 to $600 a month.",

  cases: ["multi-agent-workflows", "grounded-retrieval"],

  next: [
    { title: "Ask me anything", text: "Message me on Upwork with any questions, or we can walk through this demo together on an Upwork call." },
    { title: "Accept the offer", text: "Pick Pilot, Full build or Build and run, and I’ll set up the contract and its milestones to match." },
    { title: "Kickoff on January 12", text: "An hour with your AP lead and whoever runs the TMS. I’ll need read access to the TMS, the AP inbox and both portals by then." },
  ],
};
