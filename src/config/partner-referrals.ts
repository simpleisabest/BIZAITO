/**
 * 수익형 블로그 전용 추천 파트너 — `www.bizaito.com/partner/{코드}`
 *
 * 2026-12-24 대표님 승인: 파트너(전화번호 숫자 11자리) 명의의 수익형 블로그 전용 추천 주소.
 *  - 주소의 `{코드}`가 곧 추천 코드다. 신청 링크(`report.bizaito.com/?ref={코드}`)에 그대로 붙는다.
 *  - 공개 화면에는 추천인 성명만 보여 준다. 개인 이메일·전화 표기·카카오톡 안내는 두지 않는다.
 *  - 새 파트너가 생기면 이 파일의 `PARTNER_REFERRALS` 에 한 줄만 추가하면
 *    `/partner/{코드}` 주소와 메타·구조화 데이터·추천 링크가 함께 열린다.
 */

export type PartnerReferral = {
  /** 주소 경로와 추천 코드 (`?ref=`). 전화번호에서 하이픈을 뺀 숫자. */
  code: string;
  /** 공개 화면에 표시하는 추천인 성명 */
  name: string;
  /** 히어로에 한 줄 더 보여 주는 소개 (없으면 기본 문구) */
  tagline?: string;
};

/** 수익형 블로그 정본 사이트 */
export const REPORT_SITE_URL = "https://report.bizaito.com";

export const PARTNER_REFERRALS: Record<string, PartnerReferral> = {
  "01042600888": {
    code: "01042600888",
    name: "전창우",
    tagline: "추천 코드가 신청 화면에 자동으로 적용됩니다.",
  },
};

/** 주소의 코드로 추천 파트너를 찾는다. 등록되지 않은 코드는 null. */
export function findPartnerReferral(raw: string): PartnerReferral | null {
  const code = String(raw ?? "").trim();
  if (!code) return null;
  return PARTNER_REFERRALS[code] ?? null;
}

/** 추천 코드가 붙은 report.bizaito.com 주소. `path` 는 "/" · "/sample/" · "/demo/" 등. */
export function reportRefUrl(ref: string, path = "/"): string {
  const url = new URL(path.startsWith("/") ? path : `/${path}`, REPORT_SITE_URL);
  url.searchParams.set("ref", ref);
  return url.toString();
}
