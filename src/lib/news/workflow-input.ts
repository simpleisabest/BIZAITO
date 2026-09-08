export const newsDisclosureTypes = [
  "EDITORIAL",
  "SPONSORED",
  "PRESS_RELEASE",
  "PARTNER_CONTENT",
] as const;

export type NewsDisclosureType = (typeof newsDisclosureTypes)[number];

export type NewsDraftInput = Readonly<{
  headline: string;
  summary: string;
  body: string;
  category: string;
  tags: string[];
  originalLocale: string;
  disclosureType: NewsDisclosureType;
}>;

const supportedLocales = new Set(["ko", "en", "ja", "zh-CN", "es", "de", "fr", "vi"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function parseUuid(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && uuidPattern.test(value) ? value : null;
}

export function parsePositiveInteger(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parseNewsDraft(formData: FormData): NewsDraftInput | null {
  const headline = text(formData, "headline");
  const summary = text(formData, "summary");
  const body = text(formData, "body");
  const category = text(formData, "category");
  const originalLocale = text(formData, "originalLocale");
  const disclosureType = text(formData, "disclosureType");
  const tags = text(formData, "tags")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (
    headline.length < 1 || headline.length > 240 || summary.length > 2000 ||
    body.length < 1 || category.length < 1 || category.length > 80 ||
    tags.length > 20 || tags.some((tag) => tag.length > 80) ||
    !supportedLocales.has(originalLocale) ||
    !newsDisclosureTypes.includes(disclosureType as NewsDisclosureType)
  ) return null;

  return {
    headline,
    summary,
    body,
    category,
    tags,
    originalLocale,
    disclosureType: disclosureType as NewsDisclosureType,
  };
}

export function checked(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

export function parseReason(formData: FormData) {
  const reason = text(formData, "reason");
  return reason.length >= 3 && reason.length <= 1000 ? reason : null;
}
