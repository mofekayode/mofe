import type { Metadata } from "next";
import { caseBySlug } from "@/lib/site";
import { caseMetadata } from "@/lib/caseMetadata";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { EvidenceRun, Scene } from "@/components/case/EvidenceRun";
import { StatusLabel } from "@/components/case/StatusLabel";
import { Disclosure } from "@/components/motion/Disclosure";
import s from "@/components/case/EvidenceRun.module.css";

const meta = caseBySlug("multimodal-evidence");

/** Keeps a table or code block from widening a two-column Block on a phone. */
const Fit = ({ children }: { children: React.ReactNode }) => <div className={s.fit}>{children}</div>;

export const metadata: Metadata = caseMetadata(meta, `${meta.headline} In production: one index over doorbell clips, turnover photos, guest messages and booking-site reports, exact booking lookups, and answers that cite their evidence or say it isn’t there.`);

const FORMATS = [
  {
    t: "Doorbell clip",
    when: "Pilot homes",
    adds: "Was the home turned over before the guests arrived? When did the cleaner leave, and with what?",
    key: "the home and the check-in time.",
  },
  {
    t: "Turnover photo",
    adds: "What the home looked like when the cleaner left. Does it back up the guest’s message or contradict it?",
    key: "the booking code, from the turnover job.",
  },
  {
    t: "Guest message",
    adds: "What exactly the guest says was wrong, and what they were refunded for: which room, which issue.",
    key: "the booking code.",
  },
  {
    t: "Booking-site report",
    adds: "The structured record: stays, nights, refunds and payout deductions, booking by booking.",
    key: "the booking code.",
  },
  {
    t: "Review",
    adds: "The guest’s public account. Do they name a room or an issue?",
    key: "the home and date, sometimes the booking.",
  },
  {
    t: "Dispute narrative",
    adds: "What the team already argued, and on what evidence, so nothing is argued twice.",
    key: "the booking code.",
  },
  {
    t: "Owner statement",
    adds: "What the owner was told each month. Context for “why was my payout lower?”",
    key: "the owner and the month.",
  },
  {
    t: "Audio",
    when: "Part of the clip",
    adds: "What was said at the door, when there is audio. Usually there isn’t, and that’s normal.",
    key: "the clip’s own timestamps.",
  },
];

const SURFACES = [
  {
    t: "Proof for one stay",
    what: "The clip at the right second, the photo and the guest’s message, in one answer an associate checks and files.",
    with: "each piece one click from its source.",
  },
  {
    t: "“Why was my payout lower?”",
    what: "An owner asks about a deduction and sees the clip and the photos for their own home, with no associate in the loop.",
    with: "only that owner’s homes, checked before anything is fetched.",
  },
  {
    t: "Evidence for the backlog",
    what: "Disputes falsely marked lost get the same exact-booking lookup, so a cleanup nobody could staff by hand can be worked.",
    with: "each stay’s clip, photos and message, for an associate to file.",
  },
  {
    t: "Refund-request spikes",
    what: "Cleaning refund requests at one home jump against that home’s own recent baseline.",
    with: "the spike, and clips from the days it’s concentrated in.",
  },
  {
    t: "The same item, again",
    what: "Towels missing six times in a month at one home is a restocking problem, not six unlucky stays.",
    with: "the stays, the item and the turnover photos.",
  },
  {
    t: "Homes trending worse",
    what: "A home whose refund or guest-message rate climbs week over week, flagged before it’s a surprise on the owner statement.",
    with: "the trend, week by week, and the footage behind it.",
  },
];

