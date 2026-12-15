import type { Metadata } from "next";
import Link from "next/link";

import { BankPurchaseForm } from "@/components/bank/purchase-form";
import { BankSignupForm } from "@/components/bank/signup-form";
import { CopyButton } from "@/components/bank/copy-button";
import { bankConfig, bankFaqs, bankSteps, findOffer, paidOffers, won } from "@/config/bank";
import { allInOnePack, findPack, packs } from "@/lib/bank/packs";

const pageDescription =
  "가입하면 무료 프롬프트 5개를 바로 받는 비자이토 비밀 프롬프트 뱅크. 바이브코딩·오토블로그·숏폼·영업 퍼널·커머스·사주까지 6개 팩 48개 프롬프트를 비밀코드 한 칸으로 열고 원클릭으로 복사합니다. 19,000원부터.";

export const metadata: Metadata = {
  alternates: { canonical: "/bank" },
  title: "비밀 프롬프트 뱅크 · 무료 5개부터",
  description: pageDescription,
  openGraph: {
    type: "website",
    title: "비자이토 비밀 프롬프트 뱅크",
    description: pageDescription,
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "비자이토 비밀 프롬프트 뱅크" }],
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: bankFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "비자이토 비밀 프롬프트 뱅크",
  description: pageDescription,
  brand: { "@type": "Brand", name: "BIZAITO" },
  offers: paidOffers.map((offer) => ({
    "@type": "Offer",
    name: findPack(offer.id)?.name ?? offer.id,
    price: offer.priceKrw,
    priceCurrency: "KRW",
    availability: "https://schema.org/InStock",
    url: `${bankConfig.url}#purchase`,
  })),
};

