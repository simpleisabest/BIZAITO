import "server-only";

import { randomUUID } from "node:crypto";
import type { ContentGenerateRequest, ContentGenerateResponse } from "@/lib/workspace/contracts";
import { guardedContentExecution } from "./execution-guard";
import { buildContentPrompt } from "./prompt";
import { OpenAIContentProvider, type ContentProvider } from "./provider";

export async function generateContent(userId: string, request: ContentGenerateRequest, provider: ContentProvider = new OpenAIContentProvider()): Promise<ContentGenerateResponse> {
  return guardedContentExecution(userId, request.idempotencyKey, async () => {
    const prompt = buildContentPrompt(request); const generated = await provider.generate(prompt, AbortSignal.timeout(45_000));
    return { id: randomUUID(), title: generated.title, content: generated.content, format: request.format, metadata: { provider: generated.provider, model: generated.model, language: request.language ?? "ko", tone: request.tone, keywords: request.keywords ?? [], persisted: false }, status: "completed", createdAt: new Date().toISOString() };
  });
}
