import type { Metadata } from "next";

import { Card, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "법적 문서 안내",
  description: "BIZAITO 이용약관, 개인정보 및 광고성 정보 수신 문서 안내",
};

const legalSections = [
  {
    id: "terms",
    title: "BIZAITO(비자이토) 이용약관",
    description:
      "서비스 이용조건, 계정, 사용자 책임, 금지행위, 서비스 변경·중단과 분쟁 처리 기준을 다룰 예정입니다.",
  },
  {
    id: "privacy-policy",
    title: "개인정보 처리방침",
    description:
      "실제 처리 목적·항목·보유기간·파기, 제공·위탁·국외 이전, 정보주체 권리, 안전성 조치와 정책 변경 이력을 서비스 처리현황에 맞춰 공개할 예정입니다.",
  },
  {
    id: "privacy-consent",
    title: "개인정보 수집·이용 관련 필수 고지/동의",
    description:
      "회원가입에 필요한 최소 개인정보의 목적, 항목, 보유기간과 거부 시 영향을 최종 법률 검토 후 명확하게 안내할 예정입니다.",
  },
  {
    id: "marketing-email",
    title: "[선택] 이메일 광고성 정보 수신 동의",
    description:
      "BIZAITO의 서비스, 콘텐츠, 혜택 및 이벤트에 관한 광고성 정보를 이메일로 받는 데 동의하는 선택 문서입니다.",
    details: [
      ["수신 목적", "BIZAITO 서비스, 콘텐츠, 혜택 및 이벤트 관련 광고성 정보 안내"],
      ["수신 채널", "이메일"],
      ["정보의 성격", "서비스 소식, 콘텐츠 추천, 혜택, 프로모션 및 이벤트 안내"],
      ["선택 여부", "선택사항이며 동의하지 않아도 회원가입과 기본 서비스 이용이 가능합니다."],
      ["동의 철회", "동의 후에도 철회할 수 있습니다. 실제 철회 화면과 연락처는 운영정책 확정 후 안내합니다."],
      ["시행일", "2026-08-26 (LOCAL TEST)"],
      ["문서 Version", "local-test-2026-08-26"],
    ],
  },
  {
    id: "marketing-sms",
    title: "[선택] SMS 광고성 정보 수신 동의",
    description:
      "BIZAITO의 서비스, 콘텐츠, 혜택 및 이벤트에 관한 광고성 정보를 SMS로 받는 데 동의하는 선택 문서입니다.",
    details: [
      ["수신 목적", "BIZAITO 서비스, 콘텐츠, 혜택 및 이벤트 관련 광고성 정보 안내"],
      ["수신 채널", "SMS"],
      ["정보의 성격", "서비스 소식, 콘텐츠 추천, 혜택, 프로모션 및 이벤트 안내"],
      ["선택 여부", "선택사항이며 동의하지 않아도 회원가입과 기본 서비스 이용이 가능합니다."],
      ["동의 철회", "동의 후에도 철회할 수 있습니다. 실제 철회 화면과 연락처는 운영정책 확정 후 안내합니다."],
      ["시행일", "2026-08-26 (LOCAL TEST)"],
      ["문서 Version", "local-test-2026-08-26"],
    ],
  },
] as const;

export default function LegalCenterPage() {
  return (
    <main className="flex-1 bg-background py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold tracking-[0.16em] text-primary">LEGAL CENTER</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            BIZAITO 법적 문서 안내
          </h1>
          <div className="mt-5 rounded-xl border border-warning/25 bg-warning-soft p-4 text-sm leading-6 text-warning">
            <strong>LEGAL REVIEW REQUIRED</strong>
            <p className="mt-1">
              아래 내용은 문서 체계와 적용 범위를 확인하기 위한 초안 안내입니다. 최종 약관이나
              법률문안이 아니며 Production 공개 전 대한민국 최신 법령과 전문가 검토가 필요합니다.
            </p>
          </div>

          <nav aria-label="법적 문서 바로가기" className="mt-6 flex flex-wrap gap-2">
            {legalSections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="interactive-button rounded-full border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-text-secondary hover:border-primary hover:text-primary"
              >
                {section.title}
              </a>
            ))}
          </nav>

          <div className="mt-8 space-y-5">
            {legalSections.map((section) => (
              <Card key={section.id} id={section.id} className="scroll-mt-24">
                <p className="text-xs font-bold tracking-[0.14em] text-warning">
                  DRAFT · LEGAL REVIEW REQUIRED
                </p>
                <h2 className="mt-2 text-xl font-bold text-foreground">{section.title}</h2>
                <p className="mt-3 text-sm leading-7 text-text-secondary sm:text-base">
                  {section.description}
                </p>
                {"details" in section ? (
                  <dl className="mt-5 divide-y divide-border rounded-xl border border-border bg-surface-subtle px-4">
                    {section.details.map(([label, value]) => (
                      <div className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4" key={label}>
                        <dt className="text-sm font-bold text-foreground">{label}</dt>
                        <dd className="text-sm leading-6 text-text-secondary">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
