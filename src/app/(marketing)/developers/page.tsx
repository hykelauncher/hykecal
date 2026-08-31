import Link from "next/link";
import { Card, Badge, buttonClass } from "@/components/ui";

const PUBLIC_ENDPOINTS = [
  { method: "GET", path: "/api/v1/event-types", desc: "Active event types." },
  {
    method: "GET",
    path: "/api/v1/event-types/:slug/slots?from=&to=",
    desc: "Available UTC instants in a range (max 31 days).",
  },
  { method: "POST", path: "/api/v1/bookings", desc: "Create a booking." },
  { method: "DELETE", path: "/api/v1/bookings/:id?token=", desc: "Cancel your own booking." },
];

const ADMIN_ENDPOINTS = [
  { method: "GET/POST", path: "/api/v1/admin/event-types", desc: "List / create event types." },
  { method: "PATCH/DELETE", path: "/api/v1/admin/event-types/:id", desc: "Update / delete." },
  { method: "GET", path: "/api/v1/admin/availability", desc: "Weekly rules + date overrides." },
  { method: "PUT", path: "/api/v1/admin/availability/weekly", desc: "Replace the weekly grid." },
  { method: "GET/DELETE", path: "/api/v1/admin/bookings[/:id]", desc: "List / owner-cancel." },
];

export default function DevelopersPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="accent">For developers</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">Build on HykeCal</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        A plain HTTP API — no SDK required. Public endpoints are CORS-open, so you can call them
        straight from browser JS in any project. A typed npm client exists for convenience, not
        as a requirement.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="https://www.npmjs.com/package/hykecal-client"
          target="_blank"
          rel="noreferrer noopener"
          className={buttonClass("primary", "sm")}
        >
          npm install hykecal-client
        </a>
        <Link href="/book/15-min-call" className={buttonClass("secondary", "sm")}>
          Try the live demo
        </Link>
      </div>

      <h2 className="mt-12 font-display text-xl font-bold">Public endpoints</h2>
      <p className="mt-2 text-sm text-muted">
        No auth. Safe to call from browser code. Rate-limited per IP — booking creation: 5/hour,
        slot lookups: 60 per 10 minutes. A <code>429</code> means back off, not that something&apos;s
        broken.
      </p>
      <EndpointTable rows={PUBLIC_ENDPOINTS} />

      <h2 className="mt-10 font-display text-xl font-bold">Owner-authenticated endpoints</h2>
      <p className="mt-2 text-sm text-muted">
        Session cookie or <code>Authorization: Bearer &lt;HYKECAL_API_KEY&gt;</code>.
        Server-to-server only — never expose your API key in browser JS.
      </p>
      <EndpointTable rows={ADMIN_ENDPOINTS} />

      <h2 className="mt-12 font-display text-xl font-bold">Example: fetch available slots</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Card className="!p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            hykecal-client
          </p>
          <pre className="overflow-x-auto text-sm leading-relaxed">
            <code>{`import { createHykeCalClient } from "hykecal-client";

const hykecal = createHykeCalClient({
  baseUrl: "https://hykecal.vercel.app",
});

const slots = await hykecal.getSlots(
  "15-min-call",
  new Date(),
  new Date(Date.now() + 14 * 864e5),
);`}</code>
          </pre>
        </Card>
        <Card className="!p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Plain fetch
          </p>
          <pre className="overflow-x-auto text-sm leading-relaxed">
            <code>{`const res = await fetch(
  "https://hykecal.vercel.app/api/v1" +
  "/event-types/15-min-call/slots" +
  "?from=2026-09-01T00:00:00Z" +
  "&to=2026-09-14T00:00:00Z"
);
const { slots } = await res.json();`}</code>
          </pre>
        </Card>
      </div>

      <h2 className="mt-12 font-display text-xl font-bold">Example: create a booking</h2>
      <Card className="mt-4 !p-4">
        <pre className="overflow-x-auto text-sm leading-relaxed">
          <code>{`curl -X POST https://hykecal.vercel.app/api/v1/bookings \\
  -H "Content-Type: application/json" \\
  -d '{
    "eventTypeSlug": "15-min-call",
    "start": "2026-09-01T14:00:00.000Z",
    "name": "Ada Lovelace",
    "email": "ada@example.com"
  }'
# -> 201 { "id": "...", "cancelUrl": "..." }
# -> 409 if that slot's gone by the time this arrives`}</code>
        </pre>
      </Card>

      <p className="mt-8 text-sm text-muted">
        Full reference and error handling: see the{" "}
        <a
          href="https://github.com/hykelauncher/hykecal-client#readme"
          target="_blank"
          rel="noreferrer noopener"
          className="font-medium text-accent underline underline-offset-4"
        >
          hykecal-client README
        </a>{" "}
        or the <Link href="/docs" className="font-medium text-accent underline underline-offset-4">docs</Link>.
      </p>
    </main>
  );
}

function EndpointTable({
  rows,
}: {
  rows: { method: string; path: string; desc: string }[];
}) {
  return (
    <div className="mt-4 overflow-hidden rounded-card border border-line">
      {rows.map((r, i) => (
        <div
          key={r.path}
          className={`flex flex-wrap items-center gap-3 px-4 py-3 text-sm ${
            i > 0 ? "border-t border-line" : ""
          }`}
        >
          <span className="w-24 shrink-0 rounded-pill bg-accent-soft px-2.5 py-0.5 text-center text-xs font-bold text-accent">
            {r.method}
          </span>
          <code className="shrink-0 font-semibold">{r.path}</code>
          <span className="text-muted">{r.desc}</span>
        </div>
      ))}
    </div>
  );
}
