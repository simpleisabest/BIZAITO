import type { AdapterRecord, DataSourceAdapter, NormalizedDataRecord, RawDataRecord } from "./types.ts";

type MockPublicPayload = {
  dataType: string;
  description: string;
  keywords: readonly string[];
  metadata?: Record<string, unknown>;
  organization: string;
  region?: string;
  title: string;
  website?: string;
};

const mockRecords: readonly AdapterRecord<MockPublicPayload>[] = [
  mock("company", "기업 회사 법인 스타트업 기본정보", "스타트업 회사와 법인 사업체 정보", "기업정보", ["startup"]),
  mock("product", "상품 제품 품목 카탈로그", "제품과 상품 모델 정보", "상품정보", ["product"]),
  mock("service", "서비스 상담 지원사업 안내", "공공 서비스와 consulting 정보", "서비스정보", ["service"]),
  mock("professional", "전문가 인재 강사 정보", "professional expert 역량 정보", "전문인력정보", ["expert"]),
  mock("public", "정부 공공 공공데이터 행정 정보", "government open data 안내", "공공데이터", ["public"]),
  mock("market", "시장 산업 통계 동향 지표", "market industry statistics 정보", "산업통계", ["market"]),
  mock("ai_it", "AI 인공지능 IT 소프트웨어 기술", "software SaaS cloud technology 정보", "기술정보", ["AI"]),
  mock("marketing", "마케팅 잠재고객 리드 캠페인", "marketing lead campaign 구조 정보", "기업마케팅정보", ["marketing"]),
  mock("multi", "AI 스타트업 기업정보", "인공지능 software 기업과 startup 회사 정보", "기업정보", ["AI", "startup"]),
];

export class MockPublicDataAdapter implements DataSourceAdapter<MockPublicPayload> {
  readonly source = {
    adapterKey: "mock_public_data_v1",
    apiUrl: null,
    collectionMethod: "mock_only",
    collectionStatus: "review_required" as const,
    country: "KR",
    id: "00000000-0000-4000-8000-00000000d001",
    isActive: false,
    language: "ko",
    lastCollectedAt: null,
    lastVerifiedAt: null,
    licenseType: "NOT_APPLICABLE_MOCK",
    licenseUrl: null,
    name: "Mock Public Data Source",
    provider: "BIZAITO Mock",
    sourceType: "mock_public_data",
    sourceUrl: "https://example.invalid/bizaito-data-mock",
    usageRights: "PIPELINE_TEST_ONLY",
  };

  async fetch() {
    return mockRecords;
  }

  validate(record: AdapterRecord<MockPublicPayload>) {
    const errors: string[] = [];
    if (!record.externalId) errors.push("EXTERNAL_ID_REQUIRED");
    if (!record.payload.title.trim()) errors.push("TITLE_REQUIRED");
    if (!record.payload.description.trim()) errors.push("DESCRIPTION_REQUIRED");
    return errors;
  }

  normalize(record: RawDataRecord<MockPublicPayload>): NormalizedDataRecord {
    return {
      country: "KR",
      dataType: record.payload.dataType,
      description: record.payload.description.trim(),
      language: "ko",
      metadata: { keywords: record.payload.keywords, ...(record.payload.metadata ?? {}) },
      normalizedAt: record.collectedAt,
      organization: record.payload.organization.trim(),
      region: record.payload.region ?? "전국",
      sourceId: record.sourceId,
      sourceRecordId: record.externalId ?? record.contentHash,
      title: record.payload.title.trim(),
      website: record.payload.website ?? null,
    };
  }
}

function mock(externalId: string, title: string, description: string, dataType: string, keywords: readonly string[]): AdapterRecord<MockPublicPayload> {
  return {
    externalId: `mock-${externalId}`,
    payload: {
      dataType,
      description,
      keywords,
      organization: "Mock Government Organization",
      title,
    },
    sourceUpdatedAt: null,
  };
}
