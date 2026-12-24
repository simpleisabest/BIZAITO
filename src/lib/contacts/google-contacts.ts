import { after } from "next/server";

/**
 * DB 접수 → 대표님 구글 주소록 자동 저장 (2026-12-13 지시).
 *
 * BIZAITO 로 들어온 상담·문의·세일즈맨365 신청 1건을 대표님 Google 주소록에
 * 남긴다. 주소록은 Google Apps Script 웹앱(`work/google-contacts-webhook.md`)이 People API 로
 * 쓰고, 그 웹앱이 302 로 답하므로 리다이렉트를 따라가야 결과(JSON)가 온다.
 *
 * 원칙
 * - 접수 저장이 끝난 뒤에만 부른다(저장 실패한 신청은 주소록에도 남기지 않는다).
 * - 응답을 기다리지 않는다 — `after()` 로 응답을 보낸 뒤 실행한다. 주소록이 느리거나
 *   실패해도 신청 화면은 정상적으로 성공을 받는다.
 * - 보내는 항목은 접수에 이미 받은 이름·연락처·이메일·유입처·메모뿐이다. IP·브라우저 정보는 보내지 않는다.
 * - 웹앱 주소와 토큰은 저장소에 두지 않는다. 서버 환경변수
 *   `GOOGLE_CONTACTS_WEBHOOK_URL` · `GOOGLE_CONTACTS_WEBHOOK_TOKEN` 으로만 받는다.
 *   둘 중 하나라도 없으면 주소록 동기화만 조용히 건너뛴다(접수 저장은 그대로 진행).
 */
function contactsWebhookConfig(): { url: string; token: string } | null {
  const url = (process.env.GOOGLE_CONTACTS_WEBHOOK_URL ?? "").trim();
  const token = (process.env.GOOGLE_CONTACTS_WEBHOOK_TOKEN ?? "").trim();
  if (!url || !token || !url.startsWith("https://")) return null;
  return { url, token };
}

export type GoogleContactEntry = {
  name: string;
  phone?: string;
  email?: string;
  /** 유입처 — `BIZAITO:seo-audit` 처럼 어느 화면에서 왔는지 함께 남긴다. */
  source?: string;
  memo?: string;
};

async function postToGoogleContacts(entry: GoogleContactEntry): Promise<void> {
  const config = contactsWebhookConfig();
  if (!config) return;
  try {
    await fetch(config.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: config.token,
        name: entry.name ?? "",
        phone: entry.phone ?? "",
        email: entry.email ?? "",
        source: entry.source ?? "",
        memo: (entry.memo ?? "").slice(0, 350),
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    /* 주소록 동기화 실패는 접수에 영향을 주지 않는다 */
  }
}

/**
 * 접수 저장 성공 후 호출한다. 응답을 막지 않는다.
 * `after()` 를 쓸 수 없는 실행 환경(스크립트·테스트)에서는 그냥 백그라운드로 보낸다.
 */
export function scheduleGoogleContactSync(entry: GoogleContactEntry): void {
  if (!entry.name) return;
  try {
    after(() => postToGoogleContacts(entry));
  } catch {
    void postToGoogleContacts(entry);
  }
}
