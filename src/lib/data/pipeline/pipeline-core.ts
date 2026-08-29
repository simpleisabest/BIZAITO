import { createHash } from "node:crypto";

import { classifyNormalizedRecord } from "./classifier.ts";
import { detectComplianceSignals } from "./compliance.ts";
import { evaluateQuality } from "./quality.ts";
import type { AdapterRecord, DataSourceAdapter, DatasetCandidate, RawDataRecord } from "./types.ts";

export async function runDataSourcePipeline<TPayload extends Record<string, unknown>>(
  adapter: DataSourceAdapter<TPayload>,
  now = new Date(),
) {
  if (!adapter.source.adapterKey.startsWith("mock_") && adapter.source.collectionStatus !== "approved") {
    throw new Error("DATA_SOURCE_NOT_APPROVED");
  }
  const fetched = await adapter.fetch();
  const candidates: DatasetCandidate[] = [];
  const rejected: { externalId: string | null; reasons: readonly string[] }[] = [];
  const dedupeKeys = new Set<string>();
  for (const record of fetched) {
    const reasons = adapter.validate(record);
    if (reasons.length > 0) {
      rejected.push({ externalId: record.externalId, reasons });
      continue;
    }
    const raw = createRawRecord(adapter.source.id, record, now);
    const dedupeKey = `${raw.externalId ?? ""}:${raw.contentHash}`;
    if (dedupeKeys.has(dedupeKey)) continue;
    dedupeKeys.add(dedupeKey);
    const normalized = adapter.normalize(raw);
    candidates.push({
      classification: classifyNormalizedRecord(normalized, adapter.source, now),
      compliance: detectComplianceSignals(normalized),
      normalized,
      publicationStatus: "draft",
      quality: evaluateQuality(normalized, adapter.source),
      raw,
    });
  }
  return { candidates, fetchedCount: fetched.length, rejected } as const;
}

export function createRawRecord<TPayload extends Record<string, unknown>>(
  sourceId: string,
  record: AdapterRecord<TPayload>,
  now = new Date(),
): RawDataRecord<TPayload> {
  return {
    ...record,
    collectedAt: now.toISOString(),
    contentHash: createHash("sha256").update(stableSerialize(record.payload)).digest("hex"),
    sourceId,
  };
}

function stableSerialize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableSerialize(item)}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value);
}
