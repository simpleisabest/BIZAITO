/**
 * BIZAITO DATA RADAR — 공개 출처 자동 수집 스냅샷 타입.
 *
 * 원칙
 * - 공식 공개 피드(RSS·공개 목록)의 제목·기관·기간 같은 사실 정보만 담는다.
 * - 본문·첨부·연락처를 복제하지 않는다. 원문은 항상 공식 URL로 연결한다.
 * - 수집 실패는 숨기지 않고 `failures`에 남긴다. 화면도 같은 사실을 표시한다.
 */

export type RadarCategoryId =
  | "finance"
  | "management"
  | "startup"
  | "tech"
  | "hiring"
  | "export"
  | "domestic"
  | "policy"
  | "other";

export type RadarEntryStatus = "open" | "closing" | "open-ended" | "closed" | "unknown" | "announcement";

export type RadarEntry = Readonly<{
  /** 출처 접두어를 포함한 안정 ID. 같은 공고는 다시 수집해도 같은 값이다. */
  id: string;
  /** 지원사업 공고(grant)인지 부처 발표(press)인지. 발표에는 신청기간이 없다. */
  kind: "grant" | "press";
  title: string;
  summary: string;
  category: RadarCategoryId;
  tags: readonly string[];
  /** 광역 단위 지역. 전국 공고는 "전국". */
  region: string;
  agency: string;
  operator: string;
  /** 원문에 적힌 신청기간 문구 그대로. */
  periodText: string;
  startDate: string | null;
  endDate: string | null;
  publishedAt: string | null;
  sourceId: string;
  sourceName: string;
  url: string;
}>;

export type RadarSourceRun = Readonly<{
  id: string;
  name: string;
  operator: string;
  url: string;
  feedUrl: string;
  licence: string;
  usage: string;
  ok: boolean;
  entries: number;
  fetchedAt: string | null;
  note: string;
}>;

export type RadarFailure = Readonly<{ sourceId: string; reason: string }>;

export type RadarSnapshot = Readonly<{
  schema: "bizaito-data-radar/1";
  generatedAt: string;
  status: "ok" | "partial";
  counts: Readonly<{ entries: number; sources: number; failures: number }>;
  entries: readonly RadarEntry[];
  sources: readonly RadarSourceRun[];
  failures: readonly RadarFailure[];
}>;

/** 수집기가 만드는 원본 레코드. 분류·정규화 전 단계다. */
export type RawEntry = Readonly<{
  sourceId: string;
  externalId: string;
  title: string;
  url: string;
  publishedAt: string | null;
  categoryText: string;
  periodText: string;
  agency: string;
  operator: string;
  summary: string;
  kind: "grant" | "press";
}>;
