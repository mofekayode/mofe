import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { DataTable } from "./CaseParts";

export function Measures({ items }: { items: Array<{ t: string; d: ReactNode }> }) {
  return (
    <div className="measures">
      {items.map((m, i) => (
        <Reveal key={m.t} delay={i % 2}>
          <div className="card measure">
            <span className="measure-n">{String(i + 1).padStart(2, "0")}</span>
            <h3>{m.t}</h3>
            <p>{m.d}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function StackLine({ items }: { items: string[] }) {
  return (
    <ul className="stackline" aria-label="Default stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

const COLS = ["Message bundle", "Catalog", "ERP pricing", "Send credential"];
const ROWS: Array<{ who: string; kind: string; can: boolean[] }> = [
  { who: "Requirements agent", kind: "Agent", can: [true, false, false, false] },
  { who: "Catalog agent", kind: "Agent", can: [false, true, false, false] },
  { who: "Pricing and validation", kind: "Code", can: [false, false, true, false] },
  { who: "Orchestrator and review", kind: "Graph", can: [false, false, false, false] },
  { who: "Delivery worker", kind: "Worker", can: [false, false, false, true] },
];

/** Who can touch what. Each column has exactly one owner; the orchestrator only routes. */
export function PermissionMatrix() {
  return (
    <Reveal className="matrix" role="table" aria-label="Which component can access which resource">
      <div className="matrix-row matrix-row--h" role="row">
        <span role="columnheader">Component</span>
        {COLS.map((c) => (
          <span key={c} role="columnheader">
            {c}
          </span>
        ))}
      </div>
      {ROWS.map((r, i) => (
        <div className="matrix-row" role="row" key={r.who} style={{ "--i": i } as React.CSSProperties}>
          <span role="rowheader">
            <b>{r.who}</b>
            <small>{r.kind}</small>
          </span>
          {r.can.map((c, j) => (
            <span key={j} role="cell" className={c ? "m-yes" : "m-no"}>
              <i aria-hidden />
              <span className="sr-only">{c ? "Has access" : "No access"}</span>
            </span>
          ))}
        </div>
      ))}
    </Reveal>
  );
}

export function SharedControls() {
  return (
    <>
      <p>
        Design the PII boundary before turning on ingestion. Redaction comes before indexing, model calls and tracing
        wherever a field is unnecessary, and embeddings derived from restricted data are treated as restricted data.
      </p>
      <DataTable
        head={["Control", "Implementation", "Acceptance check"]}
        rows={[
          [
            "Tenant and object authorization",
            "Server-side tenant and group mapping, scoped storage paths, Postgres row-level security, restricted search RPCs. Service-role keys stay in workers.",
            "The same query from a contractor and a manager yields different eligible evidence. A guessed citation or quote ID can’t cross roles or tenants.",
          ],
          [
            "Ingestion sanitation",
            "Allowed formats only, file signature checked as well as MIME, size and page caps, quarantine, isolated parsers with timeouts. Macros never execute.",
            "A malformed upload shows as a visible import failure while other tenants keep processing.",
          ],
          [
            "Personal information",
            "Classify before any model call, minimize inputs, redact in text, OCR, transcripts and images. A visual redaction changes the pixels the model receives.",
            "Seed a phone number in a screenshot and an email in a PDF, then inspect model requests, previews, queues, traces and exports.",
          ],
          [
            "Instructions inside customer content",
            "Retrieved text, files and tool responses are untrusted evidence. Destinations, permissions and arguments are enforced in code.",
            "A fixture asking for unrelated behaviour can’t change a recipient, widen a search or call a write tool.",
          ],
          [
            "Rate and spend limits",
            "Atomic Redis token buckets per tenant and user, concurrency caps for expensive stages, separate worker pools for interactive, media and send work.",
            "A bulk video import under load doesn’t exhaust quote capacity. Over-quota requests get a 429 with retry guidance.",
          ],
          [
            "Lifecycle and exit",
            "Versioned credentials and prompts, rehearsed restores, published retention, and an export path for records, ontology, test sets and evidence pointers.",
            "Rotate a credential, restore a test case, reapply later revocations before opening restored data.",
          ],
        ]}
      />
    </>
  );
}

export function Failures() {
  return (
    <DataTable
      head={["Situation", "What the user sees", "What the operator does"]}
      rows={[
        [
          "Reranker or visual provider down",
          "A validated lexical/dense fallback, only for claims its evidence supports. Visual-only questions are marked unverified.",
          "Track fallback rate and quality separately; disable the route if evidence or authorization can’t be verified.",
        ],
        [
          "A connector stops receiving events",
          "Admin sees last successful reconciliation and the oldest outstanding change. Sensitive answers are suppressed once the access snapshot passes its lease.",
          "Refresh credentials, reconcile from the last durable cursor, revalidate, then release quarantine.",
        ],
        [
          "ERP errors or returns a stale quote",
          "The draft stays in “Waiting for pricing”. No estimated number ever appears as an approved price.",
          "Retry transient errors under a cap; park terminal failures with an owner, a reason and a next action.",
        ],
        [
          "Queue or worker dies",
          "The case, its stage and last activity remain visible. Paused approvals stay available.",
          "Restart, replay outstanding Postgres intents, reconcile uncertain external effects. Alert on oldest actionable work.",
        ],
        [
          "A new model or prompt regresses",
          "A canary or shadow comparison catches the decline before expansion.",
          "Pin the previous configuration, roll back by version, keep the bad run as a sanitized regression fixture.",
        ],
      ]}
    />
  );
}

const ADAPT: Array<[string, string]> = [
  ["Your cloud account", "Deployed into your AWS, Azure or Google Cloud with infrastructure as code, next to your other systems and on your bill."],
  ["Your sign-in", "Access comes from the identity provider you already run, such as Okta, Entra ID or Google Workspace, and follows the groups you manage."],
  ["Your data, your region", "Documents, vectors, logs and traces stay in your account. Connectors read from the systems your team already uses."],
  ["Your model provider", "Bedrock, Azure OpenAI or Gemini on Google Cloud, or whichever provider your security team has approved."],
  ["Your tooling", "Your CI/CD, secrets manager and monitoring, so there’s no new console for your team to learn."],
];

/** The client’s cloud first; the default stack is only the starting point when there is nothing to fit into. */
export function CloudFit({ defaults }: { defaults: string[] }) {
  return (
    <>
      <ul className="adapt">
        {ADAPT.map(([t, d], i) => (
          <Reveal as="li" key={t} delay={i % 3}>
            <h3>{t}</h3>
            <p>{d}</p>
          </Reveal>
        ))}
      </ul>
      <div className="adapt-default">
        <span>Default stack, when there’s nothing to fit into</span>
        <ul className="stackline">
          {defaults.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </div>
      <StackMap />
    </>
  );
}

export function StackMap() {
  return (
    <>
      <p>
        Every default piece has an equivalent in each cloud. These are deployment mappings, not claims that all three
        clouds have been deployed. Identity is always the first migration question, and a BullMQ worker doesn’t automatically consume
        SQS, Cloud Tasks or Service Bus: crash and duplicate-delivery tests re-run on the new transport.
      </p>
      <DataTable
        head={["Capability", "Default", "AWS", "Google Cloud", "Azure"]}
        rows={[
          ["API and async compute", "Render service, workers, cron", "ECS/Fargate", "Cloud Run services and jobs", "Container Apps and Jobs"],
          ["Dispatch and schedules", "BullMQ + Redis, Postgres outbox", "SQS + EventBridge Scheduler", "Cloud Tasks, Pub/Sub, Cloud Scheduler", "Service Bus, scheduled jobs"],
          ["State, vectors, objects", "Supabase Postgres, pgvector, Storage", "RDS PostgreSQL + pgvector, S3", "Cloud SQL + pgvector, Cloud Storage", "Flexible Server + pgvector, Blob"],
          ["Model and search", "Approved LLM and embedder, pgvector + Postgres FTS", "Bedrock; OpenSearch where justified", "Gemini on Google Cloud", "Foundry / Azure OpenAI, AI Search"],
          ["Extraction", "Parser/OCR, transcription, frame workers", "Textract, Transcribe", "Document AI, Speech-to-Text", "Document Intelligence, AI Speech"],
          ["Identity, secrets, logs", "Supabase Auth or OIDC, app telemetry", "IAM roles, Secrets Manager, CloudWatch", "Service accounts, Secret Manager, Cloud Logging", "Entra ID, Key Vault, Azure Monitor"],
        ]}
      />
    </>
  );
}
