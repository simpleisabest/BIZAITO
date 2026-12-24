import type { Metadata } from "next";
import Link from "next/link";

import { SellerRegistrationForm } from "@/components/seller/seller-registration-form";
import { Container } from "@/components/ui";
import { affiliatePolicy, formatRate, settlementComparison } from "@/config/affiliate";
import { FREE_PRODUCT_LIMIT_PER_SELLER, REPORT_HIDE_THRESHOLD } from "@/lib/seller/domain";

const pageDescription =
  "비자이토 스토어 셀프 입점 센터. 상품명·파일·서비스 URL·가격·제휴 요율(0% 또는 10~80%)을 직접 입력하고 미리보기 후 바로 등록하세요. 승인 대기 없이 스토어와 신상품 매거진에 동시에 공개됩니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/seller" },
  title: "100% 셀프 입점 센터",
  description: pageDescription,
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  description: pageDescription, title: "BIZAITO 셀프 입점 센터" },
};

const sellerTypes = [
  { title: "SaaS · 자동화 도구", description: "업무 자동화, 콘텐츠 생성, 고객 관리처럼 반복 업무를 줄이는 솔루션" },
  { title: "AI 에이전트 · 프롬프트", description: "업종별 에이전트, 프롬프트 세트, 챗봇처럼 바로 쓰는 디지털 상품" },
  { title: "전자책 · 템플릿 · 강의", description: "PDF·노션·PPT 템플릿과 온라인 클래스" },
  { title: "PWA · 제작·컨설팅", description: "설치 없는 웹앱, 웹·앱 제작, 마케팅·SEO 컨설팅" },
] as const;

const activationDevices = [
  {
    title: "① 신상품은 자동으로 뉴스가 되고, 패밀리 네트워크로 퍼집니다",
    description:
      "상품을 등록하면 비자이토 /news 매거진에 ‘신상품이 올라왔습니다’ 소개 글이 자동 발행됩니다. Article·BreadcrumbList·FAQPage 구조화와 해시태그 칩까지 함께 만들어져 검색·AI 답변 노출을 돕습니다. 여기서 끝이 아니라 공개 신상품 피드(/api/public/store-feed)를 통해 패밀리 사이트(오마이렌탈·프라임코딩랩·픽스월드·인덱스월드·네오스툴즈·백링크시그널·디비톡·위너트레이딩X)의 블로그와 교차 홍보 블록에도 함께 노출됩니다. 한 번 등록하면 비자이토 안팎의 검색 유입이 상품 상세페이지로 모입니다.",
  },
  {
    title: "② 받은 뒤 바로 마케터로 전환",
    description:
      "무료 다운로드 완료 화면과 결제 완료 화면에 ‘이 상품 추천 링크 복사하고 N% 수익 받기’ 버튼이 뜹니다. 구매자가 마케터가 되어 내 상품을 다시 팝니다.",
  },
  {
    title: "③ 검증된 후기와 인기순 정렬",
    description:
      "실제 구매·다운로드 이력이 확인된 사용자만 별점 후기를 남길 수 있습니다. 스토어는 인기순·후기순으로 정렬되어 잘 팔리는 상품이 위로 올라옵니다.",
  },
] as const;

const protections = [
  {
    title: "빈 껍데기 등록 차단",
    description: `무료라도 실제 파일이나 작동하는 서비스 URL이 없으면 등록되지 않습니다. 무료 상품은 판매자당 ${FREE_PRODUCT_LIMIT_PER_SELLER}개까지, 단축 URL·금칙어는 등록 단계에서 걸러집니다.`,
  },
  {
    title: "회원 탈퇴가 아니라 상품만 숨김",
    description:
      "오픈채팅·텔레그램·전화번호·계좌번호 같은 외부 직거래 유도가 감지되면 회원을 내보내지 않고 해당 상품만 hidden 처리합니다. 사유를 알려 드리고, 문구를 고치면 다시 공개할 수 있습니다.",
  },
  {
    title: "신고 3건이면 자동 숨김",
    description: `같은 사람의 중복 신고는 1건으로 세고, 서로 다른 신고가 ${REPORT_HIDE_THRESHOLD}건 쌓이면 상품이 자동으로 숨겨집니다. 스토어 전체가 아니라 문제 상품만 내려갑니다.`,
  },
  {
    title: "트래픽은 비자이토에 남습니다",
    description:
      "무료 상품도 외부로 보내지 않고 비자이토 상세페이지 + 로그인 후 다운로드로 유지합니다. 1:1 문의도 내부 채팅으로 처리되어 고객·대화·DB가 플랫폼에 남습니다.",
  },
] as const;

