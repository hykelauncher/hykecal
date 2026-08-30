"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Fetches available slots for the next two weeks and lets a visitor pick
 * one and book it. Slots come back as UTC instants; grouping and labelling
 * them happens in the visitor's own browser timezone via `Intl` — no
 * library needed, since the browser already knows the visitor's zone.
 */
export function BookingCalendar({ slug }: { slug: string }) {
  const router = useRouter();
  const [slots, setSlots] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const from = new Date();
    const to = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    fetch(
      `/api/v1/event-types/${encodeURIComponent(slug)}/slots?from=${from.toISOString()}&to=${to.toISOString()}`,
    )
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .catch(() => setError("Couldn't load available times. Try refreshing."));
  }, [slug]);

  async function handleBook(event: React.FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventTypeSlug: slug, start: selected, name, email, notes }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Couldn't book that time.");
        setSubmitting(false);
        return;
      }
      router.push(`/book/${slug}/confirmed?cancelUrl=${encodeURIComponent(data.cancelUrl)}`);
    } catch {
      setError("Couldn't reach the server. Try again.");
      setSubmitting(false);
    }
  }

  if (error && slots === null) {
    return <p className="text-sm text-red-500">{error}</p>;
  }
  if (slots === null) {
    return <p className="text-sm text-muted">Loading available times…</p>;
  }
  if (slots.length === 0) {
    return <p className="text-sm text-muted">No times available in the next two weeks.</p>;
  }

  const grouped = new Map<string, string[]>();
  for (const iso of slots) {
    const date = new Date(iso);
    const key = date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    grouped.set(key, [...(grouped.get(key) ?? []), iso]);
  }

  if (selected) {
    return (
      <form onSubmit={handleBook} className="flex flex-col gap-3">
        <p className="text-sm">
          {new Date(selected).toLocaleString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        <input
          placeholder="Your name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="Your email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
        />
        <textarea
          placeholder="Anything to add? (optional)"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="rounded-full border border-line px-4 py-2 text-sm"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {submitting ? "Booking…" : "Confirm booking"}
          </button>
        </div>
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {[...grouped.entries()].map(([day, times]) => (
        <div key={day}>
          <p className="mb-2 text-sm font-medium text-muted">{day}</p>
          <div className="flex flex-wrap gap-2">
            {times.map((iso) => (
              <button
                key={iso}
                onClick={() => setSelected(iso)}
                className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-accent"
              >
                {new Date(iso).toLocaleTimeString(undefined, {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
