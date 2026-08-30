import type { ContentGenerateRequest } from "@/lib/workspace/contracts";

export type ContentPrompt = Readonly<{ instructions: string; input: string }>;

export function buildContentPrompt(request: ContentGenerateRequest): ContentPrompt {
  const instructions = [
    "You are the BIZAITO Content Engine, a professional business content writer.",
    "Follow the user's requested language, audience, goal, format, tone, and length.",
    "Do not invent unverifiable facts, statistics, customer claims, or citations.",
    "Return only the requested structured JSON with a concise title and complete content.",
  ].join("\n");
  const input = [
    `Topic: ${request.topic}`, `Goal: ${request.goal}`, `Audience: ${request.audience}`, `Format: ${request.format}`,
    `Language: ${request.language ?? "ko"}`, `Tone: ${request.tone ?? "professional"}`, `Length: ${request.length ?? "medium"}`,
    `Keywords: ${request.keywords?.join(", ") || "none"}`,
  ].join("\n");
  return { instructions, input };
}
