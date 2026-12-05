import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/ui";

const pageDescription =
  "BIZAITO STUDIO는 만들고, 출판하고, 홍보하는 제작 도구입니다. 전자책 ‘딸깍’ 스튜디오에서 기획부터 PDF·SNS 홍보영상 대본·스토어 입점 준비까지 한 화면에서 끝냅니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/studio" },
  title: "BIZAITO STUDIO",
  description: pageDescription,
};

const studios = [
  {
    id: "ebook",
    badge: "OPEN",
    badgeTone: "bg-success-soft text-success",
    title: "전자책 ‘딸깍’ 스튜디오",
    description:
      "키워드와 타깃만 정하면 목차, 챕터 원고 초안, PDF, 개인 출판 페이지, 릴스·쇼츠 대본, 크몽 등록 패키지까지 한 번에 준비합니다.",
    points: ["4단계 원클릭 마법사", "출판용 PDF · 표지 미리보기", "BIZAITO 스토어 · 크몽 등록 패키지"],
    href: "/studio/ebook",
    cta: "전자책 만들기",
  },
  {
    id: "shorts",
    badge: "준비 중",
    badgeTone: "bg-warning-soft text-warning",
    title: "SNS 홍보영상 스튜디오",
    description:
      "상품과 링크를 넣으면 릴스·쇼츠용 컷 구성과 자막, 게시 문구를 만드는 도구입니다. 전자책 스튜디오의 대본 기능을 먼저 공개했습니다.",
    points: ["컷별 대본 · 자막", "채널별 게시 문구", "예약 발행 연결 (준비 중)"],
    href: "/studio/ebook#sns",
    cta: "대본 기능 먼저 보기",
  },
  {
    id: "detail",
    badge: "준비 중",
    badgeTone: "bg-warning-soft text-warning",
    title: "SaaS 상세페이지 스튜디오",
    description:
      "SaaS 정보를 입력하면 MARKET 상세페이지 구조와 문구 초안을 만드는 도구입니다. 입점 신청과 함께 순차적으로 엽니다.",
    points: ["입력 → 상세페이지 초안", "가격 유형 · 기능 표", "MARKET 공개 연동"],
    href: "/seller",
    cta: "입점 안내 보기",
  },
] as const;

export default function StudioPage() {
  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#f5f3ff_0%,#ffffff_32%)] pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-secondary">BIZAITO STUDIO</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              AI 배웠다면, 이젠 내 플랫폼도
              <br />
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                기획부터 출판·홍보까지 하나로
              </span>
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              배운 것을 결과물로 바꾸는 곳입니다. 전자책 한 권을 만들면 인쇄용 PDF, 개인 출판
              페이지, SNS 홍보영상 대본, 스토어 입점 패키지까지 같은 입력으로 이어집니다.
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="studios-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="studios-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            스튜디오 목록
          </h2>
          <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-3">
            {studios.map((studio) => (
              <article
                className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm"
                key={studio.id}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${studio.badgeTone}`}>
                    {studio.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-text-muted">STUDIO</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-foreground">{studio.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{studio.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {studio.points.map((point) => (
                    <li className="flex gap-2 text-xs font-semibold text-foreground" key={point}>
                      <span aria-hidden="true" className="text-secondary">
                        ·
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  className="mt-5 inline-flex min-h-10 items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-primary hover:text-primary-hover"
                  href={studio.href}
                >
                  {studio.cta}
                  <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
