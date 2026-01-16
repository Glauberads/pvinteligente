import { NextRequest, NextResponse } from "next/server";
import { replayEventSchema } from "../../../../lib/tracking/schema";
import { ingestEvent } from "../../../../lib/tracking/server/ingest";
import { getEventById } from "../../../../lib/storage";

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = replayEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const existing = await getEventById(parsed.data.event_id);
  if (!existing) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const result = await ingestEvent(existing.payload, {
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    userAgent: req.headers.get("user-agent") || undefined,
    fbp: req.cookies.get("_fbp")?.value,
    fbc: req.cookies.get("_fbc")?.value,
    url: req.headers.get("referer") || undefined
  });

  return NextResponse.json({ ok: true, ...result });
}
