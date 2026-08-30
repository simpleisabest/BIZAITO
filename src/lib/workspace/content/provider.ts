import "server-only";

import type { ContentPrompt } from "./prompt";

export type ContentProviderResult = Readonly<{ provider: string; model: string; title: string; content: string; providerRequestId: string }>;
export interface ContentProvider { generate(prompt: ContentPrompt, signal?: AbortSignal): Promise<ContentProviderResult>; }

type OpenAIResponse = { id?: unknown; status?: unknown; error?: unknown; output?: unknown };

export class OpenAIContentProvider implements ContentProvider {
  async generate(prompt: ContentPrompt, signal?: AbortSignal): Promise<ContentProviderResult> {
    const apiKey = process.env.OPENAI_API_KEY; const model = process.env.OPENAI_MODEL;
    if (!apiKey || !model) throw new ContentProviderError("PROVIDER_NOT_CONFIGURED");
    let response: Response;
    try {
      response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST", signal, headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, instructions: prompt.instructions, input: prompt.input, store: false, max_output_tokens: 2400, text: { format: { type: "json_schema", name: "bizaito_content", strict: true, schema: { type: "object", additionalProperties: false, properties: { title: { type: "string" }, content: { type: "string" } }, required: ["title", "content"] } } } }),
      });
    } catch (error) { throw new ContentProviderError(error instanceof DOMException && error.name === "AbortError" ? "PROVIDER_TIMEOUT" : "NETWORK_ERROR"); }
    if (response.status === 429) throw new ContentProviderError("RATE_LIMITED");
    if (!response.ok) { console.error("[content-engine] OpenAI request failed", { status: response.status, requestId: response.headers.get("x-request-id") }); throw new ContentProviderError("PROVIDER_ERROR"); }
    const payload = await response.json() as OpenAIResponse; const outputText = extractOutputText(payload.output);
    if (payload.status !== "completed" || !outputText) throw new ContentProviderError("PROVIDER_ERROR");
    try { const parsed = JSON.parse(outputText) as { title?: unknown; content?: unknown }; if (typeof parsed.title !== "string" || typeof parsed.content !== "string" || !parsed.title.trim() || !parsed.content.trim()) throw new Error("INVALID_PROVIDER_SHAPE"); return { provider: "openai", model, title: parsed.title.trim(), content: parsed.content.trim(), providerRequestId: typeof payload.id === "string" ? payload.id : "unavailable" }; }
    catch { throw new ContentProviderError("PROVIDER_ERROR"); }
  }
}

export class ContentProviderError extends Error { constructor(readonly reason: "PROVIDER_NOT_CONFIGURED" | "PROVIDER_TIMEOUT" | "NETWORK_ERROR" | "RATE_LIMITED" | "PROVIDER_ERROR") { super(reason); this.name = "ContentProviderError"; } }
function extractOutputText(output: unknown) { if (!Array.isArray(output)) return null; for (const item of output) { if (!item || typeof item !== "object" || !("content" in item) || !Array.isArray(item.content)) continue; for (const content of item.content) if (content && typeof content === "object" && "type" in content && content.type === "output_text" && "text" in content && typeof content.text === "string") return content.text; } return null; }
