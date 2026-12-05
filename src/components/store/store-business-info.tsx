import Link from "next/link";

import { businessInfoRows, company } from "@/config/company";
import { storeMeta } from "@/config/store";

/** 스토어 하단 사업자 정본 + 법적 문서 링크(PG 심사 요건). */
export function StoreBusinessInfo({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-labelledby="store-business-title"
      className={`rounded-[var(--radius-card)] border border-[#e6eaf0] bg-white ${compact ? "px-4 py-4" : "px-5 py-6"}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xs font-bold tracking-[0.14em] text-[#8290a8]" id="store-business-title">
          사업자 정보
        </h2>
        <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#697386]">
          <Link className="hover:text-[#FF6F0F]" href="/legal#terms">
            이용약관
          </Link>
          <Link className="hover:text-[#FF6F0F]" href="/legal#privacy-policy">
            개인정보처리방침
          </Link>
          <Link className="hover:text-[#FF6F0F]" href="/store/refund">
            환불·청약철회 규정
          </Link>
        </div>
      </div>

      <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-xs leading-5 text-[#697386] sm:grid-cols-2 lg:grid-cols-3">
        {businessInfoRows.map((row) => (
          <div className="flex min-w-0 gap-2" key={row.label}>
            <dt className="shrink-0 font-semibold text-[#8290a8]">{row.label}</dt>
            <dd className="min-w-0 truncate">
              {"href" in row && row.href ? (
                <a className="hover:text-[#FF6F0F]" href={row.href}>
                  {row.value}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 border-t border-[#eef1f5] pt-3 text-[11px] leading-5 text-[#8290a8]">
        {company.legalName}는 통신판매중개자가 아닌 통신판매업자로, 스토어의 상품을 직접 판매합니다. 결제는
        포트원 V2를 통해 처리되며, 결제·환불 문의는 {storeMeta.supportEmail}로 접수해 주세요.
      </p>
    </section>
  );
}
