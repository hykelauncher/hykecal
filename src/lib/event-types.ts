import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { eventTypes } from "@/db/schema";

/**
 * Event type CRUD, shared between the dashboard's Server Actions and the
 * `/api/v1/admin/event-types` routes — one implementation behind both, so
 * the API and the dashboard can never quietly drift apart.
 */

const SLUG_PATTERN = /^[a-z0-9-]{1,100}$/;

export type EventTypeInput = {
  slug: string;
  name: string;
  description?: string | null;
  durationMinutes: number;
  bufferBeforeMinutes?: number;
  bufferAfterMinutes?: number;
};

export type EventTypeResult =
  | { ok: true; eventType: typeof eventTypes.$inferSelect }
  | { ok: false; error: string };

function validate(input: EventTypeInput): string | null {
  if (!SLUG_PATTERN.test(input.slug)) {
    return "Slug must be lowercase letters, numbers and hyphens only.";
  }
  if (!input.name.trim()) return "Name is required.";
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes <= 0) {
    return "Duration must be a positive number of minutes.";
  }
  if (
    input.bufferBeforeMinutes != null &&
    (!Number.isInteger(input.bufferBeforeMinutes) || input.bufferBeforeMinutes < 0)
  ) {
    return "Buffer before must be zero or more minutes.";
  }
  if (
    input.bufferAfterMinutes != null &&
    (!Number.isInteger(input.bufferAfterMinutes) || input.bufferAfterMinutes < 0)
  ) {
    return "Buffer after must be zero or more minutes.";
  }
  return null;
}

export async function listEventTypes(params: { activeOnly: boolean }) {
  const db = getDb();
  const all = await db.query.eventTypes.findMany({
    orderBy: (t, { asc }) => asc(t.createdAt),
  });
  return params.activeOnly ? all.filter((e) => e.active) : all;
}

export async function getEventTypeBySlug(slug: string) {
  const db = getDb();
  return db.query.eventTypes.findFirst({ where: eq(eventTypes.slug, slug) });
}

export async function createEventType(
  input: EventTypeInput,
): Promise<EventTypeResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  const db = getDb();
  try {
    const [eventType] = await db
      .insert(eventTypes)
      .values({
        slug: input.slug,
        name: input.name.trim(),
        description: input.description?.trim() || null,
        durationMinutes: input.durationMinutes,
        bufferBeforeMinutes: input.bufferBeforeMinutes ?? 0,
        bufferAfterMinutes: input.bufferAfterMinutes ?? 0,
      })
      .returning();
    return { ok: true, eventType };
  } catch {
    return { ok: false, error: `An event type with slug "${input.slug}" already exists.` };
  }
}

export async function updateEventType(
  id: string,
  input: Partial<EventTypeInput> & { active?: boolean },
): Promise<EventTypeResult> {
  const db = getDb();
  const existing = await db.query.eventTypes.findFirst({
    where: eq(eventTypes.id, id),
  });
  if (!existing) return { ok: false, error: "Event type not found." };

  const merged: EventTypeInput = {
    slug: input.slug ?? existing.slug,
    name: input.name ?? existing.name,
    description: input.description ?? existing.description,
    durationMinutes: input.durationMinutes ?? existing.durationMinutes,
    bufferBeforeMinutes: input.bufferBeforeMinutes ?? existing.bufferBeforeMinutes,
    bufferAfterMinutes: input.bufferAfterMinutes ?? existing.bufferAfterMinutes,
  };
  const error = validate(merged);
  if (error) return { ok: false, error };

  try {
    const [eventType] = await db
      .update(eventTypes)
      .set({
        ...merged,
        name: merged.name.trim(),
        description: merged.description?.trim() || null,
        active: input.active ?? existing.active,
        updatedAt: new Date(),
      })
      .where(eq(eventTypes.id, id))
      .returning();
    return { ok: true, eventType };
  } catch {
    return { ok: false, error: `An event type with slug "${merged.slug}" already exists.` };
  }
}

export async function deleteEventType(id: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(eventTypes)
    .where(eq(eventTypes.id, id))
    .returning({ id: eventTypes.id });
  return deleted.length > 0;
}
