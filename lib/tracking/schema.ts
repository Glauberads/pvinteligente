import { z } from "zod";

export const trackingEventSchema = z.object({
  event_name: z.string(),
  event_id: z.string().uuid(),
  timestamp: z.string(),
  session_id: z.string().uuid(),
  page_path: z.string(),
  page_version: z.string(),
  section: z.string().optional(),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional(),
  referrer: z.string().optional(),
  device: z.enum(["mobile", "desktop"]),
  timezone: z.string(),
  locale: z.string(),
  scroll_percent: z.number().optional(),
  time_on_page: z.number().optional(),
  section_time_spent: z.number().optional(),
  score: z.number().optional(),
  currency: z.literal("BRL").optional(),
  value: z.number().optional(),
  mp_preference_id: z.string().optional(),
  mp_payment_id: z.string().optional(),
  consent_status: z.enum(["unknown", "granted", "denied"]).optional(),
  question_id: z.string().optional()
});

export type TrackingEvent = z.infer<typeof trackingEventSchema>;

export const createPreferenceSchema = z.object({
  session_id: z.string().uuid(),
  event_id: z.string().uuid(),
  page_version: z.string(),
  offer_id: z.string().default("default"),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional()
});

export const replayEventSchema = z.object({
  event_id: z.string().uuid()
});

export const webhookSchema = z.object({
  action: z.string().optional(),
  api_version: z.string().optional(),
  type: z.string().optional(),
  data: z.object({
    id: z.string().optional()
  })
});
