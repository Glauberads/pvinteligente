import { NextRequest, NextResponse } from "next/server";
import { webhookSchema } from "../../../../lib/tracking/schema";
import { hasMpPayment, storeMpPayment } from "../../../../lib/storage";
import { ingestEvent } from "../../../../lib/tracking/server/ingest";

function validateWebhook(req: NextRequest) {
  const secret = process.env.MP_WEBHOOK_SECRET || process.env.MP_WEBHOOK_TOKEN;
  if (!secret) return true;
  const headerToken = req.headers.get("x-webhook-token") || req.headers.get("x-signature");
  const urlSecret = req.nextUrl.searchParams.get("secret") || req.nextUrl.searchParams.get("token");
  return headerToken === secret || urlSecret === secret;
}

function parseExternalReference(externalReference?: string | null) {
  if (!externalReference) return {} as { session_id?: string; event_id?: string; page_version?: string };
  const parts = externalReference.split("|");
  const map: Record<string, string> = {};
  parts.forEach((part) => {
    const [key, value] = part.split(":");
    if (key && value) {
      map[key] = value;
    }
  });
  return {
    session_id: map.sid,
    event_id: map.eid,
    page_version: map.pv
  };
}

export async function POST(req: NextRequest) {
  if (!validateWebhook(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = webhookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: true });
  }

  const paymentId = parsed.data.data.id;
  if (!paymentId) {
    return NextResponse.json({ ok: true });
  }

  if (await hasMpPayment(paymentId)) {
    return NextResponse.json({ ok: true, deduped: true });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return NextResponse.json({ error: "MP_ACCESS_TOKEN missing" }, { status: 500 });
  }

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      return NextResponse.json({ ok: true, error: "Failed to fetch payment" });
    }

    const payment = await response.json();
    const status = payment.status || "unknown";
    const preferenceId = payment.preference_id || null;
    const amount = payment.transaction_amount || null;
    const externalReference = payment.external_reference || null;
    const { session_id, page_version } = parseExternalReference(externalReference);

    await storeMpPayment({
      payment_id: paymentId,
      preference_id: preferenceId,
      session_id: session_id,
      status,
      amount,
      updated_at: new Date()
    });

    if (status === "approved" && session_id) {
      await ingestEvent(
        {
          event_id: crypto.randomUUID(),
          event_name: "purchase_completed",
          timestamp: new Date().toISOString(),
          session_id,
          page_path: "/obrigado",
          page_version: page_version || "v1",
          device: "desktop",
          timezone: "UTC",
          locale: "pt-BR",
          currency: "BRL",
          value: amount || undefined,
          mp_payment_id: paymentId,
          mp_preference_id: preferenceId || undefined
        },
        {
          ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
          userAgent: req.headers.get("user-agent") || undefined,
          fbp: req.cookies.get("_fbp")?.value,
          fbc: req.cookies.get("_fbc")?.value,
          url: req.headers.get("referer") || undefined
        }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: true, error: (error as Error).message });
  }
}
