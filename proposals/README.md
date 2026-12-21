# Proposals

Client proposals in the look of mofekayode.com, as US Letter PDFs.

Each proposal is one HTML file. Every `<section class="page">` is exactly one printed page, so what you see in the
browser is what the PDF will look like.

Every proposal links to a working demo at `upwork.mofekayode.com/<project>`: from a button on the cover, a card
inside, and the footer of every page. The links stay clickable in the PDF.

That web page is built from `lib/proposals/<project>.ts`, in one of two kinds. `kind: "demo"` is the Upwork
default: a two-sentence intro, the demo, how I'd build it, related work and one question, with no prices,
timelines or invented numbers. `kind: "full"` adds the problem, plan, prices and terms, for after discovery
(`lib/proposals/samples/halden-freight-full.ts`, served by the dev server only).

```
proposals/
  proposal.css         the design: tokens, page frame, every component
  proposal.js          header, footer, page numbers, cover sky, fit check, toolbar
  render.mjs           HTML → PDF with the Chrome on this Mac (no packages)
  template/            samples with a made-up client: one-page.html (the Upwork one-pager) and
                       proposal.html (the full 9-page proposal, using every component)
  <client>/            one folder per real proposal (git-ignored)
```

## Which one

- **`one-page.html`, for Upwork.** One page that earns the click: the headline, the demo button, one worked
  example, how I'd test it, who I am in a line, and one question. Keep its example identical to one invoice in
  the web demo, so the PDF and the demo tell the same story.
- **`proposal.html`, after discovery.** The full proposal: problem, plan, prices, terms and signature.

## Make one

```sh
cp -R proposals/template proposals/acme
# edit proposals/acme/proposal.html: <title>, the <body> settings, then the pages
open proposals/acme/proposal.html                 # check it in the browser
node proposals/render.mjs proposals/acme/proposal.html
```

## Settings on `<body>`

| Attribute | Example | What it does |
| --- | --- | --- |
| `data-channel` | `upwork` or `direct` | Which version this is (see below) |
| `data-demo` | `acme` | The proposal's page: `upwork.mofekayode.com/acme`, for both versions |
| `data-code` | `7Q2M4K` | Its access code, the same as in `lib/proposals/acme.ts`. Demo links open `…/acme?k=7Q2M4K#demo`, straight to the demo; the cover prints the code |
| `data-footer` | `Proposal for Acme · Confidential` | The footer line on every page |
| `data-site` | `https://…` | Optional. Overrides the site the channel uses |

Links follow these settings, so a proposal never hard-codes a URL:
`<a data-href="demo">` opens the demo, `<a data-href="/work/grounded-retrieval">` opens that page of the site, and
`<span data-url="demo"></span>` writes the address out for anyone reading a printed copy.

## Upwork or direct

Upwork doesn't allow contact details before a contract starts, and payment runs through Upwork milestones.

| | `upwork` | `direct` |
| --- | --- | --- |
| Links go to | `upwork.mofekayode.com` | `mofekayode.com` |
| Contact details | Not allowed: the render stops if it finds any | Allowed |
| Payment | Milestones funded in Upwork | Milestones invoiced |
| Close | Demo card; the contract is accepted in Upwork | Signature block |

Mark a block `data-only="upwork"` or `data-only="direct"` to show it in one version only. The template carries
both where they differ (next steps, the payment term, the last block); in a real proposal, delete the version
you're not sending. The browser toolbar switches between the two, and `render.mjs --direct` or `--upwork`
renders one regardless of the file.

In the Upwork version, any email address, phone number, LinkedIn or similar mention, or link outside Upwork and
`upwork.mofekayode.com` gets an orange outline on its page, and `render.mjs` refuses to make the PDF and lists
what it found. It errs on the side of flagging. The direct version links to `mofekayode.com/<project>`, so that
page has to exist there too, or set `data-site`.

The PDF is named after the `<title>` and saved next to the HTML. Add `--dark` for the dark version, or
`--out ~/Desktop/file.pdf` to save it somewhere else. In the browser, the toolbar switches light and dark, and
**Download PDF** opens the print dialog (Save as PDF; the layout already sets Letter size and no margins).

If a page's content doesn't fit, the page gets a red outline in the browser and `render.mjs` stops with the
page number. Shorten the copy or split the page. `--force` renders anyway.

## Pages

| Page | Notes |
| --- | --- |
| `section.page.cover.force-dark` | Always black. `.cover-sky` gets the stars and horizon grid; then `.cover-top`, `.cover-main` (eyebrow, title, sub), `.cover-meta` |
| `section.page[data-section]` | Every other page. `data-section` is the header's label. Content goes in `.page-body` |

`<body data-author="…" data-footer="…">` sets the header name and the footer line.

## Components

| Class | What it is |
| --- | --- |
| `.kicker` + `.title` | Section label in blue and the page headline |
| `.lede`, `.big`, `.note` | Large intro paragraph, a bold statement, small grey print |
| `.prose` | Spacing for a run of paragraphs |
| `.split` | Heading left, body right, like the case pages |
| `.cols` (`--cols`, `--gap`) | Plain equal columns |
| `.facts` (`--cols`), `.facts--sm` | Row of key figures with a label and a note |
| `.cards` (`--cols`) › `.card`, `.card--fill` | Hairline or filled cards; `.card-n` top line, `.card-foot` bottom line |
| `.steps` | Numbered flow with a rail; `.step-n` for the number |
| `.checks`, `.checks--no` | Checked and not-included lists; `.list` for plain bullets |
| `.table-wrap` › `.table` | Data table; `.num` / `.r` right-align, `tfoot` for totals |
| `.gantt` (`--weeks`) | Timeline. Bars: `.gantt-bar` with `--from`, `--len`; `--soft`, `--accent`. Checkpoints: `.gantt-ms` with `--at` (called checkpoints because on Upwork a milestone is a payment) |
| `.options` › `.option`, `.is-rec` | Pricing choices; `.price`, `.option-sub`, `.label` for "Recommended" |
| `.callout` | Grey panel with a big figure and a sentence |
| `a.demo` | Card that opens the demo: `.kicker`, `h3`, `p`, and `.demo-btn` with the address |
| `.cover-cta`, `.cover-url` | The cover's demo button and its address |
| `.profile`, `.work` | Photo with name; list of related work with links |
| `.terms` | Two-column small print |
| `.sign` › `.sign-party` | Acceptance block with signature, name and date lines |
| `.push` | Pins a block to the bottom of the page |
| `.mt-1`…`.mt-4`, `.mb` | Spacing |
