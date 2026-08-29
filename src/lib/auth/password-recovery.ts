import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const passwordRecoveryMaxAgeSeconds = 10 * 60;

export const passwordRecoveryCookieName = "bizaito_password_recovery";

export const passwordRecoveryCookieOptions = {
  httpOnly: true,
  maxAge: passwordRecoveryMaxAgeSeconds,
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export function createPasswordRecoveryMarker(userId: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + passwordRecoveryMaxAgeSeconds;
  const payload = `${userId}.${expiresAt}`;
  const encodedPayload = Buffer.from(payload).toString("base64url");
  return `${encodedPayload}.${signPayload(encodedPayload)}`;
}

export function verifyPasswordRecoveryMarker(marker: string, userId: string) {
  const [encodedPayload, suppliedSignature, ...unexpected] = marker.split(".");
  if (!encodedPayload || !suppliedSignature || unexpected.length > 0) return false;

  const expectedSignature = signPayload(encodedPayload);
  const suppliedBuffer = Buffer.from(suppliedSignature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    return false;
  }

  const payload = Buffer.from(encodedPayload, "base64url").toString("utf8");
  const separatorIndex = payload.lastIndexOf(".");
  if (separatorIndex < 1) return false;

  const markerUserId = payload.slice(0, separatorIndex);
  const expiresAt = Number(payload.slice(separatorIndex + 1));
  return (
    markerUserId === userId &&
    Number.isSafeInteger(expiresAt) &&
    expiresAt >= Math.floor(Date.now() / 1000)
  );
}

function signPayload(payload: string) {
  const signingKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!signingKey) throw new Error("Password recovery signing is not configured.");

  return createHmac("sha256", signingKey)
    .update(`bizaito-password-recovery:${payload}`)
    .digest("base64url");
}
