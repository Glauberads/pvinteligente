import type { TrackingEvent } from "../schema";

type MetaUserData = {
  client_ip_address?: string;
  client_user_agent?: string;
  fbp?: string;
  fbc?: string;
};

type MetaEventContext = {
  ip?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
  url?: string;
};

const EVENT_MAP: Record<string, string> = {
  page_view: "ViewContent",
  qualified_lead: "Lead",
  high_intent_user: "Lead",
  whatsapp_click: "Contact",
  checkout_click: "InitiateCheckout",
  purchase_initiated: "InitiateCheckout",
  purchase_completed: "Purchase"
};

export async function sendToMeta(event: TrackingEvent, context: MetaEventContext) {
  const pixelId = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!pixelId || !accessToken) {
    return { sent: false, error: "Meta env missing" };
  }

  const metaEventName = EVENT_MAP[event.event_name] || "Custom";
  const userData: MetaUserData = {
    client_ip_address: context.ip,
    client_user_agent: context.userAgent,
    fbp: context.fbp,
    fbc: context.fbc
  };

  const payload = {
    data: [
      {
        event_name: metaEventName,
        event_time: Math.floor(new Date(event.timestamp).getTime() / 1000),
        event_id: event.event_id,
        action_source: "website",
        event_source_url: context.url,
        user_data: userData,
        custom_data: {
          content_name: event.event_name,
          value: event.value,
          currency: event.currency,
          page_version: event.page_version,
          section: event.section,
          score: event.score
        }
      }
    ]
  };

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${accessToken}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }
  );

  return { sent: response.ok, error: response.ok ? undefined : await response.text() };
}
