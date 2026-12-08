import Link from "next/link";

import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { familySites } from "@/config/family-sites";
import { footerNavigation } from "@/config/navigation";
import { trustPrinciple } from "@/config/trust";

import { GlobalLanguagePicker } from "./global-language-picker";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <Container className="min-w-0 py-8 lg:py-10">
        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Logo />
            <p className="mt-3 max-w-sm text-sm font-semibold leading-6 text-foreground">
              AI 전문 채널 · 디지털 스토어 {company.serviceNameKo}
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
            {footerNavigation.map((group) => (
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

        <section
          aria-labelledby="footer-language-title"
          className="mt-8 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle px-4 py-4 sm:px-5"
        >
          <div className="min-w-0">
            <h2 className="text-xs font-bold tracking-[0.14em] text-text-muted" id="footer-language-title">
              Language · 언어
            </h2>
            <p className="mt-1 text-xs leading-5 text-text-secondary">
              30개 언어로 열립니다. 언어별 페이지가 있는 8개 언어는 해당 언어 페이지로 이동하고, 나머지는 번역 준비 안내를 보여 줍니다.
            </p>
          </div>
          <GlobalLanguagePicker variant="footer" />
        </section>

        <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-success/25 bg-success-soft px-4 py-3 text-xs font-semibold leading-5 text-success">
          <span className="rounded-full bg-success px-2 py-0.5 text-[10px] font-black tracking-[0.08em] text-white">
            {trustPrinciple.badge}
          </span>
          <span className="min-w-0 text-foreground">{trustPrinciple.shortStatement}</span>
        </p>

        <section
          aria-labelledby="family-sites-title"
          className="mt-8 min-w-0 rounded-xl border border-border bg-surface-subtle px-4 py-5 sm:px-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xs font-bold tracking-[0.14em] text-text-muted" id="family-sites-title">
              Family Sites
            </h2>
            <p className="text-[11px] text-text-muted">비자이토가 직접 운영·제작한 서비스</p>
          </div>

          <ul className="mt-3 grid min-w-0 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {familySites.map((site) => (
              <li className="min-w-0" key={site.id}>
                {site.status === "live" ? (
                  <a
                    className="group inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-semibold text-text-secondary hover:text-primary"
                    href={site.url}
                    rel={site.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                    target="_blank"
                  >
                    <span className="truncate">{site.name}</span>
                    <span aria-hidden="true" className="text-[10px] text-text-muted group-hover:text-primary">
                      ↗
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        site.highlight ? "bg-accent-soft text-accent-foreground" : "bg-white text-text-muted"
                      }`}
                    >
                      {site.tag}
                    </span>
                  </a>
                ) : (
                  <span className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-semibold text-text-muted">
                    <span className="truncate">{site.name}</span>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-warning">
                      준비 중
                    </span>
                  </span>
                )}
                <p className="mt-0.5 text-[12px] leading-5 text-text-muted">{site.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-6 rounded-xl border border-border bg-surface-subtle px-4 py-4">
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
              <dd className="min-w-0">{company.phone}</dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold text-text-muted">고객지원</dt>
              <dd className="min-w-0">
                <Link className="hover:text-primary" href="/faq">
                  자주 묻는 질문 · 셀프 가이드
                </Link>
              </dd>
            </div>
          </dl>
          <div className="mt-3 border-t border-border pt-3">
            <a
              href={company.kakaoChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FEE500] px-4 text-[13px] font-bold text-[#191919] shadow-[0_6px_0_#e0c800,0_10px_20px_rgba(254,229,0,.28)] transition active:translate-y-[2px] active:shadow-[0_3px_0_#e0c800]"
            >
              카카오톡 채널 바로 문의
            </a>
            <p className="mt-2 text-[11px] leading-5 text-text-muted">
              고객 문의는 이메일 · 카카오톡 채널 ‘비자이토’ · 상품의 1:1 채팅으로만 받습니다. 전화 상담은
              운영하지 않으며, 위 전화번호는 법적 고지용 표시입니다.
            </p>
          </div>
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
