import type { TrackingEvent } from "../schema";

const GA_ENDPOINT = "https://www.google-analytics.com/mp/collect";

export async function sendToGa4(event: TrackingEvent) {
  const measurementId = process.env.GA4_MEASUREMENT_ID;
  const apiSecret = process.env.GA4_API_SECRET;

  if (!measurementId || !apiSecret) {
    return { sent: false, error: "GA4 env missing" };
  }

  const payload = {
    client_id: event.session_id,
    events: [
      {
        name: event.event_name,
        params: {
          event_id: event.event_id,
          page_path: event.page_path,
          page_version: event.page_version,
          section: event.section,
          scroll_percent: event.scroll_percent,
          time_on_page: event.time_on_page,
          section_time_spent: event.section_time_spent,
          score: event.score,
          currency: event.currency,
          value: event.value,
          mp_preference_id: event.mp_preference_id,
          mp_payment_id: event.mp_payment_id
        }
      }
    ]
  };

  const url = `${GA_ENDPOINT}?measurement_id=${measurementId}&api_secret=${apiSecret}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return { sent: response.ok, error: response.ok ? undefined : await response.text() };
}
