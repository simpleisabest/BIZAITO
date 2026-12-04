import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { Card, Container } from "@/components/ui";
import { businessInfoRows, company } from "@/config/company";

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
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-bold tracking-[0.16em] text-primary">LEGAL CENTER</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">BIZAITO 법적 문서 안내</h1>
          <div className="mt-5 rounded-xl border border-warning/25 bg-warning-soft p-4 text-sm leading-6 text-warning">
            <strong>DRAFT · LEGAL REVIEW REQUIRED</strong>
            <p className="mt-1">아래 문서는 운영 검토용 초안입니다. Production 확정 문서가 아니며 미확정 값은 MISSING 또는 placeholder로 표시됩니다.</p>
          </div>

          <nav aria-label="법적 문서 바로가기" className="mt-6 flex flex-wrap gap-2">
            {sections.map((section) => (
              <a className="interactive-button rounded-full border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-text-secondary hover:border-primary hover:text-primary" href={`#${section.id}`} key={section.id}>
                {section.title}
              </a>
            ))}
          </nav>

          <div className="mt-8 space-y-5">
            <Card id="operator-info" className="scroll-mt-24">
              <p className="text-xs font-bold tracking-[0.14em] text-primary">OPERATOR</p>
              <h2 className="mt-2 text-xl font-bold text-foreground">사업자 정보</h2>
              <dl className="mt-4 grid gap-2 text-sm leading-6 sm:grid-cols-2">
                {businessInfoRows.map((row) => (
                  <div className="flex min-w-0 gap-3" key={row.label}>
                    <dt className="w-32 shrink-0 font-semibold text-text-muted">{row.label}</dt>
                    <dd className="min-w-0 text-text-secondary">
                      {"href" in row && row.href ? (
                        <a className="hover:text-primary" href={row.href}>
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm leading-6 text-text-secondary">
                사업자 정보는 {company.serviceNameKo}의 실제 운영 정보입니다. 아래 약관·정책
                본문은 법률 검토 전 초안이며, 확정 전에는 게시판 운영 약관으로 사용하지 않습니다.
              </p>
            </Card>

            {sections.map((section) => (
              <Card className="scroll-mt-24" id={section.id} key={section.id}>
                <p className="text-xs font-bold tracking-[0.14em] text-warning">DRAFT · LEGAL REVIEW REQUIRED</p>
                <h2 className="mt-2 text-xl font-bold text-foreground">{section.title}</h2>
                <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-text-secondary sm:text-base">{section.content}</div>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
