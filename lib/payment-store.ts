import { promises as fs } from "node:fs";
import path from "node:path";

export interface PaymentSession {
  sessionId: string;
  customerEmail: string | null;
  paidAt: string;
  eventType: string;
}

interface PaymentStore {
  sessions: Record<string, PaymentSession>;
}

const DEFAULT_STORE: PaymentStore = { sessions: {} };
const STORE_PATH = path.join(process.cwd(), "data", "payments.json");

async function ensureStoreFile(): Promise<void> {
  const directory = path.dirname(STORE_PATH);
  await fs.mkdir(directory, { recursive: true });

  try {
    await fs.access(STORE_PATH);
  } catch {
    await fs.writeFile(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), "utf8");
  }
}

async function readStore(): Promise<PaymentStore> {
  await ensureStoreFile();
  const raw = await fs.readFile(STORE_PATH, "utf8");

  try {
    const parsed = JSON.parse(raw) as PaymentStore;
    if (!parsed.sessions || typeof parsed.sessions !== "object") {
      return DEFAULT_STORE;
    }

    return parsed;
  } catch {
    return DEFAULT_STORE;
  }
}

async function writeStore(store: PaymentStore): Promise<void> {
  await ensureStoreFile();
  await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function markSessionPaid(
  sessionId: string,
  customerEmail: string | null,
  eventType: string
): Promise<void> {
  if (!sessionId) {
    return;
  }

  const store = await readStore();
  store.sessions[sessionId] = {
    sessionId,
    customerEmail,
    paidAt: new Date().toISOString(),
    eventType
  };

  await writeStore(store);
}

export async function getPaidSession(
  sessionId: string
): Promise<PaymentSession | null> {
  if (!sessionId) {
    return null;
  }

  const store = await readStore();
  return store.sessions[sessionId] ?? null;
}
