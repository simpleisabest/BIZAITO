import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { Container } from "@/components/ui";

const pageDescription =
  "AI 바이브 코딩, 웹·앱 제작, 마케팅·SEO, 자동화 구축 분야의 AI 전문가가 등록하고 의뢰와 연결되는 BIZAITO PRO.";

export const metadata: Metadata = {
  alternates: { canonical: "/pro" },
  title: "AI 전문가",
  description: pageDescription,
};

const fields = [
  {
    title: "AI 바이브 코딩 · 제작",
    description: "AI와 함께 기획부터 배포까지 웹·앱·랜딩을 만드는 전문가",
  },
  {
    title: "마케팅 · SEO",
    description: "검색 유입, 콘텐츠, 퍼널 설계로 고객을 만드는 전문가",
  },
  {
    title: "업무 자동화",
    description: "반복 업무를 AI와 자동화 도구로 줄이는 구축 전문가",
  },
  {
    title: "커머스 운영",
    description: "상품 등록, 상세페이지, 광고 운영을 맡는 전문가",
  },
  {
    title: "데이터 · 분석",
    description: "지표 설계와 데이터 정리로 의사결정을 돕는 전문가",
  },
  {
    title: "교육 · 강의",
    description: "기업·기관·개인을 대상으로 AI 활용을 가르치는 강사",
  },
] as const;

const steps = [
  {
    step: "01",
    title: "프로필 등록",
    description: "이름, 소개, 전문 분야, 경력과 포트폴리오를 정리합니다.",
  },
  {
    step: "02",
    title: "검증",
    description: "운영자가 경력과 결과물, 공개 가능 범위를 확인합니다.",
  },
  {
    step: "03",
    title: "공개",
    description: "검증을 통과한 프로필만 PRO 목록에 공개됩니다.",
  },
  {
    step: "04",
    title: "매칭 · 의뢰",
    description: "PROJECTS 의뢰와 연결되고, MARKET에서 SaaS를 판매할 수 있습니다.",
  },
] as const;

export default function ProPage() {
  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#f5f3ff_0%,#ffffff_30%)] pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#7c3aed]">BIZAITO PRO</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              AI 전문가가 등록하고,
              <br />
              의뢰와 연결됩니다
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              PRO는 AI 분야 전문가의 프로필과 검증을 맡습니다. 검증을 통과한 전문가는 프로젝트
              의뢰를 받고, 자신의 SaaS를 MARKET에서 판매하는 셀러로 이어집니다.
            </p>
            <div className="mt-7">
              <SelfServeActions
                primaryHref="/faq"
                primaryLabel="등록 기준 FAQ 보기"
                secondaryHref="/projects"
                secondaryLabel="의뢰 안내 보기"
              />
            </div>
            <p className="mt-4 text-sm leading-6 text-text-muted">
              전문가 등록 화면은 준비 중입니다. 등록이 열리면 회원가입 후 화면에서 직접 프로필을
              제출할 수 있고, 기준은 FAQ에 정리되어 있습니다.
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="fields-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="fields-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            전문 분야
          </h2>
          <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((field) => (
              <li
                className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5"
                key={field.title}
              >
                <p className="text-base font-bold text-foreground">{field.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{field.description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="pro-flow-title" className="mt-14 border-t border-border bg-surface py-14">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#7c3aed]">HOW IT WORKS</p>
            <h2 id="pro-flow-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              등록에서 매칭까지 네 단계
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              누구나 바로 노출되지 않습니다. 검증을 통과한 프로필만 공개하는 구조입니다.
            </p>
          </div>
          <ol className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item) => (
              <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5" key={item.step}>
                <p className="text-xs font-black tracking-[0.14em] text-[#7c3aed]">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">등록 시 정리할 항목</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                이름과 소개, 전문 분야, 경력, 포트폴리오 링크, 가능한 프로젝트 형태와 일정
                입니다. 공개 범위는 전문가가 직접 선택합니다.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">후기·평점은 아직 없습니다</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                확인되지 않은 후기나 평점은 표시하지 않습니다. 실제 거래가 쌓인 뒤 검증된
                평가만 공개합니다.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              href="/projects"
            >
              프로젝트 의뢰 보기
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              href="/seller"
            >
              SaaS 입점 안내
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
