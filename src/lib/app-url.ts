/**
 * The canonical URL this deployment is reachable at — used for cancellation
 * links mailed out and returned from the API.
 *
 * `NEXT_PUBLIC_APP_URL` is the answer once a real domain is set. Until then,
 * `VERCEL_PROJECT_PRODUCTION_URL` (set automatically by Vercel) is the
 * deployment's own host, so a fresh deploy never mails out a dead
 * `localhost` link. Falls back to localhost only for local dev.
 */
export function getAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}
