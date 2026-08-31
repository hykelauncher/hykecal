import { listOverrides, listWeeklyRules } from "@/lib/availability-admin";
import { Card, Button, Input, Label } from "@/components/ui";
import { IconTrash } from "@/components/icons";
import { WeeklyHoursForm } from "./weekly-hours-form";
import { createOverrideAction, deleteOverrideAction } from "./actions";

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export default async function AvailabilityPage() {
  const [weekly, overrides] = await Promise.all([listWeeklyRules(), listOverrides()]);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="font-display text-2xl font-bold">Availability</h1>
      <p className="mt-1 text-muted">When people can actually book you.</p>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-bold">Weekly hours</h2>
        <div className="mt-4">
          <WeeklyHoursForm initial={weekly} />
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-bold">Date overrides</h2>
        <p className="mt-1 text-sm text-muted">
          Holidays, or a day with hours different from usual — these replace, not add to,
          that day&apos;s weekly hours.
        </p>

        <div className="mt-4 flex flex-col gap-2">
          {overrides.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between rounded-xl bg-surface-muted px-4 py-2.5 text-sm"
            >
              <span>
                <strong className="font-semibold">{o.date}</strong> —{" "}
                {o.isClosed ? "closed" : `${toHHMM(o.startMinute!)}–${toHHMM(o.endMinute!)}`}
                {o.note ? ` (${o.note})` : ""}
              </span>
              <form action={deleteOverrideAction}>
                <input type="hidden" name="id" value={o.id} />
                <button type="submit" className="text-accent-2" aria-label="Remove">
                  <IconTrash className="h-4 w-4" />
                </button>
              </form>
            </div>
          ))}
          {overrides.length === 0 ? <p className="text-sm text-muted">No overrides yet.</p> : null}
        </div>

        <form
          action={createOverrideAction}
          className="mt-5 flex flex-wrap items-end gap-3 border-t border-line pt-5"
        >
          <div>
            <Label htmlFor="date">Date</Label>
            <Input id="date" type="date" name="date" required className="w-40" />
          </div>
          <label className="mb-2.5 flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="isClosed" className="h-4 w-4 accent-accent" />
            Closed all day
          </label>
          <div>
            <Label htmlFor="startMinute">Start</Label>
            <Input id="startMinute" type="time" name="startMinute" className="w-32" />
          </div>
          <div>
            <Label htmlFor="endMinute">End</Label>
            <Input id="endMinute" type="time" name="endMinute" className="w-32" />
          </div>
          <Input name="note" placeholder="Note (optional)" className="w-40" />
          <Button type="submit" variant="secondary">
            Add
          </Button>
        </form>
      </Card>
    </div>
  );
}
