import type { ComponentType } from "react";
import { InvoiceCheck } from "./InvoiceCheck";

/**
 * Every proposal demo, by the key a proposal names in `demo.component`. A new proposal that needs
 * its own demo adds a component here; the rest of the proposal page is shared.
 */
export const demos = {
  "invoice-check": InvoiceCheck,
} satisfies Record<string, ComponentType>;

export type DemoKey = keyof typeof demos;
