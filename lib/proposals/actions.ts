"use server";

import { cookies } from "next/headers";
import { accessCookie, accessToken, codeMatches, isExpired, proposalBySlug } from "./index";

/**
 * Remembers an opened proposal on this browser, so its plain link opens it without the code next
 * time. Called once the page has been opened with a right code; does nothing for a wrong one.
 */
export async function rememberProposal(slug: string, code: string) {
  const p = proposalBySlug(slug);
  if (!p || isExpired(p) || !codeMatches(p, code)) return false;
  (await cookies()).set(accessCookie(p), accessToken(p), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(`${p.expires}T23:59:59`),
  });
  return true;
}
