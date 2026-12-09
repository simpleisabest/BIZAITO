import Link from "next/link";

import { Container } from "@/components/ui";
import { businessInfoRows, company } from "@/config/company";

/**
 * 전환 퍼널(/cloudtem/trial, /cloudtem/trial/thanks)용 최소 푸터.
 * 일반 사이트 메뉴·패밀리 사이트 링크 없이, 전자상거래법상 필요한 사업자 정보와
 * 약관·개인정보 안내만 남긴다.
 */
export function FunnelFooter() {
  return (
    <footer className="border-t border-[#e2e8f0] bg-white">
      <Container className="min-w-0 py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-[#0b2540]">
            운영사 {company.legalName} · {company.representative}
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#475569]">
            <Link className="hover:text-[#0369a1]" href="/legal#terms">
              이용약관
            </Link>
            <Link className="hover:text-[#0369a1]" href="/legal#privacy-policy">
              개인정보처리방침
            </Link>
            <Link className="hover:text-[#0369a1]" href="/faq">
              자주 묻는 질문
            </Link>
          </p>
        </div>

        <dl className="mt-4 grid gap-x-6 gap-y-1.5 text-xs leading-5 text-[#64748b] sm:grid-cols-2 lg:grid-cols-3">
          {businessInfoRows.map((row) => (
            <div className="flex min-w-0 gap-2" key={row.label}>
              <dt className="shrink-0 font-semibold text-[#94a3b8]">{row.label}</dt>
              <dd className="min-w-0 break-all">
                {"href" in row && row.href ? (
                  <a className="hover:text-[#0369a1]" href={row.href}>
                    {row.value}
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-xs text-[#94a3b8]">
          © {company.copyrightYear} {company.serviceName}. All rights reserved. · 100% 셀프 자동화
        </p>
      </Container>
    </footer>
  );
}
