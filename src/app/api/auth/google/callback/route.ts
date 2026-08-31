import { NextResponse } from "next/server";
import { connectFromCode } from "@/lib/google-calendar";
import { getAppUrl } from "@/lib/app-url";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  const settingsUrl = `${getAppUrl()}/settings`;

  if (error || !code) {
    return NextResponse.redirect(`${settingsUrl}?google=denied`);
  }

  const ok = await connectFromCode(code);
  return NextResponse.redirect(`${settingsUrl}?google=${ok ? "connected" : "error"}`);
}
