import { listOverrides, listWeeklyRules } from "@/lib/availability-admin";
import {
  createOverrideAction,
  deleteOverrideAction,
  saveWeeklyRulesAction,
} from "./actions";

const DAYS = [
  { key: "sun", label: "Sunday", dayOfWeek: 0 },
  { key: "mon", label: "Monday", dayOfWeek: 1 },
  { key: "tue", label: "Tuesday", dayOfWeek: 2 },
  { key: "wed", label: "Wednesday", dayOfWeek: 3 },
  { key: "thu", label: "Thursday", dayOfWeek: 4 },
  { key: "fri", label: "Friday", dayOfWeek: 5 },
  { key: "sat", label: "Saturday", dayOfWeek: 6 },
];

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export default async function AvailabilityPage() {
  const [weekly, overrides] = await Promise.all([listWeeklyRules(), listOverrides()]);
  const byDay = new Map(weekly.map((r) => [r.dayOfWeek, r]));

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-xl font-semibold">Availability</h1>

      <form
        action={saveWeeklyRulesAction}
        className="mt-6 flex flex-col gap-2 rounded-xl border border-line p-4"
      >
        <h2 className="font-medium">Weekly hours</h2>
        {DAYS.map((day) => {
          const rule = byDay.get(day.dayOfWeek);
          return (
            <div key={day.key} className="flex items-center gap-3">
              <label className="flex w-32 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name={`${day.key}_enabled`}
                  defaultChecked={Boolean(rule)}
                />
                {day.label}
              </label>
              <input
                type="time"
                name={`${day.key}_start`}
                defaultValue={rule ? toHHMM(rule.startMinute) : "09:00"}
                className="rounded-lg border border-line bg-transparent px-2 py-1 text-sm"
              />
              <span className="text-muted">to</span>
              <input
                type="time"
                name={`${day.key}_end`}
                defaultValue={rule ? toHHMM(rule.endMinute) : "17:00"}
                className="rounded-lg border border-line bg-transparent px-2 py-1 text-sm"
              />
            </div>
          );
        })}
        <button
          type="submit"
          className="mt-2 self-start rounded-full bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          Save weekly hours
        </button>
      </form>

      <div className="mt-8 rounded-xl border border-line p-4">
        <h2 className="font-medium">Date overrides</h2>
        <div className="mt-3 flex flex-col gap-2">
          {overrides.map((o) => (
            <div key={o.id} className="flex items-center justify-between text-sm">
              <span>
                {o.date} —{" "}
                {o.isClosed
                  ? "closed"
                  : `${toHHMM(o.startMinute!)}–${toHHMM(o.endMinute!)}`}
                {o.note ? ` (${o.note})` : ""}
              </span>
              <form action={deleteOverrideAction}>
                <input type="hidden" name="id" value={o.id} />
                <button className="text-red-500">Remove</button>
              </form>
            </div>
          ))}
          {overrides.length === 0 ? (
            <p className="text-sm text-muted">No overrides yet.</p>
          ) : null}
        </div>

        <form
          action={createOverrideAction}
          className="mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-4"
        >
          <label className="flex flex-col gap-1 text-xs text-muted">
            Date
            <input
              type="date"
              name="date"
              required
              className="rounded-lg border border-line bg-transparent px-2 py-1 text-sm text-foreground"
            />
          </label>
          <label className="flex items-center gap-1 text-xs text-muted">
            <input type="checkbox" name="isClosed" />
            Closed all day
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Start
            <input
              type="time"
              name="startMinute"
              className="rounded-lg border border-line bg-transparent px-2 py-1 text-sm text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            End
            <input
              type="time"
              name="endMinute"
              className="rounded-lg border border-line bg-transparent px-2 py-1 text-sm text-foreground"
            />
          </label>
          <input
            name="note"
            placeholder="Note (optional)"
            className="rounded-lg border border-line bg-transparent px-2 py-1 text-sm"
          />
          <button
            type="submit"
            className="rounded-full border border-line px-3 py-1.5 text-sm"
          >
            Add
          </button>
        </form>
      </div>
    </main>
  );
}
