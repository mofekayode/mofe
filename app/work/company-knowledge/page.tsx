import type { Metadata } from "next";
import { cases } from "@/lib/site";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { KnowledgeDemo } from "@/components/case/KnowledgeDemo";
import { RetrievalLab } from "@/components/case/RetrievalLab";
import { Picker } from "@/components/case/Picker";
import { Calculator } from "@/components/case/Calculator";
import { Pipeline } from "@/components/case/Pipeline";
import { ChangeSim } from "@/components/case/ChangeSim";
import { Checklist } from "@/components/case/Checklist";
import { StatusLabel } from "@/components/case/StatusLabel";
import { CloudFit, Failures, Measures, SharedControls } from "@/components/case/Shared";
import { Disclosure } from "@/components/motion/Disclosure";

const meta = cases[0];

export const metadata: Metadata = {
  title: meta.title,
  description: `${meta.headline} A reference architecture for permission-aware, multimodal retrieval with citations.`,
  alternates: { canonical: `/work/${meta.slug}` },
};

const T = () => <StatusLabel kind="target" compact />;

function Business() {
  return (
    <>
      <Block kicker="The buyer’s problem" title="Everyone still asks a supervisor.">
        <p className="big">
          Staff search documents, chat and training recordings, and still ask a supervisor which version applies.
        </p>
        <p>
          An operations director is rolling out new procedures across several sites. The approved procedure lives in a
          PDF. The identifying detail is visible only in a training video. An older slide deck still describes the
          former process.
        </p>
        <ul className="case-list">
          <li>
            <strong>Frontline staff</strong> wait for an answer.
          </li>
          <li>
            <strong>Experienced operators</strong> answer the same question across shifts.
          </li>
          <li>
            <strong>Process owners</strong> update a policy without knowing an earlier version is still circulating.
          </li>
          <li>
            <strong>IT</strong> inherits a harder question: can a contractor use search without seeing manager-only
            material?
          </li>
        </ul>
      </Block>

      <Wide
        id="demo"
        kicker="Worked example"
        title="Ask it yourself."
        lead="Switch the role, publish a new revision, hover a claim to see the evidence behind it, or play the cited clip."
        labels={["illustrative"]}
      >
        <KnowledgeDemo />
        <div className="transcript">
          <Disclosure title="Text transcript of this demo">
            <ol className="transcript-list">
              <li>
                <b>Question.</b> “I’m covering a West site. Where do I send a label reprint now, and which tile do I use?”
              </li>
              <li>
                <b>West supervisor, revision 4.</b> “For West sites, submit the request to Site Support. In the portal choose
                Labels → Reprint, the tile with the blue printer icon.” Evidence 1: West Reprint Procedure, revision 4, p. 3,
                Routing, which establishes where the request goes. Evidence 2: Reprint Walkthrough, 02:11–02:19, still at
                02:14, which establishes which tile. Its older narration can’t override revision 4.
              </li>
              <li>
                <b>Revision 5 published.</b> The same question now returns Operations Desk, citing revision 5. Revision 4 no
                longer appears in current answers.
              </li>
              <li>
                <b>Contractor without media access.</b> “I can verify the queue, but I don’t have evidence for the tile in
                your view.” The routing fact comes from the permitted PDF. The existence and title of the restricted video
                are never revealed.
              </li>
            </ol>
          </Disclosure>
        </div>
      </Wide>

      <Wide
        id="lab"
        kicker="Retrieval lab"
        title="Watch it find the answer."
        lead="Type a question or pick one. Each stage runs in your browser on a small synthetic corpus: filters, three searches, fusion, rerank, a cited answer, and a check on every citation."
        labels={["illustrative", "reference"]}
      >
        <RetrievalLab />
      </Wide>

      <Wide alt kicker="What changes" title="What a person asks. What they get." lead="Pick a question.">
        <Picker
          id="k-asks"
          label="Questions people ask"
          items={[
            {
              key: "queue",
              kicker: "Asks",
              title: "“Which queue handles a West-site label reprint?”",
              content: (
                <dl className="pick-dl">
                  <dt>They receive</dt>
                  <dd>A direct answer, the applicable region, the policy owner, the effective date and a link to the paragraph.</dd>
                  <dt>Why the business cares</dt>
                  <dd>Fewer misrouted requests and a shorter path to verification.</dd>
                </dl>
              ),
            },
            {
              key: "tile",
              kicker: "Asks",
              title: "“Which of these two tiles is the right one?”",
              content: (
                <dl className="pick-dl">
                  <dt>They receive</dt>
                  <dd>The approved screenshot or video frame with its timestamp, the text label and a link to the surrounding clip.</dd>
                  <dt>Why the business cares</dt>
                  <dd>Frontline teams recognize the actual interface. Transcripts alone lose visual details.</dd>
                </dl>
              ),
            },
            {
              key: "deck",
              kicker: "Asks",
              title: "“The deck says something different. Which should I follow?”",
              content: (
                <dl className="pick-dl">
                  <dt>They receive</dt>
                  <dd>Both sources when authorized, their dates, and the rule that makes one authoritative. Unresolved conflicts go to the named owner.</dd>
                  <dt>Why the business cares</dt>
                  <dd>A polished answer should never quietly settle an unresolved policy dispute.</dd>
                </dl>
              ),
            },
            {
              key: "owner",
              kicker: "Asks",
              title: "“Who owns this process now?”",
              content: (
                <dl className="pick-dl">
                  <dt>They receive</dt>
                  <dd>The current owner from a maintained relationship, with supporting evidence or a link to the owner record.</dd>
                  <dt>Why the business cares</dt>
                  <dd>Accountability survives file renames and personnel changes.</dd>
                </dl>
              ),
            },
            {
              key: "temp",
              kicker: "Asks",
              title: "“Can a temporary worker use it?”",
              content: (
                <dl className="pick-dl">
                  <dt>They receive</dt>
                  <dd>A user-specific answer grounded only in material that worker can access, or a generic access and help route.</dd>
                  <dt>Why the business cares</dt>
                  <dd>Adoption can expand without making a private corpus broadly searchable.</dd>
                </dl>
              ),
            },
          ]}
        />
      </Wide>

      <Block kicker="What we would measure" title="Protocols, not promises.">
        <p>
          No results are claimed here. These are the measurements a pilot would run, designed with the buyer before
          launch.
        </p>
        <Measures
          items={[
            {
              t: "Less time spent looking",
              d: "Representative staff complete equivalent lookups with existing tools and with the pilot. Median and p90 time to a verified correct answer; abandoned tasks counted separately.",
            },
            {
              t: "Fewer supervisor interruptions",
              d: "Repeat questions escalated per 100 eligible support requests, before and during the pilot, with rollout, site mix and volume kept visible.",
            },
            {
              t: "Faster adoption of revisions",
              d: "Time from a source change to the first correct current answer. Permission revocation is tracked separately; it carries a different risk.",
            },
            {
              t: "Trustworthy use",
              d: "Sample answers by role and site. Does the cited page or timestamp actually contain the evidence? Disputed answers are recorded with their owners.",
            },
          ]}
        />
      </Block>

      <Wide
        kicker="For a discovery meeting"
        title="The arithmetic, adjustable."
        lead="Start from the brief’s example, then move the numbers to match a client’s reality."
        labels={["illustrative"]}
      >
        <Calculator
          preset="knowledge"
          note="Gross time value, not savings. Count only adopted lookups and observed time saved, then compare with hosting, model calls, content stewardship and support. Staff capacity released and cash expense removed are different outcomes."
        />
      </Wide>

      <Block kicker="A good first engagement" title="Small enough to finish. Real enough to judge.">
        <p>
          One operations team, one document repository, one training-media source, two permission roles and a named
          policy owner.
        </p>
        <ul className="case-list">
          <li>The cited search experience</li>
          <li>Change propagation when a procedure is revised or revoked</li>
          <li>A test report against an agreed question set</li>
          <li>An admin view of failed imports</li>
        </ul>
        <p>Expand to more sources once users can find current answers and owners can correct bad ones.</p>
      </Block>
    </>
  );
}

