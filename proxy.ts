import { NextResponse, type NextRequest } from "next/server";

/**
 * Two sites from one app, told apart by hostname:
 *   upwork.mofekayode.com/x  ->  app/(upwork)/upwork/x   (no contact details; proposals live here)
 *   mofekayode.com/x         ->  app/(site)/x
 * The Upwork pages can't be opened on the main domain, and the Upwork site asks not to be indexed.
 * Locally, open http://upwork.localhost:3001 for the Upwork site.
 */
const UPWORK_HOST = /^upwork\./i;

export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const { pathname } = req.nextUrl;

  if (UPWORK_HOST.test(host)) {
    if (pathname === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
    }
    if (pathname === "/sitemap.xml") return new NextResponse("Not found", { status: 404 });
    const url = req.nextUrl.clone();
    url.pathname = `/upwork${pathname === "/" ? "" : pathname}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (pathname === "/upwork" || pathname.startsWith("/upwork/")) {
    return new NextResponse("Not found", { status: 404 });
  }
}

export const config = {
  // Everything except Next's own assets and the files in public/.
  matcher: ["/((?!_next/|__nextjs|icon\\.svg|favicon\\.ico|.*\\.(?:jpg|jpeg|png|webp|gif|svg|m4a|mp3|mp4|woff2?)$).*)"],
};