const faqs = [
  {
    question: "정말 승인 없이 바로 올라가나요?",
    answer:
      "네. 100% 셀프입니다. 등록 즉시 스토어에 공개되고 신상품 뉴스 글이 자동으로 발행됩니다. 다만 외부 연락 수단·직거래 유도·금칙어가 감지되면 해당 상품만 자동 숨김 처리됩니다.",
  },
  {
    question: "가격은 얼마로 정할 수 있나요?",
    answer:
      "무료(0원) 또는 9,900원 이상의 유료로 정할 수 있습니다. 9,900원 미만 유료 가격은 등록되지 않습니다. 무료 상품은 판매자당 2개까지 먼저 열어 두었습니다.",
  },
  {
    question: "제휴 요율은 어떻게 정하나요?",
    answer:
      "0%(미사용) 또는 10%~80%까지 5% 단위로 고릅니다. 요율을 고르는 즉시 바로 아래 정산 비교표에서 직접 판매와 제휴 판매의 실수령액을 비교할 수 있습니다. 등록 후 변경은 월 1회, 직전 요율 대비 ±10%p까지만 가능합니다.",
  },
  {
    question: "수수료와 정산 조건은 어떻게 되나요?",
    answer: `판매 수수료는 정률 ${formatRate(affiliatePolicy.platformFeeRate)}이며 PG 결제 수수료를 포함합니다. 구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일의 환불 대기 기간을 두고 취소·환불이 없는 건만 정산합니다. 개인 마케터 지급액에는 ${formatRate(affiliatePolicy.withholdingTaxRate)} 원천징수가 적용됩니다.`,
  },
  {
    question: "유료 상품 결제도 바로 되나요?",
    answer:
      "무료 상품은 지금 바로 등록·다운로드됩니다. 유료 셀러 상품의 카드 결제·정산은 PG 심사와 정산 계약 순서대로 열립니다. 그전까지는 상품 페이지의 1:1 문의로 구매 의사를 받고, 정산 예상액은 등록 화면에서 미리 확인할 수 있습니다.",
  },
] as const;

