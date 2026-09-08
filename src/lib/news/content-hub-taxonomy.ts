export const contentHubGlobalCategories = [
  { code: "BUSINESS", label: "비즈니스" },
  { code: "AI", label: "AI" },
  { code: "MARKETING", label: "마케팅" },
  { code: "EDUCATION", label: "교육" },
  { code: "REAL_ESTATE", label: "부동산" },
  { code: "AUTOMOTIVE", label: "자동차" },
  { code: "STARTUP", label: "창업" },
  { code: "FINANCE", label: "재테크" },
  { code: "TRAVEL", label: "여행" },
  { code: "LIFE", label: "라이프" },
  { code: "LOCAL", label: "지역" },
  { code: "OTHER", label: "기타" },
] as const;

export type ContentHubGlobalCategoryCode = (typeof contentHubGlobalCategories)[number]["code"];

export const approvedExternalVideoProviders = ["YOUTUBE", "VIMEO"] as const;

export function isApprovedExternalVideoUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    return host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com") || host === "vimeo.com" || host.endsWith(".vimeo.com");
  } catch {
    return false;
  }
}
