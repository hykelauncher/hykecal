import { listEventTypes } from "@/lib/event-types";
import {
  createEventTypeAction,
  deleteEventTypeAction,
  toggleEventTypeActiveAction,
} from "./actions";

export default async function EventTypesPage() {
  const eventTypes = await listEventTypes({ activeOnly: false });

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-xl font-semibold">Event types</h1>

      <div className="mt-6 flex flex-col gap-3">
        {eventTypes.map((e) => (
          <div
            key={e.id}
            className="flex items-center justify-between gap-4 rounded-xl border border-line p-4"
          >
            <div>
              <p className="font-medium">
                {e.name}{" "}
                <span className="text-sm text-muted">/book/{e.slug}</span>
              </p>
              <p className="text-sm text-muted">
                {e.durationMinutes} min
                {e.bufferBeforeMinutes || e.bufferAfterMinutes
                  ? ` · buffer ${e.bufferBeforeMinutes}/${e.bufferAfterMinutes} min`
                  : ""}
                {!e.active ? " · inactive" : ""}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <form action={toggleEventTypeActiveAction}>
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="active" value={String(e.active)} />
                <button className="rounded-full border border-line px-3 py-1 text-sm">
                  {e.active ? "Deactivate" : "Activate"}
                </button>
              </form>
              <form action={deleteEventTypeAction}>
                <input type="hidden" name="id" value={e.id} />
                <button className="rounded-full border border-line px-3 py-1 text-sm text-red-500">
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}
        {eventTypes.length === 0 ? (
          <p className="text-sm text-muted">No event types yet.</p>
        ) : null}
      </div>

      <form
        action={createEventTypeAction}
        className="mt-8 flex flex-col gap-3 rounded-xl border border-line p-4"
      >
        <h2 className="font-medium">New event type</h2>
        <input
          name="name"
          placeholder="Name (e.g. 15 min call)"
          required
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
        />
        <input
          name="slug"
          placeholder="Slug (e.g. 15-min-call)"
          required
          pattern="[a-z0-9-]+"
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
        />
        <textarea
          name="description"
          placeholder="Description (optional)"
          rows={2}
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 text-xs text-muted">
            Duration (min)
            <input
              name="durationMinutes"
              type="number"
              min={1}
              required
              defaultValue={30}
              className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Buffer before (min)
            <input
              name="bufferBeforeMinutes"
              type="number"
              min={0}
              defaultValue={0}
              className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Buffer after (min)
            <input
              name="bufferAfterMinutes"
              type="number"
              min={0}
              defaultValue={0}
              className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-foreground"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-2 self-start rounded-full bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          Create
        </button>
      </form>
    </main>
  );
}
