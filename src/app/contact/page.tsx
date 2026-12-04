import type { Metadata } from "next";
import Link from "next/link";

import { ConsultActions } from "@/components/consult/consult-actions";
import { Container } from "@/components/ui";
import { businessInfoRows, company } from "@/config/company";

const pageDescription =
  "BIZAITO 입점·도입·제작·광고 상담 채널 안내. 카카오톡 1:1 상담과 전화 상담으로 문의하세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "상담 문의",
  description: pageDescription,
};

const inquiryTypes = [
  { title: "SaaS 입점", description: "MARKET에 솔루션을 등록하고 판매하려는 경우", href: "/seller" },
  { title: "기업 도입", description: "솔루션 도입·자동화 구축 상담", href: "/market" },
  { title: "제작 의뢰", description: "웹·앱·랜딩, 마케팅·SEO 프로젝트", href: "/projects" },
  { title: "광고·제휴", description: "뉴스·스토어 지면 광고와 콘텐츠 제휴", href: "/news" },
] as const;

export default function ContactPage() {
  return (
    <div className="min-w-0 bg-background pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary">CONTACT</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              상담 문의
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              입점, 도입, 제작, 광고 문의를 카카오톡과 전화로 받습니다. 정리되지 않은 상태로
              문의하셔도 괜찮습니다.
            </p>
            <div className="mt-7">
              <ConsultActions size="lg" />
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="inquiry-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="inquiry-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            문의 유형
          </h2>
          <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {inquiryTypes.map((type) => (
              <li
                className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5"
                key={type.title}
              >
                <p className="text-base font-bold text-foreground">{type.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{type.description}</p>
                <Link
                  className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
                  href={type.href}
                >
                  안내 보기
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="channel-title" className="mt-12 border-t border-border bg-surface py-12 sm:mt-16">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <h2 id="channel-title" className="text-xl font-bold tracking-tight sm:text-2xl">
                연락 채널
              </h2>
              <ul className="mt-4 space-y-3">
                <li className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm font-bold text-foreground">카카오톡 1:1 상담</p>
                  <a
                    className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-primary hover:text-primary-hover"
                    href={company.kakaoChannelUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {company.kakaoChannelUrl}
                  </a>
                </li>
                <li className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm font-bold text-foreground">전화 상담</p>
                  <a
                    className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-primary hover:text-primary-hover"
                    href={company.phoneHref}
                  >
                    {company.phone}
                  </a>
                </li>
                <li className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm font-bold text-foreground">이메일</p>
                  <a
                    className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-primary hover:text-primary-hover"
                    href={`mailto:${company.email}`}
                  >
                    {company.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">사업자 정보</h2>
              <dl className="mt-4 grid gap-2 rounded-[var(--radius-card)] border border-border bg-background p-5 text-sm leading-6">
                {businessInfoRows.map((row) => (
                  <div className="flex min-w-0 gap-3" key={row.label}>
                    <dt className="w-28 shrink-0 font-semibold text-text-muted">{row.label}</dt>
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
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
