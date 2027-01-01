/**
 * 2027-01-01 대표님 확정 (#265393·#265667) — 전 사이트 공통 접수 재시도.
 *  · `/api/leads` 로 접수하다 일시 실패(네트워크 끊김·5xx)하면 800ms 뒤 1회 자동 재시도한다.
 *  · 4xx(입력 값 오류 등)는 다시 보내도 같으므로 재시도하지 않고 그 사유를 그대로 돌려준다.
 */
export interface LeadPostResult {
  ok: boolean;
  status: number;
  payload: { ok?: boolean; message?: string; lead?: { id: string; name: string; email: string; createdAt?: string } } | null;
}

export async function postLeadWithRetry(body: unknown): Promise<LeadPostResult> {
  const once = async (): Promise<LeadPostResult> => {
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await res.json().catch(() => null)) as LeadPostResult["payload"];
      return { ok: res.ok, status: res.status, payload };
    } catch {
      return { ok: false, status: 0, payload: null };
    }
  };
  let result = await once();
  if (!result.ok && (result.status === 0 || result.status >= 500)) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    result = await once();
  }
  return result;
}
