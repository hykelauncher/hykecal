"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";
import { Toggle } from "@/components/ui/toggle";
import { saveWeeklyRulesAction } from "./actions";

const DAYS = [
  { key: "sun", label: "Sunday", dayOfWeek: 0 },
  { key: "mon", label: "Monday", dayOfWeek: 1 },
  { key: "tue", label: "Tuesday", dayOfWeek: 2 },
  { key: "wed", label: "Wednesday", dayOfWeek: 3 },
  { key: "thu", label: "Thursday", dayOfWeek: 4 },
  { key: "fri", label: "Friday", dayOfWeek: 5 },
  { key: "sat", label: "Saturday", dayOfWeek: 6 },
] as const;

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function WeeklyHoursForm({
  initial,
}: {
  initial: { dayOfWeek: number; startMinute: number; endMinute: number }[];
}) {
  const byDay = new Map(initial.map((r) => [r.dayOfWeek, r]));
  const [state, setState] = useState(() =>
    Object.fromEntries(
      DAYS.map((d) => {
        const rule = byDay.get(d.dayOfWeek);
        return [
          d.key,
          {
            enabled: Boolean(rule),
            start: rule ? toHHMM(rule.startMinute) : "09:00",
            end: rule ? toHHMM(rule.endMinute) : "17:00",
          },
        ];
      }),
    ) as Record<string, { enabled: boolean; start: string; end: string }>,
  );

  return (
    <form action={saveWeeklyRulesAction} className="flex flex-col gap-1">
      {DAYS.map((day) => {
        const row = state[day.key];
        return (
          <div key={day.key} className="flex items-center gap-4 rounded-xl px-2 py-2 hover:bg-surface-muted">
            <div className="w-32 shrink-0">
              <Toggle
                checked={row.enabled}
                onChange={(v) => setState((s) => ({ ...s, [day.key]: { ...s[day.key], enabled: v } }))}
                label={day.label}
              />
            </div>
            <input type="hidden" name={`${day.key}_enabled`} value={row.enabled ? "on" : ""} />
            {row.enabled ? (
              <>
                <Input
                  type="time"
                  value={row.start}
                  onChange={(e) => setState((s) => ({ ...s, [day.key]: { ...s[day.key], start: e.target.value } }))}
                  className="w-32"
                />
                <span className="text-sm text-muted">to</span>
                <Input
                  type="time"
                  value={row.end}
                  onChange={(e) => setState((s) => ({ ...s, [day.key]: { ...s[day.key], end: e.target.value } }))}
                  className="w-32"
                />
                <input type="hidden" name={`${day.key}_start`} value={row.start} />
                <input type="hidden" name={`${day.key}_end`} value={row.end} />
              </>
            ) : (
              <span className="text-sm text-muted">Unavailable</span>
            )}
          </div>
        );
      })}
      <Button type="submit" className="mt-4 self-start">
        Save weekly hours
      </Button>
    </form>
  );
}
