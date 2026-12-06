"use client";

import { useEffect } from "react";

type BridgeRedirectProps = Readonly<{
  /** 브리지 화면이 보이는 시간(ms). 기본 300ms. */
  delayMs?: number;
  /** 추천(제휴) 링크. 쿠키(refval·refcode)를 심고 클라우드템으로 넘어간다. */
  target: string;
}>;

/**
 * 클라우드템 추천 링크 브리지.
 *
 * - 화면은 서버가 HTTP 200 HTML로 먼저 내려 주고(고래 파비콘·OG 메타를 크롤러가 읽는다),
 *   그 뒤에 이 컴포넌트가 짧게 기다렸다가 이동한다.
 * - 서버 302/307로 처리하면 카카오톡·SNS 미리보기가 대표님 브랜드 대신
 *   클라우드템 화면을 읽으므로, 반드시 클라이언트에서 이동한다.
 * - replace()를 써서 뒤로 가기를 눌렀을 때 브리지로 되돌아오지 않게 한다.
 */
export function BridgeRedirect({ delayMs = 300, target }: BridgeRedirectProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.location.replace(target);
    }, Math.max(0, delayMs));

    return () => window.clearTimeout(timer);
  }, [delayMs, target]);

  return null;
}
