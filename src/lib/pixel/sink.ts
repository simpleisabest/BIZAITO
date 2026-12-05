/**
 * 픽셀 이벤트 저장소.
 *
 * 코스트 제로 원칙에 따라 DB 마이그레이션 없이 동작한다.
 * - 기본 Sink: 프로세스 메모리 링버퍼(검사·통계용) + 구조화 로그 1줄(감사용).
 * - 개인정보(이메일·전화·이름·IP)는 저장하지 않는다. 방문자 ID 는 불투명 무작위 값이다.
 * - 영구 저장이 필요해지면 recordPixelEvent 를 호출하는 Sink 만 교체하면 된다.
 */

import type { PixelConsentState } from "./consent";

export type PixelRecord = Readonly<{
  id: string;
  event: string;
  path: string;
  occurredAt: string;
  consent: PixelConsentState;
  identified: boolean;
  retargetingEligible: boolean;
  /** 동의가 있을 때만 채운다. 없으면 null. */
  visitorId: string | null;
  /** 같은 불투명 ID 로 다시 온 방문인가. */
  returning: boolean;
  metadata: Readonly<Record<string, string | number | boolean>>;
}>;

export type PixelStats = Readonly<{
  total: number;
  identified: number;
  retargetingEligible: number;
  returning: number;
  byEvent: Readonly<Record<string, number>>;
  since: string | null;
  capacity: number;
  durable: boolean;
}>;

const capacity = 1000;
const records: PixelRecord[] = [];
let total = 0;
let identifiedTotal = 0;
let retargetingTotal = 0;
let returningTotal = 0;
let since: string | null = null;
const byEvent: Record<string, number> = {};

function newRecordId(): string {
  const random =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID().replace(/-/g, "")
      : Math.random().toString(36).slice(2);
  return `pxe_${random}`;
}

export type RecordPixelInput = Readonly<{
  event: string;
  path: string;
  consent: PixelConsentState;
  identified: boolean;
  retargetingEligible: boolean;
  visitorId: string | null;
  returning: boolean;
  metadata: Readonly<Record<string, string | number | boolean>>;
  occurredAt?: string;
}>;

export function recordPixelEvent(input: RecordPixelInput): PixelRecord {
  const record: PixelRecord = Object.freeze({
    id: newRecordId(),
    event: input.event,
    path: input.path,
    occurredAt: input.occurredAt ?? new Date().toISOString(),
    consent: input.consent,
    identified: input.identified,
    retargetingEligible: input.retargetingEligible,
    visitorId: input.visitorId,
    returning: input.returning,
    metadata: Object.freeze({ ...input.metadata }),
  });

  records.push(record);
  if (records.length > capacity) records.splice(0, records.length - capacity);

  total += 1;
  if (record.identified) identifiedTotal += 1;
  if (record.retargetingEligible) retargetingTotal += 1;
  if (record.returning) returningTotal += 1;
  byEvent[record.event] = (byEvent[record.event] ?? 0) + 1;
  if (!since) since = record.occurredAt;

  // 감사 로그: 개인정보와 원문 쿼리는 담지 않는다.
  try {
    console.info(
      JSON.stringify({
        type: "pixel_event",
        id: record.id,
        event: record.event,
        path: record.path,
        at: record.occurredAt,
        identified: record.identified,
        retargetingEligible: record.retargetingEligible,
        returning: record.returning,
        consent: record.consent,
        metadata: record.metadata,
      }),
    );
  } catch {
    // 로그 실패가 요청을 막지 않는다.
  }

  return record;
}

export function listPixelEvents(limit = 50): readonly PixelRecord[] {
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 0), capacity) : 50;
  return records.slice(-safeLimit);
}

export function pixelStats(): PixelStats {
  return {
    total,
    identified: identifiedTotal,
    retargetingEligible: retargetingTotal,
    returning: returningTotal,
    byEvent: { ...byEvent },
    since,
    capacity,
    durable: false,
  };
}

export function resetPixelStore(): void {
  records.length = 0;
  total = 0;
  identifiedTotal = 0;
  retargetingTotal = 0;
  returningTotal = 0;
  since = null;
  for (const key of Object.keys(byEvent)) delete byEvent[key];
}
