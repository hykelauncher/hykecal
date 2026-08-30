import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { replaceWeeklyRules } from "@/lib/availability-admin";

export async function PUT(request: Request) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.rules)) {
    return NextResponse.json({ error: "Expected { rules: [...] }." }, { status: 400 });
  }

  const rules = body.rules.map((r: Record<string, unknown>) => ({
    dayOfWeek: Number(r.dayOfWeek),
    startMinute: Number(r.startMinute),
    endMinute: Number(r.endMinute),
  }));

  const result = await replaceWeeklyRules(rules);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ rules });
}
