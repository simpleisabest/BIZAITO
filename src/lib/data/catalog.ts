export type DataCategoryId =
  | "company"
  | "product"
  | "service"
  | "professional"
  | "public"
  | "market-industry"
  | "ai-technology"
  | "marketing-lead";

export type DataVerificationStatus = "verified" | "reviewed" | "unverified" | "outdated";
export type DataAccessLevel = "public" | "member" | "pro" | "paid" | "admin";

export type DataCategory = Readonly<{
  description: string;
  id: DataCategoryId;
  label: string;
  labelEn: string;
}>;

export type DatasetSource = Readonly<{
  collectionMethod: string;
  lastVerifiedAt: string | null;
  licenseType: string;
  name: string;
  type: string;
  url: string | null;
  usageRights: string;
}>;

export type Dataset = Readonly<{
  accessLevel: DataAccessLevel;
  category: DataCategoryId;
  collectedAt: string | null;
  country: string;
  createdAt: string;
  dataFormat: string;
  featured: boolean;
  id: string;
  language: string;
  qualityScore: number | null;
  recordCount: number | null;
  region: string;
  sample: true;
  slug: string;
  source: DatasetSource;
  sourceUpdatedAt: string | null;
  subcategory: string;
  summary: string;
  title: string;
  updatedAt: string;
  verificationStatus: DataVerificationStatus;
  visibility: "public" | "private" | "unlisted";
}>;

export const dataCategories: readonly DataCategory[] = [
  { id: "company", label: "기업", labelEn: "Company Data", description: "법인·사업체와 조직 정보" },
  { id: "product", label: "상품", labelEn: "Product Data", description: "상품 분류와 공개 사양 정보" },
  { id: "service", label: "서비스", labelEn: "Service Data", description: "기업·기관의 서비스 정보" },
  { id: "professional", label: "전문가", labelEn: "Professional Data", description: "적법하게 공개·제공된 전문 역량 정보" },
  { id: "public", label: "공공데이터", labelEn: "Public Data", description: "정부·공공기관의 허용된 공개 데이터" },
  { id: "market-industry", label: "시장/산업", labelEn: "Market & Industry Data", description: "시장 규모와 산업 분류·통계" },
  { id: "ai-technology", label: "AI/IT", labelEn: "AI & Technology Data", description: "AI 기술·표준·생태계 정보" },
  { id: "marketing-lead", label: "마케팅", labelEn: "Marketing & Lead Data", description: "허용된 기업 정보 중심의 마케팅 기반" },
] as const;

// UI FOUNDATION SAMPLE ONLY. These records are not collected source data,
// are not downloadable, and must not be presented as verified BIZAITO data.
export const sampleDatasets: readonly Dataset[] = [
  createSample({
    category: "company",
    featured: true,
    slug: "company-profile-schema-sample",
    subcategory: "기업 기본정보",
    title: "기업 기본정보 표준 구조 샘플",
    summary: "기업명, 업종, 지역과 갱신 기준을 어떻게 제공할지 확인하는 UI 샘플입니다.",
    updatedAt: "2026-08-28T00:00:00.000Z",
  }),
  createSample({
    category: "public",
    featured: true,
    slug: "public-statistics-schema-sample",
    subcategory: "공공 통계",
    title: "공공 통계 데이터셋 구조 샘플",
    summary: "공식 URL, 기준일, 라이선스와 지역 필터 표시 구조를 검증하기 위한 샘플입니다.",
    updatedAt: "2026-08-27T00:00:00.000Z",
  }),
  createSample({
    category: "market-industry",
    featured: false,
    slug: "industry-indicator-schema-sample",
    subcategory: "산업 지표",
    title: "시장·산업 지표 구조 샘플",
    summary: "산업별 지표와 데이터 품질 상태를 비교하는 상세 화면용 샘플입니다.",
    updatedAt: "2026-08-26T00:00:00.000Z",
  }),
  createSample({
    category: "ai-technology",
    featured: false,
    slug: "ai-technology-taxonomy-sample",
    subcategory: "기술 분류",
    title: "AI 기술 분류체계 구조 샘플",
    summary: "AI/IT 기술 분류와 언어·형식 메타데이터를 확인하기 위한 샘플입니다.",
    updatedAt: "2026-08-25T00:00:00.000Z",
  }),
] as const;

export function getDatasetBySlug(slug: string) {
  return sampleDatasets.find((dataset) => dataset.slug === slug);
}

export function getDataCategory(id: DataCategoryId) {
  return dataCategories.find((category) => category.id === id);
}

export function isDataCategoryId(value: string): value is DataCategoryId {
  return dataCategories.some((category) => category.id === value);
}

export function searchDatasets(query: string, category?: DataCategoryId) {
  const normalizedQuery = query.trim().toLocaleLowerCase("ko");
  return sampleDatasets.filter((dataset) => {
    const matchesCategory = !category || dataset.category === category;
    const searchable = [
      dataset.title,
      dataset.summary,
      dataset.subcategory,
      getDataCategory(dataset.category)?.label ?? "",
      dataset.source.name,
    ].join(" ").toLocaleLowerCase("ko");
    return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}

function createSample(input: Pick<Dataset, "category" | "featured" | "slug" | "subcategory" | "summary" | "title" | "updatedAt">): Dataset {
  return {
    ...input,
    accessLevel: "public",
    collectedAt: null,
    country: "대한민국",
    createdAt: "2026-08-25T00:00:00.000Z",
    dataFormat: "구조 예시",
    id: `sample:${input.slug}`,
    language: "ko",
    qualityScore: null,
    recordCount: null,
    region: "전국",
    sample: true,
    source: {
      collectionMethod: "수집하지 않음 · UI 구조 예시",
      lastVerifiedAt: null,
      licenseType: "검토 전",
      name: "BIZAITO DATA Foundation Sample",
      type: "UI Sample",
      url: null,
      usageRights: "실제 이용·재배포·다운로드 불가",
    },
    sourceUpdatedAt: null,
    verificationStatus: "unverified",
    visibility: "public",
  };
}
