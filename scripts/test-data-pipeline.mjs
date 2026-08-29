import assert from "node:assert/strict";
import test from "node:test";

import { classificationThresholds } from "../src/lib/data/pipeline/classification-config.ts";
import { detectComplianceSignals } from "../src/lib/data/pipeline/compliance.ts";
import { MockPublicDataAdapter } from "../src/lib/data/pipeline/mock-public-data-adapter.ts";
import { createRawRecord, runDataSourcePipeline } from "../src/lib/data/pipeline/pipeline-core.ts";

const fixedNow = new Date("2026-08-28T12:00:00.000Z");

test("SOURCE to RAW preserves provenance and stable content hash", async () => {
  const adapter = new MockPublicDataAdapter();
  const [sourceRecord] = await adapter.fetch();
  const first = createRawRecord(adapter.source.id, sourceRecord, fixedNow);
  const second = createRawRecord(adapter.source.id, sourceRecord, fixedNow);
  assert.equal(first.sourceId, adapter.source.id);
  assert.equal(first.externalId, "mock-company");
  assert.match(first.contentHash, /^[a-f0-9]{64}$/);
  assert.equal(first.contentHash, second.contentHash);
});

test("RAW to NORMALIZED keeps source identity separate from normalized fields", async () => {
  const adapter = new MockPublicDataAdapter();
  const [sourceRecord] = await adapter.fetch();
  const raw = createRawRecord(adapter.source.id, sourceRecord, fixedNow);
  const normalized = adapter.normalize(raw);
  assert.equal(normalized.sourceId, raw.sourceId);
  assert.equal(normalized.sourceRecordId, raw.externalId);
  assert.notEqual(normalized.metadata, raw.payload);
});

test("NORMALIZED to CLASSIFICATION handles all eight categories", async () => {
  const result = await runDataSourcePipeline(new MockPublicDataAdapter(), fixedNow);
  const classified = new Map(
    result.candidates.map((candidate) => [candidate.raw.externalId, candidate.classification]),
  );
  for (const category of ["company", "product", "service", "professional", "public", "market", "ai_it", "marketing"]) {
    assert.equal(classified.get(`mock-${category}`)?.primaryCategory, category);
  }
  assert.equal(result.fetchedCount, 9);
  assert.equal(result.rejected.length, 0);
});

test("multi-category record has company primary and ai_it secondary", async () => {
  const result = await runDataSourcePipeline(new MockPublicDataAdapter(), fixedNow);
  const multi = result.candidates.find((candidate) => candidate.raw.externalId === "mock-multi");
  assert.equal(multi?.classification.primaryCategory, "company");
  assert.ok(multi?.classification.secondaryCategories.includes("ai_it"));
});

test("confidence thresholds remain configurable and compliance never implies marketing permission", async () => {
  assert.equal(classificationThresholds.autoVerifiedCandidate, 0.9);
  assert.equal(classificationThresholds.autoClassified, 0.7);
  const result = await runDataSourcePipeline(new MockPublicDataAdapter(), fixedNow);
  for (const candidate of result.candidates) {
    assert.notEqual(candidate.compliance.marketingUsageStatus, "marketing_allowed");
    assert.equal(candidate.publicationStatus, "draft");
  }
});

test("detected contact data is restricted and never treated as marketing permission", () => {
  const compliance = detectComplianceSignals({
    country: "KR",
    dataType: "company",
    description: "문의 test@example.com / 02-1234-5678",
    language: "ko",
    metadata: {},
    normalizedAt: fixedNow.toISOString(),
    organization: "Mock Company",
    region: "서울",
    sourceId: "mock-source",
    sourceRecordId: "mock-contact",
    title: "연락처 감지 예제",
    website: null,
  });
  assert.equal(compliance.containsContactData, true);
  assert.equal(compliance.containsPersonalData, true);
  assert.equal(compliance.complianceStatus, "usage_review_required");
  assert.equal(compliance.marketingUsageStatus, "marketing_restricted");
});
