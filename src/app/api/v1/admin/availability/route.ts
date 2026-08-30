import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { listOverrides, listWeeklyRules } from "@/lib/availability-admin";

export async function GET(request: Request) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [weekly, overrides] = await Promise.all([listWeeklyRules(), listOverrides()]);
  return NextResponse.json({ weekly, overrides });
}
