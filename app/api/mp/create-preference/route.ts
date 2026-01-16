import { NextRequest, NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { createPreferenceSchema } from "../../../../lib/tracking/schema";
import { getMpClient } from "../../../../lib/mp/client";
import { buildPreferencePayload, getUnitPrice } from "../../../../lib/mp/preference";
import { ingestEvent } from "../../../../lib/tracking/server/ingest";
import { storeMpPreference } from "../../../../lib/storage";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createPreferenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const client = getMpClient();
    const preference = new Preference(client);
    const payload = buildPreferencePayload(parsed.data);
    const response = await preference.create({ body: payload });

    const preferenceId = response.id;
    const initPoint = response.init_point;

    if (!preferenceId || !initPoint) {
      return NextResponse.json({ error: "Failed to create preference" }, { status: 500 });
    }

    await storeMpPreference({
      preference_id: preferenceId,
      session_id: parsed.data.session_id,
      event_id: parsed.data.event_id,
      offer_id: parsed.data.offer_id,
      value: getUnitPrice(),
      status: "created",
      created_at: new Date()
    });

    await ingestEvent(
      {
        event_id: crypto.randomUUID(),
        event_name: "purchase_initiated",
        timestamp: new Date().toISOString(),
        session_id: parsed.data.session_id,
        page_path: "/venda",
        page_version: parsed.data.page_version,
        device: "desktop",
        timezone: "UTC",
        locale: "pt-BR",
        currency: "BRL",
        value: getUnitPrice(),
        mp_preference_id: preferenceId,
        utm_source: parsed.data.utm_source,
        utm_medium: parsed.data.utm_medium,
        utm_campaign: parsed.data.utm_campaign,
        utm_term: parsed.data.utm_term,
        utm_content: parsed.data.utm_content
      },
      {
        ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
        userAgent: req.headers.get("user-agent") || undefined,
        fbp: req.cookies.get("_fbp")?.value,
        fbc: req.cookies.get("_fbc")?.value,
        url: req.headers.get("referer") || undefined
      }
    );

    return NextResponse.json({
      init_point: initPoint,
      sandbox_init_point: response.sandbox_init_point,
      preference_id: preferenceId
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
