import type { WalkthroughProposal } from "./types";

/**
 * SAMPLE. A walkthrough variant of the Halden Freight demo: one invoice review, opened straight on the
 * case. Halden Freight, HF-2048 and everything in the walkthrough are made up, and the page says so.
 */
export const haldenFreightWalkthrough: WalkthroughProposal = {
  kind: "walkthrough",
  slug: "halden-freight-walkthrough",
  code: "4M7UGP",
  date: "2026-12-21",
  expires: "2027-01-31",
  walkthrough: "freight-review",

  note: "A fictional example of the proposed workflow, not a previous client result. Nothing here is sent, approved, paid or posted.",

  workflow: {
    note: "Planned integrations, not built yet. This sample only demonstrates the review, and the recovery when the missing document arrives.",
    rows: [
      [
        "Receive",
        "n8n receives invoices and shipment documents from email and uploads, and routes exceptions like this one to a reviewer.",
        "The documents are fixed sample records in the page.",
      ],
      [
        "Read",
        "OCR and an LLM read each document’s fields into a typed record. Fields they can’t read clearly go to a person.",
        "No document is sent to OCR or an LLM. The fields come from the sample.",
      ],
      [
        "Check",
        "Python applies the agreed rate rules, such as free time, hourly detention and required evidence, in cents.",
        "The same rule runs in your browser on the sample records.",
      ],
      [
        "Update",
        "The shipment API receives a verified status update once a person approves.",
        "Nothing is sent, approved, paid or posted.",
      ],
    ],
  },
};
