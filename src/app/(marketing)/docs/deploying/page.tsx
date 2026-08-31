export default function DocsDeployingPage() {
  return (
    <article className="pt-10">
      <h1 className="font-display text-3xl font-bold">Deploying your own</h1>
      <p className="mt-4 leading-relaxed text-muted">
        HykeCal deploys to Vercel with a Neon Postgres database. Every step below is something you
        run yourself — account-bound setup like this can&apos;t be done on your behalf.
      </p>

      <pre className="mt-6 overflow-x-auto rounded-xl bg-surface-muted p-4 text-sm leading-relaxed">
        <code>{`git clone https://github.com/hykelauncher/hykecal.git
cd hykecal
npm install

vercel link                    # links this folder to a Vercel project
vercel integration add neon    # provisions Postgres, sets DATABASE_URL etc.
vercel env pull                # writes .env.local

npm run db:push                # creates the tables`}</code>
      </pre>

      <p className="mt-4 leading-relaxed text-muted">
        Then apply <code>sql/booking-exclusion-constraint.sql</code> by hand (via <code>psql</code>{" "}
        or the Neon SQL editor) — Drizzle doesn&apos;t model Postgres exclusion constraints, so it
        lives outside the schema file.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Required environment variables</h2>
      <p className="mt-3 leading-relaxed text-muted">
        <code>ADMIN_PASSWORD</code>, <code>SESSION_SECRET</code>, and <code>HYKECAL_API_KEY</code>{" "}
        for auth (all fail closed if unset); <code>RESEND_API_KEY</code>/<code>EMAIL_FROM</code>{" "}
        for booking emails; <code>GOOGLE_CLIENT_ID</code>/<code>GOOGLE_CLIENT_SECRET</code> for
        Google Calendar sync (optional — the settings page shows &quot;Not set up&quot; without
        them, nothing breaks).
      </p>

      <pre className="mt-4 overflow-x-auto rounded-xl bg-surface-muted p-4 text-sm leading-relaxed">
        <code>{`vercel env add ADMIN_PASSWORD
vercel env add SESSION_SECRET       # openssl rand -hex 32
vercel env add HYKECAL_API_KEY      # openssl rand -hex 32
vercel deploy --prod`}</code>
      </pre>
    </article>
  );
}
