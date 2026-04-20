import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";

interface OrderRecord {
  orderId: string;
  email?: string;
  status: "paid" | "refunded" | "test";
  updatedAt: string;
}

interface LicenseDb {
  orders: Record<string, OrderRecord>;
}

const DATA_DIRECTORY = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIRECTORY, "licenses.json");
const ACCESS_COOKIE = "adc_access";

const readDb = async (): Promise<LicenseDb> => {
  await mkdir(DATA_DIRECTORY, { recursive: true });

  try {
    const raw = await readFile(DB_PATH, "utf8");
    return JSON.parse(raw) as LicenseDb;
  } catch {
    return { orders: {} };
  }
};

const writeDb = async (db: LicenseDb): Promise<void> => {
  await mkdir(DATA_DIRECTORY, { recursive: true });
  await writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
};

const getSecret = (): string => {
  const configured = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET?.trim();
  if (configured) return configured;

  return "development-secret-change-in-production";
};

const safeEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);

  if (bufA.length !== bufB.length) return false;

  return timingSafeEqual(bufA, bufB);
};

export const verifyLemonSignature = (rawBody: string, signature: string | null): boolean => {
  if (!signature) return false;

  const digest = createHmac("sha256", getSecret()).update(rawBody).digest("hex");
  return safeEqual(digest, signature);
};

export const markOrderPaid = async (
  orderId: string,
  status: OrderRecord["status"],
  email?: string
): Promise<void> => {
  const db = await readDb();

  db.orders[orderId] = {
    orderId,
    status,
    email,
    updatedAt: new Date().toISOString()
  };

  await writeDb(db);
};

export const isOrderEligible = async (orderId: string): Promise<boolean> => {
  const db = await readDb();
  const order = db.orders[orderId];

  if (!order) return false;
  return order.status === "paid" || order.status === "test";
};

const signPayload = (payload: string): string => {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
};

export const createAccessToken = (orderId: string): string => {
  const nonce = randomBytes(10).toString("hex");
  const payload = Buffer.from(JSON.stringify({ orderId, nonce, ts: Date.now() })).toString("base64url");
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
};

export const verifyAccessToken = (token: string | undefined): { valid: boolean; orderId?: string } => {
  if (!token) return { valid: false };

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return { valid: false };
  if (!safeEqual(signPayload(payload), signature)) return { valid: false };

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      orderId?: string;
      ts?: number;
    };

    if (!parsed.orderId) return { valid: false };

    const age = Date.now() - (parsed.ts ?? 0);
    const maxAge = 1000 * 60 * 60 * 24 * 31;
    if (age > maxAge) return { valid: false };

    return { valid: true, orderId: parsed.orderId };
  } catch {
    return { valid: false };
  }
};

export const setAccessCookieHeader = (token: string): string => {
  const maxAge = 60 * 60 * 24 * 31;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ACCESS_COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
};

export const clearAccessCookieHeader = (): string => {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ACCESS_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`;
};

export const getAccessFromCookies = async (): Promise<{ hasAccess: boolean; orderId?: string }> => {
  const store = await cookies();
  const token = store.get(ACCESS_COOKIE)?.value;
  const parsed = verifyAccessToken(token);

  if (!parsed.valid || !parsed.orderId) {
    return { hasAccess: false };
  }

  const eligible = await isOrderEligible(parsed.orderId);
  return {
    hasAccess: eligible,
    orderId: eligible ? parsed.orderId : undefined
  };
};
