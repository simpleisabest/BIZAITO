import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDate } from "@/components/data";
import { Container } from "@/components/ui";
import { getDataCategory, getDatasetBySlug, sampleDatasets } from "@/lib/data/catalog";

export function generateStaticParams() {
  return sampleDatasets.map((dataset) => ({ slug: dataset.slug }));
}

type DatasetDetailPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: DatasetDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const dataset = getDatasetBySlug(slug);
  if (!dataset) return { title: "데이터를 찾을 수 없습니다" };
  return {
    alternates: { canonical: `/data/${dataset.slug}` },
    description: dataset.summary,
    openGraph: { description: dataset.summary, title: dataset.title },
    robots: { follow: true, index: false },
    title: dataset.title,
  };
}

export default async function DatasetDetailPage({ params }: DatasetDetailPageProps) {
  const { slug } = await params;
  const dataset = getDatasetBySlug(slug);
  if (!dataset) notFound();
  const category = getDataCategory(dataset.category);

  return (
    <article className="min-w-0 bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_28%)] py-10 sm:py-14">
      <Container>
        <div className="mx-auto max-w-4xl">
          <Link className="inline-flex min-h-10 items-center text-sm font-bold text-primary" href="/data">← DATA로 돌아가기</Link>
          <header className="mt-5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">{category?.label}</span>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">Unverified · UI Sample</span>
            </div>
            <h1 className="mt-4 break-words text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{dataset.title}</h1>
            <p className="mt-4 text-base leading-7 text-text-secondary">{dataset.summary}</p>
          </header>

          <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5" aria-labelledby="sample-notice-heading">
            <h2 className="font-bold text-amber-900" id="sample-notice-heading">DATA Foundation UI sample</h2>
            <p className="mt-2 text-sm leading-6 text-amber-900">실제 Source에서 수집한 데이터가 아니며 저장, 활용, 다운로드 또는 재배포할 수 없습니다. 공식 Source·License·Privacy 검토가 완료된 데이터만 향후 공개됩니다.</p>
          </section>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <MetadataSection title="데이터 정보">
              <DetailRow label="카테고리" value={`${category?.label ?? dataset.category} · ${dataset.subcategory}`} />
              <DetailRow label="국가/지역" value={`${dataset.country} · ${dataset.region}`} />
              <DetailRow label="언어" value={dataset.language} />
              <DetailRow label="형식" value={dataset.dataFormat} />
              <DetailRow label="레코드 수" value={dataset.recordCount === null ? "실제 데이터 없음" : dataset.recordCount.toLocaleString("ko-KR")} />
              <DetailRow label="접근 수준" value={dataset.accessLevel.toUpperCase()} />
            </MetadataSection>
            <MetadataSection title="품질과 갱신">
              <DetailRow label="검증 상태" value={dataset.verificationStatus} />
              <DetailRow label="품질 점수" value={dataset.qualityScore === null ? "평가하지 않음" : String(dataset.qualityScore)} />
              <DetailRow label="화면 업데이트" value={formatDate(dataset.updatedAt)} />
              <DetailRow label="수집일" value={dataset.collectedAt ? formatDate(dataset.collectedAt) : "수집하지 않음"} />
              <DetailRow label="원천 기준일" value={dataset.sourceUpdatedAt ? formatDate(dataset.sourceUpdatedAt) : "확인 전"} />
              <DetailRow label="공개 범위" value={dataset.visibility.toUpperCase()} />
            </MetadataSection>
          </div>

          <section className="mt-6 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7" aria-labelledby="dataset-source-heading">
            <h2 className="text-xl font-bold text-foreground" id="dataset-source-heading">출처 및 이용 권한</h2>
            <dl className="mt-4 divide-y divide-border">
              <DetailRow label="출처" value={dataset.source.name} />
              <DetailRow label="공식 URL" value={dataset.source.url ?? "실제 Source 미연결"} />
              <DetailRow label="출처 유형" value={dataset.source.type} />
              <DetailRow label="수집 방식" value={dataset.source.collectionMethod} />
              <DetailRow label="라이선스" value={dataset.source.licenseType} />
              <DetailRow label="이용 권한" value={dataset.source.usageRights} />
              <DetailRow label="최종 검토" value={dataset.source.lastVerifiedAt ? formatDate(dataset.source.lastVerifiedAt) : "검토 전"} />
            </dl>
          </section>
        </div>
      </Container>
    </article>
  );
}

function MetadataSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <dl className="mt-4 divide-y divide-border">{children}</dl>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid min-w-0 gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm font-bold text-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-text-secondary">{value}</dd>
    </div>
  );
}
