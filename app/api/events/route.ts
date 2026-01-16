import { NextRequest, NextResponse } from "next/server";
import { trackingEventSchema } from "../../../lib/tracking/schema";
import { ingestEvent } from "../../../lib/tracking/server/ingest";
import { getRecentEvents } from "../../../lib/storage";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = trackingEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = req.headers.get("user-agent") || undefined;
  const fbp = req.cookies.get("_fbp")?.value;
  const fbc = req.cookies.get("_fbc")?.value;
  const url = req.headers.get("referer") || undefined;

  const result = await ingestEvent(parsed.data, { ip, userAgent, fbp, fbc, url });

  return NextResponse.json({ ok: true, ...result });
}

export async function GET(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const limit = Number(req.nextUrl.searchParams.get("limit") || "100");
  const eventName = req.nextUrl.searchParams.get("event_name") || undefined;

  const events = await getRecentEvents(limit, eventName);
  return NextResponse.json({ events });
}