function PackCard({ packId }: { packId: string }) {
  const pack = findPack(packId);
  const offer = findOffer(packId);
  if (!pack || !offer) return null;
  const isAll = pack.id === allInOnePack.id;
  return (
    <article
      className={`flex h-full flex-col rounded-3xl border bg-white p-5 sm:p-6 ${
        isAll
          ? "border-[#123a8c]/30 bg-[linear-gradient(160deg,#f4f8ff_0%,#ffffff_55%)] shadow-[0_16px_40px_rgba(18,58,140,0.12)]"
          : "border-[#e6eaf0] shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
      }`}
      style={{ borderTopColor: pack.accent, borderTopWidth: 4 }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full px-2.5 py-1 text-[11px] font-black" style={{ backgroundColor: `${pack.accent}14`, color: pack.accent }}>
          {pack.shortName}
        </span>
        {offer.badge ? (
          <span className="rounded-full bg-[#fff2e8] px-2.5 py-1 text-[11px] font-black text-[#b64b00]">{offer.badge}</span>
        ) : null}
      </div>
      <h3 className="mt-3 break-keep text-[19px] font-black leading-7 text-[#18243a]">{pack.name}</h3>
      <p className="mt-1 break-keep text-[14px] leading-6 text-[#697386]">{pack.tagline}</p>

      <p className="mt-4 text-[24px] font-black text-[#123a8c]">
        {offer.priceKrw === 0 ? "0원" : won(offer.priceKrw)}
        {offer.priceKrw > 0 ? <span className="ml-1 text-[13px] font-bold text-[#8290a8]">1회 결제</span> : null}
      </p>
      {offer.anchor ? <p className="mt-0.5 text-[12px] font-semibold text-[#8290a8]">{offer.anchor}</p> : null}

      <ul className="mt-4 flex-1 space-y-1.5 text-[14px] leading-6 text-[#334155]">
        {pack.includes.map((item) => (
          <li className="flex gap-2" key={item}>
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full" style={{ backgroundColor: pack.accent }} />
            <span className="break-keep">{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-2">
        {offer.priceKrw === 0 ? (
          <a className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#123a8c] px-4 text-sm font-black text-white hover:bg-[#0e2f73]" href="#free">
            무료로 받기
          </a>
        ) : (
          <a
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#123a8c] px-4 text-sm font-black text-white hover:bg-[#0e2f73]"
            href={`#purchase-${pack.id}`}
          >
            이 팩 사기
          </a>
        )}
        <Link className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#d5dce7] px-4 text-sm font-bold text-[#334155] hover:bg-[#f1f5f9]" href="/bank/login">
          코드로 입장
        </Link>
      </div>
    </article>
  );
}

export default function BankPage() {
  return (
    <div className="flex-1 bg-[#f7f9fc]">
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} type="application/ld+json" />
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} type="application/ld+json" />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[radial-gradient(120%_100%_at_0%_0%,#e8efff_0%,#ffffff_45%,#fff3ea_100%)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-[320px] rounded-full bg-[radial-gradient(circle,rgba(49,93,255,0.18)_0%,rgba(255,255,255,0)_70%)]" />
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-black tracking-[0.1em] text-[#123a8c] shadow-[0_2px_10px_rgba(15,23,42,0.06)] ring-1 ring-[#123a8c]/10">
                <span className="size-2 rounded-full bg-[#15803d]" />
                {bankConfig.nameEn}
              </p>
              <h1 className="mt-5 break-keep text-[34px] font-black leading-[1.2] tracking-[-0.02em] text-[#123a8c] sm:text-[46px]">
                프롬프트를 사는 게 아니라
                <br />
                <span className="bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_60%,#ea580c_100%)] bg-clip-text text-transparent">
                  바로 쓸 수 있는 결과
                </span>
                를 삽니다
              </h1>
              <p className="mt-5 max-w-[34rem] break-keep text-[16px] leading-8 text-[#334155] sm:text-[17px]">
                바이브코딩, 오토블로그, 숏폼, 영업 상담, 커머스, 사주 콘텐츠까지. 현장에서 바로 붙여 넣는 프롬프트 48개를
                비밀코드 한 칸으로 엽니다. 복사 버튼 한 번이면 마크다운 기호 없이 그대로 붙습니다.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  className="inline-flex min-h-[54px] items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#123a8c_100%)] px-6 text-[17px] font-black text-white shadow-[0_14px_30px_rgba(49,93,255,0.3)] transition hover:brightness-105"
                  href="#free"
                >
                  무료 코드 받기 (0원)
                </a>
                <Link
                  className="inline-flex min-h-[54px] items-center justify-center rounded-2xl border border-[#123a8c]/20 bg-white px-6 text-[17px] font-bold text-[#123a8c] hover:bg-[#edf2ff]"
                  href="/bank/login"
                >
                  이미 코드가 있어요
                </Link>
              </div>

              <dl className="mt-8 grid max-w-[30rem] grid-cols-3 gap-3">
                {[
                  { term: "프롬프트", value: "53개" },
                  { term: "최저가", value: "19,000원" },
                  { term: "무료 체험", value: "5개" },
                ].map((item) => (
                  <div className="rounded-2xl bg-white/85 px-3 py-3 text-center ring-1 ring-[#e6eaf0]" key={item.term}>
                    <dt className="text-[11px] font-bold text-[#8290a8]">{item.term}</dt>
                    <dd className="mt-0.5 text-[18px] font-black text-[#123a8c]">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* 무료 가입 카드 */}
            <div className="rounded-[28px] border border-[#e6eaf0] bg-white p-6 shadow-[0_24px_60px_rgba(18,58,140,0.12)] sm:p-7" id="free">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] font-black tracking-[0.14em] text-[#15803d]">FREE · 0원</p>
                  <h2 className="mt-1 break-keep text-[24px] font-black text-[#18243a]">무료 맛보기 5종 코드</h2>
                </div>
                <span className="rounded-full bg-[#f0fdf4] px-3 py-1 text-[12px] font-black text-[#15803d]">즉시 발급</span>
              </div>
              <p className="mt-2 break-keep text-[14px] leading-6 text-[#697386]">
                가입하면 블로그 글 1편, 랜딩 카피 10종, 상담 첫 답장, 쇼츠 30초 대본, 후기 판매 문구를 바로 씁니다.
              </p>
              <BankSignupForm />
            </div>
          </div>
        </div>
      </section>

      {/* 카탈로그 */}
      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16" id="packs">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">PROMPT PACKS</p>
            <h2 className="mt-2 text-[28px] font-black tracking-tight text-[#18243a] sm:text-[34px]">필요한 것만, 19,000원부터</h2>
            <p className="mt-2 break-keep text-[15px] leading-7 text-[#697386]">팩마다 8개 프롬프트. 한 번 사면 같은 팩에 추가되는 프롬프트는 계속 열립니다.</p>
          </div>
          <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#697386] ring-1 ring-[#e6eaf0]">
            전체 {packs.length}종 · 프롬프트 53개
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packs.map((pack) => (
            <PackCard key={pack.id} packId={pack.id} />
          ))}
        </div>
      </section>

      {/* 이용 순서 */}
      <section className="border-y border-[#e6eaf0] bg-white">
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
          <h2 className="text-[24px] font-black text-[#18243a] sm:text-[28px]">이렇게 쓰면 됩니다</h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {bankSteps.map((step) => (
              <li className="rounded-2xl bg-[#f7f9fc] p-5" key={step.step}>
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-[#123a8c] text-[15px] font-black text-white">
                  {step.step}
                </span>
                <h3 className="mt-3 text-[17px] font-black text-[#18243a]">{step.title}</h3>
                <p className="mt-1 break-keep text-[14px] leading-6 text-[#697386]">{step.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 구매 */}
      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8" id="purchase">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <div>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">ORDER</p>
            <h2 className="mt-2 text-[28px] font-black tracking-tight text-[#18243a] sm:text-[32px]">유료 팩 신청</h2>
            <p className="mt-3 break-keep text-[15px] leading-7 text-[#334155]">
              지금은 무통장 입금으로 받습니다. 신청하면 주문번호와 계좌가 나오고, 입금 후 문자 한 통이면 확인 뒤 전용 코드를
              보내 드립니다.
            </p>

            <div className="mt-5 rounded-2xl border border-[#e6eaf0] bg-white p-5">
              <p className="text-[13px] font-bold text-[#8290a8]">입금 계좌</p>
              <p className="mt-1 text-[17px] font-black text-[#18243a]">
                {bankConfig.transfer.bank} {bankConfig.transfer.accountNumber}
              </p>
              <p className="text-[14px] text-[#697386]">예금주 {bankConfig.transfer.holder}</p>
              <div className="mt-3">
                <CopyButton label="계좌번호 복사" text={bankConfig.transfer.accountNumber} />
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-[#fff2e8] p-5">
              <p className="text-[15px] font-black text-[#b64b00]">온라인 세일즈맨 365</p>
              <p className="mt-1 break-keep text-[14px] leading-6 text-[#8a4b16]">
                프롬프트로 시작하고, 실제 고객을 받는 단계까지 가려면 세일즈 퍼널을 갖추셔야 합니다. 상담·랜딩·블로그·숏폼을
                한 묶음으로 만드는 온라인 세일즈맨 365는 550,000원부터입니다.
              </p>
              <Link
                className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-[#b64b00] px-4 text-sm font-black text-white hover:bg-[#8a3a00]"
                href="/salesman365"
              >
                온라인 세일즈맨 365 보기
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#e6eaf0] bg-white p-6 shadow-[0_24px_60px_rgba(18,58,140,0.08)] sm:p-7">
            <BankPurchaseForm
              defaultPackId={paidOffers[0]?.id ?? ""}
              options={paidOffers.map((offer) => ({
                id: offer.id,
                name: findPack(offer.id)?.name ?? offer.id,
                priceKrw: offer.priceKrw,
                anchor: offer.anchor,
                featured: offer.featured,
              }))}
              smsHref={bankConfig.smsPhoneHref}
              smsPhone={bankConfig.smsPhone}
            />
          </div>
        </div>
      </section>

      {/* 후기 대신 사실 안내 + CTA */}
      <section className="bg-[linear-gradient(120deg,#123a8c_0%,#315dff_70%,#7a42e8_100%)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-5 px-5 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="break-keep text-[24px] font-black text-white sm:text-[28px]">이미 코드가 있으신가요?</h2>
            <p className="mt-1 break-keep text-[15px] leading-7 text-white/80">
              복사해서 붙여넣기만 하세요. 앞뒤 공백은 자동으로 정리됩니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-white px-6 text-[16px] font-black text-[#123a8c] hover:bg-[#edf2ff]"
              href="/bank/login"
            >
              코드로 입장
            </Link>
            <Link
              className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-white/40 px-6 text-[16px] font-bold text-white hover:bg-white/10"
              href="/bank/account"
            >
              내 코드 확인
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8" id="faq">
        <h2 className="text-[26px] font-black text-[#18243a] sm:text-[30px]">자주 묻는 질문</h2>
        <div className="mt-5 divide-y divide-[#e6eaf0] rounded-3xl border border-[#e6eaf0] bg-white">
          {bankFaqs.map((faq) => (
            <details className="group p-5 sm:p-6" key={faq.question}>
              <summary className="cursor-pointer list-none break-keep text-[16px] font-bold text-[#18243a] marker:hidden">
                <span className="mr-2 text-[#315dff]">Q.</span>
                {faq.question}
              </summary>
              <p className="mt-3 break-keep pl-6 text-[15px] leading-7 text-[#475569]">{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-[14px] text-[#697386]">
          문의는{" "}
          <a className="font-bold text-[#123a8c] underline underline-offset-4" href={bankConfig.url.replace("/bank", "") + "/contact"}>
            고객 문의
          </a>
          또는 카카오톡 채널로 받습니다. 프롬프트 내용은 구매 전에 무료 맛보기로 먼저 확인하세요.
        </p>
      </section>
    </div>
  );
}