export default function SellerPage() {
  const example = settlementComparison(19_900, 0.3);

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#eef2ff_0%,#ffffff_26%)] pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">SELF-SERVE SELLER CENTER</p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                100% 셀프 입점,
                <br className="sm:hidden" /> 오늘 바로 등록
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                신청서를 보내고 기다리지 않습니다. 상품 정보·파일·가격·제휴 요율을 직접 입력하고, 미리보기로 확인한 뒤
                등록 버튼 한 번이면 스토어와 신상품 매거진에 동시에 공개됩니다.
              </p>
              <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                <a
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#FF6F0F] bg-[#FF6F0F] px-6 py-3 text-sm font-semibold text-white hover:brightness-95"
                  href="#register"
                >
                  지금 등록하기
                </a>
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                  href="/store"
                >
                  STORE 둘러보기
                </Link>
              </div>
            </div>

            <div className="min-w-0 rounded-[22px] border border-[#ffd9bd] bg-white p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
              <p className="text-[12px] font-black tracking-[0.12em] text-[#c2410c]">정산 예시 · 19,900원 · 제휴 30%</p>
              <dl className="mt-3 grid gap-1.5 text-[12.5px]">
                <div className="flex justify-between">
                  <dt className="text-[#697386]">판매가(VAT 포함)</dt>
                  <dd className="font-bold text-[#18243a]">{example.priceKrw.toLocaleString("ko-KR")}원</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#697386]">입점 수수료 10% (PG 포함)</dt>
                  <dd className="font-bold text-[#b91c1c]">−{example.platformFee.toLocaleString("ko-KR")}원</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#697386]">제휴 마케팅 30%</dt>
                  <dd className="font-bold text-[#b91c1c]">−{example.affiliateGross.toLocaleString("ko-KR")}원</dd>
                </div>
                <div className="mt-1 flex justify-between border-t border-[#f3e2d3] pt-2">
                  <dt className="font-bold text-[#18243a]">제휴 판매 시 실수령</dt>
                  <dd className="text-[17px] font-black text-[#15803d]">{example.sellerNetAffiliate.toLocaleString("ko-KR")}원</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#697386]">직접 판매 시 실수령</dt>
                  <dd className="font-bold text-[#18243a]">{example.sellerNetDirect.toLocaleString("ko-KR")}원</dd>
                </div>
              </dl>
              <p className="mt-3 text-[11px] leading-5 text-[#8290a8]">
                마케터 실수령 {example.affiliateNet.toLocaleString("ko-KR")}원(원천징수 2.2% 반영). 아래 등록 폼에서 내 가격·요율로 바로 계산됩니다.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="register-title" className="mt-12 sm:mt-16" id="register">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">REGISTER NOW</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="register-title">
                셀프 등록 폼
              </h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                입력 → 업로드 → 미리보기 → 등록. 4단계면 끝납니다. 등록 즉시 공개됩니다.
              </p>
            </div>
            <p className="rounded-full bg-[#eaf8ee] px-3 py-1 text-[11.5px] font-bold text-[#15803d]">승인 대기 없음 · 수수료 10%</p>
          </div>
          <div className="mt-6">
            <SellerRegistrationForm />
          </div>
        </Container>
      </section>

      <section aria-labelledby="devices-title" className="mt-14 border-t border-border bg-surface py-14">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">ACTIVATION</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="devices-title">
              등록만 하면 돌아가는 활성화 3대 장치
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              상품을 올리는 순간부터 홍보·재판매·신뢰가 자동으로 붙습니다. 별도 마케팅 도구를 붙이지 않아도 됩니다.
            </p>
          </div>
          <ol className="mt-6 grid min-w-0 gap-3 lg:grid-cols-3">
            {activationDevices.map((device) => (
              <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5" key={device.title}>
                <p className="text-base font-bold text-foreground">{device.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{device.description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="protection-title" className="border-t border-border bg-background py-14">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">SAFE SELLING</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="protection-title">
                스팸·외부 이탈은
                <br className="hidden sm:block" /> 상품만 숨깁니다
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                판매자를 내보내는 대신, 문제가 된 상품만 내립니다. 판매자는 계속 다른 상품을 팔 수 있고, 구매자는 같은
                실수를 반복하지 않습니다. 고객·대화·파일은 모두 비자이토 안에 남습니다.
              </p>
              <ul className="mt-5 grid gap-2">
                {sellerTypes.map((item) => (
                  <li className="rounded-xl border border-border bg-surface px-4 py-3" key={item.title}>
                    <p className="text-[13px] font-bold text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-[12px] leading-5 text-text-secondary">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="grid min-w-0 gap-3">
              {protections.map((item) => (
                <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5" key={item.title}>
                  <p className="text-[14px] font-bold text-foreground">{item.title}</p>
                  <p className="mt-1.5 text-[13px] leading-6 text-text-secondary">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section aria-labelledby="fee-title" className="border-t border-border bg-surface py-14">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">FEE & SETTLEMENT</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="fee-title">
                수수료와 정산 기준
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
                BIZAITO 판매 수수료는 정률 {formatRate(affiliatePolicy.platformFeeRate)}이며 PG 결제 수수료를 포함합니다.
                결제 수수료를 따로 더 떼지 않습니다.
              </p>
              <dl className="mt-5 grid gap-2">
                {[
                  { term: "플랫폼 판매 수수료", desc: `정률 ${formatRate(affiliatePolicy.platformFeeRate)} · PG 수수료 포함` },
                  { term: "정산 시점", desc: `구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일 환불 대기 후 에스크로 정산` },
                  { term: "제휴 요율", desc: "0% 또는 10~80% · 5% 단위 · 월 1회 · 직전 대비 ±10%p" },
                  { term: "원천징수", desc: `개인 제휴 파트너 지급액 ${formatRate(affiliatePolicy.withholdingTaxRate)}` },
                  { term: "제휴 구조", desc: "단층(1단계)만 운영 · 다단계·방문판매 구조 없음" },
                  { term: "상품 상태", desc: "공개(live) · 숨김(hidden) — 탈퇴 없이 상품 단위로만 제어" },
                ].map((item) => (
                  <div className="rounded-xl border border-border bg-background p-3" key={item.term}>
                    <dt className="text-xs font-bold text-foreground">{item.term}</dt>
                    <dd className="mt-0.5 text-sm leading-6 text-text-secondary">{item.desc}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm leading-6 text-text-muted">
                유료 셀러 상품의 카드 결제·정산은 PG 심사와 정산 계약 순서대로 열립니다. 무료 상품은 지금 바로 등록되고
                로그인 후 다운로드됩니다.
              </p>
            </div>

            <div className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">판매가별 정산 예시 (제휴 20%)</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[24rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-text-muted">
                      <th className="py-2 pr-3 font-bold">판매가</th>
                      <th className="py-2 pr-3 font-bold">수수료 10%</th>
                      <th className="py-2 pr-3 font-bold">직접 판매 실수령</th>
                      <th className="py-2 font-bold">제휴 20% 실수령</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[10_000, 19_900, 39_000, 99_000].map((price) => {
                      const row = settlementComparison(price, 0.2);
                      return (
                        <tr className="border-b border-border last:border-0" key={price}>
                          <td className="py-2 pr-3 font-semibold text-foreground">{price.toLocaleString("ko-KR")}원</td>
                          <td className="py-2 pr-3 text-text-secondary">{row.platformFee.toLocaleString("ko-KR")}원</td>
                          <td className="py-2 pr-3 font-bold text-foreground">{row.sellerNetDirect.toLocaleString("ko-KR")}원</td>
                          <td className="py-2 font-bold text-foreground">{row.sellerNetAffiliate.toLocaleString("ko-KR")}원</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] leading-5 text-text-muted">
                제휴 20%는 계산 예시입니다. 실제 요율은 등록할 때 직접 고릅니다. 마케터 지급액에는 2.2% 원천징수가 적용됩니다(2027-01-01 지급분부터, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종 3.3% 유지).
                자세한 계산은{" "}
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/affiliate">
                  제휴 마켓
                </Link>
                에서 확인하세요.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="faq-title" className="border-t border-border bg-background py-14">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" id="faq-title">
                자주 묻는 질문
              </h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                더 물어보실 것이 있으면 각 상품 페이지의 1:1 문의로 남겨 주세요. 답변도 비자이토 안에서 이어집니다.
              </p>
            </div>
            <dl className="grid gap-3">
              {faqs.map((faq) => (
                <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5" key={faq.question}>
                  <dt className="text-sm font-bold text-foreground">{faq.question}</dt>
                  <dd className="mt-2 text-sm leading-6 text-text-secondary">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-8 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-sm leading-6 text-text-secondary">
            스토어의 대표 솔루션은{" "}
            <Link className="font-semibold text-primary hover:text-primary-hover" href="/store">
              STORE
            </Link>
            에서 확인하실 수 있습니다. 도구만 무료로 둘러보려면{" "}
            <Link className="font-semibold text-primary hover:text-primary-hover" href="/tools">
              TOOLS
            </Link>
            로 이동하세요.
          </p>
        </Container>
      </section>
    </div>
  );
}
