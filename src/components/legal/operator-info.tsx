import { Card } from "@/components/ui";
import { businessInfoRows, company } from "@/config/company";
import { privacyDocument } from "@/content/legal";

/**
 * 법적 문서 상단의 운영 사업자 정보.
 *
 * 전자상거래법 제13조(사업자 정보 표시)와 PG 심사 요건을 함께 만족하도록
 * 상호·대표·사업자등록번호·통신판매업 신고번호·주소·연락처를 모두 표시한다.
 * 개인정보 보호책임자(유광호 · 010-8040-7997)는 대표님 지시로 전화번호를
 * 클릭하면 바로 걸리는 tel: 링크로 표시한다(이 화면에서만).
 */
export function LegalOperatorCard({ title = "사업자 정보" }: { title?: string }) {
  return (
    <Card className="scroll-mt-24" id="operator-info">
      <p className="text-[11px] font-bold tracking-[0.14em] text-primary">OPERATOR</p>
      <h2 className="mt-2 text-lg font-bold text-foreground">{title}</h2>
      <dl className="mt-4 grid gap-2 text-[13px] leading-6 sm:grid-cols-2">
        {businessInfoRows.map((row) => (
          <div className="flex min-w-0 gap-3" key={row.label}>
            <dt className="w-32 shrink-0 font-semibold text-text-muted">{row.label}</dt>
            <dd className="min-w-0 break-keep text-text-secondary">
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
        <div className="flex min-w-0 gap-3">
          <dt className="w-32 shrink-0 font-semibold text-text-muted">개인정보 보호책임자</dt>
          <dd className="min-w-0 break-keep text-text-secondary">
            유광호 ·{" "}
            <a className="font-semibold text-primary underline underline-offset-2" href="tel:010-8040-7997">
              010-8040-7997
            </a>
          </dd>
        </div>
        <div className="flex min-w-0 gap-3">
          <dt className="w-32 shrink-0 font-semibold text-text-muted">카카오톡 채널</dt>
          <dd className="min-w-0 break-keep text-text-secondary">
            <a
              className="font-semibold text-primary underline underline-offset-2"
              href={company.kakaoChannelUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              비자이토 상담 채널
            </a>
          </dd>
        </div>
      </dl>
      <p className="mt-3 border-t border-border pt-3 text-[11px] leading-5 text-text-muted">
        전화 상담은 운영하지 않습니다. 표시된 전화번호는 전자상거래법상 법적 고지와 개인정보 보호책임자
        연락처입니다. 문의는 이메일({company.email}) · 카카오톡 채널 ‘비자이토’ · 상품의 1:1 채팅으로
        받습니다. 이 문서의 최신 버전과 시행일은{" "}
        <a className="underline underline-offset-2" href="/privacy">
          {privacyDocument.shortTitle}
        </a>
        과 함께 항상 이 사이트에 게시됩니다.
      </p>
    </Card>
  );
}
