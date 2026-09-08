import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { Card, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "법적 문서 안내",
  description: "BIZAITO 이용약관, 개인정보 및 광고성 정보 수신 문서 안내",
};

const legalSections = [
  { id: "terms", title: "BIZAITO 이용약관", file: "TERMS_DRAFT.md" },
  { id: "privacy-policy", title: "개인정보처리방침", file: "PRIVACY_POLICY_DRAFT.md" },
  { id: "privacy-consent", title: "개인정보 수집 및 이용 동의", file: "PRIVACY_COLLECTION_CONSENT_DRAFT.md" },
  { id: "marketing-email", title: "이메일 광고성 정보 수신 동의", file: "EMAIL_ADVERTISING_CONSENT_DRAFT.md" },
  { id: "marketing-sms", title: "SMS/문자 광고성 정보 수신 동의", file: "SMS_ADVERTISING_CONSENT_DRAFT.md" },
] as const;

export default async function LegalCenterPage() {
  const sections = await Promise.all(
    legalSections.map(async (section) => ({
      ...section,
      content: await readFile(path.join(process.cwd(), "docs", "legal", section.file), "utf8"),
    })),
  );

  return (
    <main className="flex-1 bg-background py-12 sm:py-16">
      <Container>
        <div className="mx-auto min-w-0 max-w-4xl">
          <p className="text-sm font-bold tracking-[0.16em] text-primary">LEGAL CENTER</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">BIZAITO 법적 문서 안내</h1>
          <div className="mt-5 rounded-xl border border-warning/25 bg-warning-soft p-4 text-sm leading-6 text-warning">
            <strong>DRAFT · LEGAL REVIEW REQUIRED</strong>
            <p className="mt-1">아래 문서는 운영 검토용 초안입니다. Production 확정 문서가 아니며 미확정 값은 MISSING 또는 placeholder로 표시됩니다.</p>
          </div>

          <nav aria-label="법적 문서 바로가기" className="mt-6 flex flex-wrap gap-2">
            {sections.map((section) => (
              <a className="interactive-button inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-text-secondary hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2" href={`#${section.id}`} key={section.id}>
                {section.title}
              </a>
            ))}
          </nav>

          <div className="mt-8 min-w-0 space-y-5">
            {sections.map((section) => (
              <Card className="scroll-mt-24" id={section.id} key={section.id}>
                <p className="text-xs font-bold tracking-[0.14em] text-warning">DRAFT · LEGAL REVIEW REQUIRED</p>
                <h2 className="mt-2 text-xl font-bold text-foreground">{section.title}</h2>
                <div className="mt-5 min-w-0 whitespace-pre-wrap break-words text-sm leading-7 text-text-secondary [overflow-wrap:anywhere] sm:text-base">{section.content}</div>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
