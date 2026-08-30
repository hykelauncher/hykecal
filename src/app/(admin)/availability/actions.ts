"use server";

import { revalidatePath } from "next/cache";
import {
  createOverride,
  deleteOverride,
  replaceWeeklyRules,
  type WeeklyRuleInput,
} from "@/lib/availability-admin";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * One row per day in the dashboard UI, each optionally enabled with a single
 * start/end time — a simplified view over a model that actually supports
 * several ranges per day. Anyone needing a lunch-break gap can still get one
 * via the API directly; the UI trades that off for a form that fits on one
 * screen.
 */
export async function saveWeeklyRulesAction(formData: FormData) {
  const rules: WeeklyRuleInput[] = [];
  DAY_KEYS.forEach((key, dayOfWeek) => {
    if (formData.get(`${key}_enabled`) !== "on") return;
    const start = String(formData.get(`${key}_start`) || "");
    const end = String(formData.get(`${key}_end`) || "");
    if (!start || !end) return;
    rules.push({ dayOfWeek, startMinute: toMinutes(start), endMinute: toMinutes(end) });
  });

  const result = await replaceWeeklyRules(rules);
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/availability");
}

export async function createOverrideAction(formData: FormData) {
  const isClosed = String(formData.get("isClosed") || "") === "on";
  const start = String(formData.get("startMinute") || "");
  const end = String(formData.get("endMinute") || "");

  const result = await createOverride({
    date: String(formData.get("date") || ""),
    isClosed,
    startMinute: !isClosed && start ? toMinutes(start) : null,
    endMinute: !isClosed && end ? toMinutes(end) : null,
    note: String(formData.get("note") || ""),
  });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/availability");
}

export async function deleteOverrideAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  await deleteOverride(id);
  revalidatePath("/availability");
}
