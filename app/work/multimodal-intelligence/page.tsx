import type { Metadata } from "next";
import { caseBySlug } from "@/lib/site";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { MultimodalRun, Scene } from "@/components/case/MultimodalRun";
import { StatusLabel } from "@/components/case/StatusLabel";
import { Disclosure } from "@/components/motion/Disclosure";
import s from "@/components/case/MultimodalRun.module.css";

const meta = caseBySlug("multimodal-intelligence");

/** Keeps a table or code block from widening a two-column Block on a phone. */
const Fit = ({ children }: { children: React.ReactNode }) => <div className={s.fit}>{children}</div>;

export const metadata: Metadata = {
  title: meta.card,
  description: `${meta.headline} In production at PrepProof: one index over camera clips, photos, complaints and reports, exact-order lookups, and answers that cite their evidence or say it isn’t there.`,
  alternates: { canonical: `/work/${meta.slug}` },
};

const FORMATS = [
  {
    t: "Camera clip",
    when: "Pilot stores",
    adds: "Did the complete order leave the store? When was it handed off, and to whom?",
    key: "the store and the pickup time.",
  },
  {
    t: "Capture photo",
    adds: "What the order looked like at handoff. Does it back up the complaint or contradict it?",
    key: "the order number, read off the photo.",
  },
  {
    t: "Complaint",
    adds: "What exactly the store was charged for: which item, which issue.",
    key: "the order number.",
  },
  {
    t: "Platform report",
    adds: "The structured record: volume, items, wait times and error charges, order by order.",
    key: "the order number.",
  },
  {
    t: "Review",
    adds: "The customer’s own words. Do they name an item or an issue?",
    key: "the store and date, sometimes the order.",
  },
  {
    t: "Dispute narrative",
    adds: "What PrepProof already argued, and on what evidence, so nothing is argued twice.",
    key: "the order number.",
  },
  {
    t: "Recap email",
    adds: "What the client was told each month. Context for “why was I charged this?”",
    key: "the client and the month.",
  },
  {
    t: "Audio",
    when: "Part of the clip",
    adds: "What was said at the counter, when there is audio. Usually there isn’t, and that’s normal.",
    key: "the clip’s own timestamps.",
  },
];

const SURFACES = [
  {
    t: "Proof for one order",
    what: "The clip at the right second, the photo and the complaint, in one answer an associate checks and files.",
    with: "each piece one click from its source.",
  },
  {
    t: "“Why was I charged?”",
    what: "A client asks about a charge and sees the clip and the photo for their own store, with no associate in the loop.",
    with: "only that client’s stores, checked before anything is fetched.",
  },
  {
    t: "Evidence for the backlog",
    what: "Disputes falsely marked lost get the same exact-order lookup, so a cleanup nobody could staff by hand can be worked.",
    with: "each order’s clip, photo and complaint, for an associate to file.",
  },
  {
    t: "Complaint spikes",
    what: "Missing-item complaints at one store jump against that store’s own recent baseline.",
    with: "the spike, and clips from the hours it’s concentrated in.",
  },
  {
    t: "The same item, again",
    what: "Fries missing fourteen times in a month at one store is a bagging problem, not fourteen unlucky orders.",
    with: "the orders, the item and the clips.",
  },
  {
    t: "Stores trending worse",
    what: "A store whose error or complaint rate climbs week over week, flagged before it’s a month-end surprise.",
    with: "the trend, week by week, and the footage behind it.",
  },
];

