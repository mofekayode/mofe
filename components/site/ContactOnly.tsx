"use client";

import type { ReactNode } from "react";
import { useSite } from "./Providers";

/** Renders its children on mofekayode.com only. Upwork doesn't allow contact details before a contract starts. */
export function ContactOnly({ children }: { children: ReactNode }) {
  const { mode } = useSite();
  return mode === "upwork" ? null : <>{children}</>;
}
