export const externalChannels = ["naver_blog", "naver_cafe", "tistory", "youtube", "youtube_shorts", "instagram", "facebook", "threads", "linkedin", "tiktok", "daangn", "kakao", "center", "instructor", "reporter", "creator", "organization"] as const;

export type ExternalChannel = (typeof externalChannels)[number];
export type ExternalAttribution = Readonly<{
  source: ExternalChannel;
  medium: "organic_content" | "social" | "video" | "qr" | "invite";
  campaign: string;
  content?: string;
  actorType?: "center" | "organization" | "instructor" | "reporter" | "creator" | "member";
  actorId?: string;
}>;

const safeToken = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const unsafeKey = /(email|phone|password|otp|token|secret|api.?key|service.?role|card|address|cookie)/i;

function safe(value: string | undefined) {
  if (!value || !safeToken.test(value) || unsafeKey.test(value)) return undefined;
  return value;
}

export function buildAttributedDeepLink(origin: string, destination: string, attribution: ExternalAttribution) {
  const url = new URL(destination, origin);
  if (url.origin !== new URL(origin).origin) throw new Error("EXTERNAL_DESTINATION_NOT_ALLOWED");
  url.searchParams.set("source", attribution.source);
  url.searchParams.set("medium", attribution.medium);
  url.searchParams.set("campaign", safe(attribution.campaign) ?? "organic_content");
  const content = safe(attribution.content);
  const actorType = safe(attribution.actorType);
  const actorId = safe(attribution.actorId);
  if (content) url.searchParams.set("content", content);
  if (actorType) url.searchParams.set("actor_type", actorType);
  if (actorId) url.searchParams.set("actor", actorId);
  return url.toString();
}

export function readExternalAttribution(url: URL) {
  const source = url.searchParams.get("source") ?? url.searchParams.get("utm_source") ?? "";
  if (!externalChannels.includes(source as ExternalChannel)) return null;
  const result: Record<string, string> = { source };
  for (const [key, value] of [["medium", url.searchParams.get("medium") ?? url.searchParams.get("utm_medium") ?? undefined], ["campaign", url.searchParams.get("campaign") ?? url.searchParams.get("utm_campaign") ?? undefined], ["content", url.searchParams.get("content") ?? undefined], ["actor_type", url.searchParams.get("actor_type") ?? undefined]] as const) {
    const cleaned = safe(value);
    if (cleaned) result[key] = cleaned;
  }
  return result;
}

export function deepLinkForIntent(locale: string, intent: "news" | "seller" | "data" | "problem" | "education" | "center" | "organization" | "help") {
  return ({ news: `/${locale}/news`, seller: "/#seller-os", data: "/my/data", problem: `/${locale}/community`, education: "/academy", center: `/${locale}/center/admin`, organization: `/${locale}/organizations`, help: `/${locale}/help` } as const)[intent];
}
