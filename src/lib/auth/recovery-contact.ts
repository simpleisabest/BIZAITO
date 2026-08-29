import "server-only";

import { createHmac, randomInt } from "node:crypto";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const recoveryChallengeLifetimeMinutes = 10;

export function normalizeRecoveryEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidRecoveryEmail(value: string) {
  return value.length <= 320 && emailPattern.test(value);
}

export function createRecoveryCode() {
  return String(randomInt(100000, 1000000));
}

export function hashRecoveryValue(value: string, scope: "destination" | "token") {
  const key = process.env.ACCOUNT_RECOVERY_HMAC_KEY;
  if (!key) throw new Error("Account recovery signing is not configured.");
  return createHmac("sha256", key)
    .update(`bizaito-account-recovery:${scope}:${value}`)
    .digest("hex");
}

export function maskEmail(value: string) {
  const [localPart, domain] = value.split("@");
  if (!localPart || !domain) return "확인할 수 없음";
  const visibleLength = Math.min(2, localPart.length);
  return `${localPart.slice(0, visibleLength)}${"*".repeat(Math.max(3, localPart.length - visibleLength))}@${domain}`;
}

export async function sendRecoveryVerificationEmail({ code, destination, purpose }: {
  code: string;
  destination: string;
  purpose: "find_login_email" | "register_recovery_email";
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RECOVERY_EMAIL_FROM;
  if (!apiKey || !from) throw new Error("Recovery email delivery is not configured.");

  const title = purpose === "find_login_email" ? "로그인 아이디 찾기" : "복구 이메일 인증";
  const response = await fetch("https://api.resend.com/emails", {
    body: JSON.stringify({
      from,
      html: `<div style="font-family:sans-serif;line-height:1.6"><h1>${title}</h1><p>BIZAITO 인증코드는 다음과 같습니다.</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p><p>${recoveryChallengeLifetimeMinutes}분 안에 입력해 주세요. 요청하지 않았다면 이 메일을 무시하세요.</p></div>`,
      subject: `[BIZAITO] ${title} 인증코드`,
      to: [destination],
    }),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    method: "POST",
  });
  if (!response.ok) throw new Error(`Recovery email delivery failed (${response.status}).`);
}
