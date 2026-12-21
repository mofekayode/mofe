#!/usr/bin/env node
/**
 * Renders a proposal to PDF with the Chrome already installed on this Mac. No packages needed.
 *
 *   node proposals/render.mjs proposals/<client>/proposal.html          # light
 *   node proposals/render.mjs proposals/<client>/proposal.html --dark   # dark
 *   node proposals/render.mjs <file> --direct         # the direct-client version, whatever the file says
 *   node proposals/render.mjs <file> --out "~/Desktop/Proposal.pdf"
 *
 * The PDF is named after the page's <title> and saved next to the HTML, unless --out is given.
 * It first checks that every page's content fits, and that an Upwork proposal shows no contact
 * details, and stops with the page numbers if either fails. Pass --force to render anyway.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const input = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--out");

if (!input) {
  console.error("Usage: node proposals/render.mjs <proposal.html> [--dark] [--out file.pdf] [--force]");
  process.exit(1);
}

const html = path.resolve(input);
if (!existsSync(html)) {
  console.error(`No file at ${html}`);
  process.exit(1);
}

const chrome = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
].find((p) => p && existsSync(p));
if (!chrome) {
  console.error("Couldn't find Chrome. Set CHROME to its executable path.");
  process.exit(1);
}

const dark = flag("--dark");
const channel = flag("--direct") ? "direct" : flag("--upwork") ? "upwork" : "";
const title = (readFileSync(html, "utf8").match(/<title>([^<]*)<\/title>/i)?.[1] || "Proposal").trim();
const expand = (p) => (p.startsWith("~/") ? path.join(homedir(), p.slice(2)) : p);
const suffix = [channel, dark && "dark"].filter(Boolean).join(", ");
const out = path.resolve(
  expand(opt("--out") || path.join(path.dirname(html), `${title.replace(/[/\\:]/g, "-")}${suffix ? ` (${suffix})` : ""}.pdf`)),
);
const hash = [dark && "dark", channel].filter(Boolean).join(",");
const url = pathToFileURL(html).href + (hash ? `#${hash}` : "");

const profile = mkdtempSync(path.join(tmpdir(), "proposal-chrome-"));
const run = (extra) =>
  spawnSync(
    chrome,
    [
      "--headless",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      `--user-data-dir=${profile}`,
      "--virtual-time-budget=4000",
      ...extra,
      url,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );

try {
  // 1. Fit check: proposal.js writes the pages that overflow to <html data-overflow>.
  const dom = run(["--dump-dom"]);
  if (dom.status !== 0) {
    console.error(dom.stderr || "Chrome failed to load the page.");
    process.exit(1);
  }
  const over = dom.stdout.match(/<html[^>]*\sdata-overflow="([^"]*)"/)?.[1];
  if (over === undefined) {
    console.error("The fit check didn't run. Is proposal.js linked at the end of <body>?");
    if (!flag("--force")) process.exit(1);
  } else if (over) {
    console.error(`Content doesn't fit on page ${over}. Shorten it or split the page, then render again (or pass --force).`);
    if (!flag("--force")) process.exit(2);
  }
  // Upwork proposals: proposal.js lists any contact details in <html data-contact>.
  const leaks = dom.stdout.match(/<html[^>]*\sdata-contact="([^"]*)"/)?.[1]
    ?.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  if (leaks) {
    console.error(
      "Not safe for Upwork: Upwork doesn't allow contact details before a contract starts.\n  " +
        leaks.split("; ").join("\n  ") +
        '\nRemove them, link to upwork.mofekayode.com instead, or set data-channel="direct" for a client off Upwork.',
    );
    if (!flag("--force")) process.exit(3);
  }

  // 2. Print. The page's own @page rule sets Letter size and zero margins.
  const pdf = run([`--print-to-pdf=${out}`, "--no-pdf-header-footer"]);
  if (pdf.status !== 0 || !existsSync(out)) {
    console.error(pdf.stderr || "Chrome didn't write the PDF.");
    process.exit(1);
  }
  const pages = (readFileSync(out, "latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`${out}\n${pages} pages, ${(statSync(out).size / 1024).toFixed(0)} KB`);
} finally {
  rmSync(profile, { recursive: true, force: true });
}
