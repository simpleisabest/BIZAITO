import type { Metadata } from "next";
import Link from "next/link";

import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { StoreBuyButton, StoreCartLink } from "@/components/store/purchase-provider";
import { Container } from "@/components/ui";
import { formatKrw, storeMeta, storeProducts } from "@/config/store";

const pageDescription =
  "광고·DB·판매를 직접 돌리는 1인 사업자를 위한 BIZAITO 스토어. 오토디비 마스터 전자책 39,000원부터 30분 진단, 퍼널 세팅 대행, 4주 자동화 창업반까지. 비회원 구매 · 결제 즉시 다운로드.";

export const metadata: Metadata = {
  alternates: { canonical: "/store" },
  title: "스토어 · 실전 자료와 세팅",
  description: pageDescription,
  openGraph: {
    description: pageDescription,
    title: "BIZAITO 스토어 · 결제하면 바로 받는 실전 자료와 세팅",
    type: "website",
  },
};

const trustPoints = [
  { title: "비회원 구매", line: "가입 없이 주문번호로 결제·조회" },
  { title: "결제 즉시 다운로드", line: "전자책은 결제 확인 후 바로" },
  { title: "24시간 · 3회 링크", line: "서명된 다운로드 링크, 재발급 가능" },
  { title: "다운로드 전 전액 환불", line: "청약철회 고지·동의 후 결제" },
];

const faqs = [
  {
    question: "회원가입 없이 살 수 있나요?",
    answer:
      "네. 이름·결제 이메일만으로 주문할 수 있습니다. 주문조회는 주문번호와 결제 이메일로 본인 확인 후 이용합니다.",
  },
  {
    question: "전자책은 언제 받나요?",
    answer:
      "결제가 확인되는 즉시 완료 화면에 다운로드 버튼이 열립니다. 링크는 24시간 동안 3회까지 사용할 수 있고, 만료되면 주문조회에서 다시 발급할 수 있습니다.",
  },
  {
    question: "환불은 어떻게 되나요?",
    answer:
      "파일을 내려받기 전에는 결제 후 7일 이내 전액 환불됩니다. 내려받은 뒤에는 「전자상거래법」에 따라 청약철회가 제한되며, 파일 오류·미수신은 재발송 또는 전액 환불합니다.",
  },
  {
    question: "세금계산서·현금영수증을 받을 수 있나요?",
    answer: `결제 후 ${storeMeta.supportEmail}로 주문번호와 사업자 정보를 보내 주시면 발급을 안내해 드립니다.`,
  },
];

