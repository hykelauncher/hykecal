"use server";

import { revalidatePath } from "next/cache";
import { updateSettings } from "@/lib/settings";
import { disconnect as disconnectGoogle } from "@/lib/google-calendar";

export async function saveSettingsAction(formData: FormData) {
  await updateSettings({
    ownerName: String(formData.get("ownerName") || ""),
    ownerEmail: String(formData.get("ownerEmail") || ""),
    timezone: String(formData.get("timezone") || "UTC"),
    minNoticeMinutes: Number(formData.get("minNoticeMinutes") || 60),
    maxAdvanceDays: Number(formData.get("maxAdvanceDays") || 60),
  });
  revalidatePath("/settings");
}

export async function disconnectGoogleAction() {
  await disconnectGoogle();
  revalidatePath("/settings");
}
