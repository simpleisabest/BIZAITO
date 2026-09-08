"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackMeasurement } from "@/lib/analytics/tracking-manager";
import { readExternalAttribution } from "@/lib/external-traffic/attribution";

export function ExternalLandingTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    const attribution = readExternalAttribution(new URL(location.href));
    if (!attribution) return;
    trackMeasurement("external_landing", { ...attribution, landing_page: pathname });
    trackMeasurement("deep_link_open", { ...attribution, landing_page: pathname });
  }, [pathname, searchParams]);
  return null;
}
