import { NextResponse } from "next/server";

/**
 * Affiliwire 공개 피드 프록시 (API 키·비용 없음).
 *
 * - `https://affiliwire.com/api/v1/releases` 는 CORS 가 열려 있지만, 브라우저에서 바로 부르면
 *   외부 장애가 사용자 화면 오류로 보인다. 서버에서 1시간 캐시로 받아 정규화해 준다.
 * - 피드는 "제휴 프로그램 새 소식"이라 우리 수수료와 무관하다(수익 표시 없음).
 * - 실패하면 빈 목록을 200 으로 돌려주고, 위젯은 스스로 숨는다.
 */
export const revalidate = 3600;

const FEED = "https://affiliwire.com/api/v1/releases?model=recurring,cpa,cpl";

type WireRow = {
  wire_id?: string;
  title?: string;
  brand?: string;
  update_type?: string;
  models?: string[];
  categories?: string[];
  send_date?: string;
  published_at?: string;
  canonical_url?: string;
  snippet?: string;
};

export type AffiliwireItem = {
  id: string;
  title: string;
  brand: string;
  models: string;
  date: string;
  url: string;
  summary: string;
};

function normalize(data: unknown): AffiliwireItem[] {
  const rows = Array.isArray((data as { data?: unknown })?.data) ? ((data as { data: WireRow[] }).data ?? []) : [];
  return rows
    .filter((row) => typeof row?.canonical_url === "string" && row.canonical_url.startsWith("https://"))
    .slice(0, 6)
    .map((row) => ({
      id: String(row.wire_id ?? row.canonical_url),
      title: String(row.title ?? "").trim(),
      brand: String(row.brand ?? "").trim(),
      models: Array.isArray(row.models) ? row.models.join(", ") : "",
      date: String(row.send_date ?? row.published_at ?? "").slice(0, 10),
      url: String(row.canonical_url),
      summary: String(row.snippet ?? "").trim(),
    }))
    .filter((item) => item.title.length > 0);
}

export async function GET() {
  try {
    const response = await fetch(FEED, {
      headers: { "User-Agent": "BIZAITO-affiliate-radar/1.0" },
      next: { revalidate: 3600 },
    });
    if (!response.ok) return NextResponse.json({ items: [], ok: false });
    const items = normalize(await response.json());
    return NextResponse.json(
      { items, ok: true },
      { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch {
    return NextResponse.json({ items: [], ok: false });
  }
}
