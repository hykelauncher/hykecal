import { computeAvailableSlots } from "@/lib/availability";
import { listOverrides, listWeeklyRules } from "@/lib/availability-admin";
import { corsJson, corsPreflight } from "@/lib/cors";
import { getEventTypeBySlug } from "@/lib/event-types";
import { loadBusyRanges } from "@/lib/bookings";
import { getClientIp, ipSlotsCountExceeded } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";

const MAX_RANGE_DAYS = 31;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (await ipSlotsCountExceeded(getClientIp(request))) {
    return corsJson({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const fromRaw = searchParams.get("from");
  const toRaw = searchParams.get("to");

  if (!fromRaw || !toRaw) {
    return corsJson({ error: "Both from and to query params are required." }, { status: 400 });
  }
  const rangeStart = new Date(fromRaw);
  const rangeEnd = new Date(toRaw);
  if (Number.isNaN(rangeStart.getTime()) || Number.isNaN(rangeEnd.getTime())) {
    return corsJson({ error: "from/to must be valid dates." }, { status: 400 });
  }
  if (rangeEnd <= rangeStart) {
    return corsJson({ error: "to must be after from." }, { status: 400 });
  }
  if (rangeEnd.getTime() - rangeStart.getTime() > MAX_RANGE_DAYS * DAY_MS) {
    return corsJson({ error: `Range can't exceed ${MAX_RANGE_DAYS} days.` }, { status: 400 });
  }

  const eventType = await getEventTypeBySlug(slug);
  if (!eventType || !eventType.active) {
    return corsJson({ error: "Unknown or inactive event type." }, { status: 404 });
  }

  const [settings, weeklyRules, overrides, busy] = await Promise.all([
    getSettings(),
    listWeeklyRules(),
    listOverrides(),
    loadBusyRanges({
      rangeStart: new Date(rangeStart.getTime() - DAY_MS),
      rangeEnd: new Date(rangeEnd.getTime() + DAY_MS),
    }),
  ]);

  const slots = computeAvailableSlots({
    weeklyRules,
    overrides,
    busy,
    eventType: {
      durationMinutes: eventType.durationMinutes,
      bufferBeforeMinutes: eventType.bufferBeforeMinutes,
      bufferAfterMinutes: eventType.bufferAfterMinutes,
    },
    timezone: settings.timezone,
    rangeStart,
    rangeEnd,
    minNoticeMinutes: settings.minNoticeMinutes,
  });

  return corsJson({ slots: slots.map((s) => s.toISOString()) });
}

export async function OPTIONS() {
  return corsPreflight();
}
