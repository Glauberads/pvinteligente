import { PrismaClient } from "@prisma/client";
import { promises as fs } from "fs";
import path from "path";
import type { TrackingEvent } from "../tracking/schema";

const prisma = new PrismaClient();
const usePrisma = Boolean(process.env.DATABASE_URL);

const DATA_DIR = path.join(process.cwd(), "data");
const EVENTS_FILE = path.join(DATA_DIR, "events.jsonl");
const MP_PREF_FILE = path.join(DATA_DIR, "mp_preferences.jsonl");
const MP_PAY_FILE = path.join(DATA_DIR, "mp_payments.jsonl");

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function appendJsonLine(filePath: string, payload: unknown) {
  await ensureDataDir();
  await fs.appendFile(filePath, `${JSON.stringify(payload)}\n`, "utf8");
}

async function readJsonLines<T>(filePath: string): Promise<T[]> {
  try {
    const content = await fs.readFile(filePath, "utf8");
    return content
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as T);
  } catch {
    return [];
  }
}

export type EventRecord = {
  event_id: string;
  session_id: string;
  event_name: string;
  payload: TrackingEvent;
  created_at: Date;
  ga4_sent: boolean;
  meta_sent: boolean;
  errors?: string | null;
};

export async function storeEvent(event: TrackingEvent) {
  if (usePrisma) {
    const existing = await prisma.events.findUnique({ where: { event_id: event.event_id } });
    if (existing) {
      return { stored: false, existing: true, record: existing };
    }
    const record = await prisma.events.create({
      data: {
        event_id: event.event_id,
        session_id: event.session_id,
        event_name: event.event_name,
        payload: event as unknown as object,
        ga4_sent: false,
        meta_sent: false
      }
    });
    return { stored: true, existing: false, record };
  }

  const entries = await readJsonLines<EventRecord>(EVENTS_FILE);
  const existing = entries.find((item) => item.event_id === event.event_id);
  if (existing) {
    return { stored: false, existing: true, record: existing };
  }

  const record: EventRecord = {
    event_id: event.event_id,
    session_id: event.session_id,
    event_name: event.event_name,
    payload: event,
    created_at: new Date(event.timestamp),
    ga4_sent: false,
    meta_sent: false
  };
  await appendJsonLine(EVENTS_FILE, record);
  return { stored: true, existing: false, record };
}

export async function updateEventStatus(event_id: string, updates: Partial<EventRecord>) {
  if (usePrisma) {
    return prisma.events.update({
      where: { event_id },
      data: {
        ga4_sent: updates.ga4_sent,
        meta_sent: updates.meta_sent,
        errors: updates.errors
      }
    });
  }

  const entries = await readJsonLines<EventRecord>(EVENTS_FILE);
  const next = entries.map((item) =>
    item.event_id === event_id
      ? {
          ...item,
          ga4_sent: updates.ga4_sent ?? item.ga4_sent,
          meta_sent: updates.meta_sent ?? item.meta_sent,
          errors: updates.errors ?? item.errors
        }
      : item
  );
  await ensureDataDir();
  await fs.writeFile(EVENTS_FILE, next.map((item) => JSON.stringify(item)).join("\n") + "\n");
}

export async function getRecentEvents(limit = 100, eventName?: string) {
  if (usePrisma) {
    return prisma.events.findMany({
      where: eventName ? { event_name: eventName } : undefined,
      orderBy: { created_at: "desc" },
      take: limit
    });
  }
  const entries = await readJsonLines<EventRecord>(EVENTS_FILE);
  const filtered = eventName ? entries.filter((item) => item.event_name === eventName) : entries;
  return filtered.slice(-limit).reverse();
}

export async function getEventById(event_id: string) {
  if (usePrisma) {
    return prisma.events.findUnique({ where: { event_id } });
  }
  const entries = await readJsonLines<EventRecord>(EVENTS_FILE);
  return entries.find((item) => item.event_id === event_id);
}

export type MpPreferenceRecord = {
  preference_id: string;
  session_id: string;
  event_id: string;
  offer_id: string;
  value: number;
  status: string;
  created_at: Date;
};

export async function storeMpPreference(record: MpPreferenceRecord) {
  if (usePrisma) {
    return prisma.mpPreferences.upsert({
      where: { preference_id: record.preference_id },
      create: {
        preference_id: record.preference_id,
        session_id: record.session_id,
        event_id: record.event_id,
        offer_id: record.offer_id,
        value: record.value,
        status: record.status
      },
      update: {
        status: record.status
      }
    });
  }
  await appendJsonLine(MP_PREF_FILE, record);
}

export async function getRecentPreferences(limit = 20) {
  if (usePrisma) {
    return prisma.mpPreferences.findMany({ orderBy: { created_at: "desc" }, take: limit });
  }
  const entries = await readJsonLines<MpPreferenceRecord>(MP_PREF_FILE);
  return entries.slice(-limit).reverse();
}

export type MpPaymentRecord = {
  payment_id: string;
  preference_id?: string | null;
  session_id?: string | null;
  status: string;
  amount?: number | null;
  updated_at: Date;
};

export async function hasMpPayment(payment_id: string) {
  if (usePrisma) {
    const existing = await prisma.mpPayments.findUnique({ where: { payment_id } });
    return Boolean(existing);
  }
  const entries = await readJsonLines<MpPaymentRecord>(MP_PAY_FILE);
  return entries.some((item) => item.payment_id === payment_id);
}

export async function storeMpPayment(record: MpPaymentRecord) {
  if (usePrisma) {
    return prisma.mpPayments.upsert({
      where: { payment_id: record.payment_id },
      create: {
        payment_id: record.payment_id,
        preference_id: record.preference_id,
        session_id: record.session_id,
        status: record.status,
        amount: record.amount
      },
      update: {
        status: record.status,
        amount: record.amount,
        preference_id: record.preference_id,
        session_id: record.session_id
      }
    });
  }
  await appendJsonLine(MP_PAY_FILE, record);
}

export async function getRecentPayments(limit = 20) {
  if (usePrisma) {
    return prisma.mpPayments.findMany({ orderBy: { updated_at: "desc" }, take: limit });
  }
  const entries = await readJsonLines<MpPaymentRecord>(MP_PAY_FILE);
  return entries.slice(-limit).reverse();
}

export async function disconnectStorage() {
  if (usePrisma) {
    await prisma.$disconnect();
  }
}
