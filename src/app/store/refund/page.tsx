import type { Metadata } from "next";
import Link from "next/link";

import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { storeMeta, storeProducts } from "@/config/store";

export const metadata: Metadata = {
  title: "환불·청약철회 규정 · BIZAITO 스토어",
  description:
    "BIZAITO 스토어의 전자책·진단·세팅·창업반 환불 기준과 청약철회 제한 고지, 접수 절차를 안내합니다.",
  alternates: { canonical: "/store/refund" },
};

const process = [
  { step: "1", title: "접수", line: `주문번호와 결제 이메일을 ${storeMeta.supportEmail}로 보내 주세요.` },
  { step: "2", title: "확인", line: "주문 상태와 다운로드 이력을 확인합니다(다운로드 전·후 구분)." },
  { step: "3", title: "처리", line: "영업일 3일 내에 카드 취소·계좌 환불로 처리하고 결과를 알려 드립니다." },
];

export default function StoreRefundPage() {
  return (
    <div className="min-w-0 bg-[#f7f9fc] pb-16">
      <Container className="max-w-4xl pt-10 sm:pt-14">
        <p className="text-[11px] font-bold tracking-[0.16em] text-[#c2410c]">REFUND POLICY</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#18243a]">환불 · 청약철회 규정</h1>
        <p className="mt-3 text-[14px] leading-7 text-[#697386]">
          BIZAITO는 「전자상거래 등에서의 소비자보호에 관한 법률」에 따라 아래와 같이 환불과 청약철회를
          안내합니다. 결제 화면에서 이 내용을 확인하고 동의한 뒤 결제가 진행됩니다.
        </p>

        <section className="mt-8 grid gap-3">
          {storeProducts.map((product) => (
            <article className="rounded-[18px] border border-[#e6eaf0] bg-white p-5" key={product.sku}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[15px] font-black text-[#18243a]">{product.title}</h2>
                <span className="text-[11px] text-[#8290a8]">{product.sku}</span>
              </div>
              <p className="mt-2 text-[13px] font-semibold leading-6 text-[#c2410c]">{product.refundPolicy.headline}</p>
              <ul className="mt-3 grid gap-1.5">
                {product.refundPolicy.lines.map((line) => (
                  <li className="flex gap-2 text-[12px] leading-5 text-[#697386]" key={line}>
                    <span aria-hidden="true">·</span>
                    <span className="min-w-0">{line}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="mt-8 rounded-[18px] border border-[#e6eaf0] bg-white p-5">
          <h2 className="text-[15px] font-black text-[#18243a]">접수 절차</h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {process.map((item) => (
              <li className="rounded-xl bg-[#fbfcfe] p-4" key={item.step}>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FF6F0F] text-[11px] font-black text-white">
                  {item.step}
                </span>
                <p className="mt-2 text-[13px] font-bold text-[#18243a]">{item.title}</p>
                <p className="mt-1 text-[12px] leading-5 text-[#697386]">{item.line}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-4 rounded-[18px] border border-[#f0c9a8] bg-[#fffaf5] p-5">
          <h2 className="text-[14px] font-black text-[#8a5a2b]">청약철회가 제한되는 경우</h2>
          <ul className="mt-2 grid gap-1.5 text-[12px] leading-5 text-[#8a5a2b]">
            <li>· 디지털 콘텐츠(전자책 PDF)를 내려받은 경우 — 사전 고지·동의 후 결제</li>
            <li>· 용역(퍼널·DB 세팅)의 작업이 착수된 경우 — 완료된 진행분 공제 후 환불</li>
            <li>· 창업반 개강 후 — 진행한 회차와 제공된 디지털 자료 가액 공제 후 환불</li>
          </ul>
          <p className="mt-3 text-[12px] leading-5 text-[#8a5a2b]">
            위 제한은 소비자에게 불리한 내용을 일방적으로 강요하기 위한 것이 아니며, 파일 오류·미수신·용역
            하자처럼 판매자의 귀책이 있는 경우에는 재발송 또는 전액 환불합니다.
          </p>
        </section>

        <section className="mt-4 rounded-[18px] border border-[#e6eaf0] bg-white p-5 text-[13px] leading-6 text-[#697386]">
          <h2 className="text-[15px] font-black text-[#18243a]">문의</h2>
          <p className="mt-2">
            이메일{" "}
            <a className="font-semibold text-[#c2410c] underline underline-offset-2" href={`mailto:${storeMeta.supportEmail}`}>
              {storeMeta.supportEmail}
            </a>
            <br />
            카카오톡 채널 ‘비자이토’ · 상품 상세의 1:1 채팅에서도 접수합니다.
            <br />
            전화 {company.phone} (법적 고지용 표시 · 전화 상담 미운영)
          </p>
          <p className="mt-3 text-[12px] text-[#8290a8]">
            주문 상태는{" "}
            <Link className="font-semibold underline underline-offset-2" href="/store/orders/lookup">
              주문조회
            </Link>
            에서 주문번호와 결제 이메일로 확인할 수 있습니다.
          </p>
        </section>

        <div className="mt-6">
          <StoreBusinessInfo />
        </div>
      </Container>
    </div>
  );
}