function Technical() {
  return (
    <>
      <Wide
        id="lab"
        kicker="Retrieval lab"
        title="Watch it find the answer."
        lead="Type a question or pick one. Each stage runs in your browser on a small synthetic corpus: filters, three searches, fusion, rerank, a cited answer, and a check on every citation."
        labels={["illustrative", "reference"]}
      >
        <RetrievalLab />
      </Wide>

      <Wide
        kicker="Architecture"
        title="Two paths, different rules."
        lead="Indexing optimizes for correctness and freshness. Answering optimizes for permission and evidence. Click any step."
        labels={["reference"]}
      >
        <Pipeline />
        <p className="wide-note">
          A fixed retrieval path handles most questions. A bounded query-planning step is added only if evaluations
          show multi-part questions fail without it.
        </p>
      </Wide>

      <Wide
        kicker="Your stack"
        title="Runs in the cloud you already have."
        lead="Most teams already have a cloud, an identity provider and a database. The design fits into those. The default stack is only where I start when there’s nothing to fit into."
        labels={["reference"]}
      >
        <CloudFit defaults={[
            "TypeScript API on Render",
            "Render workers for ingestion and media",
            "Supabase Auth, Postgres, Storage",
            "pgvector + Postgres full-text",
            "Redis / BullMQ dispatch",
            "LangChain JS where typed adapters help",
          ]} />
      </Wide>

      <Block kicker="Decision 01" title="Why the video frame was needed.">
        <p className="big">
          The destination is in the PDF. The tile is only on screen, in a training video. A transcript would have lost
          it.
        </p>
        <p>
          Video is segmented by scene changes and transcript turns. Keyframes are extracted with timestamps, the screen
          is OCR’d, and frames are linked to transcript spans, because <strong>a screen change can matter even when the
          presenter says nothing.</strong> A single still can only support what is visible in it.
        </p>
        <p>
          Visual material lives in its own image–text embedding space. A text query is encoded independently in each
          relevant space and the candidate lists are fused by evidence ID. <strong>Raw distances are never compared
          across unrelated spaces.</strong>
        </p>
        <Code label="Every vector carries its space">{`embedding_space_id = {
  model:         "pinned deployment + version",
  dimensions:    1536,
  preprocessing: "v3 · query/document prefixes",
  distance:      "cosine"
}
// A provider change creates a new space,
// even when the dimensions match.`}</Code>
      </Block>

      <Wide
        alt
        kicker="Decision 02"
        title="What invalidates a vector."
        lead="Immutable revisions, checksums, parser and chunker versions, space IDs and representation hashes make re-indexing selective. Pick a change and watch what the pipeline actually touches."
      >
        <ChangeSim />
      </Wide>

      <Block kicker="Decision 03" title="Why the answer stops short.">
        <p className="big">For the contractor, a partial answer is the correct answer.</p>
        <p>
          The routing fact can come from the permitted PDF. The tile can’t, so it’s withheld, and the restricted video’s
          title and existence never appear. An LLM confidence number is never a substitute for evidence.
        </p>
        <p>
          <strong>Before anything is shown:</strong>
        </p>
        <Checklist
          items={[
            "Every claim maps to evidence IDs that were actually retrieved",
            "Each source is still authorized and active for this user",
            "The cited page, coordinates or time interval exists",
            "Destination and effective date match their source",
            "Preview URLs are short-lived and signed after a fresh access check",
          ]}
        />
        <p>
          <strong>What if access changes while a link is open?</strong> A signed URL may stay usable until it expires,
          and downloaded bytes can’t be recalled. Sources that need immediate revocation are served through an
          authorization-checking proxy. Answer cache keys include an authorization and version fingerprint, and
          evidence is rechecked on every cache hit.
        </p>
      </Block>

      <Wide
        kicker="Evaluation"
        title="How it’s judged before release."
        lead="A versioned gold set built with the operations owner: about 120 manually reviewed questions as a pilot design, across text, visual-only, transcript, table, multi-source, conflicting, stale, restricted and unanswerable queries."
        labels={["target"]}
      >
        <DataTable
          head={["Check", "Definition and proposed pilot gate", "When it fails"]}
          rows={[
            [
              "Evidence retrieval",
              <>
                Gold-evidence recall@10 on answerable questions, plus the share retrieving <em>all</em> required evidence
                for two-source answers. Illustrative goal ≥90% overall, with visual and policy-change slices. <T />
              </>,
              "Inspect source capture, OCR, scope filter and candidate lists before touching the prompt. If exact search finds it and ANN misses, tune the index and filters.",
            ],
            [
              "Ranking and correctness",
              "Lexical-only vs dense-only vs hybrid vs hybrid + reranking, on the same questions. Human-graded correctness; for visual questions, the actual frame.",
              "Retrieved but dropped → tune reranking or packing. Seen but answered wrong → inspect conflicting context and authority rules.",
            ],
            [
              "Grounding and abstention",
              <>
                Claim support ≥95% on a stratified sample. Correct and unnecessary abstentions reported separately. <T />
              </>,
              "Unsupported claims join a frozen regression set. A lower temperature is not a grounding fix.",
            ],
            [
              "ACLs, revocation, deletion",
              <>
                Zero unauthorized evidence, snippets, titles, frames or cached facts across cross-tenant, group-change and
                deletion suites, including citation endpoints and direct asset requests. <T />
              </>,
              "One observed breach blocks release. Retest after cache warm-up, role changes, delayed events and index rollback.",
            ],
            [
              "Freshness, latency, cost",
              <>
                p50/p95 latency, time to first useful text, change-to-publication lag, cost per verified answer. Example
                text-update target: p95 under 15 minutes at agreed load. <T />
              </>,
              "Parse, embed, queue, retrieve, rerank and generation are timed separately. Media and revocation get their own targets.",
            ],
          ]}
        />
      </Wide>

      <Wide alt kicker="Debugging" title="Diagnose a wrong answer." lead="A user gets the old routing queue. Open the trace: what’s in the final evidence packet?">
        <Picker
          id="k-diag"
          compact
          label="What the evidence packet contains"
          items={[
            {
              key: "r3",
              kicker: "Packet has",
              title: "Only revision 3",
              content: (
                <div className="diag">
                  <span className="diag-k">Look upstream</span>
                  <p>Check connector lag, the active revision pointer and the cache epoch. The model never saw the right policy.</p>
                </div>
              ),
            },
            {
              key: "both",
              kicker: "Packet has",
              title: "Both revisions, old one ranked first",
              content: (
                <div className="diag">
                  <span className="diag-k">Look at authority</span>
                  <p>Inspect applicability and supersession. Ranking can’t know that revision 4 replaced revision 3 unless the ontology says so.</p>
                </div>
              ),
            },
            {
              key: "r4",
              kicker: "Packet has",
              title: "Only the correct revision 4",
              content: (
                <div className="diag">
                  <span className="diag-k">Look downstream</span>
                  <p>Retrieval did its job. Inspect the claim generator and the verifier.</p>
                </div>
              ),
            },
          ]}
        />
        <p className="wide-note">Rechunking is warranted only when evidence boundaries are the failing component.</p>
      </Wide>

      <Block kicker="On demand" title="Deeper detail.">
        <Disclosure title="Replay the worked example with its evidence packet">
          <KnowledgeDemo trace />
        </Disclosure>
        <Disclosure title="The ontology is a business model, not a bag of tags">
          <p>
            Start with questions that require scope or authority: which site names are aliases, which revision takes
            precedence, whether a regional procedure overrides the global one, who can approve a change. Candidates get
            stable IDs and retained evidence; a steward approves ambiguous merges. Relational tables first; a graph
            database only if users repeatedly need open-ended multi-hop discovery the baseline misses.
          </p>
          <DataTable
            head={["Record", "Example fixture", "How it’s used"]}
            rows={[
              ["Entity and alias", "Process label_reprint (“print again” is an alias). Region WEST; site W17.", "Resolve a question to a process and scope; keep ambiguous aliases as candidates."],
              ["Relationship", "W17 belongs_to WEST · revision_4 applies_to WEST · revision_5 supersedes revision_4", "SQL joins decide applicable revisions before any text ranking."],
              ["Time and authority", "Effective from/to, approval status, owner, publication time, evidence span", "A future-dated approved version can be indexed today without answering today’s question."],
              ["Evidence unit", "Document and revision IDs, section path, page or time span, bounding box, ACL reference", "Show the exact support and recheck access before opening it."],
            ]}
          />
        </Disclosure>
        <Disclosure title="Extraction and chunking by medium">
          <DataTable
            head={["Source", "Unit and chunking", "What must survive"]}
            rows={[
              ["Docs, HTML, policy PDFs", "Split on headings, lists and procedure boundaries. Initial experiment: 350–650 tokens, overlap only across splits in continuous prose.", "Section path, ordered steps, page, revision, owner, scope."],
              ["Tables and spreadsheets", "Logical rows or small row groups, repeating headers, units, sheet name and effective date.", "A value without its header or unit is unusable."],
              ["Scans, screenshots, diagrams", "OCR and layout with bounding boxes, plus a visually coherent crop for image–text retrieval.", "Crop ID, box convention, orientation; pixels vs model-written descriptions kept distinct."],
              ["Audio", "Timestamped transcript grouped by utterance or topic, linked to the playable interval.", "Timebase, offsets, transcription confidence, review flags."],
              ["Video", "Scene changes and transcript turns; keyframes with timestamps and screen OCR.", "Frame, clip start/end and the visual evidence itself."],
            ]}
          />
          <p>
            A more expensive chunker has to earn its place on the failing document type: semantic boundaries if chunks
            mix instructions, a source-grounded{" "}
            <a className="inline-link" href="https://www.anthropic.com/research/contextual-retrieval" target="_blank" rel="noopener noreferrer">
              contextual prefix
            </a>{" "}
            if results lose their referent, and{" "}
            <a className="inline-link" href="https://arxiv.org/abs/2409.04701" target="_blank" rel="noopener noreferrer">
              late chunking
            </a>{" "}
            only if cross-references keep failing and the re-index cost is acceptable.
          </p>
        </Disclosure>
        <Disclosure title="Shared controls buyers can inspect">
          <SharedControls />
        </Disclosure>
        <Disclosure title="When dependencies fail">
          <Failures />
        </Disclosure>
      </Block>
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return (
    <CaseShell
      short={meta.short}
      accent={[meta.c1, meta.c2]}
      initialView={sp.view === "technical" ? "technical" : "business"}
      hero={
        <CaseHero
          meta={meta}
          title="Company knowledge"
          lead="When the procedure lives in a PDF, the right screen only appears in a training video and an old deck still disagrees, this design returns one answer with evidence a supervisor can open."
          facts={[
            ["Buyer", "Operations director rolling out procedures across sites"],
            ["Deliverable", "Permission-aware retrieval, connectors, ontology, citation viewer, test suite"],
            ["The demo shows", "The right policy and screen for this site; revoked evidence stops appearing"],
            ["Runs on", "Your AWS, Azure or Google Cloud, with your sign-in and data stores"],
          ]}
        />
      }
      business={<Business />}
      technical={<Technical />}
      after={
        <>
          <Invite subject="Company knowledge: a client workflow" />
          <NextCase current={meta.slug} />
        </>
      }
    />
  );
}
