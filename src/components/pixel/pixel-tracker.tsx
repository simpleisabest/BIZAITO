"use client";

import { useEffect } from "react";

import { startPixelTracking } from "@/lib/pixel/client";

/**
 * 재방문 추적 픽셀 마운트. 화면에는 아무것도 그리지 않는다.
 * 페이지 이동·CTA 클릭·회원가입 시작을 자동으로 기록한다.
 */
export function PixelTracker() {
  useEffect(() => {
    startPixelTracking();
  }, []);

  return null;
}
