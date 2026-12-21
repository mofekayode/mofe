/*
 * Proposal runtime. Adds what every page shares so the HTML only holds content:
 *   - the running header (brand, section name) and footer (line, demo link, page number)
 *   - links: data-href="demo" points at the proposal's demo, data-href="/work/..." at a page of the site,
 *     and data-url="demo" (or a path) writes the link out as text, for readers of a printed copy
 *   - the channel: <body data-channel="upwork"> or "direct". Blocks marked data-only="upwork" or
 *     data-only="direct" show only in that version, and the site switches between
 *     upwork.mofekayode.com and mofekayode.com
 *   - the cover's star field and horizon grid, drawn as vectors so they stay sharp in the PDF
 *   - two checks that render.mjs reads before it makes a PDF: every page's content fits, and an
 *     Upwork proposal shows no contact details (email, phone, outside links, the main site)
 *   - the screen toolbar: Upwork or direct, light or dark, and Download PDF
 *
 * Settings on a .page: data-section (the header's right side), data-foot="none" (no footer).
 * Settings on <body>: data-author, data-footer, data-channel, data-demo (the proposal's path on
 * upwork.mofekayode.com, e.g. "halden-freight"), data-code (its access code, from lib/proposals; demo
 * links carry it so they open the proposal straight away), data-site (optional; overrides the site
 * for the channel).
 * URL flags, comma separated: #dark, #upwork, #direct.
 */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const { author = "Mofe Kayode", footer = "" } = body.dataset;
  const pages = [...document.querySelectorAll(".page")];
  const pad = (n) => String(n).padStart(2, "0");

  const SITES = { upwork: "https://upwork.mofekayode.com", direct: "https://mofekayode.com" };
  // Where an Upwork proposal may link: Upwork itself and the contact-free copy of the site.
  const UPWORK_HOSTS = [/^upwork\.mofekayode\.com$/i, /(^|\.)upwork\.com$/i];

  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    for (const k of kids) n.append(k);
    return n;
  };

  const flags = new Set(location.hash.slice(1).split(",").filter(Boolean));
  if (flags.has("dark")) root.dataset.theme = "dark";
  if (flags.has("upwork")) body.dataset.channel = "upwork";
  if (flags.has("direct")) body.dataset.channel = "direct";

  const channel = () => (body.dataset.channel === "upwork" ? "upwork" : "direct");
  const site = () => (body.dataset.site || SITES[channel()]).replace(/\/+$/, "");
  // Proposal pages live on upwork.mofekayode.com whichever version is sent; the main site has none.
  const demoPage = () => `${SITES.upwork}/${(body.dataset.demo || "").replace(/^\/+/, "")}`.replace(/\/$/, "");
  const code = () => (body.dataset.code || "").trim();
  const urlFor = (ref) => {
    if (ref === "demo") {
      if (!body.dataset.demo) return site();
      // ?k= opens the proposal without the code page, and #demo lands on the demo itself.
      return `${demoPage()}${code() ? `?k=${encodeURIComponent(code())}` : ""}#demo`;
    }
    return ref.startsWith("/") ? site() + ref : ref;
  };
  // Links written out as text stay short: the address alone. The cover adds the code beside it.
  const shown = (url) => url.replace(/[?#].*$/, "").replace(/^https?:\/\//, "").replace(/\/$/, "");

  /* ---------- Header and footer ---------- */
  pages.forEach((page, i) => {
    if (page.classList.contains("cover")) return;
    page.prepend(
      el("header", "page-head",
        el("span", "brand", el("span", "mark", author.trim()[0] || "M"), author),
        el("span", "", page.dataset.section || "")),
    );
    if (page.dataset.foot === "none") return; // e.g. a one-pager: no footer line or page number
    const right = el("span", "foot-right");
    if (body.dataset.demo) {
      const a = el("a", "");
      a.dataset.href = "demo";
      a.dataset.url = "demo";
      right.append(a);
    }
    right.append(el("span", "page-num", `${pad(i + 1)} / ${pad(pages.length)}`));
    page.append(el("footer", "page-foot", el("span", "", footer), right));
  });

  /* ---------- Links ---------- */
  const resolve = () => {
    for (const n of document.querySelectorAll("[data-href]")) n.setAttribute("href", urlFor(n.dataset.href));
    for (const n of document.querySelectorAll("[data-url]")) n.textContent = shown(urlFor(n.dataset.url));
    for (const n of document.querySelectorAll("[data-code]:not(body)")) {
      n.textContent = code() ? `${n.dataset.code || "Access code"} ${code()}` : "";
      n.hidden = !code();
    }
  };

  /* ---------- Cover sky ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (attrs, ...kids) => {
    const n = document.createElementNS(NS, attrs.tag || "svg");
    for (const [k, v] of Object.entries(attrs)) if (k !== "tag") n.setAttribute(k, v);
    for (const k of kids) n.append(k);
    return n;
  };
  // Seeded, so the same proposal always draws the same sky.
  const rand = ((seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  })(20261220);

  for (const sky of document.querySelectorAll(".cover-sky")) {
    const W = 816, H = 1056;

    const stars = svg({ class: "cover-stars", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none" });
    for (let i = 0; i < 190; i++) {
      const x = rand() * W, y = rand() * H * 0.78;
      const z = rand();
      const fade = 1 - Math.max(0, (y - H * 0.45) / (H * 0.33)); // thin out toward the horizon
      stars.append(svg({
        tag: "circle", cx: x.toFixed(1), cy: y.toFixed(1),
        r: (0.35 + z * 0.95).toFixed(2),
        fill: "#fff", "fill-opacity": ((0.12 + z * 0.7) * fade).toFixed(3),
      }));
    }

    // Horizon: a ground grid in perspective, fading out toward the vanishing point.
    const h = Math.round(H * 0.44), cx = W / 2, vy = -150;
    const grid = svg({ class: "cover-horizon", viewBox: `0 0 ${W} ${h}`, preserveAspectRatio: "none" },
      svg({ tag: "defs" },
        svg({ tag: "linearGradient", id: "hz-fade", gradientUnits: "userSpaceOnUse", x1: 0, y1: h, x2: 0, y2: 0 },
          svg({ tag: "stop", offset: "0", "stop-color": "#fff", "stop-opacity": ".26" }),
          svg({ tag: "stop", offset: ".45", "stop-color": "#fff", "stop-opacity": ".12" }),
          svg({ tag: "stop", offset: "1", "stop-color": "#fff", "stop-opacity": "0" }))));
    const lines = svg({ tag: "g", stroke: "url(#hz-fade)", "stroke-width": "1", fill: "none" });
    const S = 78, t = h / (h - vy);
    for (let k = -18; k <= 18; k++) {
      const xb = cx + k * S, x0 = xb + (cx - xb) * t;
      lines.append(svg({ tag: "line", x1: xb.toFixed(1), y1: h, x2: x0.toFixed(1), y2: 0 }));
    }
    for (let k = 0; k < 40; k++) {
      const y = vy + (h - vy) / (1 + k * 0.34);
      if (y < 2) break;
      lines.append(svg({ tag: "line", x1: 0, y1: y.toFixed(1), x2: W, y2: y.toFixed(1) }));
    }
    grid.append(lines);
    sky.append(stars, grid);
  }

  /* ---------- Checks ---------- */
  const fit = () => {
    const over = [];
    pages.forEach((page, i) => {
      const inner = page.querySelector(".page-body") || page;
      const fits = inner.scrollHeight <= inner.clientHeight + 1 && page.scrollHeight <= page.clientHeight + 1;
      page.classList.toggle("is-overflow", !fits);
      if (!fits) over.push(i + 1);
    });
    return over;
  };

  // Upwork doesn't allow contact details before a contract starts. This errs on the side of flagging.
  const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  const PHONE = /(?:\+\d{1,3}[ .-]?)?\(?\b\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/g;
  const DOMAIN = /\b(?:https?:\/\/)?((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|net|org|io|co|ai|dev|app|me|so|xyz|us|ca|uk|page|link|site|tech|info|biz))\b/gi;
  const PLATFORMS = /\b(linkedin|whatsapp|telegram|skype|calendly|discord|instagram|twitter)\b/gi;
  const allowed = (host) => UPWORK_HOSTS.some((r) => r.test(host));

  const contact = () => {
    const found = [];
    pages.forEach((page, i) => {
      const hits = new Set();
      if (channel() === "upwork") {
        let text = page.innerText;
        for (const m of text.matchAll(EMAIL)) hits.add(m[0]);
        text = text.replace(EMAIL, " "); // so an address isn't reported again as a domain
        for (const m of text.matchAll(PHONE)) hits.add(m[0]);
        for (const m of text.matchAll(DOMAIN)) if (!allowed(m[1])) hits.add(m[0]);
        for (const m of text.matchAll(PLATFORMS)) hits.add(m[0]);
        for (const a of page.querySelectorAll("a[href]")) {
          if (a.checkVisibility && !a.checkVisibility()) continue;
          let u;
          try { u = new URL(a.href); } catch { continue; }
          if (u.protocol === "mailto:" || u.protocol === "tel:") hits.add(a.href);
          else if (/^https?:$/.test(u.protocol) && !allowed(u.hostname)) hits.add(u.hostname + u.pathname);
        }
      }
      page.classList.toggle("is-contact", hits.size > 0);
      for (const h of hits) found.push(`page ${i + 1}: ${h}`);
    });
    return found;
  };

  /* ---------- Toolbar (screen only) ---------- */
  const status = el("span", "status");
  const seg = (options, get, set) => {
    const wrap = el("span", "seg");
    const btns = options.map(([value, label]) => {
      const b = el("button", "", label);
      b.type = "button";
      b.addEventListener("click", () => { set(value); run(); });
      wrap.append(b);
      return [value, b];
    });
    wrap.sync = () => btns.forEach(([v, b]) => b.classList.toggle("is-on", get() === v));
    return wrap;
  };
  const channelSeg = seg([["upwork", "Upwork"], ["direct", "Direct"]], channel, (v) => (body.dataset.channel = v));
  const themeSeg = seg([["light", "Light"], ["dark", "Dark"]],
    () => (root.dataset.theme === "dark" ? "dark" : "light"), (v) => (root.dataset.theme = v));
  const printBtn = el("button", "primary", "Download PDF");
  printBtn.type = "button";
  printBtn.addEventListener("click", () => window.print()); // the PDF is named after <title>
  document.body.append(el("div", "toolbar", status, channelSeg, themeSeg, printBtn));

  function run() {
    resolve();
    const over = fit();
    const leaks = contact();
    root.dataset.overflow = over.join(",");
    root.dataset.contact = leaks.join("; ");
    const notes = [];
    if (over.length) notes.push(`${over.length === 1 ? "Page" : "Pages"} ${over.join(", ")} ${over.length === 1 ? "doesn’t" : "don’t"} fit`);
    if (leaks.length) notes.push(`Contact details on ${[...new Set(leaks.map((l) => l.split(":")[0]))].join(", ")}`);
    status.textContent = notes.join(" · ");
    status.title = leaks.join("\n");
    channelSeg.sync();
    themeSeg.sync();
  }

  run();
  document.fonts?.ready.then(run);
  window.addEventListener("load", run);
})();
