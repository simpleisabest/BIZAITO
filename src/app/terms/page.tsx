import type { Metadata } from "next";
import Link from "next/link";

import { LegalSections } from "@/components/legal/legal-document";
import { LegalOperatorCard } from "@/components/legal/operator-info";
import { Container } from "@/components/ui";
import { legalMeta, termsDocument } from "@/content/legal";

export const metadata: Metadata = {
  title: "이용약관",
  description:
    "BIZAITO(비자이토) 이용약관입니다. 디지털 콘텐츠·용역·교육 서비스의 이용 조건, 결제, 청약철회·환불, 회원과 회사의 권리·의무를 정한 문서입니다.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="flex-1 bg-background pb-20 pt-10 sm:pt-14">
      <Container>
        <div className="mx-auto max-w-4xl">
          <nav aria-label="법적 문서" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-semibold text-text-muted">
            <Link className="hover:text-primary" href="/">
              홈
            </Link>
            <span aria-hidden="true">·</span>
            <Link className="hover:text-primary" href="/legal">
              법적 고지
            </Link>
            <span aria-hidden="true">·</span>
            <span className="text-text-secondary">이용약관</span>
          </nav>

          <header className="mt-4">
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary">TERMS OF SERVICE</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">이용약관</h1>
            <p className="mt-2 text-[12px] font-semibold text-text-muted">
              버전 {legalMeta.version} · 시행일 {legalMeta.effectiveAt} · 공고일 {legalMeta.announcedAt}
            </p>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-text-secondary">
              이 약관은 비자이토(BIZAITO)가 운영하는 {legalMeta.serviceHosts}에서 제공하는 서비스의 이용
              조건과 회사와 이용자의 권리·의무를 정합니다. 결제 전에 꼭 확인해 주세요.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-text-secondary hover:border-primary hover:text-primary"
                href="/privacy"
              >
                개인정보처리방침
              </Link>
              <Link
                className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-text-secondary hover:border-primary hover:text-primary"
                href="/store/refund"
              >
                환불·청약철회 규정
              </Link>
              <Link
                className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-text-secondary hover:border-primary hover:text-primary"
                href="/legal"
              >
                법적 고지 전체
              </Link>
            </div>
          </header>

          <div className="mt-8">
            <LegalOperatorCard />
          </div>

          <article className="mt-8 rounded-[var(--radius-card)] border border-border bg-surface px-5 py-6 shadow-sm sm:px-8 sm:py-8">
            <div id="terms">
              <LegalSections sections={termsDocument.sections} />
            </div>
          </article>

          <p className="mt-6 text-[12px] leading-6 text-text-muted">
            이 이용약관에 대한 문의는 이메일 support@bizaito.com 또는 카카오톡 채널 ‘비자이토’로 보내 주세요.
            상품별 환불 기준은{" "}
            <Link className="font-semibold underline underline-offset-2" href="/store/refund">
              환불·청약철회 규정
            </Link>
            에서 확인할 수 있습니다.
          </p>
        </div>
      </Container>
    </main>
  );
}
