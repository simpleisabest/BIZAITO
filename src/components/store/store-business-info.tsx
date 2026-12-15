import Link from "next/link";

import { businessInfoRows, company } from "@/config/company";

/**
 * 스토어 하단 사업자 정본 + 법적 문서 링크.
 *
 * 2026-12-12 대표님 지시
 * - 고객 화면에는 결제대행사 이름·내부 수수료 같은 개발·운영 용어를 쓰지 않는다.
 * - 입점 판매자 상품과 비자이토 직접 판매 상품의 책임 한도를 분명히 적는다.
 */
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
          <Link className="hover:text-[#FF6F0F]" href="/terms">
            이용약관
          </Link>
          <Link className="hover:text-[#FF6F0F]" href="/privacy">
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

      <div className="mt-3 grid gap-1.5 border-t border-[#eef1f5] pt-3 text-[11px] leading-5 text-[#8290a8]">
        <p>
          {company.legalName}가 직접 판매하는 상품은 비자이토가 판매자로서 상품 정보·결제·환불을 책임집니다.
          ‘셀러 셀프 입점’으로 표시된 상품은 판매자가 직접 등록·관리하며, 거래 당사자는 판매자와 구매자입니다.
          비자이토는 그 거래의 결제·정산을 중개하고, 분쟁이 접수되면 중재에 참여합니다.
        </p>
        <p>
          입점 판매자가 올린 상품의 내용·가격·광고·환불 이행 책임은 판매자에게 있습니다. 비자이토는 판매자의
          법령 위반이나 소비자 피해가 확인되면 상품 노출 중지·판매 중지 조치를 합니다.
        </p>
        <p>
          문의는 이메일 · 카카오톡 채널 ‘비자이토’ · 상품의 1:1 채팅으로 받습니다(전화 상담 미운영).
        </p>
      </div>
    </section>
  );
}
