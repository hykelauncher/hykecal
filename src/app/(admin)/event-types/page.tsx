import { listEventTypes } from "@/lib/event-types";
import { Card, Badge, Button, Input, Textarea, Label } from "@/components/ui";
import { IconCalendarClock, IconTrash, IconLink } from "@/components/icons";
import {
  createEventTypeAction,
  deleteEventTypeAction,
  toggleEventTypeActiveAction,
} from "./actions";

export default async function EventTypesPage() {
  const eventTypes = await listEventTypes({ activeOnly: false });

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="font-display text-2xl font-bold">Event types</h1>
      <p className="mt-1 text-muted">The kinds of meetings people can book with you.</p>

      <div className="mt-6 flex flex-col gap-3">
        {eventTypes.map((e) => (
          <Card key={e.id} className="flex items-center justify-between gap-4 !p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <IconCalendarClock className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{e.name}</p>
                  {!e.active ? <Badge tone="muted">Inactive</Badge> : null}
                </div>
                <p className="flex items-center gap-1 text-sm text-muted">
                  <IconLink className="h-3.5 w-3.5" />
                  /book/{e.slug} · {e.durationMinutes} min
                  {e.bufferBeforeMinutes || e.bufferAfterMinutes
                    ? ` · buffer ${e.bufferBeforeMinutes}/${e.bufferAfterMinutes}m`
                    : ""}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <form action={toggleEventTypeActiveAction}>
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="active" value={String(e.active)} />
                <Button variant="secondary" size="sm" type="submit">
                  {e.active ? "Deactivate" : "Activate"}
                </Button>
              </form>
              <form action={deleteEventTypeAction}>
                <input type="hidden" name="id" value={e.id} />
                <Button variant="danger" size="sm" type="submit" aria-label="Delete">
                  <IconTrash className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </Card>
        ))}
        {eventTypes.length === 0 ? (
          <Card className="text-center text-sm text-muted">No event types yet.</Card>
        ) : null}
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg font-bold">New event type</h2>
        <form action={createEventTypeAction} className="mt-4 flex flex-col gap-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="15 min call" required />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" placeholder="15-min-call" required pattern="[a-z0-9-]+" />
          </div>
          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="durationMinutes">Duration (min)</Label>
              <Input id="durationMinutes" name="durationMinutes" type="number" min={1} required defaultValue={30} />
            </div>
            <div>
              <Label htmlFor="bufferBeforeMinutes">Buffer before</Label>
              <Input id="bufferBeforeMinutes" name="bufferBeforeMinutes" type="number" min={0} defaultValue={0} />
            </div>
            <div>
              <Label htmlFor="bufferAfterMinutes">Buffer after</Label>
              <Input id="bufferAfterMinutes" name="bufferAfterMinutes" type="number" min={0} defaultValue={0} />
            </div>
          </div>
          <Button type="submit" className="self-start">
            Create event type
          </Button>
        </form>
      </Card>
    </div>
  );
}
