"use client";

import { useEffect } from "react";

import { savePartnerRef } from "@/lib/store/partner-ref";

/**
 * 제휴 링크로 들어온 경우 `?ref=CODE`를 브라우저에 30일 기억한다.
 *
 * 화면에는 아무것도 그리지 않는다. 쿠키·서버 저장 없이 localStorage만 쓴다.
 * 결제 화면(주문 생성)이 이 값을 읽어 추천 기록을 남긴다.
 */
export function PartnerRefCapture() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) savePartnerRef(ref);
  }, []);

  return null;
}
