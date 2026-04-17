import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const dataPath = path.join(process.cwd(), "data", "checkout-sessions.json");

type CheckoutSession = {
  id: string;
  createdAt: string;
  usedAt?: string;
  paid?: boolean;
};

type CheckoutStore = {
  sessions: Record<string, CheckoutSession>;
};

async function readStore(): Promise<CheckoutStore> {
  try {
    const contents = await fs.readFile(dataPath, "utf8");
    return JSON.parse(contents) as CheckoutStore;
  } catch {
    return { sessions: {} };
  }
}

async function writeStore(store: CheckoutStore): Promise<void> {
  await fs.mkdir(path.dirname(dataPath), { recursive: true });
  await fs.writeFile(dataPath, JSON.stringify(store, null, 2), "utf8");
}

function secret() {
  return process.env.LEMON_SQUEEZY_WEBHOOK_SECRET || "dev-secret";
}

export function createSignedSessionToken(sessionId: string): string {
  const hmac = crypto.createHmac("sha256", secret());
  hmac.update(sessionId);
  return hmac.digest("hex");
}

export function verifySignedSessionToken(sessionId: string, signature: string): boolean {
  const expected = createSignedSessionToken(sessionId);
  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(signature, "utf8");
  if (expectedBuffer.length !== receivedBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

export async function createCheckoutSession(): Promise<{ sessionId: string; signature: string }> {
  const id = crypto.randomUUID();
  const store = await readStore();
  store.sessions[id] = { id, createdAt: new Date().toISOString(), paid: false };
  await writeStore(store);
  return { sessionId: id, signature: createSignedSessionToken(id) };
}

export async function markCheckoutPaid(sessionId: string): Promise<void> {
  const store = await readStore();
  if (!store.sessions[sessionId]) return;
  store.sessions[sessionId].paid = true;
  await writeStore(store);
}

export async function consumePaidSession(sessionId: string): Promise<boolean> {
  const store = await readStore();
  const session = store.sessions[sessionId];
  if (!session || !session.paid || session.usedAt) return false;

  const ageMs = Date.now() - new Date(session.createdAt).getTime();
  if (ageMs > 1000 * 60 * 60 * 24) return false;

  store.sessions[sessionId].usedAt = new Date().toISOString();
  await writeStore(store);
  return true;
}

export function buildCheckoutUrl(sessionId: string, signature: string): string {
  const storeId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID;
  const productId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID;

  if (!storeId) throw new Error("Missing NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID");
  if (!productId) throw new Error("Missing NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID");

  const successUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/purchase/success?sid=${sessionId}&sig=${signature}`;
  const checkoutBase = `https://checkout.lemonsqueezy.com/buy/${productId}`;
  const params = new URLSearchParams({
    embed: "1",
    media: "0",
    logo: "0",
    checkout_data_custom_session_id: sessionId,
    checkout_data_custom_store_id: storeId,
    checkout_success_url: successUrl
  });

  return `${checkoutBase}?${params.toString()}`;
}
