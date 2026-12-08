"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { trackPageview } from "@/lib/traffic/client";

/**
 * 접속 통계 비컨. 화면에는 아무것도 그리지 않는다.
 * 페이지가 바뀔 때마다 `POST /api/track` 으로 한 번 보낸다.
 */
export function TrafficBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    trackPageview(pathname);
  }, [pathname]);

  return null;
}
