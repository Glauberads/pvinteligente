import type { TrackingEvent } from "../schema";
import { sendToGa4 } from "./ga4";
import { sendToMeta } from "./meta";
import { storeEvent, updateEventStatus } from "../../storage";

type ServerContext = {
  ip?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
  url?: string;
};

export async function ingestEvent(event: TrackingEvent, context: ServerContext) {
  const stored = await storeEvent(event);
  if (!stored.stored) {
    return { deduped: true };
  }

  const ga4Result = await sendToGa4(event);
  const metaResult = await sendToMeta(event, {
    ip: context.ip,
    userAgent: context.userAgent,
    fbp: context.fbp,
    fbc: context.fbc,
    url: context.url
  });

  const errors = [ga4Result.error, metaResult.error].filter(Boolean).join(" | ") || null;

  await updateEventStatus(event.event_id, {
    ga4_sent: ga4Result.sent,
    meta_sent: metaResult.sent,
    errors
  });

  return {
    deduped: false,
    ga4: ga4Result,
    meta: metaResult
  };
}
