import type { Metadata } from "next";

import { DataCategoryGrid, DatasetCard } from "@/components/data";
import { Container } from "@/components/ui";
import { isDataCategoryId, sampleDatasets, searchDatasets } from "@/lib/data/catalog";

const pageDescription = "출처와 이용 권한을 확인할 수 있는 비즈니스 데이터의 발견 기반을 살펴보세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/data" },
  description: pageDescription,
  openGraph: { description: pageDescription, title: "BIZAITO DATA" },
  title: "DATA",
};

type DataPageProps = {
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>;
};

export default async function DataPage({ searchParams }: DataPageProps) {
  const params = await searchParams;
  const query = firstValue(params.q).trim();
  const categoryValue = firstValue(params.category);
  const activeCategory = isDataCategoryId(categoryValue) ? categoryValue : undefined;
  const filteredDatasets = searchDatasets(query, activeCategory);
  const featuredDatasets = sampleDatasets.filter((dataset) => dataset.featured);
  const latestDatasets = [...sampleDatasets]
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .slice(0, 3);
  const isFiltering = Boolean(query || activeCategory);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    description: pageDescription,
    name: "BIZAITO DATA",
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_30%)] pb-16 sm:pb-20">
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }} type="application/ld+json" />
      <section className="py-10 sm:py-14 lg:py-16" aria-labelledby="data-page-heading">
        <Container>
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-bold tracking-[0.18em] text-primary">BIZAITO DATA</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl" id="data-page-heading">비즈니스에 필요한 데이터를 발견하세요.</h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">출처, 라이선스, 최신성과 품질 상태를 함께 확인하는 데이터 플랫폼의 기본 구조입니다.</p>
            <form action="/data" className="mx-auto mt-7 flex max-w-3xl flex-col gap-2 rounded-2xl border border-border-strong bg-white p-2 shadow-[0_14px_40px_rgba(37,99,235,0.1)] sm:flex-row" method="get" role="search">
              {activeCategory && <input name="category" type="hidden" value={activeCategory} />}
              <label className="sr-only" htmlFor="data-search">DATA 통합검색</label>
              <input className="min-h-12 min-w-0 flex-1 bg-transparent px-4 text-base text-foreground outline-none placeholder:text-text-muted" defaultValue={query} id="data-search" name="q" placeholder="기업, 산업, 공공데이터를 검색하세요" type="search" />
              <button className="interactive-button min-h-12 rounded-xl bg-brand-gradient px-6 text-sm font-bold text-white" type="submit">통합검색</button>
            </form>
            <p className="mt-3 text-xs leading-5 text-text-muted">현재 결과는 화면 구조 검증용 sample이며 실제 수집·판매·다운로드 데이터가 아닙니다.</p>
          </div>
        </Container>
      </section>

      <Container className="min-w-0 space-y-12 sm:space-y-14">
        <DataCategoryGrid activeCategory={activeCategory} query={query} />
        {isFiltering ? (
          <DatasetSection description={`검색 조건에 맞는 UI sample ${filteredDatasets.length}개입니다.`} datasets={filteredDatasets} eyebrow="SEARCH RESULTS" emptyMessage="현재 조건에 맞는 sample이 없습니다. 다른 검색어나 카테고리를 선택해 주세요." title="검색 결과" />
        ) : (
          <>
            <DatasetSection description="출처·권리·품질 표시 구조를 우선 확인할 sample입니다." datasets={featuredDatasets} eyebrow="FEATURED" title="추천 데이터" />
            <DatasetSection description="업데이트 날짜를 기준으로 정렬한 DATA Foundation sample입니다." datasets={latestDatasets} eyebrow="LATEST" title="최신 데이터" />
          </>
        )}
        <section className="rounded-3xl border border-primary/15 bg-primary-soft/60 p-6 sm:p-8" aria-labelledby="data-source-principle-heading">
          <p className="text-xs font-bold tracking-[0.14em] text-primary">SOURCE &amp; RIGHTS FIRST</p>
          <h2 className="mt-2 text-2xl font-bold text-foreground" id="data-source-principle-heading">출처와 이용 권한이 먼저입니다.</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-text-secondary">BIZAITO는 공식 API, 공공·오픈데이터, 공식 공개자료, 제휴 또는 사용자가 적법하게 제공한 데이터만 검토합니다. 공개된 연락처가 광고 발송이나 재판매 권한을 의미하지 않으며, 출처와 권리가 확인되지 않은 정보는 공식 데이터로 제공하지 않습니다.</p>
        </section>
      </Container>
    </div>
  );
}

function DatasetSection({ datasets, description, emptyMessage, eyebrow, title }: {
  datasets: readonly (typeof sampleDatasets)[number][];
  description: string;
  emptyMessage?: string;
  eyebrow: string;
  title: string;
}) {
  const headingId = `data-section-${eyebrow.toLowerCase().replaceAll(" ", "-")}`;
  return (
    <section aria-labelledby={headingId}>
      <p className="text-xs font-bold tracking-[0.14em] text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold text-foreground" id={headingId}>{title}</h2>
      <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>
      {datasets.length > 0 ? (
        <div className="mt-5 grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {datasets.map((dataset) => <DatasetCard dataset={dataset} key={dataset.id} />)}
        </div>
      ) : (
        <p className="mt-5 rounded-2xl border border-dashed border-border-strong bg-white p-6 text-sm leading-6 text-text-secondary">{emptyMessage}</p>
      )}
    </section>
  );
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}