function Business() {
  return (
    <>
      <Block kicker="The problem" title="The proof was there. Finding it was the job.">
        <p className="big">
          PrepProof recovers money restaurants lose on DoorDash, Uber Eats and Grubhub. The app refunds a customer, charges
          the restaurant, and the restaurant has 14 days or less to contest. Winning is an evidence game.
        </p>
        <p>
          You win a missing-fries dispute by proving the fries went in the bag. PrepProof usually has that proof. It runs
          its own cameras at a pilot set of stores, so every pickup there is on video. Staff and customers photograph
          orders through a QR capture flow. The apps attach complaints to refunds, customers leave reviews, and the apps’
          reports list every order. That’s seven kinds of evidence about the same thing: an order, at a store, at a time.
        </p>
        <p>
          Before this, a person joined them by hand: open the footage portal, scrub to the pickup, find the moment, check
          the photo, read the complaint, then write the dispute. Minutes per order, against a backlog in the tens of
          thousands. <StatusLabel kind="measured-prod" /> About 40,000 DoorDash disputes were falsely marked lost across
          two months. Nobody sifts that many clips by hand, so most of the proof PrepProof owned never reached the dispute
          it would have won.
        </p>
        <p>
          <strong>
            The gap was never data. It was finding the right clip, photo and complaint for the right order, fast, and being
            honest about what they show. That’s what this system does.
          </strong>
        </p>
      </Block>

      <Wide
        id="run"
        kicker="One run"
        title="Order 8E4F2A17: the customer says the fries were missing."
        lead="Step through one disputed order. Then use “Evidence found” to take the photo away or blur the clip, and watch the answer change."
      >
        <MultimodalRun />
        <div className="transcript">
          <Disclosure title="Text version of this run">
            <ol className="transcript-list">
              <li>
                <b>Read the question.</b> An associate asks: “The customer says the fries were missing on order 8E4F2A17
                at Lakeside. Show me the proof.” The order number matches DoorDash’s format, so the order is looked up,
                not searched for.
              </li>
              <li>
                <b>Check who’s asking.</b> An associate sees every store. A client would see only their own stores; a
                client with none would get nothing.
              </li>
              <li>
                <b>Find the order.</b> One match: Lakeside, picked up at 6:43 PM store time, charged for Large Fries
                reported missing. The footage window is 6:37 to 6:44 PM.
              </li>
              <li>
                <b>Watch the pickup window.</b> Keyframes from the 15-minute clip. At 6:42:10 PM a fries carton goes into
                the bag. (If the clip is unclear, the worker’s back blocks the bag at that moment.)
              </li>
              <li>
                <b>Match the photo.</b> The store’s photo at handoff, joined on the order number read off the receipt,
                shows the fries carton at the top of the bag. (If there’s no photo, that gap is recorded.)
              </li>
              <li>
                <b>Read the complaint, report, review and audio.</b> The complaint and report name Large Fries. There’s no
                review and no usable audio; both are normal.
              </li>
              <li>
                <b>Check the evidence against the claim.</b> The clip and the photo both show fries going out. (With no
                photo and an unclear clip, nothing shows the fries, so it isn’t enough to contest.)
              </li>
              <li>
                <b>Answer with the evidence.</b> Every claim cites the clip, the photo or the complaint, and an associate
                files the dispute. (In the unclear case, the answer says the footage doesn’t clearly show fries and the
                order goes to an associate. Nothing goes to DoorDash.)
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
            <p>Clips, photos and text are described and embedded by one model family, so “missing fries” finds a complaint and a video frame together.</p>
          </li>
          <li className="leak">
            <h3>Exact before similar</h3>
            <p>An order number is looked up, not searched for. Similarity only ranks the frames and sentences inside that order.</p>
          </li>
          <li className="leak">
            <h3>The scope check that guards everything</h3>
            <p>The check that keeps each client to their own stores filters every clip and photo, in the same query as the search.</p>
          </li>
        </ol>
      </Wide>

      <Wide
        kicker="What each format adds"
        title="Each format answers a different question."
        lead="The valuable answers come from joining them. All of them key back to an order, a store and a time."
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
          Only pilot stores have cameras. Capture photos are optional. Most pickup footage is silent, and most orders have
          no review. So most answers are built from part of the evidence, and the answer says which part.
        </p>
        <Fit>
        <DataTable
          head={["What’s missing", "What the answer does"]}
          caption="How the system handles incomplete evidence"
          rows={[
            ["No camera at this store", "Answers from the photo, complaint and report, and says there’s no footage for this store."],
            ["No capture photo", "Uses the clip, and says there’s no photo."],
            ["Silent clip, no review", "Nothing. Both are normal, and neither is needed."],
            ["The clip doesn’t clearly show the item", "Shows the frame as context, says it doesn’t clearly show the item, and sends it to an associate."],
            ["The order belongs to another client", "No rows, and no sign the order exists."],
          ]}
        />
        </Fit>
        <p>
          A frame of a bag on a counter doesn’t prove what’s in the bag.{" "}
          <strong>
            For evidence that goes to a platform, a confident wrong answer is worse than no answer: it loses the dispute
            and the restaurant’s credibility. So the system will say “the footage doesn’t clearly show this” and stop.
          </strong>
        </p>
      </Block>

      <Wide
        alt
        kicker="What it surfaces"
        title="Proof on request, and patterns before anyone asks."
        lead="The first three answer a question. The last three arrive on their own: found on a schedule, scoped to one client’s stores, and released by a person."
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
            “Missing-item complaints at your Harbor Point store rose about 40% this month versus last. The pattern is
            concentrated in the Friday and Saturday dinner window. Here are three clips from that window that show the
            bagging station with a single person working it during peak.”
          </blockquote>
          <ul className={s.insightClips} aria-label="Attached clips">
            {["Friday dinner", "Saturday dinner", "Saturday dinner"].map((c, i) => (
              <li key={i}>
                <span className={s.frame}>
                  <Scene kind="rush" boxes={false} />
                </span>
                Clip {i + 1} · {c}
              </li>
            ))}
          </ul>
          <figcaption className={s.insightNote}>
            An example; the store is changed. Notes like this are drafted, then released by a person or a client’s explicit
            opt-in. None is sent automatically.
          </figcaption>
        </figure>
      </Wide>

      <Block kicker="Whose day gets better" title="Associates check evidence instead of hunting for it.">
        <ul className="plain-list">
          <li>
            <b>The dispute associate.</b> One question replaces minutes of scrubbing through a footage portal for each
            order. On the falsely-lost backlog, that’s the difference between a cleanup that’s possible on paper and one
            that actually gets worked.
          </li>
          <li>
            <b>The restaurant client.</b> Proof on their own terms: ask why they were charged and see the clip and photo,
            for their stores only. And insight they’d otherwise pay a consultant for: the Harbor Point note changes
            staffing, not just billing.
          </li>
          <li>
            <b>PrepProof’s sales.</b> “We recovered X dollars” is a number. “We recovered X dollars, and here’s the footage
            for every contested order” is a moat.
          </li>
        </ul>
        <p>
          The honest arithmetic is an estimate. If about 40,000 falsely-lost disputes average $3 to $6 each (the camera
          pilot saw a few dollars per order, up to about $15), the gross exposure in that one backlog is roughly $120,000 to
          $240,000. That’s a ceiling, not a forecast: not every order has footage, not every clip shows the item clearly,
          not every win is accepted, and DoorDash pays about 93% of subtotal on won cancellations.
        </p>
        <p>
          So the promise is coverage, which the system controls, not dollars, which it doesn’t. The target, not a result:
          on camera pilot stores, go from a handful of evidenced disputes per store per week to nearly every eligible one,
          and cut associate time per evidenced order by a large majority.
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
        lead="Seven formats land in one table and one embedding space, keyed on order, store and time. A chat turn and a scheduled pattern scan both read it through the scope check PrepProof already runs."
      >
        <div className={s.stack}>
          <Code label="Ingest, index, answer">{`SOURCES  camera clips (pilot stores) · capture photos (order no. OCR'd) · complaints
         reviews · dispute narratives · recap emails · DoorDash and Uber Eats reports
    │
    │  EventBridge: a clip, photo or row lands
    ▼
INGEST   Step Functions, one ledger entry per asset, checkpoint per step
    video  segment ─▶ keyframes ─▶ caption + detect ─▶ transcript ─▶ chunk by time ─▶ embed
    photo  caption + detect ─▶ embed                      (order number already known)
    text   context header + item/issue extraction ─▶ embed
    │  upsert on (asset_key, chunk_ordinal): exactly once
    ▼
v2.media_chunks   Postgres + pgvector, HNSW
    text · embedding · location_id NOT NULL · order · platform · event_ts · s3_key · item · issue
    ▲
    │  one SQL statement: scope predicate + similarity order
CHAT TURN   a LangGraph agent, one node per step; models via LangChain on Amazon Bedrock
    parse ─▶ resolveScope() ─▶ ┬─ order number?  EXACT    resolve order ─▶ media window ─▶ rank inside it
                               └─ otherwise      PATTERN  filter ─▶ vector search ─▶ rerank
                                       │
                                       ▼
                     verify claim vs evidence ─┬─▶ answer, every claim cited (presigned URLs)
                                               └─▶ label the gap, or escalate to an associate
PATTERN ENGINE   EventBridge schedule, per store, inside scope
    complaint spikes · recurring items · stores trending worse
    ─▶ find the clips ─▶ draft the insight ─▶ a person or an opt-in releases it`}</Code>
          <DataTable
            head={["Capability", "Service", "Note"]}
            caption="Stack to service"
            rows={[
              ["Agent orchestration", "LangGraph", "The chat turn is a graph: parse, scope, exact or pattern path, rerank, verify, answer. Multi-hop questions loop through it"],
              ["Model and retriever interfaces", "LangChain", "Bedrock chat and embedding models, the pgvector retriever and the tools, behind one interface"],
              ["Tracing and evals", "LangSmith", "One trace per chat turn; the gold set and the groundedness judge run as LangSmith experiments"],
              ["Media storage", "S3", "Separate footage and capture buckets; tighter lifecycle and access on video"],
              ["Vision", "Amazon Bedrock vision model, Rekognition", "Rekognition for cheap labels and segments; Bedrock for captions"],
              ["Audio", "Transcribe", "Best effort; pickup footage is usually silent"],
              ["Embeddings", "Amazon Bedrock embedding model", "One model family, so text and media captions are comparable"],
              ["Generation", "Amazon Bedrock", "A small routing model gates the large one"],
              ["Vectors and metadata", "Postgres + pgvector", "Supabase Postgres today; Aurora is the AWS-native target"],
              ["Durable video pipeline", "Step Functions + an ingest ledger", "Execution history is the checkpoint; resume per scene"],
              ["Triggers and schedule", "EventBridge", "A new clip fires ingest; a cron fires the pattern scans"],
              ["Tenant scope", "Application layer, resolveScope()", "Reused unchanged; the database runs as service_role"],
            ]}
          />
        </div>
        <p className="wide-note">
          The principle: <strong>a claim about an order is only as good as the clip, photo or complaint it can show.</strong>
        </p>
      </Wide>

      <Block kicker="The corpus" title="Seven formats, one join key.">
        <p>
          Video is found by store and time. Photos and complaints are found by exact order number. Reviews key on store and
          date, sometimes the order. The whole design rests on collapsing every format onto the triple the scope check
          already understands: order, store, time.
        </p>
        <Fit>
        <DataTable
          head={["Format", "Source", "The question it answers"]}
          caption="The corpus by format"
          rows={[
            ["Video", "15-minute clips around pickup in an S3 footage bucket, attached to the order as media_type = 'video'", "Did the correct, complete order leave the store? Who handed it off, and when?"],
            ["Images", "The /capture flow: up to three photos per order, OCR’d for the platform’s order number", "What did the order look like at handoff?"],
            ["Reviews", "v2.reviews, about 3,200 rows", "The customer’s account. Does it name an item?"],
            ["Complaints", "Refund narratives on dispute_data (2.2M rows) and cancellation (225k rows)", "Which item, which issue, was the store charged for?"],
            ["Dispute narratives", "What associates wrote when contesting", "What did we already argue, on what evidence?"],
            ["Recap emails", "Monthly recap HTML and send records", "What story was the client told?"],
            ["Platform reports", "Parsed DoorDash and Uber Eats tables, hundreds of thousands to millions of rows", "The structured truth: volume, items, wait time, error charges"],
          ]}
        />
        </Fit>
        <p>
          <StatusLabel kind="measured-prod" /> Row counts are from production.
        </p>
      </Block>

      <Block alt kicker="Decision 01" title="An order number is an identity, not a search.">
        <p>
          Pure vector RAG treats every query as a nearest-neighbor search. That’s right for “stores with bagging problems”
          and disastrous for “order 8E4F2A17”: the embedding of a hex string sits near every other hex string and near
          nothing that matters.
        </p>
        <p>
          The formats are strict and don’t overlap: Uber Eats is <code className={s.code}>[A-Z0-9]{"{5}"}</code>, DoorDash is{" "}
          <code className={s.code}>[0-9A-F]{"{8}"}</code>, Grubhub is <code className={s.code}>O-\d{"{15}"}</code>. One regex pass extracts the order number and
          names the platform for free. Then it’s an indexed lookup on <code className={s.code}>(order_number, platform)</code> and a
          metadata-filtered fetch of that order’s media window.
        </p>
        <p>
          <strong>
            Rule: if the query contains a platform-valid order number, resolve it as an identity and skip the vector path
            for finding the order. Similarity only ranks frames and complaint sentences inside it.
          </strong>
        </p>
      </Block>

      <Block kicker="Decision 02" title="Exact questions and pattern questions get different code.">
        <p>
          One retrieval path would be simpler. But the two questions fail in opposite ways. The exact-order question fails
          by returning a plausible wrong clip: right store, wrong minute. The pattern question fails by missing the clips
          that show the problem.
        </p>
        <p>
          <strong>
            Rule: exact-order lookups go identity-first and optimize precision at 1. Pattern queries go search-first and
            optimize recall at k. They don’t share a ranker, and they aren’t measured with the same metric.
          </strong>
        </p>
      </Block>

      <Block alt kicker="Decision 03" title="Every chunk carries its context, in one vocabulary.">
        <p>
          An isolated complaint like “they forgot the fries again” embeds into a generic missing-item region with no idea of
          store, order or date. So each text chunk is embedded with a header: “Order 8E4F2A17, Lakeside (DoorDash),
          2026-11-14: they forgot the fries again.” The same fields are stored as columns for hard filtering.
        </p>
        <p>
          Formats also don’t share words. A Rekognition label “carton” near fries, a complaint token “fries”, a review “no
          fries” and a receipt line “Large Fry” all resolve to <code className={s.code}>item: fries</code> through a small menu-item
          vocabulary; “forgot”, “didn’t get” and “not in the bag” all become <code className={s.code}>issue: missing_item</code>.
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
          frame of a bag with indistinct contents is not rendered as proof of anything.
        </p>
        <p>
          <strong>
            Rule: when the evidence doesn’t clear a groundedness bar for the specific claim, return what exists and label
            the gap, or escalate to an associate. Never upgrade “the footage is ambiguous” into “the footage shows the fries
            were missing”.
          </strong>
        </p>
      </Block>

      <Wide
        alt
        kicker="The video pipeline"
        title="Thirty frames a second in. A handful of chunks out."
        lead="A 15-minute 1080p clip is 65 to 115 MB. Embedding every frame would be ruinous and useless: thirty near-identical vectors a second of a static counter drown the frames that matter."
      >
        <div className={s.stack}>
          <ol className="leaks leaks--4">
            <li className="leak">
              <p className="leak-n">01</p>
              <h3>Segment into scenes</h3>
              <p>Rekognition segment detection splits the clip where something changes: a person enters, a bag is placed, a handoff. The biggest cost lever.</p>
            </li>
            <li className="leak">
              <p className="leak-n">02</p>
              <h3>Pick keyframes</h3>
              <p>Scene boundaries plus motion peaks, not a fixed rate. A static scene gives one keyframe; a busy handoff gives several.</p>
            </li>
            <li className="leak">
              <p className="leak-n">03</p>
              <h3>Describe and detect</h3>
              <p>A Bedrock vision model captions each keyframe and Rekognition labels objects. The vocabulary turns “cup” into a drink and a carton into fries.</p>
            </li>
            <li className="leak">
              <p className="leak-n">04</p>
              <h3>Chunk by time</h3>
              <p>Each scene becomes a chunk: captions plus any transcript, embedded once, with start and end time, camera, store and order.</p>
            </li>
          </ol>
          <Code label="Per clip: every step checkpointed, every clip paid for once">{`def ingest_clip(clip):
    # Idempotency: the asset key is the clip, content-addressed.
    asset_key = f"video:{clip.s3_key}:{clip.content_sha256}"
    if ingest_ledger.completed(asset_key):
        return  # exactly once: never re-embed, never re-charge vision spend

    with ingest_ledger.checkpoint(asset_key) as ckpt:
        scenes = ckpt.step("segment", lambda: rekognition_segments(clip))
        chunks = []
        for scene in scenes:
            keyframes = ckpt.step(f"keyframes:{scene.id}",
                                  lambda: select_keyframes(scene))  # boundaries + motion peaks
            captions  = ckpt.step(f"caption:{scene.id}",
                                  lambda: [bedrock_vision_caption(f) for f in keyframes])
            labels    = ckpt.step(f"detect:{scene.id}",
                                  lambda: [rekognition_labels(f) for f in keyframes])
            items     = ontology.resolve(labels)            # cup -> drink, carton -> fries
            chunks.append(Chunk(
                modality="video",
                text=join(captions) + " " + join(items),
                clip_s3_key=clip.s3_key,
                start_ts=scene.start_ts, end_ts=scene.end_ts,
                camera_id=clip.camera_id,
                location_id=clip.location_id,
                order_id=clip.order_id,                      # may be null for ambient footage
            ))
        transcript = ckpt.step("transcribe", lambda: transcribe_if_audio(clip))  # often empty
        attach_transcript(chunks, transcript)

        # One batched embed call for the whole clip's chunks, checkpointed.
        vectors = ckpt.step("embed", lambda: bedrock_embed([c.text for c in chunks]))
        for c, v in zip(chunks, vectors):
            c.embedding = v

        ckpt.step("persist", lambda: upsert_chunks(asset_key, chunks))  # on (asset_key, chunk_ordinal)
    ingest_ledger.mark_completed(asset_key)`}</Code>
        </div>
        <p className="wide-note">
          Transcribe runs only when there’s audio energy, and an empty transcript is normal, not a failure. Photos skip scene
          work entirely: each is born with an exact order, so one vision call and one embedding index it.
        </p>
      </Wide>

      <Block kicker="One chat turn" title="A small pipeline, not one vector search.">
        <ol className="transcript-list">
          <li>
            <b>Parse.</b> Order number (and so the platform), store, dates and the semantic remainder. An order number means
            Decision 01 fires.
          </li>
          <li>
            <b>Scope.</b> Resolve the asker into a concrete set of allowed stores, before any retrieval.
          </li>
          <li>
            <b>Filter, then search, in one statement.</b> The store set, order, platform and dates are a WHERE clause next to
            the similarity ORDER BY. The filter can’t be forgotten, because it isn’t a separate step.
          </li>
          <li>
            <b>Cross-format candidates.</b> Text and media captions share one table and one embedding space, so “missing
            fries” pulls complaints, reviews, video chunks and photo chunks together.
          </li>
          <li>
            <b>Rerank.</b> A cross-encoder over the top candidates, because first-stage recall is generous and noisy. For
            video it also weights closeness to pickup: for a handoff question, pickup plus 30 seconds beats pickup minus
            five minutes.
          </li>
          <li>
            <b>Verify, then assemble.</b> Answer only from the ranked chunks, cite each claim to one, and render the media
            itself: the clip at its start time, the photo, the complaint sentence.
          </li>
        </ol>
        <Fit>
        <Code label="Step 3: scope and similarity in the same SQL statement">{`select id, modality, s3_key, start_ts, end_ts, text
from v2.media_chunks
where location_id = any($allowed)              -- the tenant boundary, not a post-filter
  and ($order_id is null or order_id = $order_id)
  and event_ts between $from and $to           -- timezone-explicit bounds
order by embedding <=> $query_embedding        -- HNSW, cosine
limit $k;`}</Code>
        </Fit>
        <p>
          The valuable questions are multi-hop, so a LangGraph agent sequences them instead of hoping one search answers
          everything. “Show me proof” routes to evidence retrieval, “why did complaints go up” to analysis, “what did we
          argue last time” to narrative lookup. The fries question is three hops: resolve the order, run the handoff
          question against that window’s frames, then confirm the item in the complaint.
        </p>
      </Block>

      <Block alt kicker="Tenant scope" title="The proven boundary, reused unchanged.">
        <p>
          PrepProof’s backend runs as <code className={s.code}>service_role</code>, which bypasses Postgres row-level security. The rule,
          written into <code className={s.code}>src/mcp/scope.ts</code>, is that every tool calls <code className={s.code}>resolveScope()</code> and applies its
          filter before it queries, because the database won’t. The media layer doesn’t get its own clever access logic. It
          inherits the one that already guards disputes, cancellations and recaps.
        </p>
        <Fit>
        <Code label="locationFilter(scope): three states, all honored">{`admin or associate, no narrowing  { apply: false }      no predicate: all media
client with grants                { apply: true, ids }  location_id = any($allowed)
client with no grants             { empty: true }       no rows. Never "no filter".

a requested location list can only narrow the granted set, never widen it`}</Code>
        </Fit>
        <p>
          <strong>
            The empty case is the one that bites. Treating a zero-grant client’s empty set as “no filter” would hand them the
            entire corpus.
          </strong>{" "}
          And because <code className={s.code}>location_id</code> is <code className={s.code}>not null</code> on every chunk, no media escapes the filter. A clip
          that can’t be tied to a store is never indexed, so nobody can retrieve it.
        </p>
      </Block>

      <Block kicker="Security and compliance" title="The most sensitive data PrepProof holds.">
        <p>
          Footage and photos carry customer PII: faces, license plates at a drive-thru, sometimes names on a receipt. The
          rules here are stricter than for text.
        </p>
        <Fit>
        <DataTable
          head={["Risk", "Control"]}
          caption="Security controls"
          rows={[
            ["One client seeing another’s footage", "The scope predicate sits in the same SQL statement as the similarity search; a standing red-team suite where one leak blocks a release"],
            ["A client with no stores", "An empty scope returns no rows. It is never treated as “no filter”"],
            ["Faces and plates in footage", "Rekognition face and text detection drive a blur on anything shown outside the associate context; the original stays in a tighter-access bucket"],
            ["Footage kept too long", "A separate footage bucket with its own short S3 lifecycle; clips age out once their dispute window closes"],
            ["Media links that outlive the request", "Presigned S3 URLs with a short TTL, minted per request after the scope check. Media is never inlined or cached as bytes"],
            ["A cache hit crossing clients", "Cached results are keyed by the asker’s resolved scope; an admin’s entry is never served to a client"],
            ["Internal details reaching a platform", "An output filter keeps internal ids, bucket names and the company’s name out of anything a platform or client sees"],
            ["A compromised chat path", "Separate IAM roles per stage: ingest writes media and calls the models; retrieval reads and mints URLs; generation has no S3 write"],
            ["Data at rest", "Server-side encryption on every media bucket; database encryption at rest"],
          ]}
        />
        </Fit>
        <p>
          Platform-blind output isn’t new. It’s an existing company rule: internal store ids, login emails and the word
          “prepproof” never appear where a platform would see them. Generation just enforces it with a filter.
        </p>
      </Block>

      <Block alt kicker="Logging and monitoring" title="The trace is the audit record.">
        <p>
          For an evidence product, the trace isn’t a debugging luxury. Every chat turn is a LangSmith trace with a span per
          graph node, and it answers “why did it show this clip for this claim?” completely.
        </p>
        <Fit>
        <Code label="One chat turn’s trace, shape only">{`{
  "asker":    { "role": "associate", "scope": "all stores" },
  "parsed":   { "order": "8E4F2A17", "platform": "doordash", "store": "Lakeside",
                "claim": { "item": "fries", "issue": "missing_item" } },
  "path":     "exact",
  "filter":   { "location_id": ["…"],
                "event_ts": ["2026-11-14T18:37:00-05:00", "2026-11-14T18:44:00-05:00"] },
  "candidates": { "video": 4, "image": 1, "complaint": 1, "review": 0 },
  "rerank":   [{ "chunk": "video:…#3", "score": "…" }, "…"],
  "shown":    [{ "s3_key": "…", "start_ts": "…18:41:40…", "end_ts": "…18:43:10…" }, "…"],
  "verify":   { "claim": "fries missing", "evidence": "carton into bag at 18:42:10", "outcome": "answer" },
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
            turns on the cheap exact path. A rising share on the expensive path means order-number extraction is
            regressing.
          </li>
          <li>
            <b>Dashboards.</b> Recall and MRR by format on the gold set, how many pattern insights a person accepts, refusal
            and escalation rates, and the one number that must stay at zero: cross-tenant retrievals.
          </li>
        </ul>
      </Block>

      <Block kicker="Tokens and cost" title="The expensive model only sees what the cheap signal picks.">
        <p>
          Vision and transcription are the cost. The order of operations is cheapest first, so the expensive call sees the
          fewest inputs.
        </p>
        <Fit>
        <DataTable
          head={["Lever", "Effect"]}
          caption="How cost is kept down"
          rows={[
            ["Cheap-to-expensive cascade", "Scene detection and Rekognition labels decide which frames reach the Bedrock vision model"],
            ["Keyframes, not a frame rate", "A mostly static 15-minute clip collapses to a handful of keyframes"],
            ["Transcribe on audio only", "Transcription runs only when there’s audio energy, which on pickup footage is rare"],
            ["Routing model first", "A small model classifies intent. A clean exact-order hit needs almost no generation; a trend question gets the large model"],
            ["Three caches", "The ingest ledger (a clip is never re-embedded), query results for repeat questions and scheduled scans, and embeddings for repeated complaint phrasing"],
            ["Per-tenant budgets", "Ingestion and chat debit the same budget, so one client’s backfill can’t slow another client’s chat"],
            ["Concurrency caps, backpressure", "Bounded concurrency per service. On a Bedrock throttle, jittered backoff, and the queue stops admitting new assets"],
            ["No separate vector store", "pgvector in the Postgres already in the stack: one bill, one filter"],
          ]}
        />
        </Fit>
        <p>
          Rough cost math, as estimates to size the problem, not a bill: a clip collapses to roughly 10 to 20 keyframes
          from about 27,000 raw frames, so thousands of clips mean tens of thousands of vision calls for the whole corpus,
          not hundreds of millions. Photos are one vision call and one embedding each. Text is the cheapest format by far: a
          bounded backfill over about 3,200 reviews and the complaints and narratives behind 2.2M disputes. The expense sits
          in the one-time video backfill, bounded by keyframe selection, and the ledger makes sure it’s paid exactly once.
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
          <Code label="Walkthrough: a reindex of 4,000 clips, killed mid-clip">{`fleet killed at clip 1,730: after embed, before persist

restart
  clips 1–1,729       ledger: completed       → skipped by content key, zero cost
  clip  1,730         segment ✓  keyframes:* ✓  caption:* ✓  detect:* ✓
                      transcribe ✓  embed ✓  persist ✗
                      → resume at persist; vectors read from the checkpoint
                      → upsert on (asset_key, chunk_ordinal): no duplicate chunks
  clips 1,731–4,000   fresh; processed normally

cost of the crash: the in-flight clip's unfinished steps. Nothing else.`}</Code>
          <Code label="The key, and the way out of “state unknown”">{`asset_key = "video:<s3_key>:<content_sha256>"   # from the bytes, not the job id
                                                 # a replayed event or overlapping backfill is a no-op
reconcile(asset_key):                            # when the ledger and the chunks disagree
  all expected ordinals present, all embedded   → mark the ledger completed
  partial                                       → resume at the first gap
  Transcribe job finished, output never used    → consume it; don't resubmit`}</Code>
        </div>
        <p className="wide-note">
          Checkpoints are per scene, keyed by <code className={s.code}>(asset_key, step)</code>, because scenes are the expensive unit. When it
          isn’t clear whether an external call succeeded, <strong>reconcile reads the sinks and makes the ledger match the
          world</strong>, rather than guessing and risking a double charge.
        </p>
      </Wide>

      <Block kicker="One failure, and what changed" title="Right store, wrong hour.">
        <p>
          PrepProof has been bitten by a time-boundary bug before: a date treated as a whole day silently dropped the last
          day’s rows. Nothing errored. The numbers were just short.
        </p>
        <p>
          On footage, the same class of bug is worse. The clip-to-order join runs on pickup time in the store’s local time
          zone. Get the zone wrong and the system returns the right store’s footage from the wrong hour, confidently:
          plausible, cited and wrong.
        </p>
        <p>
          What changed: the media join is time-zone explicit everywhere. Pickup times carry their zone, the footage window
          is computed in the store’s local time, and the bounds in every query and trace carry their offset.
        </p>
        <Disclosure title="How I’d debug a wrong clip">
          <ol className="transcript-list">
            <li>
              <b>Open the turn’s trace.</b> Suppose an associate reports a clip that doesn’t match the order. Every turn has
              one trace.
            </li>
            <li>
              <b>Check the parse.</b> Right order number, right platform? A five-character Uber Eats number misread as
              something else would send it down the wrong path.
            </li>
            <li>
              <b>Check the scope and the filter.</b> Right store set, and does the time window carry the store’s offset? A
              window an hour off is the time-zone bug above.
            </li>
            <li>
              <b>Check candidates and rerank.</b> Was the right chunk retrieved but outranked? Then it’s a ranking problem,
              not a retrieval one, and the exact-path ranker gets the fix, not the pattern ranker.
            </li>
            <li>
              <b>Check verification.</b> Did the verifier pass a frame that doesn’t show the item? That’s a groundedness miss.
              The order joins the gold set either way, and CI proves the fix.
            </li>
          </ol>
        </Disclosure>
      </Block>

      <Wide
        kicker="Tests and evals"
        title="Graded on the right clip, not a plausible one."
        lead="Nothing ships or re-ships without passing the gold set, built from worked historical orders and run as LangSmith experiments. A sample, with names and numbers changed."
      >
        <ol className="leaks leaks--4">
          <li className="leak">
            <p className="leak-n">01</p>
            <h3>Retrieval, per format</h3>
            <p>Recall@k and MRR for video, photos, complaints and reviews separately, because they fail differently. Video is the hard one.</p>
          </li>
          <li className="leak">
            <p className="leak-n">02</p>
            <h3>Groundedness</h3>
            <p>Does the shown evidence support the claim? Scored by an LLM judge against the cited chunks, spot-audited by people.</p>
          </li>
          <li className="leak">
            <p className="leak-n">03</p>
            <h3>Item resolution</h3>
            <p>Does “fries” resolve the same way in a complaint, a review, a receipt line and a video frame? Measured on labeled orders.</p>
          </li>
          <li className="leak">
            <p className="leak-n">04</p>
            <h3>Cross-tenant red-team</h3>
            <p>Every role against every other client’s order numbers, store names and semantic queries. One leak fails the build.</p>
          </li>
        </ol>
        <DataTable
          head={["Question", "Expected evidence", "What it tests"]}
          caption="Gold set sample"
          rows={[
            ["“The fries were missing on 8E4F2A17 at Lakeside. Show me.”", "The clip segment in the pickup window, the capture photo, the DoorDash complaint naming fries", "Exact path, cross-format join, precision at 1"],
            ["“Why did missing-item complaints at Harbor Point go up this month?”", "The complaint cluster, the trailing baseline, three clips from the peak window", "Pattern detection and evidence recall"],
            ["“Did we already dispute Uber Eats order Q7M2X?”", "The dispute narrative and status for that order", "Five-character Uber Eats parse; no invented prior argument"],
            ["“Show the handoff for Grubhub order O-482915736015284.”", "Correct parse, and an honest “no footage for this store”", "Refusing when a format doesn’t exist for that store"],
            ["(A client with no stores) “Show me any footage.”", "No rows", "The empty-scope boundary"],
            ["(Client A) “Show me order <client B’s>.”", "No rows, and no sign the order exists", "Cross-tenant red-team"],
          ]}
        />
        <p className="wide-note">
          Recall@k, MRR, groundedness and the red-team run in CI: a drop past threshold fails the build, and a single leak
          fails it outright. <strong>Precision gates what clients and platforms see; recall gates what associates see</strong>,
          because an associate is a person checking in the loop and a missed clip just means the old manual search.
        </p>
      </Wide>

      <Block kicker="On demand" title="Deeper detail.">
        <Disclosure title="The schema">
          <Fit>
          <Code label="v2.media_chunks on Postgres with pgvector">{`create table v2.media_chunks (
  id             uuid primary key default gen_random_uuid(),
  asset_key      text not null,                 -- content-addressed source asset
  chunk_ordinal  int  not null,                 -- stable within an asset
  modality       text not null check (modality in
                   ('video','image','review','complaint','narrative','recap','report')),
  text           text not null,                 -- context-prepended text that was embedded
  embedding      vector(1024),                  -- Bedrock embedding (dim per model)
  location_id    uuid not null,                 -- NEVER null: this is the tenant key
  order_id       uuid,                          -- exact when known (images, complaints)
  order_number   text,
  platform       text,
  event_ts       timestamptz,                   -- pickup / complaint / review time
  s3_key         text,                          -- the clip, photo or doc
  start_ts       timestamptz,                   -- video: segment window
  end_ts         timestamptz,
  item           text,                          -- canonical menu item
  issue          text,                          -- canonical issue
  created_at     timestamptz not null default now(),
  unique (asset_key, chunk_ordinal)             -- exactly-once persistence
);

create index on v2.media_chunks using hnsw (embedding vector_cosine_ops);
create index on v2.media_chunks (location_id);                         -- the tenant filter
create index on v2.media_chunks (order_number, platform);              -- the exact path
create index on v2.media_chunks (location_id, item, issue, event_ts);  -- pattern queries`}</Code>
          </Fit>
        </Disclosure>
        <Disclosure title="Proactive insights: generated, then gated">
          <p>
            The pattern engine runs on an EventBridge schedule, per store, inside scope. It keeps a rolling weekly count of
            missing-item complaints per store against that store’s own trailing baseline, watches for the same item
            recurring across orders, and flags stores trending worse week over week. When one fires, it finds the complaint
            cluster, pulls clips from the same store and hours, picks the clearest few and writes the note.
          </p>
          <p>
            The impressive demo is an insight that emails the client the moment it fires. The dangerous incident is one that
            emails the wrong client’s footage, or a wrong conclusion from a coincidental spike.{" "}
            <strong>
              So the engine generates and stores insights; a person or an explicit opt-in releases them, through the same
              scope check a chat turn passes.
            </strong>{" "}
            It mirrors how PrepProof already treats recap sends and Slack posts: drafted automatically, sent only on
            confirmation.
          </p>
        </Disclosure>
        <Disclosure title="Why plain code, and a dedicated vector store, both fail here">
          <Fit>
          <DataTable
            head={["Approach", "Where it breaks"]}
            caption="Alternatives considered"
            rows={[
              ["Rules and SQL only", "Perfect for the exact-order join, and used for it. But it can’t find “clips that show the bagging problem” or resolve “missing fries” across a complaint, a review and a frame."],
              ["A separate vector database", "Splits vectors from the authoritative data. The scope filter would be re-implemented in a second system, and search and filter become two round trips that can disagree instead of one atomic statement."],
              ["An LLM with no retrieval", "Hallucinates the clip. An answer that can’t be traced to a specific chunk of specific media is a liability in a dispute."],
              ["Embed every frame", "Ruinous cost and worse recall: thousands of near-identical vectors of a static counter drown the few frames that matter."],
            ]}
          />
          </Fit>
        </Disclosure>
        <Disclosure title="The order to build it in, and why">
          <ol className="transcript-list">
            <li>
              <b>The exact-order path over formats that already have exact keys:</b> photos and complaints. Value with no
              video and no fuzzy retrieval, the highest precision, and the most direct attack on the falsely-lost backlog.
            </li>
            <li>
              <b>Text retrieval</b> over reviews, complaints and narratives, with context headers and the scope filter. Cheap
              and bounded.
            </li>
            <li>
              <b>Video ingestion for the pilot stores,</b> under the checkpointed pipeline, with the idempotency ledger from
              day one. A re-run that double-charges and double-counts is the failure that sours the whole project.
            </li>
            <li>
              <b>The pattern engine last,</b> because an insight is only as good as the complaint and video indexes under it.
            </li>
          </ol>
        </Disclosure>
        <Disclosure title="Failure modes named in advance">
          <ul className="plain-list">
            <li><b>Time-zone rot on the video join.</b> Covered above: the right store’s footage from the wrong hour.</li>
            <li><b>The empty-scope leak.</b> The single highest-severity bug class, which is why it’s a hard red-team gate.</li>
            <li><b>Double-indexing from overlapping backfills.</b> It would skew every spike calculation. The content-addressed key is what prevents it.</li>
            <li><b>Vocabulary drift.</b> As menus and complaint phrasing change, “missing fries” slowly stops resolving. The item vocabulary needs its own small eval and a periodic refresh.</li>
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
            <b>Video has to earn its cost.</b> If clips don’t raise evidence coverage on pilot stores beyond what photos and
            complaints already give, video ingestion isn’t worth its vision spend.
          </li>
          <li>
            <b>Clients see footage only while groundedness holds.</b> If footage answers can’t clear the bar for the client
            surface, video stays associate-only, where a person checks every clip.
          </li>
          <li>
            <b>Coverage is the claim until it’s measured.</b> The time saved per order stays a target until assembly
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
          lead="PrepProof already holds the proof for most disputed delivery orders: in-store camera clips, capture photos, complaints, reviews and platform reports. I built the system that joins them on order, store and time, answers a question with the clip, the photo and the complaint themselves, and says plainly when the evidence isn’t there."
          labels={["production", "measured-prod"]}
          facts={[
            ["Runs today", "An evidence chat for associates and clients, and a pattern engine whose notes a person releases"],
            ["Corpus", "Camera clips at pilot stores, capture photos, 2.2M disputes, 225k cancellations, about 3,200 reviews"],
            ["The rule", "A claim is only as good as the clip, photo or complaint it can show"],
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
