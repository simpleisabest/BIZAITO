import { contentFormats, contentLanguages, contentLengths, type ContentGenerateRequest, type ContentGenerationError } from "../contracts.ts";

const allowedFields = new Set(["topic", "goal", "audience", "format", "tone", "language", "keywords", "length", "idempotencyKey"]);
const formatSet = new Set<string>(contentFormats);
const languageSet = new Set<string>(contentLanguages);
const lengthSet = new Set<string>(contentLengths);

export type ContentValidationResult = Readonly<{ ok: true; data: ContentGenerateRequest }> | Readonly<{ ok: false; error: ContentGenerationError }>;

export function validateContentFormData(formData: FormData): ContentValidationResult {
  for (const key of formData.keys()) if (!key.startsWith("$ACTION_") && !allowedFields.has(key)) return invalid({ form: "허용되지 않은 입력 항목이 포함되어 있습니다." });
  const topic = read(formData, "topic"); const goal = read(formData, "goal"); const audience = read(formData, "audience");
  const format = read(formData, "format"); const tone = read(formData, "tone"); const language = read(formData, "language") || "ko";
  const length = read(formData, "length") || "medium"; const idempotencyKey = read(formData, "idempotencyKey");
  const fields: Record<string, string> = {};
  requiredLength(topic, "topic", 2, 200, fields); requiredLength(goal, "goal", 2, 500, fields); requiredLength(audience, "audience", 2, 300, fields);
  if (!formatSet.has(format)) fields.format = "지원하는 콘텐츠 형식을 선택해 주세요.";
  if (!languageSet.has(language)) fields.language = "지원하는 언어를 선택해 주세요.";
  if (!lengthSet.has(length)) fields.length = "지원하는 분량을 선택해 주세요.";
  if (tone.length > 80) fields.tone = "톤은 80자 이하로 입력해 주세요.";
  if (!/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) fields.form = "요청 식별자가 올바르지 않습니다. 새로고침 후 다시 시도해 주세요.";
  const keywords = read(formData, "keywords").split(",").map((value) => value.trim()).filter(Boolean);
  if (keywords.length > 10 || keywords.some((keyword) => keyword.length > 50)) fields.keywords = "키워드는 10개 이하, 각 50자 이하로 입력해 주세요.";
  if (Object.keys(fields).length) return invalid(fields);
  return { ok: true, data: { topic, goal, audience, format: format as ContentGenerateRequest["format"], tone: tone || undefined, language: language as ContentGenerateRequest["language"], keywords, length: length as ContentGenerateRequest["length"], idempotencyKey } };
}

function read(formData: FormData, key: string) { const value = formData.get(key); return typeof value === "string" ? value.trim() : ""; }
function requiredLength(value: string, key: string, min: number, max: number, fields: Record<string, string>) { if (value.length < min) fields[key] = "필수 입력값입니다."; else if (value.length > max) fields[key] = `${max}자 이하로 입력해 주세요.`; }
function invalid(fields: Readonly<Record<string, string>>): ContentValidationResult { return { ok: false, error: { code: "INVALID_INPUT", message: "입력 내용을 확인해 주세요.", fields } }; }
