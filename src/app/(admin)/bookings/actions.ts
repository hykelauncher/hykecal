"use server";

import { revalidatePath } from "next/cache";
import { cancelBooking } from "@/lib/bookings";

export async function cancelBookingAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  await cancelBooking({ id }); // no token: owner-initiated
  revalidatePath("/bookings");
}
