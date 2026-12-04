import Link from "next/link";

import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { footerNavigation } from "@/config/navigation";

import { Logo } from "./logo";

export function Footer() {
  const [serviceNavigation, supportNavigation, foundationNavigation] = footerNavigation;

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="min-w-0 py-8 lg:py-10">
        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Logo />
            <p className="mt-3 max-w-sm text-sm font-semibold leading-6 text-foreground">
              AI 전문 채널 · SaaS 마켓 {company.serviceNameKo}
            </p>
            <p className="mt-1 max-w-sm text-sm leading-6 text-text-secondary">
              {company.groupDescription}
            </p>
            <p className="mt-3 text-xs leading-5 text-text-muted">
              AI 뉴스와 전문가, 검증된 SaaS를 한곳에서. 전문가는 SaaS를 등록하고 AI가 만든
              상세페이지로 판매합니다.
            </p>
          </div>

          <div className="grid min-w-0 gap-6 sm:grid-cols-3">
            {[serviceNavigation, supportNavigation, foundationNavigation].map((group) => (
              <nav aria-label={group.label} className="min-w-0" key={group.label}>
                <h2 className="text-xs font-bold tracking-[0.14em] text-text-muted">{group.label}</h2>
                <ul className="mt-3 grid gap-1">
                  {group.items.map((item) => (
                    <li key={item.id} className="min-w-0">
                      <Link
                        className="inline-flex min-h-8 max-w-full items-center rounded text-sm font-medium text-text-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        href={item.href}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-border bg-surface-subtle px-4 py-4">
          <h2 className="text-xs font-bold tracking-[0.14em] text-text-muted">사업자 정보</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-xs leading-5 text-text-secondary sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">상호</dt>
              <dd className="min-w-0">{company.legalName}</dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">대표</dt>
              <dd className="min-w-0">{company.representative}</dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">사업자등록번호</dt>
              <dd className="min-w-0">{company.businessNumber}</dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">통신판매업 신고</dt>
              <dd className="min-w-0">{company.mailOrderNumber}</dd>
            </div>
            <div className="flex min-w-0 gap-2 sm:col-span-2 lg:col-span-1">
              <dt className="shrink-0 font-semibold text-text-muted">사업장 주소</dt>
              <dd className="min-w-0">{company.address}</dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">이메일</dt>
              <dd className="min-w-0">
                <a className="hover:text-primary" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
              </dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">전화</dt>
              <dd className="min-w-0">
                <a className="hover:text-primary" href={company.phoneHref}>
                  {company.phone}
                </a>
              </dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">카카오톡</dt>
              <dd className="min-w-0">
                <a
                  className="hover:text-primary"
                  href={company.kakaoChannelUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  1:1 상담 채널
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {company.copyrightYear} {company.serviceName}. All rights reserved.
          </p>
          <p>From AI to Business</p>
        </div>
      </Container>
    </footer>
  );
}
