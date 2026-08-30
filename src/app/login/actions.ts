"use server";

import { redirect } from "next/navigation";
import { checkPassword, setSessionCookie } from "@/lib/auth";

export async function login(
  _prevState: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  const password = String(formData.get("password") || "");

  if (!checkPassword(password)) {
    return { error: "Wrong password." };
  }

  const ok = await setSessionCookie();
  if (!ok) {
    return {
      error:
        "Login isn't configured on this deployment yet (SESSION_SECRET is missing).",
    };
  }

  redirect("/dashboard");
}
