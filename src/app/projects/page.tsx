import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { Container } from "@/components/ui";

const pageDescription =
  "웹·앱 제작, 마케팅·SEO, 자동화 구축 의뢰를 정리해 조건에 맞는 AI 전문가와 연결하는 BIZAITO PROJECTS.";

export const metadata: Metadata = {
  alternates: { canonical: "/projects" },
  title: "AI 프로젝트 의뢰",
  description: pageDescription,
};

const projectTypes = [
  { title: "웹·앱·랜딩 제작", description: "홈페이지, 랜딩페이지, 예약·신청·결제가 있는 웹 서비스" },
  { title: "마케팅·SEO", description: "검색 유입, 콘텐츠 구성, 퍼널과 광고 운영" },
  { title: "업무 자동화", description: "상품 등록, 고객 관리, 반복 업무 자동화 구축" },
  { title: "데이터·리포트", description: "지표 정리, 대시보드, 정기 리포트 자동화" },
] as const;

const flow = [
  {
    step: "01",
    title: "요구사항 정리",
    description: "목표, 필요한 기능, 일정과 예산 범위를 스스로 정리합니다.",
  },
  {
    step: "02",
    title: "전문가 매칭",
    description: "분야와 조건에 맞는 PRO 전문가 후보를 연결합니다.",
  },
  {
    step: "03",
    title: "진행·검토",
    description: "범위와 일정을 합의하고, 중간 결과를 확인하며 진행합니다.",
  },
  {
    step: "04",
    title: "완료·운영",
    description: "결과물을 인계하고 필요한 운영·유지보수를 이어갑니다.",
  },
] as const;

export default function ProjectsPage() {
  return (
    <div className="min-w-0 bg-background pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#b45309]">BIZAITO PROJECTS</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              만들고 싶은 것을
              <br />
              전문가에게 의뢰합니다
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              PROJECTS는 의뢰 내용을 정리하고 조건에 맞는 AI 전문가와 연결합니다. 프로젝트 등록
              화면은 준비 중이며, 그동안 의뢰 준비 방법은 FAQ에서 확인할 수 있습니다.
            </p>
            <div className="mt-7">
              <SelfServeActions
                primaryHref="/faq"
                primaryLabel="의뢰 준비 FAQ 보기"
                secondaryHref="/pro"
                secondaryLabel="전문가 보기"
              />
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="types-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="types-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            의뢰 유형
          </h2>
          <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {projectTypes.map((type) => (
              <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5" key={type.title}>
                <p className="text-base font-bold text-foreground">{type.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{type.description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="project-flow-title" className="mt-14 border-t border-border bg-surface py-14">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#b45309]">PROJECT FLOW</p>
            <h2 id="project-flow-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              의뢰에서 완료까지 네 단계
            </h2>
          </div>
          <ol className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map((item) => (
              <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5" key={item.step}>
                <p className="text-xs font-black tracking-[0.14em] text-[#b45309]">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid min-w-0 gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">미리 알려주시면 좋은 것</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                해결하려는 문제, 참고 사이트, 필요한 기능, 희망 일정, 예산 범위입니다. 정리되지
                않아도 FAQ의 의뢰 준비 항목을 보며 스스로 적어 두면 됩니다.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">계약과 결제</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                프로젝트 거래·계약·마일스톤 결제는 아직 MARKET에 연결되지 않았습니다. 조건은
                계약 전에 문서로 안내하고 동의를 받습니다.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              href="/pro"
            >
              전문가 보기
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              href="/academy"
            >
              교육 과정 보기
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
