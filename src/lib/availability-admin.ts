import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { availabilityOverrides, weeklyAvailability } from "@/db/schema";

/** Weekly rules and date overrides CRUD, shared by the dashboard and API. */

export type WeeklyRuleInput = {
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
};

function validateRule(rule: WeeklyRuleInput): string | null {
  if (rule.dayOfWeek < 0 || rule.dayOfWeek > 6 || !Number.isInteger(rule.dayOfWeek)) {
    return "dayOfWeek must be an integer from 0 (Sunday) to 6 (Saturday).";
  }
  if (
    !Number.isInteger(rule.startMinute) ||
    !Number.isInteger(rule.endMinute) ||
    rule.startMinute < 0 ||
    rule.endMinute > 24 * 60 ||
    rule.startMinute >= rule.endMinute
  ) {
    return "startMinute/endMinute must be minutes since midnight, with start before end.";
  }
  return null;
}

export async function listWeeklyRules() {
  const db = getDb();
  return db
    .select()
    .from(weeklyAvailability)
    .orderBy(asc(weeklyAvailability.dayOfWeek), asc(weeklyAvailability.startMinute));
}

/** Full replace: the weekly grid is edited as a whole, not rule by rule. */
export async function replaceWeeklyRules(
  rules: WeeklyRuleInput[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  for (const rule of rules) {
    const error = validateRule(rule);
    if (error) return { ok: false, error };
  }

  // Sequential, not a transaction: the neon-http driver is one HTTP request
  // per query with no persistent connection to hold a transaction open, so
  // `db.transaction()` isn't available (same reason hykewebcreator's own
  // multi-step writes are plain sequential awaits, never wrapped in one).
  // A failed insert after the delete would leave the grid briefly empty —
  // an acceptable gap for a low-frequency admin edit, not a visitor-facing
  // path.
  const db = getDb();
  await db.delete(weeklyAvailability);
  if (rules.length > 0) {
    await db.insert(weeklyAvailability).values(rules);
  }
  return { ok: true };
}

export type OverrideInput = {
  date: string; // "YYYY-MM-DD"
  isClosed: boolean;
  startMinute?: number | null;
  endMinute?: number | null;
  note?: string | null;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function validateOverride(input: OverrideInput): string | null {
  if (!DATE_PATTERN.test(input.date)) return "date must be in YYYY-MM-DD form.";
  if (!input.isClosed) {
    if (
      input.startMinute == null ||
      input.endMinute == null ||
      !Number.isInteger(input.startMinute) ||
      !Number.isInteger(input.endMinute) ||
      input.startMinute < 0 ||
      input.endMinute > 24 * 60 ||
      input.startMinute >= input.endMinute
    ) {
      return "A non-closed override needs a valid startMinute/endMinute range.";
    }
  }
  return null;
}

export async function listOverrides() {
  const db = getDb();
  return db
    .select()
    .from(availabilityOverrides)
    .orderBy(asc(availabilityOverrides.date));
}

export async function createOverride(
  input: OverrideInput,
): Promise<{ ok: true; override: typeof availabilityOverrides.$inferSelect } | { ok: false; error: string }> {
  const error = validateOverride(input);
  if (error) return { ok: false, error };

  const db = getDb();
  try {
    const [override] = await db
      .insert(availabilityOverrides)
      .values({
        date: input.date,
        isClosed: input.isClosed,
        startMinute: input.isClosed ? null : input.startMinute,
        endMinute: input.isClosed ? null : input.endMinute,
        note: input.note?.trim() || null,
      })
      .returning();
    return { ok: true, override };
  } catch {
    return { ok: false, error: `An override for ${input.date} already exists.` };
  }
}

export async function deleteOverride(id: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(availabilityOverrides)
    .where(eq(availabilityOverrides.id, id))
    .returning({ id: availabilityOverrides.id });
  return deleted.length > 0;
}
