"use server";

import type { ContentGenerateResponse, ContentGenerationError } from "@/lib/workspace/contracts";
import { requireMemberSession } from "@/lib/member/member-center";
import { ContentExecutionGuardError } from "@/lib/workspace/content/execution-guard";
import { ContentProviderError } from "@/lib/workspace/content/provider";
import { generateContent } from "@/lib/workspace/content/service";
import { validateContentFormData } from "@/lib/workspace/content/validation";

export type ContentActionState = Readonly<{ status: "idle" | "success" | "error"; result?: ContentGenerateResponse; error?: ContentGenerationError }>;
export const initialContentActionState: ContentActionState = { status: "idle" };

export async function generateContentAction(_previousState: ContentActionState, formData: FormData): Promise<ContentActionState> {
  const { user } = await requireMemberSession("/my/content");
  const validation = validateContentFormData(formData);
  if (!validation.ok) return { status: "error", error: validation.error };
  try { return { status: "success", result: await generateContent(user.id, validation.data) }; }
  catch (error) {
    if (error instanceof ContentExecutionGuardError) return failure("RATE_LIMITED", "요청이 많습니다. 잠시 후 다시 시도해 주세요.");
    if (error instanceof ContentProviderError) {
      if (error.reason === "RATE_LIMITED") return failure("RATE_LIMITED", "AI 제공자 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.");
      if (error.reason === "NETWORK_ERROR" || error.reason === "PROVIDER_TIMEOUT") return failure("NETWORK_ERROR", "AI 서비스 연결이 원활하지 않습니다. 잠시 후 다시 시도해 주세요.");
      return failure("PROVIDER_ERROR", error.reason === "PROVIDER_NOT_CONFIGURED" ? "AI Content Engine 제공자가 아직 구성되지 않았습니다." : "콘텐츠를 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    console.error("[content-engine] unexpected generation failure", { name: error instanceof Error ? error.name : "unknown" });
    return failure("UNKNOWN_ERROR", "예상하지 못한 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

function failure(code: ContentGenerationError["code"], message: string): ContentActionState { return { status: "error", error: { code, message } }; }
