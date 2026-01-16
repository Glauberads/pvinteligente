import type { TrackingEvent } from "./schema";
import { captureUtms, getStoredUtms } from "./utm";
import { getDeviceType } from "./utils";
import { getOrCreateSessionId, getPageVersion } from "./session";

export type EventParams = Partial<TrackingEvent> & { event_name: string };

export function getBasePayload() {
  const session_id = getOrCreateSessionId();
  const page_version = getPageVersion();
  const utms = captureUtms();
  return {
    session_id,
    page_version,
    ...getStoredUtms(),
    ...utms
  };
}

export function buildEvent(params: EventParams): TrackingEvent {
  return {
    event_id: params.event_id || crypto.randomUUID(),
    event_name: params.event_name,
    timestamp: new Date().toISOString(),
    session_id: params.session_id || getOrCreateSessionId(),
    page_path: params.page_path || window.location.pathname,
    page_version: params.page_version || getPageVersion(),
    section: params.section,
    utm_source: params.utm_source,
    utm_medium: params.utm_medium,
    utm_campaign: params.utm_campaign,
    utm_term: params.utm_term,
    utm_content: params.utm_content,
    referrer: params.referrer || document.referrer || undefined,
    device: params.device || getDeviceType(),
    timezone: params.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: params.locale || navigator.language,
    scroll_percent: params.scroll_percent,
    time_on_page: params.time_on_page,
    section_time_spent: params.section_time_spent,
    score: params.score,
    currency: params.currency,
    value: params.value,
    mp_preference_id: params.mp_preference_id,
    mp_payment_id: params.mp_payment_id,
    consent_status: params.consent_status || "unknown",
    question_id: params.question_id
  };
}

export async function dispatchEvent(payload: TrackingEvent) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: payload.event_name, ...payload });

  await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}
