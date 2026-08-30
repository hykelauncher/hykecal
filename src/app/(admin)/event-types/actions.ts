"use server";

import { revalidatePath } from "next/cache";
import {
  createEventType,
  deleteEventType,
  updateEventType,
} from "@/lib/event-types";

export async function createEventTypeAction(formData: FormData) {
  const result = await createEventType({
    slug: String(formData.get("slug") || ""),
    name: String(formData.get("name") || ""),
    description: String(formData.get("description") || ""),
    durationMinutes: Number(formData.get("durationMinutes")),
    bufferBeforeMinutes: Number(formData.get("bufferBeforeMinutes") || 0),
    bufferAfterMinutes: Number(formData.get("bufferAfterMinutes") || 0),
  });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/event-types");
}

export async function toggleEventTypeActiveAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  const active = String(formData.get("active") || "") === "true";
  const result = await updateEventType(id, { active: !active });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/event-types");
}

export async function deleteEventTypeAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  await deleteEventType(id);
  revalidatePath("/event-types");
}