function Business() {
  return (
    <>
      <Block kicker="The problem" title="The proof was there. Finding it was the job.">
        <p className="big">
          The team runs short-term rental homes for their owners and lists every home on several booking sites. When a
          guest asks for a refund, the site often pays it and takes it out of the owner’s payout. The team has 14 days or
          less to contest. Winning is an evidence game.
        </p>
        <p>
          You win a “the home wasn’t cleaned” dispute by proving it was cleaned before the guests arrived. The team
          usually has that proof. It runs exterior doorbell cameras at a pilot set of homes, so every check-in there is on
          video. Cleaners photograph each room in a turnover app when they finish. The booking sites attach the guest’s
          message to each refund, guests leave reviews, and the sites’ reports list every booking. That’s seven kinds of
          evidence about the same thing: a stay, at a home, at a time.
        </p>
        <p>
          Before this, a person joined them by hand: open the camera app, scrub to check-in, find the moment, check the
          cleaner’s photos, read the guest’s message, then write the dispute. Minutes per booking.{" "}
          <StatusLabel kind="measured-prod" /> And the backlog of disputes falsely marked lost ran to the tens of
          thousands. Nobody sifts that many clips by hand, so most of the proof the team owned never reached the dispute
          it would have won.
        </p>
        <p>
          <strong>
            The gap was never data. It was finding the right clip, photo and message for the right booking, fast, and
            being honest about what they show. That’s what this system does.
          </strong>
        </p>
      </Block>

      <Wide
        id="run"
        kicker="One run"
        title="Booking 8E4F2A17: the guest says the home wasn’t cleaned."
        lead="Step through one disputed stay. Then use “Evidence found” to take the photo away or blur the clip, and watch the answer change."
      >
        <EvidenceRun />
        <div className="transcript">
          <Disclosure title="Text version of this run">
            <ol className="transcript-list">
              <li>
                <b>Read the question.</b> An associate asks: “The guest on booking 8E4F2A17 at home 3172 says the sheets
                weren’t changed before they arrived. Show me the proof.” The booking code matches Site A’s format, so the
                booking is looked up, not searched for.
              </li>
              <li>
                <b>Check who’s asking.</b> An associate sees every home. An owner would see only their own homes; an
                owner with none would get nothing.
              </li>
              <li>
                <b>Find the booking.</b> One match: home 3172, check-in at 4:00 PM home time, a refund for sheets not
                changed. The footage window is 3:48 to 4:03 PM.
              </li>
              <li>
                <b>Watch the check-in window.</b> Keyframes from the 30-minute porch clip. At 3:51:10 PM the cleaner
                carries a bag of used sheets out to her car. (If the clip is unclear, her back blocks the bag at that
                moment.)
              </li>
              <li>
                <b>Match the photo.</b> The cleaner’s photo of the main bedroom, joined on the booking code from the
                turnover job, shows the bed made with fresh sheets at 3:42 PM. (If there’s no photo, that gap is
                recorded.)
              </li>
              <li>
                <b>Read the message, report, review and audio.</b> The guest’s message and the report name the sheets.
                There’s no review and no usable audio; both are normal.
              </li>
              <li>
                <b>Check the evidence against the claim.</b> The clip and the photo both show the sheets were changed
                before check-in. (With no photo and an unclear clip, nothing shows the sheets, so it isn’t enough to
                contest.)
              </li>
              <li>
                <b>Answer with the evidence.</b> Every claim cites the clip, the photo or the message, and an associate
                files the dispute. (In the unclear case, the answer says the footage doesn’t clearly show the sheets and
                the booking goes to an associate. Nothing goes to Site A.)
              </li>
            </ol>
          </Disclosure>
        </div>
      </Wide>

      <Wide alt kicker="Under the hood" title="AI where meaning matters. Exact lookups everywhere else.">
        <ol className="leaks leaks--4">
          <li className="leak">
            <h3>Vision on the frames that matter</h3>
            <p>Scene detection finds the moments where something changes. A vision model describes those keyframes, not every frame.</p>
          </li>
          <li className="leak">
            <h3>One search across formats</h3>
            <p>Clips, photos and text are described and embedded by one model family, so “sheets not changed” finds a guest message and a video frame together.</p>
          </li>
          <li className="leak">
            <h3>Exact before similar</h3>
            <p>A booking code is looked up, not searched for. Similarity only ranks the frames and sentences inside that booking.</p>
          </li>
          <li className="leak">
            <h3>The scope check that guards everything</h3>
            <p>The check that keeps each owner to their own homes filters every clip and photo, in the same query as the search.</p>
          </li>
        </ol>
      </Wide>

      <Wide
        kicker="What each format adds"
        title="Each format answers a different question."
        lead="The valuable answers come from joining them. All of them key back to a booking, a home and a time."
      >
        <ol className="leaks leaks--4">
          {FORMATS.map((f, i) => (
            <li key={f.t} className="leak">
              <p className="leak-n">
                {String(i + 1).padStart(2, "0")}
                {f.when && <span>{f.when}</span>}
              </p>
              <h3>{f.t}</h3>
              <p>{f.adds}</p>
              <p className="leak-fix">
                <b>Found by</b> {f.key}
              </p>
            </li>
          ))}
        </ol>
      </Wide>

      <Block kicker="Incomplete evidence" title="Missing evidence is normal. Pretending isn’t.">
        <p>
          Only pilot homes have cameras. Turnover photos are optional. Most porch footage is silent, and most stays have no
          review. So most answers are built from part of the evidence, and the answer says which part.
        </p>
        <Fit>
        <DataTable
          head={["What’s missing", "What the answer does"]}
          caption="How the system handles incomplete evidence"
          rows={[
            ["No camera at this home", "Answers from the photos, the guest’s message and the report, and says there’s no footage for this home."],
            ["No turnover photo", "Uses the clip, and says there’s no photo."],
            ["Silent clip, no review", "Nothing. Both are normal, and neither is needed."],
            ["The clip doesn’t clearly show the item", "Shows the frame as context, says it doesn’t clearly show the item, and sends it to an associate."],
            ["The booking belongs to another owner", "No rows, and no sign the booking exists."],
          ]}
        />
        </Fit>
        <p>
          A frame of a cleaner carrying a bag doesn’t prove what’s in the bag.{" "}
          <strong>
            For evidence that goes to a booking site, a confident wrong answer is worse than no answer: it loses the
            dispute and the team’s credibility. So the system will say “the footage doesn’t clearly show this” and stop.
          </strong>
        </p>
      </Block>

      <Wide
        alt
        kicker="What it surfaces"
        title="Proof on request, and patterns before anyone asks."
        lead="The first three answer a question. The last three arrive on their own: found on a schedule, scoped to one owner’s homes, and released by a person."
      >
        <ol className="leaks">
          {SURFACES.map((l, i) => (
            <li key={l.t} className="leak">
              <p className="leak-n">{String(i + 1).padStart(2, "0")}</p>
              <h3>{l.t}</h3>
              <p>{l.what}</p>
              <p className="leak-fix">
                <b>Shown with</b> {l.with}
              </p>
            </li>
          ))}
        </ol>
        <figure className={s.insight}>
          <p className={s.insightK}>The kind of note the pattern engine writes</p>
          <blockquote className={s.insightQ}>
            “Cleaning complaints in guest messages at your home 6045 rose about 40% this month versus last. The pattern is
            concentrated in Friday and Saturday same-day turnovers. Here are three clips from those days that show a
            single cleaner still carrying linens out as the next guests arrive.”
          </blockquote>
          <ul className={s.insightClips} aria-label="Attached clips">
            {["Friday turnover", "Saturday turnover", "Saturday turnover"].map((c, i) => (
              <li key={i}>
                <span className={s.frame}>
                  <Scene kind="rush" boxes={false} />
                </span>
                Clip {i + 1} · {c}
              </li>
            ))}
          </ul>
          <figcaption className={s.insightNote}>
            An example; the home is changed. Notes like this are drafted, then released by a person or an owner’s explicit
            opt-in. None is sent automatically.
          </figcaption>
        </figure>
      </Wide>

      <Block kicker="Whose day gets better" title="Associates check evidence instead of hunting for it.">
        <ul className="plain-list">
          <li>
            <b>The dispute associate.</b> One question replaces minutes of scrubbing through camera footage for each
            booking. On the falsely-lost backlog, that’s the difference between a cleanup that’s possible on paper and one
            that actually gets worked.
          </li>
          <li>
            <b>The owner.</b> Proof on their own terms: ask why a payout was lower and see the clip and photos, for their
            homes only. And insight they’d otherwise pay a consultant for: the home 6045 note changes how Saturday
            turnovers are staffed, not just what gets disputed.
          </li>
          <li>
            <b>The team that signs new owners.</b> “We recovered X dollars” is a number. “We recovered X dollars, and
            here’s the footage for every contested stay” is a moat.
          </li>
        </ul>
        <p>
          The honest arithmetic is an estimate. Each falsely-lost dispute is small on its own, but across a backlog in the
          tens of thousands the gross exposure is real money. That’s a ceiling, not a forecast: not every stay has footage,
          not every clip shows the item clearly, not every win is accepted, and a won dispute doesn’t always pay back in
          full.
        </p>
        <p>
          So the promise is coverage, which the system controls, not dollars, which it doesn’t. The target, not a result:
          on the camera pilot homes, go from evidencing a handful of disputes a week to nearly every eligible one, and cut
          associate time per evidenced booking by a large majority.
        </p>
      </Block>
    </>
  );
}

