import type { Metadata } from "next";

import { NeoraShareButton } from "@/components/neora/neora-share-button";
import { NeoraSignupCta } from "@/components/neora/neora-signup-cta";
import { company } from "@/config/company";

/**
 * 니오라 뷰티·웰니스 샵 — 브랜드 스튜디오 랜딩
 *
 * 2026-12-09 대표님 확정 개편:
 *   - 상단은 `니오라 사업자 전용몰` 같은 표기를 걷어 내고 `NEORA · 니오라 뷰티·웰니스 샵` 한 줄로.
 *   - "본사 링크만 돌리면 손님은…" 같은 부정 카피 전면 삭제. 소비자가 처음 봐도 프리미엄 뷰티 편집숍으로 읽히게.
 *   - 공식 보라빛 N 아이콘을 헤더·파비콘에 함께 적용, 공유 버튼은 3점(노드) 아이콘으로.
 *   - 바탕 순백(#FFFFFF), 본문 17px 이상, 주요 CTA는 모바일 2/3 폭 알약 버튼.
 *   - 가격·약관·매출 미보장 고지는 사실 그대로 유지한다.
 * 일반 쇼핑 고객 검색 노출은 막는다(noindex).
 */

export const metadata: Metadata = {
  title: "니오라 뷰티·웰니스 샵 | NEORA",
  description:
    "니오라 정품 69종을 내 이름의 쇼핑몰로. 30초 맞춤 진단과 매일의 콘텐츠까지, 브랜드 스튜디오가 함께 준비합니다.",
  robots: { index: false, follow: false, noarchive: true, nocache: true },
  icons: {
    icon: [
      { url: "/brand/neora/neora-icon-32.png?v=20261209b", sizes: "32x32", type: "image/png" },
      { url: "/brand/neora/neora-icon-192.png?v=20261209b", sizes: "192x192", type: "image/png" },
      { url: "/brand/neora/neora-icon-512.png?v=20261209b", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/brand/neora/neora-apple-touch-icon.png?v=20261209b", sizes: "180x180", type: "image/png" }],
  },
};

const DEMO_URL = "https://neora.bizaito.com";
const BLOG_SAMPLE_URL = "https://neora.bizaito.com/blog";
const KAKAO_URL = "https://pf.kakao.com/_TxhpeX";
const SHORTS_SAMPLE_URL = "/media/neora-shorts-v3-sample.mp4";
const SHOP_ADDRESS = "yourname.bizaito.com";

const stats = [
  { value: "69", unit: "종", label: "니오라 셀렉션" },
  { value: "4", unit: "개", label: "카테고리" },
  { value: "30", unit: "초", label: "맞춤 진단" },
  { value: "30", unit: "편", label: "월 숏폼" },
] as const;

/** 숫자 밴드 — 네 개 숫자에 서로 다른 선명한 그라데이션을 입힌다. */
const statTones = [
  "bg-[linear-gradient(120deg,#4C1D95_0%,#8B5CF6_100%)]",
  "bg-[linear-gradient(120deg,#075985_0%,#38BDF8_100%)]",
  "bg-[linear-gradient(120deg,#9D174D_0%,#FB7185_100%)]",
  "bg-[linear-gradient(120deg,#047857_0%,#34D399_100%)]",
] as const;

/** 단계 번호처럼 작은 숫자에 돌려 쓰는 그라데이션. */
const studioTones = [
  "bg-[linear-gradient(120deg,#4C1D95_0%,#8B5CF6_100%)]",
  "bg-[linear-gradient(120deg,#075985_0%,#38BDF8_100%)]",
  "bg-[linear-gradient(120deg,#9D174D_0%,#FB7185_100%)]",
] as const;

const selections = [
  {
    en: "SKINCARE",
    ko: "스킨케어",
    note: "세럼 · 크림 · 클렌징 · 선케어",
    from: "44,000원부터",
    image: "/media/neora/select/skincare.webp",
    alt: "니오라 스킨케어 제품",
  },
  {
    en: "WELLNESS",
    ko: "웰니스",
    note: "타블렛 · 파우더 · 티",
    from: "43,000원부터",
    image: "/media/neora/select/wellness.webp",
    alt: "니오라 웰니스 제품",
  },
  {
    en: "PERSONAL CARE",
    ko: "퍼스널케어",
    note: "덴탈 · 데일리",
    from: "51,000원부터",
    image: "/media/neora/select/personal.webp",
    alt: "니오라 퍼스널케어 제품",
  },
  {
    en: "HEALTH & LIVING",
    ko: "헬스&리빙",
    note: "홈케어 기기 · 주방",
    from: "380,000원부터",
    image: "/media/neora/select/living.webp",
    alt: "니오라 헬스&리빙 제품",
  },
] as const;

const diagnosisSteps = [
  { no: "01", title: "세 가지만 고르기", body: "피부 고민과 원하는 루틴을 30초 진단에서 고릅니다." },
  { no: "02", title: "맞는 구성 받기", body: "고른 답에 맞춰 필요한 상품과 순서를 바로 보여 줍니다." },
  { no: "03", title: "내 루틴으로 저장", body: "진단 결과는 상담 기록과 함께 내 스튜디오에 남습니다." },
] as const;

const studioSteps = [
  {
    no: "01",
    title: "아이디가 곧 주소",
    body: "아이디만 정하면 내 이름의 쇼핑몰 주소가 바로 열립니다. 카톡에 보내는 링크가 내 가게가 됩니다.",
  },
  {
    no: "02",
    title: "상담은 스튜디오에",
    body: "진단 결과와 상담 기록이 내 스튜디오에 차곡차곡 쌓입니다. 다음 연락은 내가 이어가면 됩니다.",
  },
  {
    no: "03",
    title: "콘텐츠는 매일 자동으로",
    body: "블로그와 숏폼은 저희가 만들고, 사장님은 상품과 손님을 소개하는 일에 집중하시면 됩니다.",
  },
] as const;

const plans = [
  {
    tag: "처음 한 번",
    title: "초기 개설비",
    price: "550,000원",
    note: "부가세 포함 · 세팅은 저희가 다 합니다",
    detail: "쇼핑몰 개설 · 69종 상품 연결 · 30초 맞춤 진단 탑재",
  },
  {
    tag: "매달",
    title: "관리비",
    price: "33,000원~",
    note: "블로그 3종 기본 포함",
    detail: "기본 30편 · 부스터 90편 · 파워 150편 (한 달 기준)",
  },
  {
    tag: "1년 한 번",
    title: "연간 선납",
    price: "330,000원",
    note: "12개월을 10개월 가격으로",
    detail: "매달 내는 금액 × 10개월, 같은 혜택 그대로",
    badge: "두 달 무료",
  },
] as const;

const faqs = [
  {
    q: "본사 공식몰과 무엇이 다른가요?",
    a: "내 이름으로 운영하는 별도 쇼핑몰입니다. 본사 정품을 내 주소에서 소개하고 판매합니다.",
  },
  { q: "결제하면 바로 열리나요?", a: "네. 결제가 끝나면 내 주소가 그 자리에서 열립니다." },
  {
    q: "컴퓨터를 잘 못해도 되나요?",
    a: "됩니다. 세팅은 저희가 다 하고, 사장님은 아이디만 정하시면 됩니다.",
  },
  { q: "할부가 되나요?", a: "카드 5만 원 이상이면 최대 12개월까지 됩니다." },
  {
    q: "매출이 보장되나요?",
    a: "보장하지 않습니다. 쇼핑몰과 글·영상을 만들어 드리고, 손님은 사장님이 만나십니다.",
  },
  {
    q: "그만두면 어떻게 되나요?",
    a: "추가 결제 없고, 그동안 받은 글과 영상은 계속 쓰실 수 있습니다.",
  },
] as const;

const accent = "#6D4AFF";

const ctaPrimary =
  "mx-auto flex min-h-[60px] w-2/3 max-w-[420px] items-center justify-center rounded-full bg-[#14121A] px-6 text-center text-[19px] font-bold text-white shadow-[0_12px_26px_rgba(20,18,26,.18)] transition hover:bg-black active:translate-y-[2px] active:shadow-[0_4px_12px_rgba(20,18,26,.2)] sm:mx-auto sm:w-auto sm:min-w-[240px]";
const ctaGhost =
  "mx-auto flex min-h-[56px] w-2/3 max-w-[420px] items-center justify-center rounded-full border border-[#DCD7CF] bg-white px-6 text-center text-[17px] font-bold text-[#14121A] transition hover:border-[#14121A] hover:bg-[#FAF9F7] active:translate-y-[1px] sm:mx-auto sm:w-auto sm:min-w-[220px]";
const kicker =
  "text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6D4AFF] sm:text-[12px] sm:tracking-[0.36em]";
/** 랜딩 전용 섹션 타이틀 — 사업자용 세일즈 랜딩이라 크게·가운데·대담하게. */
const h2 =
  "mt-4 break-keep text-center text-[34px] font-extrabold leading-[1.1] tracking-[-.05em] text-[#14121A] sm:text-[56px]";
/** 타이틀 안의 핵심 키워드에 입히는 바이올렛→핑크 그라데이션. */
const gradText = "bg-[linear-gradient(120deg,#6D4AFF_0%,#B03BE8_48%,#FF6B7A_100%)] bg-clip-text text-transparent";
const body = "break-keep text-[17px] leading-[1.85] text-[#5F6470] sm:text-[18px]";
const sectionLead =
  "mx-auto mt-5 max-w-[30ch] break-keep text-center text-[18px] font-semibold leading-[1.6] text-[#5F6470] sm:max-w-[40ch] sm:text-[21px]";
const hairlines = "border-t border-[#EFECE7]";

/** 가격 요약 — 한 줄에 하나씩. 블로그·숏폼 모두 '월 N편'으로 적는다. */
const blogSummary = [
  { title: "월 30편", tag: "기본", price: "33,000원" },
  { title: "월 90편", tag: "부스터", price: "55,000원" },
  { title: "월 150편", tag: "파워", price: "77,000원" },
] as const;
const shortsSummary = [
  { title: "월 10편", price: "33,000원" },
  { title: "월 20편", price: "55,000원" },
  { title: "월 30편", price: "77,000원" },
] as const;

export default function NeoraLandingPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white text-[#14121A]" style={{ colorScheme: "light" }}>
      {/* 전역 CSS의 연회색 바탕(--background #f7f9fc)을 이 페이지에서만 순백으로 덮는다. */}
      <style>{`html,body{background-color:#ffffff !important;}`}</style>

      <header className="sticky top-0 z-40 border-b border-[#EFECE7] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] w-full max-w-6xl items-center justify-between gap-3 px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- 공식 보라빛 N 아이콘 원본을 그대로 쓴다. */}
            <img
              src="/brand/neora/neora-icon-192.png?v=20261209b"
              alt="니오라"
              width={32}
              height={32}
              decoding="async"
              className="size-8 shrink-0"
            />
            <span className="flex items-baseline gap-2.5 whitespace-nowrap">
              <span className="text-[17px] font-extrabold tracking-[.24em]">NEORA</span>
              <span className="hidden text-[13px] font-medium tracking-[-.01em] text-[#6B7280] sm:inline">
                니오라 뷰티·웰니스 샵
              </span>
            </span>
          </div>
          <NeoraShareButton />
        </div>
      </header>

      <main className="bg-white">
        {/* ───────── 첫 화면 ───────── */}
        <section className="relative bg-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 right-[-140px] h-[460px] w-[460px] rounded-full opacity-50 blur-3xl"
            style={{ background: "radial-gradient(closest-side, #E7DEFF88, transparent 72%)" }}
          />
          <div className="relative mx-auto w-full max-w-6xl px-5 pt-12 sm:pt-16 lg:pt-20">
            <p className={kicker}>
              NEORA <span className="mx-1.5 text-[#C9C3B8]">·</span> BEAUTY &amp; WELLNESS
            </p>

            <h1 className="mt-6 break-keep text-center text-[42px] font-extrabold leading-[1.05] tracking-[-.055em] text-[#14121A] sm:text-[74px] lg:text-[82px]">
              좋은 뷰티에,
              <br />
              <span className={gradText}>내 이름</span>을 더합니다
            </h1>

            <p className="mx-auto mt-7 max-w-[26ch] break-keep text-center text-[19px] font-semibold leading-[1.6] tracking-[-.02em] text-[#14121A] sm:max-w-[34ch] sm:text-[24px]">
              니오라 정품 69종을 내 이름의 쇼핑몰로.
              <br className="hidden sm:block" /> 30초 진단까지, 오늘 바로.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#apply" className={ctaPrimary}>
                내 쇼핑몰 열기
              </a>
              <a href="#samples" className={ctaGhost}>
                실제 화면 보기
              </a>
            </div>
            <p className="mt-4 break-keep text-center text-[15px] leading-6 text-[#8B8F99]">
              아이디만 정하면 오늘 바로 열립니다 · 초기 개설비 550,000원 (부가세 포함)
            </p>
          </div>

          {/* 대표 이미지 — 넓은 원본 비율을 살린 에디토리얼 배너 */}
          <div className="relative mx-auto mt-10 w-full max-w-6xl px-5 pb-16 sm:mt-12 sm:pb-20">
            <div className="relative overflow-hidden rounded-[26px] bg-[#F4F2EE] sm:rounded-[32px]">
              {/* eslint-disable-next-line @next/next/no-img-element -- 니오라 원본 사진을 그대로 쓴다. */}
              <img
                src="/media/neora/hero-2.webp"
                alt="니오라 스킨케어 컬렉션"
                className="aspect-[4/3] w-full object-cover sm:aspect-[16/8]"
              />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(to_top,rgba(20,18,26,.32),transparent)]" aria-hidden />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
                <div className="rounded-2xl bg-white/95 px-4 py-3 shadow-[0_10px_30px_rgba(20,18,26,.14)] backdrop-blur">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">MY SHOP</p>
                  <p className="mt-0.5 text-[15px] font-bold tracking-[-.01em] text-[#14121A] sm:text-[17px]">
                    {SHOP_ADDRESS}
                  </p>
                </div>
                <p className="hidden break-keep text-[12.5px] font-medium leading-5 text-white/90 sm:block sm:text-[13.5px]">
                  본사 정품 그대로 · 30초 맞춤 진단 탑재
                </p>
              </div>
            </div>
            <p className="mt-3 break-keep text-right text-[12.5px] font-medium leading-5 text-[#9A9E9F] sm:hidden">
              본사 정품 그대로 · 30초 맞춤 진단 탑재
            </p>
          </div>
        </section>

        {/* ───────── 숫자 ───────── */}
        <section className={hairlines}>
          <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-12">
            <dl className="grid grid-cols-2 gap-y-9 sm:grid-cols-4 sm:divide-x sm:divide-[#EFECE7]">
              {stats.map((item, index) => (
                <div key={item.label} className="text-center sm:px-6 sm:first:pl-0 sm:last:pr-0">
                  <dt className="break-keep text-[13.5px] font-semibold tracking-[-.01em] text-[#8B8F99]">
                    {item.label}
                  </dt>
                  <dd className="mt-2 flex items-end justify-center gap-0.5 font-extrabold leading-none tracking-[-.05em]">
                    <span className={`bg-clip-text text-transparent ${statTones[index % statTones.length]} text-[48px] sm:text-[58px]`}>
                      {item.value}
                    </span>
                    <span className="pb-1.5 text-[18px] font-bold text-[#14121A] sm:text-[20px]">{item.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ───────── 브랜드 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 sm:gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div className="text-center">
              <p className={kicker}>THE BRAND</p>
              <h2 className={h2}>
                피부와 생활을
                <br />
                <span className={gradText}>함께 보는 브랜드</span>
              </h2>
              <div className="mx-auto mt-6 max-w-[34ch] space-y-3 sm:max-w-[46ch]">
                <p className={body}>스킨케어 · 웰니스 · 퍼스널케어 · 헬스&amp;리빙, 네 가지로 일상의 아름다움을 제안합니다.</p>
                <p className={body}>
                  본사 공식몰의 상품과 가격 그대로, <strong className="font-bold text-[#14121A]">내 이름의 쇼핑몰</strong>에서 소개합니다.
                </p>
              </div>
              <ul className="mt-8 flex flex-wrap justify-center gap-2">
                {[
                  { text: "본사 정품 그대로", tone: "border-[#DDD1FE] bg-[#F5F0FF] text-[#5B34D6]" },
                  { text: "공식몰과 같은 가격", tone: "border-[#BFE0FE] bg-[#EAF4FF] text-[#1D6FB8]" },
                  { text: "4개 카테고리 69종", tone: "border-[#F8CFE2] bg-[#FDF2F8] text-[#B0607F]" },
                ].map((tag) => (
                  <li
                    key={tag.text}
                    className={`rounded-full border px-4 py-1.5 text-[14px] font-bold ${tag.tone}`}
                  >
                    {tag.text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div className="overflow-hidden rounded-[22px] bg-[#F4F2EE] sm:rounded-[26px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/neora/hero-1.webp"
                  alt="니오라 AGE IQ 스킨케어"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="overflow-hidden rounded-[18px] bg-[#F4F2EE] sm:rounded-[22px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/media/neora/select/skincare.webp"
                    alt="니오라 세럼"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-[18px] bg-[#F4F2EE] sm:rounded-[22px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/media/neora/select/wellness.webp"
                    alt="니오라 웰니스"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── 셀렉션 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>THE SELECTION</p>
            <h2 className={h2}>
              오늘의 <span className={gradText}>셀렉션</span>
            </h2>
            <p className={sectionLead}>매일 쓰는 것부터, 선물하고 싶은 것까지.</p>

            <div className="mt-9 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-12 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
              {selections.map((item) => (
                <article key={item.ko} className="group">
                  <div className="overflow-hidden rounded-[20px] bg-[#F4F2EE] sm:rounded-[24px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8B8F99]">
                    {item.en}
                  </p>
                  <h3 className="mt-1.5 break-keep text-[19px] font-bold tracking-[-.03em] text-[#14121A] sm:text-[21px]">
                    {item.ko}
                  </h3>
                  <p className="mt-1 break-keep text-[14.5px] leading-6 text-[#6B7280]">{item.note}</p>
                  <p className="mt-2 text-[14px] font-semibold text-[#14121A]">{item.from}</p>
                </article>
              ))}
            </div>
            <p className="mt-8 break-keep text-center text-[14px] leading-6 text-[#8B8F99]">
              단품 53종 · 렌탈 16종, 합계 69종 · 가격은 본사 공식몰 소비자가 기준
            </p>
          </div>
        </section>

        {/* ───────── 실제 화면 ───────── */}
        <section id="samples" className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>THE SHOP</p>
            <h2 className={h2}>
              이 화면이,
              <br />
              <span className={gradText}>내 이름</span>으로 열립니다
            </h2>
            <p className={sectionLead}>주소만 내 것이 됩니다. 상품·진단·글은 그대로.</p>

            <div className="mt-10 flex flex-col items-center justify-center gap-8 sm:mt-14 sm:flex-row sm:items-end sm:gap-10">
              {[
                { src: "/media/neora/preview/mall-home.webp", alt: "내 쇼핑몰 첫 화면", label: "쇼핑몰 홈" },
                { src: "/media/neora/preview/mall-quiz.webp", alt: "30초 맞춤 진단 화면", label: "30초 진단" },
              ].map((item, index) => (
                <figure key={item.label} className={`w-full max-w-[300px] ${index === 1 ? "sm:mb-6" : ""}`}>
                  <div className="rounded-[34px] border-[6px] border-[#F0EDE8] bg-white p-1 shadow-[0_24px_50px_rgba(20,18,26,.09)]">
                    <div className="overflow-hidden rounded-[26px] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.src} alt={item.alt} loading="lazy" className="w-full" />
                    </div>
                  </div>
                  <figcaption className="mt-3 text-center text-[13.5px] font-semibold text-[#8B8F99]">
                    {item.label}
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:mt-12 sm:flex-row">
              {[
                {
                  href: DEMO_URL,
                  label: "쇼핑몰 둘러보기",
                  // 연한 파스텔 하늘색
                  tone: "border-[#BFE0FE] bg-[#EAF4FF] hover:border-[#8EC5F5] hover:bg-[#DDEEFF]",
                  arrow: "text-[#4A7FB0]",
                },
                {
                  href: BLOG_SAMPLE_URL,
                  label: "블로그 샘플",
                  // 연한 파스텔 분홍색
                  tone: "border-[#F8CFE2] bg-[#FDF2F8] hover:border-[#EFA9C8] hover:bg-[#FCE7F3]",
                  arrow: "text-[#B0607F]",
                },
                {
                  href: SHORTS_SAMPLE_URL,
                  label: "숏폼 영상",
                  // 연한 파스텔 녹색
                  tone: "border-[#BDECD1] bg-[#ECFDF5] hover:border-[#84D9AC] hover:bg-[#DCFCE7]",
                  arrow: "text-[#3F8B64]",
                },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex min-h-[50px] w-2/3 items-center justify-center gap-1.5 rounded-full border px-4 text-[15.5px] font-semibold text-[#14121A] transition ${item.tone} sm:w-auto sm:min-w-[176px]`}
                >
                  {item.label}
                  <span aria-hidden className={`text-[13px] ${item.arrow}`}>
                    ↗
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-[14px] text-[#6B7280]">
              <span className="size-1.5 rounded-full" style={{ background: accent }} aria-hidden />
              <span>방금 본 화면의 주소만 바뀝니다 · {SHOP_ADDRESS}</span>
            </div>
          </div>
        </section>

        {/* ───────── 30초 진단 ───────── */}
        <section className={`${hairlines} bg-[#FAF9F7] py-16 sm:py-20`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <div className="text-center">
              <p className={kicker}>30-SECOND DIAGNOSIS</p>
              <h2 className={h2}>
                설명은 <span className={gradText}>30초 진단</span>이 대신합니다
              </h2>
            </div>
            <div className="mt-9 grid gap-6 sm:grid-cols-3 sm:gap-8">
              {diagnosisSteps.map((step, index) => (
                <div key={step.no} className="border-t-2 border-[#E4DFD6] pt-5 text-center sm:text-center">
                  <p className={`bg-clip-text text-[15px] font-extrabold tracking-[0.14em] text-transparent ${studioTones[index % studioTones.length]}`}>{step.no}</p>
                  <p className="mt-2 break-keep text-[20px] font-bold tracking-[-.02em] text-[#14121A] sm:text-[22px]">
                    {step.title}
                  </p>
                  <p className="mt-2 break-keep text-[15.5px] leading-[1.8] text-[#5F6470]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 브랜드 스튜디오 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>BRAND STUDIO</p>
            <h2 className={h2}>
              <span className={gradText}>나만의 스튜디오</span>가
              <br className="hidden sm:block" /> 함께합니다
            </h2>
            <p className={sectionLead}>주소, 상품 소개, 매일의 글까지. 챙길 일은 줄였습니다.</p>

            <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-3 sm:gap-6">
              {studioSteps.map((step, index) => (
                <div key={step.no} className="rounded-[22px] border border-[#EFECE7] bg-white p-6 sm:p-7">
                  <p className={`bg-clip-text text-[30px] font-extrabold leading-none tracking-[-.05em] text-transparent ${studioTones[index % studioTones.length]}`}>
                    {step.no}
                  </p>
                  <p className="mt-4 break-keep text-[19px] font-bold tracking-[-.03em] text-[#14121A]">{step.title}</p>
                  <p className="mt-2 break-keep text-[15.5px] leading-[1.85] text-[#5F6470]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 콘텐츠 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>BLOG &amp; SHORT-FORM</p>
            <h2 className={h2}>
              <span className={gradText}>매일의 콘텐츠</span>가
              <br className="hidden sm:block" /> 가게를 채웁니다
            </h2>
            <p className={sectionLead}>매달 글 30편, 숏폼 30편. 오늘 올릴 것이 늘 준비되어 있습니다.</p>

            <div className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:gap-12">
              <div className="flex justify-center lg:justify-start">
                <div className="w-full max-w-[320px] rounded-[36px] border-[6px] border-[#F0EDE8] bg-white p-1 shadow-[0_24px_50px_rgba(20,18,26,.09)]">
                  <div className="overflow-hidden rounded-[28px] bg-black">
                    <video
                      className="aspect-[9/16] max-h-[74vh] w-full bg-black object-cover"
                      src={SHORTS_SAMPLE_URL}
                      poster="/media/neora-shorts-poster.jpg"
                      controls
                      playsInline
                      preload="metadata"
                      aria-label="숏폼 샘플 영상"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-7">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">BLOG · 매일</p>
                  <p className="mt-2 break-keep text-[19px] font-bold tracking-[-.02em] text-[#14121A] sm:text-[21px]">
                    내 쇼핑몰에는 자동 발행, 티스토리와 네이버에는 복사해 붙이는 원고가 도착합니다.
                  </p>
                  <p className="mt-2 break-keep text-[15.5px] leading-[1.85] text-[#5F6470]">
                    세 요금제 모두 쇼핑몰 자동 + 티스토리·네이버 원고 3종을 똑같이 드립니다. 차이는 월
                    편수뿐입니다.
                  </p>
                  <p className="mt-2 text-[14.5px] font-semibold text-[#14121A]">
                    월 30편 33,000원 · 90편 55,000원 · 150편 77,000원
                  </p>
                  <ul className="mt-3 space-y-1.5 break-keep text-[14px] leading-6 text-[#6B7280]">
                    <li>· 내 쇼핑몰(/blog)에만 매일 자동 발행 · 네이버 블로그·티스토리·구글 블로거는 직접 올리는 유입용</li>
                    <li>· 사업자·회차별 개별 제작 → 유사 문서 걱정 없음</li>
                  </ul>
                </div>
                <div className="border-t border-[#EFECE7] pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">SHORT-FORM · 매달</p>
                  <p className="mt-2 break-keep text-[19px] font-bold tracking-[-.02em] text-[#14121A] sm:text-[21px]">
                    매번 새로 찍지 않습니다. 본사 재료로 사장님 몫을 다시 조립해 드립니다.
                  </p>
                  <p className="mt-2 text-[14.5px] font-semibold text-[#14121A]">
                    월 10편 33,000원 · 20편 55,000원 · 30편 77,000원
                  </p>
                  <ul className="mt-3 space-y-1.5 break-keep text-[14px] leading-6 text-[#6B7280]">
                    <li>· 자동 업로드 아님 · 카톡 프로필·인스타·유튜브 쇼츠·틱톡·페이스북 릴스·네이버 클립·스레드에 직접</li>
                    <li>· 사업자·날마다 다른 구성 → 유사 영상 걱정 없음</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── 가격 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>PRICING</p>
            <h2 className={h2}>
              가격은 <span className={gradText}>세 칸</span>입니다
            </h2>
            <p className={sectionLead}>숨은 비용 없습니다. 부가세 포함.</p>

            <div className="mt-9 grid gap-4 sm:mt-12 sm:grid-cols-3 sm:gap-5">
              {plans.map((plan) => (
                <div
                  key={plan.title}
                  className={`relative flex flex-col rounded-[22px] border p-6 sm:p-7 ${
                    "badge" in plan && plan.badge
                      ? "border-[#14121A] bg-white shadow-[0_18px_40px_rgba(20,18,26,.08)]"
                      : "border-[#EFECE7] bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F4F2EE] px-3 py-1 text-[12px] font-semibold text-[#5F6470]">
                      {plan.tag}
                    </span>
                    {"badge" in plan && plan.badge ? (
                      <span className="rounded-full bg-[linear-gradient(120deg,#6D4AFF_0%,#FF6B7A_100%)] px-3 py-1 text-[12px] font-bold text-white">
                        {plan.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-4 break-keep text-[18px] font-semibold text-[#4B4F58]">{plan.title}</p>
                  <p className={`mt-1 text-[40px] font-extrabold leading-none tracking-[-.05em] sm:text-[46px] ${gradText}`}>
                    {plan.price}
                  </p>
                  <p className="mt-3 break-keep text-[15px] font-semibold leading-6 text-[#14121A]">{plan.note}</p>
                  <p className="mt-1 break-keep text-[14.5px] leading-6 text-[#8B8F99]">{plan.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2">
              <div className="rounded-[22px] border border-[#EFECE7] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">BLOG · 매일</p>
                <ul className="mt-3">
                  {blogSummary.map((row) => (
                    <li
                      key={row.title}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[#F1EEE9] py-2.5 last:border-0"
                    >
                      <span className="break-keep text-[15.5px] font-bold text-[#14121A]">
                        {row.title} <span className="text-[12.5px] font-semibold text-[#8B8F99]">({row.tag})</span>
                      </span>
                      <span className="text-[17px] font-extrabold tracking-[-.02em] text-[#14121A]">{row.price}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 break-keep text-[13.5px] leading-6 text-[#8B8F99]">
                  쇼핑몰 자동 + 티스토리·네이버 원고 3종 포함 · 위 요금은 한 달 기준
                </p>
              </div>
              <div className="rounded-[22px] border border-[#EFECE7] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">SHORT-FORM · 매달</p>
                <ul className="mt-3">
                  {shortsSummary.map((row) => (
                    <li
                      key={row.title}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[#F1EEE9] py-2.5 last:border-0"
                    >
                      <span className="break-keep text-[15.5px] font-bold text-[#14121A]">{row.title}</span>
                      <span className="text-[17px] font-extrabold tracking-[-.02em] text-[#14121A]">{row.price}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 break-keep text-[13.5px] leading-6 text-[#8B8F99]">
                  월 단위로 편수를 정해 결제합니다. 선택 사항입니다.
                </p>
              </div>
            </div>

            <p className="mt-5 break-keep text-[14.5px] leading-7 text-[#8B8F99]">
              카드(5만 원 이상 최대 12개월 할부) · 계좌이체 · 무통장 같은 금액
            </p>

            <div className="mt-6 rounded-[18px] bg-[#FAF9F7] px-5 py-4">
              <p className="break-keep text-[14.5px] leading-7 text-[#5F6470]">
                <strong className="font-semibold text-[#14121A]">매출을 보장하지 않습니다.</strong> 쇼핑몰과
                글·영상을 만들어 드리고, 손님과의 만남은 사장님이 이어갑니다.
              </p>
            </div>
          </div>
        </section>

        {/* ───────── 신청 ───────── */}
        <section className={`${hairlines} bg-white px-5 pt-16 sm:pt-24`}>
          <div className="mx-auto w-full max-w-3xl">
            <p className={kicker}>APPLY</p>
            <h2 className={h2}>
              아이디만 정하면
              <br />
              <span className={gradText}>끝</span>입니다
            </h2>
            <p className={sectionLead}>2분이면 내 쇼핑몰이 열립니다. 세팅은 저희가 합니다.</p>
          </div>
        </section>

        <NeoraSignupCta />

        {/* ───────── FAQ ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-20`}>
          <div className="mx-auto w-full max-w-3xl px-5">
            <p className={kicker}>FAQ</p>
            <h2 className={h2}>
              궁금한 것 <span className={gradText}>먼저</span>
            </h2>
            <div className="mt-8">
              {faqs.map((faq) => (
                <details key={faq.q} className="group border-b border-[#EFECE7] py-5">
                  <summary className="flex cursor-pointer list-none items-start gap-3 break-keep text-[18px] font-bold leading-7">
                    <span style={{ color: accent }}>Q</span>
                    <span className="flex-1">{faq.q}</span>
                    <span aria-hidden className="text-[20px] leading-6 text-[#B4B0A8] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 break-keep pl-7 text-[16px] leading-[1.85] text-[#5F6470] sm:text-[17px]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 마지막 ───────── */}
        <section className={`${hairlines} bg-white px-5 py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-3xl text-center">
            <p className={kicker}>OPEN TODAY</p>
            <h2 className="mt-4 break-keep text-center text-[38px] font-extrabold leading-[1.06] tracking-[-.055em] text-[#14121A] sm:text-[64px]">
              오늘 아이디만 정하면,
              <br />
              <span className={gradText}>오늘 문이 열립니다</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[28ch] break-keep text-center text-[18px] font-semibold leading-[1.6] text-[#5F6470] sm:text-[21px]">
              내 주소가 생기면, 카톡에 보내는 링크부터 달라집니다.
            </p>

            <div className="mt-9 flex flex-col items-center gap-3">
              <a href="#apply" className={ctaPrimary}>
                내 쇼핑몰 만들기
              </a>
            </div>
            <p className="mt-3 break-keep text-center text-[15px] leading-6 text-[#8B8F99]">
              결제하면 쇼핑몰이 즉시 열립니다.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#EFECE7] bg-white px-5 pb-10 pt-8 text-[#6B7280]">
        <div className="mx-auto w-full max-w-6xl">
          <div className="space-y-0.5 break-keep text-[14px] leading-6 sm:text-[15px]">
            <p className="font-bold text-[#14121A]">운영사 {company.legalName}</p>
            <p>대표 {company.representative}</p>
            <p className="whitespace-nowrap">사업자등록번호 {company.businessNumber}</p>
            <p className="whitespace-nowrap">통신판매업신고 {company.mailOrderNumber}</p>
            <p>{company.address}</p>
            <p>
              <a className="break-all hover:text-[#14121A] hover:underline" href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </p>
          </div>
          <a
            href={KAKAO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#FEE500] px-4 text-[13px] font-bold text-[#191919] shadow-[0_6px_0_#e0c800,0_10px_20px_rgba(254,229,0,.28)] transition active:translate-y-[2px] active:shadow-[0_3px_0_#e0c800]"
          >
            카카오톡 채널 바로 문의
          </a>
          <p className="mt-3 break-keep text-[13px] leading-6 text-[#9A9E9F]">
            니오라코리아 본사 공식몰(neorakr.com)과 별개로 운영되는 쇼핑몰입니다. 표시 가격은 본사
            소비자가 기준입니다.
          </p>
        </div>
      </footer>

      <div className="h-6 bg-white" aria-hidden />
    </div>
  );
}
