import { corsJson, corsPreflight } from "@/lib/cors";
import { listEventTypes } from "@/lib/event-types";

export async function GET() {
  const eventTypes = await listEventTypes({ activeOnly: true });
  return corsJson({
    eventTypes: eventTypes.map((e) => ({
      slug: e.slug,
      name: e.name,
      description: e.description,
      durationMinutes: e.durationMinutes,
    })),
  });
}

export async function OPTIONS() {
  return corsPreflight();
}