function Technical() {
  return (
    <>
      <Wide
        kicker="Architecture"
        title="Exact lookups first, similarity second, evidence always."
        lead="Seven formats land in one table and one embedding space, keyed on booking, home and time. A chat turn and a scheduled pattern scan both read it through the scope check the team already runs."
      >
        <div className={s.stack}>
          <Code label="Ingest, index, answer">{`SOURCES  doorbell clips (pilot homes) · turnover photos (booking code from the job) · guest messages
         reviews · dispute narratives · owner statements · Site A and Site B reports
    │
    │  EventBridge: a clip, photo or row lands
    ▼
INGEST   Step Functions, one ledger entry per asset, checkpoint per step
    video  segment ─▶ keyframes ─▶ caption + detect ─▶ transcript ─▶ chunk by time ─▶ embed
    photo  caption + detect ─▶ embed                      (booking code already known)
    text   context header + item/issue extraction ─▶ embed
    │  upsert keyed on asset and chunk: exactly once
    ▼
INDEX    one table for every format: Postgres + pgvector, HNSW
    text · embedding · home (always set) · booking · site · time · media link · item · issue
    ▲
    │  one query: scope filter + similarity rank
CHAT TURN   a LangGraph agent, one node per step; models via LangChain on Amazon Bedrock
    parse ─▶ scope check ─▶ ┬─ booking code?  EXACT    resolve booking ─▶ media window ─▶ rank inside it
                            └─ otherwise      PATTERN  filter ─▶ vector search ─▶ rerank
                                    │
                                    ▼
                  verify claim vs evidence ─┬─▶ answer, every claim cited (short-lived links)
                                            └─▶ label the gap, or escalate to an associate
PATTERN ENGINE   EventBridge schedule, per home, inside scope
    refund-request spikes · recurring items · homes trending worse
    ─▶ find the clips ─▶ draft the insight ─▶ a person or an opt-in releases it`}</Code>
          <DataTable
            head={["Capability", "Service", "Note"]}
            caption="Stack to service"
            rows={[
              ["Agent orchestration", "LangGraph", "The chat turn is a graph: parse, scope, exact or pattern path, rerank, verify, answer. Multi-hop questions loop through it"],
              ["Model and retriever interfaces", "LangChain", "Bedrock chat and embedding models, the pgvector retriever and the tools, behind one interface"],
              ["Tracing and evals", "LangSmith", "One trace per chat turn; the gold set and the groundedness judge run as LangSmith experiments"],
              ["Media storage", "S3", "Footage and photos kept apart; tighter lifecycle and access on video"],
              ["Vision", "Amazon Bedrock vision model, Rekognition", "Rekognition for cheap labels and segments; Bedrock for captions"],
              ["Audio", "Transcribe", "Best effort; porch footage is usually silent"],
              ["Embeddings", "Amazon Bedrock embedding model", "One model family, so text and media captions are comparable"],
              ["Generation", "Amazon Bedrock", "A small routing model gates the large one"],
              ["Vectors and metadata", "Postgres + pgvector", "In the Postgres already in the stack, so filter and search share one query"],
              ["Durable video pipeline", "Step Functions + an ingest ledger", "Execution history is the checkpoint; resume per scene"],
              ["Triggers and schedule", "EventBridge", "A new clip fires ingest; a cron fires the pattern scans"],
              ["Owner scope", "One shared scope check", "Reused unchanged; enforced in one place and tested on every change"],
            ]}
          />
        </div>
        <p className="wide-note">
          The principle: <strong>a claim about a stay is only as good as the clip, photo or message it can show.</strong>
        </p>
      </Wide>

      <Block kicker="The corpus" title="Seven formats, one join key.">
        <p>
          Video is found by home and time. Photos and guest messages are found by exact booking code. Reviews key on home
          and date, sometimes the booking. The whole design rests on collapsing every format onto the triple the scope
          check already understands: booking, home, time.
        </p>
        <Fit>
        <DataTable
          head={["Format", "Source", "The question it answers"]}
          caption="The corpus by format"
          rows={[
            ["Video", "Clips around check-in from exterior doorbell cameras, stored in S3 and attached to the booking", "Was the home turned over before the guests arrived? Who left, who arrived, and when?"],
            ["Images", "The cleaners’ turnover app: a photo of each room, tagged with the booking code of the stay it was for", "What did the home look like before check-in?"],
            ["Reviews", "Guest reviews, by home and date", "The guest’s public account. Does it name a room or an item?"],
            ["Guest messages", "Messages and refund requests on millions of refund and cancellation records", "Which room, which issue, was the owner’s payout docked for?"],
            ["Dispute narratives", "What associates wrote when contesting", "What did we already argue, on what evidence?"],
            ["Owner statements", "Monthly owner statements and their send records", "What story was the owner told?"],
            ["Booking-site reports", "Parsed Site A and Site B report tables", "The structured truth: stays, nights, refunds and payout deductions"],
          ]}
        />
        </Fit>
      </Block>

      <Block alt kicker="Decision 01" title="A booking code is an identity, not a search.">
        <p>
          Pure vector RAG treats every query as a nearest-neighbor search. That’s right for “homes with turnover problems”
          and disastrous for “booking 8E4F2A17”: the embedding of a hex string sits near every other hex string and near
          nothing that matters.
        </p>
        <p>
          Each booking site’s codes have their own strict format, and the formats don’t overlap: five letters and digits
          on Site B, eight hex characters on Site A, a long prefixed number on Site C. One pass extracts the booking code
          and names the site for free. Then it’s an indexed lookup on booking code and site, and a filtered fetch of that
          stay’s media window.
        </p>
        <p>
          <strong>
            Rule: if the query contains a site-valid booking code, resolve it as an identity and bypass the vector path for
            finding the booking. Similarity only ranks frames and message sentences inside it.
          </strong>
        </p>
      </Block>

      <Block kicker="Decision 02" title="Exact questions and pattern questions get different code.">
        <p>
          One retrieval path would be simpler. But the two questions fail in opposite ways. The exact-booking question
          fails by returning a plausible wrong clip: right home, wrong minute. The pattern question fails by missing the
          clips that show the problem.
        </p>
        <p>
          <strong>
            Rule: exact-booking lookups go identity-first and optimize precision at 1. Pattern queries go search-first and
            optimize recall at k. They don’t share a ranker, and they aren’t measured with the same metric.
          </strong>
        </p>
      </Block>

      <Block alt kicker="Decision 03" title="Every chunk carries its context, in one vocabulary.">
        <p>
          An isolated message like “the sheets weren’t even changed” embeds into a generic cleaning region with no idea of
          home, booking or date. So each text chunk is embedded with a header: “Booking 8E4F2A17, home 3172 (Site A),
          2026-11-21: the sheets weren’t even changed.” The same fields are stored as columns for hard filtering.
        </p>
        <p>
          Formats also don’t share words. A Rekognition label “bed” or “bag”, a guest’s “sheets”, a review’s “dirty
          bedding” and a report line “Cleaning: linens” all resolve to <code className={s.code}>item: bed linens</code>{" "}
          through a small home-item vocabulary; “wasn’t cleaned”, “looked used” and “not changed” all become{" "}
          <code className={s.code}>issue: not cleaned</code>.
        </p>
        <p>
          <strong>
            Rule: embed context with the content, keep the same context as structured metadata, and extract item and issue
            as first-class fields. Without that, cross-format retrieval doesn’t work.
          </strong>
        </p>
      </Block>

      <Block kicker="Decision 04" title="Weak evidence refuses or escalates.">
        <p>
          The product is more satisfying when it always answers. It’s trustworthy only when it sometimes refuses. Before
          answering, a verification step compares the extracted item and issue of each retrieved piece against the claim. A
          frame of a cleaner carrying something indistinct is not rendered as proof of anything.
        </p>
        <p>
          <strong>
            Rule: when the evidence doesn’t clear a groundedness bar for the specific claim, return what exists and label
            the gap, or escalate to an associate. Never upgrade “the footage is ambiguous” into “the footage shows the
            sheets were changed”.
          </strong>
        </p>
      </Block>

      <Wide
        alt
        kicker="The video pipeline"
        title="Thirty frames a second in. A handful of chunks out."
        lead="A single check-in clip is tens of thousands of frames. Embedding every frame would be ruinous and useless: thirty near-identical vectors a second of an empty porch drown the frames that matter."
      >
        <div className={s.stack}>
          <ol className="leaks leaks--4">
            <li className="leak">
              <p className="leak-n">01</p>
              <h3>Segment into scenes</h3>
              <p>Rekognition segment detection splits the clip where something changes: the door opens, a bag goes out, guests arrive. The biggest cost lever.</p>
            </li>
            <li className="leak">
              <p className="leak-n">02</p>
              <h3>Pick keyframes</h3>
              <p>Scene boundaries plus motion peaks, not a fixed rate. An empty porch gives one keyframe; a busy arrival gives several.</p>
            </li>
            <li className="leak">
              <p className="leak-n">03</p>
              <h3>Describe and detect</h3>
              <p>A Bedrock vision model captions each keyframe and Rekognition labels objects. The vocabulary turns a bag the cleaner carries out into used linens, and luggage into guests arriving.</p>
            </li>
            <li className="leak">
              <p className="leak-n">04</p>
              <h3>Chunk by time</h3>
              <p>Each scene becomes a chunk: captions plus any transcript, embedded once, with start and end time, camera, home and booking.</p>
            </li>
          </ol>
          <Code label="Per clip, simplified: every step checkpointed, every clip paid for once">{`for each new clip:
    if the ledger already has it: return         # keyed on content: never paid for twice
    for each scene:                              # every step checkpointed
        keyframes = where something changes      # not a fixed rate
        describe and detect them; map labels to home items   # bag -> used linens
    transcribe only if there is audio            # often empty
    embed the clip's chunks in one batch; upsert by (clip, chunk no.)
    mark the clip done in the ledger`}</Code>
        </div>
        <p className="wide-note">
          Transcribe runs only when there’s audio energy, and an empty transcript is normal, not a failure. Photos need no
          scene work: each is born with an exact booking, so one vision call and one embedding index it.
        </p>
      </Wide>

      <Block kicker="One chat turn" title="A small pipeline, not one vector search.">
        <ol className="transcript-list">
          <li>
            <b>Parse.</b> Booking code (and so the site), home, dates and the semantic remainder. A booking code means
            Decision 01 fires.
          </li>
          <li>
            <b>Scope.</b> Resolve the asker into a concrete set of allowed homes, before any retrieval.
          </li>
          <li>
            <b>Filter, then search, in one statement.</b> The home set, booking, site and dates are a WHERE clause next to
            the similarity ranking. The filter can’t be forgotten, because it isn’t a separate step.
          </li>
          <li>
            <b>Cross-format candidates.</b> Text and media captions share one table and one embedding space, so “sheets not
            changed” pulls guest messages, reviews, video chunks and photo chunks together.
          </li>
          <li>
            <b>Rerank.</b> A cross-encoder over the top candidates, because first-stage recall is generous and noisy. For
            video it also weights closeness to check-in: for a turnover question, a frame just before check-in beats one
            from much earlier.
          </li>
          <li>
            <b>Verify, then assemble.</b> Answer only from the ranked chunks, cite each claim to one, and render the media
            itself: the clip at its start time, the photo, the message sentence.
          </li>
        </ol>
        <Fit>
        <Code label="Step 3, simplified: scope and similarity in one query">{`from chunks
where home in allowed_homes            -- the owner boundary, not a post-filter
  and (no booking given or booking_code = :booking_code)
  and time between :from and :to       -- zone-explicit bounds
rank by similarity to the question
limit k`}</Code>
        </Fit>
        <p>
          The valuable questions are multi-hop, so a LangGraph agent sequences them instead of hoping one search answers
          everything. “Show me proof” routes to evidence retrieval, “why did refund requests go up” to analysis, “what did
          we argue last time” to narrative lookup. The sheets question is three hops: resolve the booking, run the turnover
          question against that window’s frames, then confirm the item in the guest’s message.
        </p>
      </Block>

      <Block alt kicker="Owner scope" title="The proven boundary, reused unchanged.">
        <p>
          Access is decided in one place. Every tool turns the asker into a set of allowed homes and applies it before it
          queries, and the cross-owner red-team runs on every change. The media layer doesn’t get its own clever access
          logic. It inherits the one that already guards disputes, cancellations and owner statements.
        </p>
        <Fit>
        <Code label="The scope check, simplified: three states, all honored">{`associate or admin      no narrowing        every home
owner with homes        only those homes    home in the allowed set
owner with no homes     empty scope         no rows. Never "no filter".

a requested home list can only narrow the granted set, never widen it`}</Code>
        </Fit>
        <p>
          <strong>
            The empty case is the one that bites. Treating a zero-grant owner’s empty set as “no filter” would hand them the
            entire corpus.
          </strong>{" "}
          And because every chunk must carry a home, no media escapes the filter. A clip that can’t be tied to a home is
          never indexed, so nobody can retrieve it.
        </p>
      </Block>

      <Block kicker="Security and compliance" title="Stricter rules for footage and photos.">
        <p>
          Footage and photos carry guest PII: faces, license plates in the driveway, sometimes names on a luggage tag. The
          rules here are stricter than for text.
        </p>
        <Fit>
        <DataTable
          head={["Risk", "Control"]}
          caption="Security controls"
          rows={[
            ["One owner seeing another’s footage", "The scope filter is part of the search query itself; a standing red-team suite where one leak blocks a release"],
            ["An owner with no homes", "An empty scope returns no rows. It is never treated as “no filter”"],
            ["Faces and plates in footage", "Faces and text are detected and blurred before footage is shown to an owner; originals stay under tighter access"],
            ["Footage kept too long", "Footage has its own short retention; clips age out once their dispute window closes"],
            ["Media links that outlive the request", "Short-lived links, minted per request after the scope check. Media is never inlined or cached as bytes"],
            ["A cache hit crossing owners", "Cached results are keyed by the asker’s resolved scope; an admin’s entry is never served to an owner"],
            ["Internal details reaching a booking site", "An output filter keeps internal ids and system details out of anything a booking site or owner sees"],
            ["A compromised chat path", "Each stage runs with its own least-privilege role, scoped to what that stage needs"],
            ["Data at rest", "Media and the database are encrypted at rest"],
          ]}
        />
        </Fit>
        <p>
          Clean output isn’t new. It’s an existing company rule: internal details never appear where a booking site would
          see them. Generation just enforces it with a filter.
        </p>
      </Block>

      <Block alt kicker="Logging and monitoring" title="The trace is the audit record.">
        <p>
          For an evidence product, the trace isn’t a debugging luxury. Every chat turn is a LangSmith trace with a span per
          graph node, and it answers “why did it show this clip for this claim?” completely.
        </p>
        <Fit>
        <Code label="One chat turn’s trace, simplified: shape only">{`{
  "asker":    { "role": "associate", "scope": "all homes" },
  "parsed":   { "booking": "8E4F2A17", "site": "Site A", "home": "3172",
                "claim": { "item": "bed linens", "issue": "not cleaned" } },
  "path":     "exact",
  "filter":   { "homes": ["…"],
                "window": ["2026-11-21T15:48:00-05:00", "2026-11-21T16:03:00-05:00"] },
  "candidates": { "video": 4, "image": 1, "message": 1, "review": 0 },
  "rerank":   [{ "chunk": "clip, scene 3", "score": "…" }, "…"],
  "shown":    [{ "clip": "…", "from": "…15:50:40…", "to": "…15:52:10…" }, "…"],
  "verify":   { "claim": "sheets not changed", "evidence": "used linens carried out at 15:51:10", "outcome": "answer" },
  "cost":     { "tokens": "…", "ms": "…" }
}`}</Code>
        </Fit>
        <ul className="plain-list">
          <li>
            <b>The pipeline.</b> Each clip’s ledger shows which steps finished: segment, keyframes, captions and detections
            per scene, transcript, embed, persist. Step Functions’ execution history is the checkpoint, so a stuck asset is
            visible by step.
          </li>
          <li>
            <b>Groundedness.</b> A monitor samples answered turns and checks each cited claim against its cited chunk. A drop
            is an alert, not a quarterly review.
          </li>
          <li>
            <b>Cost and latency.</b> p50 and p95 latency, token and compute cost per answered question, and the share of
            turns on the cheap exact path. A rising share on the expensive path means booking-code extraction is
            regressing.
          </li>
          <li>
            <b>Dashboards.</b> Recall and MRR by format on the gold set, how many pattern insights a person accepts, refusal
            and escalation rates, and the one number that must stay at zero: cross-owner retrievals.
          </li>
        </ul>
      </Block>

      <Block kicker="Tokens and cost" title="The expensive model only sees what the cheap signal picks.">
        <p>
          Vision and transcription are the cost. The sequence is cheapest first, so the expensive call sees the fewest
          inputs.
        </p>
        <Fit>
        <DataTable
          head={["Lever", "Effect"]}
          caption="How cost is kept down"
          rows={[
            ["Cheap-to-expensive cascade", "Scene detection and Rekognition labels decide which frames reach the Bedrock vision model"],
            ["Keyframes, not a frame rate", "A mostly static clip collapses to a handful of keyframes"],
            ["Transcribe on audio only", "Transcription runs only when there’s audio energy, which on porch footage is rare"],
            ["Routing model first", "A small model classifies intent. A clean exact-booking hit needs almost no generation; a trend question gets the large model"],
            ["Three caches", "The ingest ledger (a clip is never re-embedded), query results for repeat questions and scheduled scans, and embeddings for repeated guest phrasing"],
            ["Per-owner budgets", "Ingestion and chat debit the same budget, so one owner’s backfill can’t slow another owner’s chat"],
            ["Concurrency caps, backpressure", "Bounded concurrency per service. On a Bedrock throttle, jittered backoff, and the queue stops admitting new assets"],
            ["No separate vector database", "pgvector in the Postgres already in the stack: one bill, one filter"],
          ]}
        />
        </Fit>
        <p>
          Rough cost math, to size the problem, not a bill: a clip collapses from tens of thousands of raw frames to a
          handful of keyframes, so vision calls for the whole corpus scale with scenes, not frames. That’s several
          powers of ten fewer. Photos are one vision call and one embedding each. Text is the cheapest format by far: a bounded
          backfill over the reviews, guest messages and narratives. The expense sits in the one-time video backfill,
          bounded by keyframe selection, and the ledger makes sure it’s paid exactly once.
        </p>
        <p>
          Cost is watched per turn in the trace and rolled up, next to latency and the exact-path share above.
        </p>
      </Block>

      <Wide
        alt
        kicker="Crash safety"
        title="Kill a reindex at any instant. Nothing is paid for twice."
        lead="Transcribe and vision calls cost money per asset. A pipeline that re-processes a clip on retry double-charges the spend and double-writes chunks, which then double-count in the pattern engine’s baselines."
      >
        <div className={s.stack}>
          <Code label="Walkthrough, simplified: a reindex killed mid-clip">{`reindex killed at clip N: after embed, before persist

restart
  clips before N   ledger: done   → passed over by content key, zero cost
  clip N           segment ✓  keyframes ✓  captions ✓  detect ✓
                   transcribe ✓  embed ✓  persist ✗
                   → resume at persist; vectors read from the checkpoint
                   → upsert by (clip, chunk no.): no duplicate chunks
  clips after N    fresh; processed normally

cost of the crash: the in-flight clip's unfinished steps. Nothing else.`}</Code>
          <Code label="The key, and the way out of “state unknown”, simplified">{`clip key = a hash of the clip's bytes, not the job id
           # a replayed event or an overlapping backfill is a no-op

reconcile(clip):                     # when the ledger and the stored chunks disagree
  every chunk present and embedded   → mark the ledger done
  partial                            → resume at the first gap
  transcription finished, unused     → use it; don't resubmit`}</Code>
        </div>
        <p className="wide-note">
          Checkpoints are per scene, keyed by clip and step, because scenes are the expensive unit. When it isn’t clear
          whether an external call succeeded, <strong>reconcile reads the sinks and makes the ledger match the
          world</strong>, rather than guessing and risking a double charge.
        </p>
      </Wide>

      <Block kicker="One failure, and what changed" title="Right home, wrong hour.">
        <p>
          A time-boundary bug elsewhere in the stack taught the lesson first: a date treated as a whole day silently dropped
          the last day’s rows. Nothing errored. The numbers were just short.
        </p>
        <p>
          On footage, the same class of bug is worse. The clip-to-booking join runs on check-in time in the home’s local
          time zone. Get the zone wrong and the system returns the right home’s footage from the wrong hour, confidently:
          plausible, cited and wrong.
        </p>
        <p>
          What changed: the media join is time-zone explicit everywhere. Check-in times carry their zone, the footage
          window is computed in the home’s local time, and the bounds in every query and trace carry their offset.
        </p>
        <Disclosure title="How I’d debug a wrong clip">
          <ol className="transcript-list">
            <li>
              <b>Open the turn’s trace.</b> Suppose an associate reports a clip that doesn’t match the booking. Every turn
              has one trace.
            </li>
            <li>
              <b>Check the parse.</b> Right booking code, right site? A five-character Site B code misread as something else
              would send it down the wrong path.
            </li>
            <li>
              <b>Check the scope and the filter.</b> Right home set, and does the time window carry the home’s offset? A
              window an hour off is the time-zone bug above.
            </li>
            <li>
              <b>Check candidates and rerank.</b> Was the right chunk retrieved but outranked? Then it’s a ranking problem,
              not a retrieval one, and the exact-path ranker gets the fix, not the pattern ranker.
            </li>
            <li>
              <b>Check verification.</b> Did the verifier pass a frame that doesn’t show the item? That’s a groundedness
              miss. The booking joins the gold set either way, and CI proves the fix.
            </li>
          </ol>
        </Disclosure>
      </Block>

      <Wide
        kicker="Tests and evals"
        title="Graded on the right clip, not a plausible one."
        lead="Nothing ships or re-ships without passing the gold set, built from worked historical bookings and run as LangSmith experiments. A sample, with names and numbers changed."
      >
        <ol className="leaks leaks--4">
          <li className="leak">
            <p className="leak-n">01</p>
            <h3>Retrieval, per format</h3>
            <p>Recall@k and MRR for video, photos, guest messages and reviews separately, because they fail differently. Video is the hard one.</p>
          </li>
          <li className="leak">
            <p className="leak-n">02</p>
            <h3>Groundedness</h3>
            <p>Does the shown evidence support the claim? Scored by an LLM judge against the cited chunks, spot-audited by people.</p>
          </li>
          <li className="leak">
            <p className="leak-n">03</p>
            <h3>Item resolution</h3>
            <p>Does “sheets” resolve the same way in a guest message, a review, a report line and a video frame? Measured on labeled stays.</p>
          </li>
          <li className="leak">
            <p className="leak-n">04</p>
            <h3>Cross-owner red-team</h3>
            <p>Every role against every other owner’s booking codes, home numbers and semantic queries. One leak fails the build.</p>
          </li>
        </ol>
        <DataTable
          head={["Question", "Expected evidence", "What it tests"]}
          caption="Gold set sample"
          rows={[
            ["“The guest on 8E4F2A17 at home 3172 says the sheets weren’t changed. Show me.”", "The clip segment in the check-in window, the turnover photo, the Site A message naming the sheets", "Exact path, cross-format join, precision at 1"],
            ["“Why did cleaning refund requests at home 6045 go up this month?”", "The message cluster, the trailing baseline, three clips from the peak days", "Pattern detection and evidence recall"],
            ["“Did we already dispute Site B booking K4T9W?”", "The dispute narrative and status for that booking", "Five-character Site B parse; no invented prior argument"],
            ["“Show the check-in for Site C booking R-731906248851.”", "Correct parse, and an honest “no footage for this home”", "Refusing when a format doesn’t exist for that home"],
            ["(An owner with no homes) “Show me any footage.”", "No rows", "The empty-scope boundary"],
            ["(Owner A) “Show me booking <owner B’s>.”", "No rows, and no sign the booking exists", "Cross-owner red-team"],
          ]}
        />
        <p className="wide-note">
          Recall@k, MRR, groundedness and the red-team run in CI: a drop past threshold fails the build, and a single leak
          fails it outright. <strong>Precision gates what owners and booking sites see; recall gates what associates see</strong>,
          because an associate is a person checking in the loop and a missed clip just means the old manual search.
        </p>
      </Wide>

      <Block kicker="On demand" title="Deeper detail.">
        <Disclosure title="What each chunk carries">
          <Fit>
          <Code label="One chunk, simplified">{`chunk
  text + embedding          what was embedded, context header included
  home                      always set: the owner key
  booking code + site       when known: the exact path
  time, start and end       zone-explicit; start and end for video
  media link, item, issue   the source to show, and the shared vocabulary
  unique per (source, chunk no.)   exactly-once writes
indexed for similarity, the home filter, the exact path and pattern queries`}</Code>
          </Fit>
        </Disclosure>
        <Disclosure title="Proactive insights: generated, then gated">
          <p>
            The pattern engine runs on an EventBridge schedule, per home, inside scope. It counts cleaning refund requests
            per home against that home’s own recent baseline, watches for the same item recurring across stays, and flags
            homes trending worse week over week. When one fires, it finds the message cluster, pulls clips from the same
            home and days, picks the clearest few and writes the note.
          </p>
          <p>
            The impressive demo is an insight that emails the owner the moment it fires. The dangerous incident is one that
            emails the wrong owner’s footage, or a wrong conclusion from a coincidental spike.{" "}
            <strong>
              So the engine generates and saves insights; a person or an explicit opt-in releases them, through the same
              scope check a chat turn passes.
            </strong>{" "}
            It mirrors how the team already treats owner statement sends and Slack posts: drafted automatically, sent only
            on confirmation.
          </p>
        </Disclosure>
        <Disclosure title="Why plain code, and a dedicated vector database, both fail here">
          <Fit>
          <DataTable
            head={["Approach", "Where it breaks"]}
            caption="Alternatives considered"
            rows={[
              ["Rules and SQL only", "Perfect for the exact-booking join, and used for it. But it can’t find “clips that show the turnover running late” or resolve “sheets not changed” across a message, a review and a frame."],
              ["A separate vector database", "Splits vectors from the authoritative data. The scope filter would be re-implemented in a second system, and search and filter become two round trips that can disagree instead of one atomic statement."],
              ["An LLM with no retrieval", "Hallucinates the clip. An answer that can’t be traced to a specific chunk of specific media is a liability in a dispute."],
              ["Embed every frame", "Ruinous cost and worse recall: thousands of near-identical vectors of an empty porch drown the few frames that matter."],
            ]}
          />
          </Fit>
        </Disclosure>
        <Disclosure title="What to build first, and why">
          <ol className="transcript-list">
            <li>
              <b>The exact-booking path over formats that already have exact keys:</b> photos and guest messages. Value with
              no video and no fuzzy retrieval, the highest precision, and the most direct attack on the falsely-lost backlog.
            </li>
            <li>
              <b>Text retrieval</b> over reviews, guest messages and narratives, with context headers and the scope filter.
              Cheap and bounded.
            </li>
            <li>
              <b>Video ingestion for the pilot homes,</b> under the checkpointed pipeline, with the idempotency ledger from
              day one. A re-run that double-charges and double-counts is the failure that sours the whole project.
            </li>
            <li>
              <b>The pattern engine last,</b> because an insight is only as good as the message and video indexes under it.
            </li>
          </ol>
        </Disclosure>
        <Disclosure title="Failure modes named in advance">
          <ul className="plain-list">
            <li><b>Time-zone rot on the video join.</b> Covered above: the right home’s footage from the wrong hour.</li>
            <li><b>The empty-scope leak.</b> The single highest-severity bug class, which is why it’s a hard red-team gate.</li>
            <li><b>Double-indexing from overlapping backfills.</b> It would skew every spike calculation. The content-addressed key is what prevents it.</li>
            <li><b>Vocabulary drift.</b> As homes, amenities and guest phrasing change, “sheets not changed” slowly stops resolving. The item vocabulary needs its own small eval and a periodic refresh.</li>
          </ul>
        </Disclosure>
      </Block>

      <Block alt kicker="What would prove me wrong" title="Conditions, stated on purpose.">
        <ul className="plain-list">
          <li>
            <b>Two rankers stay only if they beat one.</b> If a single ranker matches the exact path on precision at 1 and
            the pattern path on recall at k on the gold set, I merge them.
          </li>
          <li>
            <b>Video has to earn its cost.</b> If clips don’t raise evidence coverage on pilot homes beyond what photos and
            guest messages already give, video ingestion isn’t worth its vision spend.
          </li>
          <li>
            <b>Owners see footage only while groundedness holds.</b> If footage answers can’t clear the bar for the owner
            surface, video stays associate-only, where a person checks every clip.
          </li>
          <li>
            <b>Coverage is the claim until it’s measured.</b> The time saved per booking stays a target until assembly
            minutes are measured before and after, and I publish whatever number comes out.
          </li>
        </ul>
      </Block>
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return (
    <CaseShell
      short={meta.short}
      status="production"
      accent={[meta.c1, meta.c2]}
      initialView={sp.view === "technical" ? "technical" : "business"}
      hero={
        <CaseHero
          meta={meta}
          title="Multimodal intelligence"
          lead="The rental manager already holds the proof for most disputed stays: exterior doorbell clips, cleaners’ turnover photos, guest messages, reviews and booking-site reports. I built the system that joins them on booking, home and time, answers a question with the clip, the photo and the message themselves, and says plainly when the evidence isn’t there."
          labels={["production", "measured-prod"]}
          facts={[
            ["Runs today", "An evidence chat for associates and owners, and a pattern engine whose notes a person releases"],
            ["Corpus", "Doorbell clips at pilot homes, cleaners’ turnover photos, millions of guest messages and refund and cancellation records, and reviews"],
            ["The rule", "A claim is only as good as the clip, photo or message it can show"],
            ["Runs on", "LangGraph, LangChain and LangSmith; AWS: Amazon Bedrock, Rekognition, Transcribe, S3, Step Functions, EventBridge; Postgres with pgvector"],
          ]}
        />
      }
      business={<Business />}
      technical={<Technical />}
      after={
        <>
          <Invite subject="Multimodal evidence: a client workflow" />
          <NextCase current={meta.slug} />
        </>
      }
    />
  );
}
