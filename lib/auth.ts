import crypto from "node:crypto";

export const ACCESS_COOKIE_NAME = "adc_access";
const DEFAULT_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30;

interface AccessPayload {
  sub: string;
  scope: "paid";
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.STRIPE_WEBHOOK_SECRET ??
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ??
    "local-dev-accessibility-dev-checker-secret"
  );
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(input.length / 4) * 4, "=");

  return Buffer.from(padded, "base64");
}

function createSignature(payloadSegment: string): string {
  const hmac = crypto.createHmac("sha256", getSigningSecret());
  hmac.update(payloadSegment);
  return base64UrlEncode(hmac.digest());
}

export function createAccessToken(
  subject: string,
  ttlSeconds = DEFAULT_TOKEN_TTL_SECONDS
): string {
  const payload: AccessPayload = {
    sub: subject,
    scope: "paid",
    exp: Math.floor(Date.now() / 1000) + ttlSeconds
  };

  const payloadSegment = base64UrlEncode(JSON.stringify(payload));
  const signatureSegment = createSignature(payloadSegment);

  return `${payloadSegment}.${signatureSegment}`;
}

export function verifyAccessToken(token?: string | null): AccessPayload | null {
  if (!token) {
    return null;
  }

  const [payloadSegment, signatureSegment] = token.split(".");
  if (!payloadSegment || !signatureSegment) {
    return null;
  }

  const expectedSignature = createSignature(payloadSegment);

  const providedBuffer = Buffer.from(signatureSegment);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      base64UrlDecode(payloadSegment).toString("utf8")
    ) as AccessPayload;

    if (payload.scope !== "paid") {
      return null;
    }

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    if (!payload.sub) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function extractTokenFromHeaders(headers: Headers): string | null {
  const directToken = headers.get("x-access-token");
  if (directToken) {
    return directToken;
  }

  const authHeader = headers.get("authorization");
  if (!authHeader) {
    return null;
  }

  const [scheme, value] = authHeader.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !value) {
    return null;
  }

  return value;
}

export function hasPaidAccess(
  headers: Headers,
  cookieToken?: string | null
): boolean {
  if (verifyAccessToken(cookieToken)) {
    return true;
  }

  const headerToken = extractTokenFromHeaders(headers);
  return Boolean(verifyAccessToken(headerToken));
}

export function accessCookieOptions(maxAgeSeconds = DEFAULT_TOKEN_TTL_SECONDS): {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
} {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds
  };
}