export default function StorePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BIZAITO 스토어",
    itemListElement: storeProducts.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.title,
        description: product.subtitle,
        sku: product.sku,
        brand: { "@type": "Brand", name: "BIZAITO" },
        offers: {
          "@type": "Offer",
          price: product.priceKrw,
          priceCurrency: "KRW",
          availability: "https://schema.org/InStock",
          url: `https://www.bizaito.com/store/${product.slug}`,
        },
      },
    })),
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#fff7ef_0%,#ffffff_34%)] pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <section className="pt-10 sm:pt-16">
        <Container>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">BIZAITO STORE</p>
              <h1 className="mt-3 text-[2rem] font-black leading-[1.15] tracking-tight text-[#18243a] sm:text-4xl lg:text-5xl">
                결제하면 바로 받는
                <br />
                <span className="text-[#FF6F0F]">실전 자료와 세팅</span>
              </h1>
              <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#697386] sm:text-base sm:leading-8">
                광고는 켰는데 DB가 안 남는 1인 사업자를 위해 썼습니다. 전자책으로 구조를 잡고, 필요한
                만큼 진단·세팅·창업반으로 이어가세요. 가입 없이, 결제 확인 후 바로 받습니다.
              </p>
            </div>
            <StoreCartLink className="mt-1" />
          </div>

          <ul className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {trustPoints.map((point) => (
              <li className="rounded-xl border border-[#f0e2d6] bg-white/80 px-4 py-3" key={point.title}>
                <p className="text-[13px] font-bold text-[#18243a]">{point.title}</p>
                <p className="mt-0.5 text-[12px] leading-5 text-[#8290a8]">{point.line}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="store-products-title" className="mt-12 sm:mt-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-[#18243a]" id="store-products-title">
                상품 사다리
              </h2>
              <p className="mt-1 text-sm text-[#697386]">
                39,000원 전자책에서 시작해, 필요한 단계만 골라 쓰세요. 모두 VAT 포함 금액입니다.
              </p>
            </div>
            <p className="text-xs text-[#8290a8]">결제 즉시 또는 상담 일정 안내</p>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {storeProducts.map((product) => (
              <article
                className={`relative flex min-w-0 flex-col rounded-[20px] border bg-white p-5 sm:p-6 ${
                  product.highlight
                    ? "border-[#FF6F0F] shadow-[0_16px_40px_rgba(255,111,15,0.12)]"
                    : "border-[#e6eaf0] shadow-sm"
                }`}
                key={product.sku}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-black ${
                        product.highlight ? "bg-[#FF6F0F] text-white" : "bg-[#fff2e8] text-[#b64b00]"
                      }`}
                    >
                      {product.badge}
                    </span>
                    <h3 className="mt-3 text-[19px] font-black leading-snug text-[#18243a]">
                      <Link className="hover:text-[#FF6F0F]" href={`/store/${product.slug}`}>
                        {product.shortTitle}
                      </Link>
                    </h3>
                    <p className="mt-1 text-[13px] leading-6 text-[#697386]">{product.subtitle}</p>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="block text-[20px] font-black text-[#18243a]">{formatKrw(product.priceKrw)}</span>
                    <span className="block text-[11px] text-[#8290a8]">VAT 포함</span>
                  </p>
                </div>

                <ul className="mt-4 grid gap-1.5">
                  {product.includes.slice(0, 3).map((item) => (
                    <li className="flex gap-2 text-[13px] leading-6 text-[#4b5563]" key={item}>
                      <span aria-hidden="true" className="mt-0.5 text-[#FF6F0F]">
                        ✓
                      </span>
                      <span className="min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-3 text-[12px] leading-5 text-[#8290a8]">{product.delivery}</p>

                <div className="mt-5 flex gap-2">
                  <Link
                    className="interactive-button inline-flex flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white py-3 text-[14px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
                    href={`/store/${product.slug}`}
                  >
                    자세히 보기
                  </Link>
                  <StoreBuyButton className="flex-1 py-3 text-[14px]" slug={product.slug}>
                    구매하기
                  </StoreBuyButton>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="mt-12 sm:mt-16">
        <Container>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-6">
              <h2 className="text-lg font-black text-[#18243a]">구매 전에 확인하세요</h2>
              <ul className="mt-4 grid gap-3 text-[13px] leading-6 text-[#697386]">
                <li>
                  <strong className="text-[#18243a]">디지털 상품·용역</strong> — 전자책은 파일 다운로드,
                  진단·세팅·창업반은 일정 안내 후 진행합니다.
                </li>
                <li>
                  <strong className="text-[#18243a]">청약철회</strong> — 파일을 내려받은 뒤에는 청약철회가
                  제한됩니다. 결제 화면에서 고지에 동의해야 결제됩니다.
                </li>
                <li>
                  <strong className="text-[#18243a]">수익 보장 없음</strong> — 이 상품은 구조와 절차를
                  안내하는 자료·용역이며, 매출이나 수익을 보장하지 않습니다.
                </li>
                <li>
                  <strong className="text-[#18243a]">문의</strong> — 주문·환불은{" "}
                  <a className="font-semibold text-[#FF6F0F]" href={`mailto:${storeMeta.supportEmail}`}>
                    {storeMeta.supportEmail}
                  </a>
                  로 접수해 주세요. 영업일 3일 내 처리합니다.
                </li>
              </ul>
            </div>

            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-6">
              <h2 className="text-lg font-black text-[#18243a]">자주 묻는 질문</h2>
              <dl className="mt-4 grid gap-4">
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-[13px] font-bold text-[#18243a]">Q. {faq.question}</dt>
                    <dd className="mt-1 text-[13px] leading-6 text-[#697386]">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-4">
            <StoreBusinessInfo />
          </div>
        </Container>
      </section>
    </div>
  );
}
