"use client";

import { useEffect } from "react";

type BridgeRedirectProps = Readonly<{
  /** 브리지 화면이 보이는 시간(ms). 카피를 읽을 수 있을 만큼 두고 이동한다. */
  delayMs?: number;
  /** 이동할 최종 주소(추천·제휴 링크). */
  target: string;
}>;

/**
 * 외부 링크 브리지.
 *
 * - 화면은 서버가 HTTP 200 HTML로 먼저 내려 준다(고래 파비콘·OG 메타를 크롤러가 읽는다).
 * - 서버 302/307로 처리하면 카카오톡·SNS 미리보기가 우리 브랜드 대신 상대 서비스를 읽으므로,
 *   반드시 클라이언트에서 이동한다.
 * - replace()를 써서 뒤로 가기를 눌렀을 때 브리지로 되돌아오지 않게 한다.
 */
export function BridgeRedirect({ delayMs = 1800, target }: BridgeRedirectProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.location.replace(target);
    }, Math.max(0, delayMs));

    return () => window.clearTimeout(timer);
  }, [delayMs, target]);

  return null;
}
