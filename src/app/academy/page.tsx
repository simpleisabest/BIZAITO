import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { Container } from "@/components/ui";

const pageDescription =
  "클라우드템 커머스 자동화와 AI 바이브 코딩을 중심으로 배우는 BIZAITO ACADEMY. 배운 뒤 제작·판매까지 이어집니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/academy" },
  title: "AI 아카데미",
  description: pageDescription,
};

const tracks = [
  {
    id: "cloudtem",
    badge: "CLOUDTEM TRACK",
    title: "클라우드템으로 배우는 커머스 자동화",
    summary:
      "직접 운영 중인 커머스 자동화 솔루션으로 상품 수집, 쇼핑몰 등록, 영상 제작과 SNS 홍보 흐름을 익힙니다.",
    points: [
      "상품 수집 → 쇼핑몰 등록 흐름 이해",
      "영상·SNS 홍보 자동화 설계",
      "반복 업무를 줄이는 운영 기준",
    ],
    href: "https://cloudtem.co.kr/r/sufPuxSA",
    hrefLabel: "클라우드템 보기",
  },
  {
    id: "vibe-coding",
    badge: "AI VIBE CODING TRACK",
    title: "AI 바이브 코딩으로 만드는 웹·앱",
    summary:
      "프라임코딩랩의 실전 과정으로 기획, 화면, 배포까지 AI와 함께 완성합니다. 만든 결과물은 STORE에서 판매로 이어갈 수 있습니다.",
    points: [
      "요구사항 정리 → 화면 설계",
      "AI와 함께 구현하고 배포",
      "랜딩·SaaS 상세페이지 제작",
    ],
    href: "https://primecodinglab.com",
    hrefLabel: "프라임코딩랩 보기",
  },
] as const;

const learningFlow = [
  { title: "과정", description: "주제와 난이도에 맞는 과정을 고릅니다." },
  { title: "레슨", description: "섹션과 레슨 순서대로 학습합니다." },
  { title: "진도", description: "레슨별 진행 상태를 기록합니다." },
  { title: "평가", description: "기본 점수와 통과 여부를 확인합니다." },
  { title: "배지", description: "완료한 과정은 프로필 배지로 남습니다." },
] as const;

export default function AcademyPage() {
  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#f4efff_0%,#ffffff_30%)] pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-secondary">BIZAITO ACADEMY</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              배우면 바로 만들고,
              <br />
              만들면 팔 수 있게
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              ACADEMY는 클라우드템 커머스 자동화와 AI 바이브 코딩을 중심으로 구성합니다. 배운
              내용은 PRO 활동과 STORE 판매로 이어집니다.
            </p>
            <div className="mt-7">
              <SelfServeActions
                primaryHref="/cloudtem/trial"
                primaryLabel="클라우드템 무료 체험"
                secondaryLabel="교육 FAQ 보기"
              />
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="tracks-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="tracks-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            두 개의 중심 트랙
          </h2>
          <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-2">
            {tracks.map((track) => (
              <article
                className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-sm sm:p-7"
                data-track={track.id}
                key={track.id}
              >
                <p className="text-[11px] font-black tracking-[0.14em] text-secondary">{track.badge}</p>
                <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-foreground sm:text-2xl">
                  {track.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-text-secondary">{track.summary}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {track.points.map((point) => (
                    <li className="flex gap-2 text-sm font-medium text-foreground" key={point}>
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
                      {point}
                    </li>
                  ))}
                </ul>
                <a
                  className="interactive-button mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                  href={track.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {track.hrefLabel}
                  <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="learning-title" className="mt-14 border-t border-border bg-surface py-14">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-secondary">LEARNING FLOW</p>
            <h2 id="learning-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              과정에서 배지까지
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              수강 신청, 진도, 평가, 배지 발급은 PRD의 ACADEMY 구조를 따릅니다. 온라인 수강
              화면은 준비 중이며, 현재는 오프라인 강의와 기업·기관 출강으로 진행합니다.
            </p>
          </div>
          <ol className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {learningFlow.map((item, index) => (
              <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-4" key={item.title}>
                <p className="text-xs font-black tracking-[0.14em] text-secondary">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-text-secondary">{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 rounded-xl border border-warning/25 bg-warning-soft px-4 py-3 text-sm leading-6 text-warning">
            현재 공개된 과정은 오프라인 강의와 기업·기관 출강 중심입니다. 온라인 수강 신청과
            결제는 준비 중이며, 일정과 대상은 사이트 공지와 FAQ에서 안내합니다.
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              href="/store"
            >
              STORE 둘러보기
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              href="/pro"
            >
              전문가 되기
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
