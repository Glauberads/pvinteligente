import type { TrackingEvent } from "../tracking/schema";

export type PreferenceContext = {
  session_id: string;
  event_id: string;
  page_version: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  offer_id: string;
};

export function buildPreferencePayload(context: PreferenceContext) {
  const title = process.env.MP_PRODUCT_TITLE || "Oferta Premium";
  const description = process.env.MP_PRODUCT_DESCRIPTION || "Oferta com tracking avançado";
  const unitPrice = Number(process.env.MP_UNIT_PRICE || "497");

  return {
    items: [
      {
        title,
        description,
        quantity: 1,
        currency_id: "BRL",
        unit_price: unitPrice
      }
    ],
    external_reference: `sid:${context.session_id}|eid:${context.event_id}|pv:${context.page_version}`,
    metadata: {
      session_id: context.session_id,
      event_id: context.event_id,
      page_version: context.page_version,
      offer_id: context.offer_id,
      utm_source: context.utm_source,
      utm_medium: context.utm_medium,
      utm_campaign: context.utm_campaign,
      utm_term: context.utm_term,
      utm_content: context.utm_content
    },
    back_urls: {
      success: process.env.MP_SUCCESS_URL,
      failure: process.env.MP_FAILURE_URL,
      pending: process.env.MP_PENDING_URL
    },
    notification_url: process.env.MP_WEBHOOK_URL
  };
}

export function getUnitPrice() {
  return Number(process.env.MP_UNIT_PRICE || "497");
}
