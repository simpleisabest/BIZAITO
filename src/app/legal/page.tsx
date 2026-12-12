import type { Metadata } from "next";
import Link from "next/link";

import { LegalSectionBody, LegalSections } from "@/components/legal/legal-document";
import { LegalOperatorCard } from "@/components/legal/operator-info";
import { Container } from "@/components/ui";
import { consentDocuments, legalMeta, privacyDocument, termsDocument } from "@/content/legal";

export const metadata: Metadata = {
  title: "법적 고지 · 이용약관 · 개인정보처리방침",
  description:
    "BIZAITO(비자이토)의 이용약관, 개인정보처리방침, 개인정보 수집·이용 및 광고성 정보 수신 동의 문안을 한곳에서 확인합니다.",
  alternates: { canonical: "/legal" },
};

const documents = [
  { id: "terms", label: "이용약관" },
  { id: "privacy-policy", label: "개인정보처리방침" },
  { id: "privacy-consent", label: "개인정보 수집·이용 동의" },
  { id: "marketing-email", label: "이메일 광고성 정보" },
  { id: "marketing-sms", label: "SMS 광고성 정보" },
] as const;

export default function LegalCenterPage() {
  return (
    <main className="flex-1 bg-background pb-20 pt-10 sm:pt-14">
      <Container>
        <div className="mx-auto max-w-4xl">
          <p className="text-[11px] font-bold tracking-[0.16em] text-primary">LEGAL CENTER</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">법적 고지</h1>
          <p className="mt-2 text-[12px] font-semibold text-text-muted">
            버전 {legalMeta.version} · 시행일 {legalMeta.effectiveAt} · 공고일 {legalMeta.announcedAt}
          </p>
          <p className="mt-3 max-w-3xl text-[14px] leading-7 text-text-secondary">
            비자이토(BIZAITO)가 운영하는 {legalMeta.serviceHosts}의 이용약관과 개인정보 처리 기준입니다.
            결제·회원가입 전에 확인할 수 있도록 전문을 함께 게시합니다.
          </p>

          <nav aria-label="법적 문서 바로가기" className="mt-5 flex flex-wrap gap-2">
            {documents.map((document) => (
              <a
                className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-text-secondary hover:border-primary hover:text-primary"
                href={`#${document.id}`}
                key={document.id}
              >
                {document.label}
              </a>
            ))}
          </nav>

          <div className="mt-6">
            <LegalOperatorCard />
          </div>

          <section aria-labelledby="legal-document-list" className="mt-6 grid gap-3 sm:grid-cols-2">
            <h2 className="sr-only" id="legal-document-list">
              문서 목록
            </h2>
            <Link
              className="rounded-[var(--radius-card)] border border-border bg-surface px-5 py-4 hover:border-primary"
              href="/terms"
            >
              <p className="text-[11px] font-bold tracking-[0.14em] text-primary">TERMS</p>
              <p className="mt-1 text-[15px] font-bold text-foreground">이용약관 전문</p>
              <p className="mt-1 text-[12px] leading-5 text-text-muted">
                결제·청약철회·환불·회원 권리까지 26개 조문
              </p>
            </Link>
            <Link
              className="rounded-[var(--radius-card)] border border-border bg-surface px-5 py-4 hover:border-primary"
              href="/privacy"
            >
              <p className="text-[11px] font-bold tracking-[0.14em] text-primary">PRIVACY</p>
              <p className="mt-1 text-[15px] font-bold text-foreground">개인정보처리방침 전문</p>
              <p className="mt-1 text-[12px] leading-5 text-text-muted">
                처리 항목·보유기간·위탁·국외 이전·보호책임자
              </p>
            </Link>
          </section>

          <article className="mt-6 rounded-[var(--radius-card)] border border-border bg-surface px-5 py-6 shadow-sm sm:px-8 sm:py-8">
            <div className="scroll-mt-24" id="terms">
              <p className="text-[11px] font-bold tracking-[0.14em] text-primary">TERMS OF SERVICE</p>
              <h2 className="mt-1 text-xl font-bold text-foreground">{termsDocument.title}</h2>
              <div className="mt-4">
                <LegalSections sections={termsDocument.sections} />
              </div>
            </div>
          </article>

          <article className="mt-6 rounded-[var(--radius-card)] border border-border bg-surface px-5 py-6 shadow-sm sm:px-8 sm:py-8">
            <div className="scroll-mt-24" id="privacy-policy">
              <p className="text-[11px] font-bold tracking-[0.14em] text-primary">PRIVACY POLICY</p>
              <h2 className="mt-1 text-xl font-bold text-foreground">{privacyDocument.title}</h2>
              <div className="mt-4">
                <LegalSections sections={privacyDocument.sections} />
              </div>
            </div>
          </article>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-foreground">동의 문안</h2>
            <p className="mt-2 text-[13px] leading-6 text-text-secondary">
              회원가입과 결제 화면에서 받는 동의의 내용입니다. 필수 동의를 거부하면 해당 서비스를 이용할 수
              없고, 선택 동의를 거부해도 가입과 이용에는 제한이 없습니다.
            </p>
            <div className="mt-4 grid gap-4">
              {consentDocuments.map((consent) => (
                <article
                  className="scroll-mt-24 rounded-[var(--radius-card)] border border-border bg-surface px-5 py-6 shadow-sm"
                  id={consent.id}
                  key={consent.id}
                >
                  <p className="text-[11px] font-bold tracking-[0.14em] text-text-muted">
                    {consent.required ? "필수 동의" : "선택 동의"}
                  </p>
                  <h3 className="mt-1 text-[17px] font-bold text-foreground">{consent.title}</h3>
                  <div className="mt-4 grid gap-5">
                    {consent.sections.map((section) => (
                      <LegalSectionBody key={section.title} section={section} />
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <p className="mt-6 text-[12px] leading-6 text-text-muted">
            문서에 대한 문의는 이메일 support@bizaito.com 또는 카카오톡 채널 ‘비자이토’로 보내 주세요. 상품별
            환불 기준은{" "}
            <Link className="font-semibold underline underline-offset-2" href="/store/refund">
              환불·청약철회 규정
            </Link>
            에 있습니다. 개인정보 보호책임자는 유광호(
            <a className="font-semibold underline underline-offset-2" href="tel:010-8040-7997">
              010-8040-7997
            </a>
            )입니다.
          </p>
        </div>
      </Container>
    </main>
  );
}
