import "server-only";

import type { AdSlot } from "./contracts";

export type CentralAdConfig = Readonly<{ publisherId: string | null; slots: Readonly<Partial<Record<AdSlot, string>>>; providerEnabled: boolean }>;

export function getCentralAdConfig(): CentralAdConfig {
  const publisherId = process.env.BIZAITO_ADSENSE_PUBLISHER_ID?.trim() || null;
  const slots = Object.fromEntries(([
    ["ARTICLE_TOP", process.env.BIZAITO_ADSENSE_SLOT_TOP],
    ["ARTICLE_AFTER_INTRO", process.env.BIZAITO_ADSENSE_SLOT_AFTER_INTRO],
    ["ARTICLE_MIDDLE", process.env.BIZAITO_ADSENSE_SLOT_MIDDLE],
    ["ARTICLE_AFTER_CONTENT", process.env.BIZAITO_ADSENSE_SLOT_AFTER_CONTENT],
    ["ARTICLE_RELATED_CONTENT", process.env.BIZAITO_ADSENSE_SLOT_RELATED],
  ] as const).filter(([, value]) => Boolean(value))) as Partial<Record<AdSlot, string>>;
  return { publisherId, slots, providerEnabled: Boolean(publisherId) };
}
