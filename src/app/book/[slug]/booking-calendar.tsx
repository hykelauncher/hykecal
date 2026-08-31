"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Textarea, Label } from "@/components/ui";
import { IconArrowLeft, IconChevronRight } from "@/components/icons";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
/** Local calendar-date key (visitor's own timezone), not UTC. */
function dateKey(d: Date): string {
  return d.toLocaleDateString("en-CA");
}

/**
 * A month-grid picker — the pattern real schedulers use (highlighted days
 * you can click, times for the selected day appear below) rather than a
 * flat scrolling list of every slot for two weeks straight, which is what
 * this looked like before. Still just one endpoint: `GET /slots` for
 * whatever month is in view; only the presentation changed.
 */
export function BookingCalendar({ slug }: { slug: string }) {
  const router = useRouter();
  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(new Date()));
  const [slots, setSlots] = useState<Date[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    // The reset-to-loading state lives in the prev/next month click handlers
    // below (plain event handlers, not this effect) — calling setState
    // synchronously at the top of an effect body triggers a cascading-render
    // lint error, and the fetch callbacks are the only state this effect
    // itself needs to own.
    let ignore = false;
    const from = monthCursor;
    const to = addMonths(monthCursor, 1);
    fetch(
      `/api/v1/event-types/${encodeURIComponent(slug)}/slots?from=${from.toISOString()}&to=${to.toISOString()}`,
    )
      .then((r) => r.json())
      .then((data) => {
        if (ignore) return;
        setSlots((data.slots ?? []).map((s: string) => new Date(s)));
      })
      .catch(() => {
        if (!ignore) setLoadError("Couldn't load available times.");
      });
    return () => {
      ignore = true;
    };
  }, [monthCursor, slug]);

  function changeMonth(delta: number) {
    setMonthCursor((m) => addMonths(m, delta));
    setSlots(null);
    setLoadError(null);
    setSelectedDay(null);
    setSelectedTime(null);
  }

  const slotsByDay = useMemo(() => {
    const map = new Map<string, Date[]>();
    for (const s of slots ?? []) {
      const key = dateKey(s);
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return map;
  }, [slots]);

  const grid = useMemo(() => {
    const first = monthCursor;
    const startOffset = first.getDay(); // 0=Sun
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = [
      ...Array(startOffset).fill(null),
      ...Array.from({ length: days }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1)),
    ];
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [monthCursor]);

  async function handleBook(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedTime) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("/api/v1/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventTypeSlug: slug, start: selectedTime.toISOString(), name, email, notes }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitError(data.error || "Couldn't book that time.");
        setSubmitting(false);
        return;
      }
      router.push(`/book/${slug}/confirmed?cancelUrl=${encodeURIComponent(data.cancelUrl)}`);
    } catch {
      setSubmitError("Couldn't reach the server. Try again.");
      setSubmitting(false);
    }
  }

  if (selectedTime) {
    return (
      <form onSubmit={handleBook} className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => setSelectedTime(null)}
          className="flex items-center gap-1 self-start text-sm font-medium text-muted hover:text-foreground"
        >
          <IconArrowLeft className="h-4 w-4" /> Back
        </button>
        <p className="rounded-xl bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent">
          {selectedTime.toLocaleString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="notes">Anything to add? (optional)</Label>
          <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Booking…" : "Confirm booking"}
        </Button>
        {submitError ? <p className="text-sm text-accent-2">{submitError}</p> : null}
      </form>
    );
  }

  const monthLabel = monthCursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const todayKey = dateKey(new Date());

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-lg font-bold">{monthLabel}</p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="rounded-full p-2 text-muted hover:bg-surface-muted hover:text-foreground"
            aria-label="Previous month"
          >
            <IconArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="rounded-full p-2 text-muted hover:bg-surface-muted hover:text-foreground"
            aria-label="Next month"
          >
            <IconChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loadError ? <p className="text-sm text-accent-2">{loadError}</p> : null}

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LABELS.map((w, i) => (
          <div key={i} className="pb-2 text-xs font-semibold text-muted">
            {w}
          </div>
        ))}
        {grid.map((day, i) => {
          if (!day) return <div key={i} />;
          const key = dateKey(day);
          const hasSlots = (slotsByDay.get(key)?.length ?? 0) > 0;
          const isToday = key === todayKey;
          const selected = key === selectedDay;
          return (
            <button
              key={i}
              type="button"
              disabled={!hasSlots}
              onClick={() => setSelectedDay(key)}
              className={`aspect-square rounded-full text-sm font-medium transition ${
                selected
                  ? "bg-accent text-white"
                  : hasSlots
                    ? "bg-accent-soft text-accent hover:bg-accent hover:text-white"
                    : "text-muted/40"
              } ${isToday && !selected ? "ring-1 ring-inset ring-accent/40" : ""}`}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>

      {slots === null && !loadError ? (
        <p className="mt-6 text-center text-sm text-muted">Loading available times…</p>
      ) : null}

      {selectedDay ? (
        <div className="mt-6 border-t border-line pt-5">
          <p className="mb-3 text-sm font-semibold">
            {new Date(selectedDay).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <div className="flex flex-wrap gap-2">
            {(slotsByDay.get(selectedDay) ?? []).map((t) => (
              <button
                key={t.toISOString()}
                type="button"
                onClick={() => setSelectedTime(t)}
                className="rounded-pill border border-line px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent"
              >
                {t.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
