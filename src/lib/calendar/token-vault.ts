import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const VERSION = "v1";

export function encryptCalendarToken(value: string) {
  const key = getKey(); const iv = randomBytes(12); const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [VERSION, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), encrypted.toString("base64url")].join(".");
}

export function decryptCalendarToken(value: string) {
  const [version, iv, tag, encrypted] = value.split("."); if (version !== VERSION || !iv || !tag || !encrypted) throw new Error("INVALID_TOKEN_CIPHERTEXT");
  const decipher = createDecipheriv("aes-256-gcm", getKey(), Buffer.from(iv, "base64url")); decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64url")), decipher.final()]).toString("utf8");
}

export function calendarTokenVaultConfigured() { try { getKey(); return true; } catch { return false; } }

function getKey() {
  const encoded = process.env.CALENDAR_TOKEN_ENCRYPTION_KEY; if (!encoded) throw new Error("CALENDAR_TOKEN_ENCRYPTION_KEY_NOT_CONFIGURED");
  const key = Buffer.from(encoded, "base64"); if (key.length !== 32) throw new Error("CALENDAR_TOKEN_ENCRYPTION_KEY_INVALID"); return key;
}

