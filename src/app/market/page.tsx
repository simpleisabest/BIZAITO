import { redirect } from "next/navigation";

/**
 * /market은 /store로 통합되었다(2026-12-05 대표님 확정).
 *
 * 예전 링크·검색 결과·외부에 공유된 주소가 404가 되지 않도록 /store로 넘긴다.
 * 영구 이동은 `next.config.ts`의 redirects가 먼저 처리하고, 이 페이지는
 * 리다이렉트 설정을 우회한 요청(프리뷰·정적 렌더)의 안전망이다.
 */
export default function MarketPage() {
  redirect("/store");
}
