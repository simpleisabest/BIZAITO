import type { Metadata } from "next";
import Link from "next/link";

import { LegalSections } from "@/components/legal/legal-document";
import { LegalOperatorCard } from "@/components/legal/operator-info";
import { Container } from "@/components/ui";
import { legalMeta, privacyDocument } from "@/content/legal";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "BIZAITO(비자이토) 개인정보처리방침입니다. 처리 항목과 목적, 보유기간, 처리위탁과 국외 이전, 개인정보 보호책임자(유광호 · 010-8040-7997)를 안내합니다.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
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
            <span className="text-text-secondary">개인정보처리방침</span>
          </nav>

          <header className="mt-4">
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary">PRIVACY POLICY</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">개인정보처리방침</h1>
            <p className="mt-2 text-[12px] font-semibold text-text-muted">
              버전 {legalMeta.version} · 시행일 {legalMeta.effectiveAt} · 공고일 {legalMeta.announcedAt}
            </p>
            <p className="mt-3 max-w-3xl text-[14px] leading-7 text-text-secondary">
              비자이토(BIZAITO)는 이용자의 개인정보를 필요한 범위에서만 처리하고, 안전하게 보관하며, 목적이
              끝나면 지체 없이 파기합니다. 개인정보 보호책임자는 유광호(010-8040-7997)입니다.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-text-secondary hover:border-primary hover:text-primary"
                href="/terms"
              >
                이용약관
              </Link>
              <Link
                className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-text-secondary hover:border-primary hover:text-primary"
                href="/legal#privacy-consent"
              >
                개인정보 수집·이용 동의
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
            <div id="privacy-policy">
              <LegalSections sections={privacyDocument.sections} />
            </div>
          </article>

          <div className="mt-6 rounded-[var(--radius-card)] border border-primary/20 bg-surface-subtle px-5 py-5">
            <h2 className="text-[14px] font-bold text-foreground">개인정보 보호책임자</h2>
            <p className="mt-2 text-[13px] leading-6 text-text-secondary">
              유광호 (대표) ·{" "}
              <a className="font-semibold text-primary underline underline-offset-2" href="tel:010-8040-7997">
                010-8040-7997
              </a>{" "}
              ·{" "}
              <a className="font-semibold text-primary underline underline-offset-2" href="mailto:support@bizaito.com">
                support@bizaito.com
              </a>
            </p>
            <p className="mt-1 text-[12px] leading-5 text-text-muted">
              개인정보 열람·정정·삭제·처리정지·동의 철회 요청은 위 연락처 또는 카카오톡 채널 ‘비자이토’로
              보내 주시면 본인 확인 후 늦어도 10일 이내에 처리합니다.
            </p>
          </div>
        </div>
      </Container>
    </main>
  );
}
