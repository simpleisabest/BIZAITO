import { canonicalIndexUrl } from "./routing.ts";
export type IndexShareContract = Readonly<{ contentId: string; shareId: string; canonicalUrl: string; shareUrl: string; referralToken: string | null; source: string | null; medium: string | null; campaign: string | null; channel: string | null }>;
export function createIndexShareContract(input: Readonly<{ contentId: string; shareId: string; pathname: string; referralToken?: string; source?: string; medium?: string; campaign?: string; channel?: string }>): IndexShareContract {
  const canonicalUrl = canonicalIndexUrl(input.pathname); const share = new URL(canonicalUrl);
  if (input.referralToken) share.searchParams.set("ref", input.referralToken); if (input.source) share.searchParams.set("utm_source", input.source); if (input.medium) share.searchParams.set("utm_medium", input.medium); if (input.campaign) share.searchParams.set("utm_campaign", input.campaign); if (input.channel) share.searchParams.set("channel", input.channel); share.searchParams.set("share_id", input.shareId);
  return { contentId: input.contentId, shareId: input.shareId, canonicalUrl, shareUrl: share.toString(), referralToken: input.referralToken ?? null, source: input.source ?? null, medium: input.medium ?? null, campaign: input.campaign ?? null, channel: input.channel ?? null };
}
