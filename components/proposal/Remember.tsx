"use client";

import { useEffect } from "react";
import { rememberProposal } from "@/lib/proposals/actions";

/**
 * Rendered when a proposal was opened by a link carrying its code (?k=). Sets the cookie that
 * opens it next time without the code. The code stays in the address bar, so the client can
 * forward the link inside their company and it still opens.
 */
export function Remember({ slug, code }: { slug: string; code: string }) {
  useEffect(() => {
    rememberProposal(slug, code).catch(() => {});
  }, [slug, code]);
  return null;
}
