import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { settings } from "@/db/schema";

/**
 * The singleton settings row. `id` is always 1 — enforced here, not in the
 * schema, since Drizzle/Postgres have no first-class "exactly one row"
 * constraint worth reaching for over just always reading/writing id=1.
 */

export async function getSettings() {
  const db = getDb();
  const existing = await db.query.settings.findFirst({
    where: eq(settings.id, 1),
  });
  if (existing) return existing;

  const [created] = await db.insert(settings).values({ id: 1 }).returning();
  return created;
}

export async function updateSettings(input: {
  ownerName?: string;
  ownerEmail?: string;
  timezone?: string;
  minNoticeMinutes?: number;
  maxAdvanceDays?: number;
}) {
  await getSettings(); // ensures the row exists before updating it
  const db = getDb();
  const [updated] = await db
    .update(settings)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(settings.id, 1))
    .returning();
  return updated;
}
