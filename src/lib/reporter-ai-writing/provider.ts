import type { AiWritingAction, WritingInput, WritingSuggestion } from "./contracts";
import { generateMockSuggestion } from "./contracts";

export interface AIWritingProvider { generate(input: WritingInput, action: AiWritingAction): Promise<WritingSuggestion>; }
export const mockWritingProvider: AIWritingProvider = { async generate(input, action) { return generateMockSuggestion(input, action); } };
export function providerFor(mode: "MOCK_PROVIDER" | "LOCAL_PROVIDER" | "COST_BLOCKED" = "MOCK_PROVIDER"): AIWritingProvider {
  if (mode === "COST_BLOCKED") return { async generate(input, action) { return { ...generateMockSuggestion(input, action), mode: "COST_BLOCKED", warnings: ["외부/유료 AI 호출이 비용 정책에 의해 차단되었습니다."] }; } };
  return mockWritingProvider;
}
