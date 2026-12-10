import type { Metadata } from "next";

import { NeoraFunnelMotion } from "@/components/neora/neora-funnel-motion";
import { NeoraShareButton } from "@/components/neora/neora-share-button";
import { NeoraSignupCta } from "@/components/neora/neora-signup-cta";
import { company } from "@/config/company";
import {
  salesman365GrowthRoadmap,
  salesman365GrowthRoadmapNote,
} from "@/config/salesman365";
import {
  NEORA_BLOG_PLANS,
  NEORA_SHORTS_PLANS,
  TOP_NEORA_BLOG_PLAN,
  TOP_NEORA_SHORTS_PLAN,
  findNeoraBlogPlan,
  neoraEditionList,
  neoraWon,
} from "@/config/neora-plans";

/**
 * 니오라 뷰티·웰니스 샵 — 브랜드 스튜디오 랜딩
 *
 * 2026-12-09 대표님 확정 개편:
 *   - 상단은 `니오라 사업자 전용몰` 같은 표기를 걷어 내고 `NEORA · 니오라 뷰티·웰니스 샵` 한 줄로.
 *   - "본사 링크만 돌리면 손님은…" 같은 부정 카피 전면 삭제. 소비자가 처음 봐도 프리미엄 뷰티 편집숍으로 읽히게.
 *   - 공식 보라빛 N 아이콘을 헤더·파비콘에 함께 적용, 공유 버튼은 3점(노드) 아이콘으로.
 *   - 바탕 순백(#FFFFFF), 본문 17px 이상, 주요 CTA는 모바일 2/3 폭 알약 버튼.
 *   - 가격·약관·매출 미보장 고지는 사실 그대로 유지한다.
 *
 * 2026-12-10 대표님 추가 지시:
 *   - 히어로를 AGE IQ 가로 사진에서 메모리 포뮬러 라이프스타일 화보(세로 4:5)로 교체.
 *   - 히어로 아래에 공감형 문제 제기(BEFORE WE BEGIN) 섹션 신설 — 해결보다 먼저 마음을 짚는다.
 *   - 블로그 안내를 '24시간 영업사원 · 두 개의 문 · 직접 쓰기' 스토리텔링으로 보강.
 * 일반 쇼핑 고객 검색 노출은 막는다(noindex).
 */

export const metadata: Metadata = {
  title: "니오라 뷰티·웰니스 샵 | NEORA",
  description:
    "니오라 정품 69종을 내 이름의 쇼핑몰로. 통신(알뜰폰)·렌털·상조·결제(PG)까지 함께 다루는 하이브리드 비즈니스를 24시간 대신 설명하고 상담 신청을 모아 두는 온라인 지사입니다.",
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
/** 샘플 모드 — 패밀리 아이콘·분양 버튼 없이 순수 샘플 블로그만 보이도록 NEORA-PARTNER와 맞춘다. */
const BLOG_SAMPLE_URL = "https://neora.bizaito.com/blog?sample=1";
const KAKAO_URL = "https://pf.kakao.com/_TxhpeX";
const SHORTS_SAMPLE_URL = "/media/neora-shorts-v3-sample.mp4";
const SHOP_ADDRESS = "neora.bizaito.com/p/yourname";

const stats = [
  { value: "69", unit: "종", label: "니오라 라인업" },
  { value: "4", unit: "개", label: "카테고리" },
  { value: "30", unit: "초", label: "맞춤 진단" },
  { value: "30", unit: "편", label: "월 블로그 자동 포스팅" },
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
    en: "WELLNESS · HEALTH",
    ko: "건강기능식품 · 웰니스",
    note: "메모리 포뮬러 · 유스팩터 · 니오라핏",
    from: "43,000원부터",
    image: "/media/neora/select/wellness.webp",
    alt: "니오라 건강기능식품",
  },
  {
    en: "SKINCARE",
    ko: "스킨케어",
    note: "세럼 · 크림 · 클렌징 · 선케어",
    from: "44,000원부터",
    image: "/media/neora/select/skincare.webp",
    alt: "니오라 스킨케어 제품",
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
    body: "블로그와 숏폼은 저희가 매일 만듭니다. 내가 쓴 메모와 폰 사진도 AI 블로그 포스팅 도우미가 매거진처럼 다듬어 올립니다.",
  },
] as const;

/** 히어로 아래 — 해결보다 먼저 건네는 공감. 공격적이지 않은 담담한 문장으로. */
const problems = [
  {
    no: "01",
    title: "지인 영업의 한계",
    body: "아는 사람에게는 말을 걸 수 있지만, 그 다음 사람을 만나기는 쉽지 않습니다.",
  },
  {
    no: "02",
    title: "영업에 대한 선입견",
    body: "괜찮은 일인데도, 말을 꺼내는 순간 설명부터 길어집니다.",
  },
  {
    no: "03",
    title: "내 이름이 남지 않는 구조",
    body: "정성껏 알려도, 남는 기록은 다른 이름에 쌓입니다.",
  },
  {
    no: "04",
    title: "매일의 콘텐츠 부담",
    body: "오늘도 무엇을 쓸지, 빈 화면을 바라보며 하루가 지나갑니다.",
  },
  {
    no: "05",
    title: "팀 복제의 어려움",
    body: "나 한 사람이 잘해도, 같은 방식이 팀에 옮겨지지는 않습니다.",
  },
] as const;

const baseBlogPlan = findNeoraBlogPlan(undefined);

const plans = [
  {
    tag: "1회 · 평생",
    title: "라이프타임 제작비",
    price: "550,000원",
    note: "VAT 포함 · 세팅은 저희가 다 합니다",
    detail: "쇼핑몰 개설 · 69종 상품 연결 · 30초 맞춤 진단 탑재",
  },
  {
    tag: "매달",
    title: "월 유지비",
    price: neoraWon(baseBlogPlan.price),
    note: `VAT 포함 · 블로그 월 ${baseBlogPlan.postsPerMonth}편 포함`,
    detail: `${NEORA_BLOG_PLANS.map(
      (plan) => `${plan.postsPerMonth}편 ${plan.price.toLocaleString("ko-KR")}`,
    ).join(" · ")} (한 달 기준)`,
  },
  {
    tag: "1년 한 번",
    title: "연간 선납",
    price: "330,000원",
    note: "VAT 포함 · 12개월을 10개월 가격으로",
    detail: "매달 내는 금액 × 10개월, 혜택 그대로",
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
  {
    q: "개인 도메인(예: 내이름.com)도 연결할 수 있나요?",
    a: "기본으로 neora.bizaito.com/p/아이디 주소가 즉시 열립니다. 개인 .com 홈페이지 주소를 쓰고 싶으시면 직접 구매하지 마시고 구매·연결 대행(연 30,000원)을 이용하세요. 주소 구매부터 연결까지 함께 진행해 드립니다.",
  },
] as const;

const accent = "#6D4AFF";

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
const blogSummary = NEORA_BLOG_PLANS.map((plan) => ({
  title: `월 ${plan.postsPerMonth}편`,
  tag: plan.name ?? "",
  price: neoraWon(plan.price),
}));
const shortsSummary = NEORA_SHORTS_PLANS.map((plan) => ({
  title: `월 ${plan.postsPerMonth}편`,
  price: neoraWon(plan.price),
}));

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
              NEORA <span className="mx-1.5 text-[#C9C3B8]">·</span> HEALTH &amp; WELLNESS
            </p>

            <h1 className="mt-6 break-keep text-center text-[42px] font-extrabold leading-[1.05] tracking-[-.055em] text-[#14121A] sm:text-[74px] lg:text-[82px]">
              매일 챙기는 건강에,
              <br />
              <span className={gradText}>내 이름</span>을 더합니다
            </h1>

            <p className="mx-auto mt-7 max-w-[28ch] break-keep text-center text-[19px] font-semibold leading-[1.65] tracking-[-.02em] text-[#5F6470] sm:max-w-[40ch] sm:text-[23px]">
              주력은 <strong className="font-bold text-[#14121A]">메모리 포뮬러</strong>를 비롯한 건강기능식품·웰니스.
              매일의 루틴을 내 이름으로 소개하고, 스킨케어와 리빙은 손님이 먼저 찾아오는 입구가 됩니다.
            </p>
          </div>

          {/* 대표 이미지 — 메모리 포뮬러 라이프스타일 화보. 모바일에서도 납작해지지 않게 세로 4:5로 크게. */}
          <div className="relative mx-auto mt-10 w-full max-w-6xl px-5 pb-16 sm:mt-12 sm:pb-20">
            <figure className="mx-auto w-full max-w-[430px] sm:max-w-[540px] lg:max-w-[600px]">
              <div className="relative overflow-hidden rounded-[26px] bg-[#F4F2EE] sm:rounded-[32px]">
                {/* eslint-disable-next-line @next/next/no-img-element -- 메모리 포뮬러 화보 원본을 그대로 쓴다. */}
                <img
                  src="/brand/neora/hero-memory-formula.webp"
                  alt="아침 햇살이 드는 리넨 테이블 위, 은행잎과 물 한 잔 곁에 놓인 니오라 메모리 포뮬러"
                  width={1122}
                  height={1402}
                  className="aspect-[4/5] min-h-[380px] w-full object-cover"
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#14121A]/85 px-3.5 py-2 text-[12px] font-semibold tracking-[-.01em] text-white backdrop-blur sm:left-6 sm:top-6 sm:text-[12.5px]">
                  <span className="size-1.5 rounded-full bg-[#9BE15D]" aria-hidden />
                  주력 · 메모리 포뮬러
                </span>
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
                  <div className="rounded-2xl bg-white/95 px-4 py-3 shadow-[0_10px_30px_rgba(20,18,26,.14)] backdrop-blur">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">MY SHOP</p>
                    <p className="mt-0.5 text-[15px] font-bold tracking-[-.01em] text-[#14121A] sm:text-[17px]">
                      {SHOP_ADDRESS}
                    </p>
                  </div>
                </div>
              </div>
              <figcaption className="mt-3 break-keep text-center text-[12.5px] font-medium leading-5 text-[#9A9E9F] sm:mt-4 sm:text-[13.5px]">
                아침 한 잔의 루틴 · 본사 정품 그대로, 30초 맞춤 진단까지
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ───────── 먼저, 그 마음 ───────── */}
        <section className={`${hairlines} bg-[#FAF9F7] py-14 sm:py-20`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>PAIN POINT</p>
            <h2 className={h2}>
              니오라 사업을 하시면서,
              <br />
              <span className={gradText}>가장 힘든 부분</span>은 무엇입니까
            </h2>
            <p className={sectionLead}>
              당신의 Pain point. 그것을 이 사업자 전문몰과 블로그가 해결합니다.
            </p>

            <blockquote className="mx-auto mt-8 max-w-[52ch] rounded-[22px] border border-[#EFECE7] bg-white px-6 py-6 text-left sm:mt-9 sm:px-8 sm:py-7">
              <p className="break-keep text-[16px] leading-[1.95] text-[#5F6470] sm:text-[17.5px]">
                사람 만날 때마다 똑같은 말을 처음부터 반복하고, 지방 출장을 다니며 1~2시간씩 전화로
                설명해야 하는 수고. 그 모든 과정을 대신해 주고, 고객을 먼저 불러오는
                <strong className="font-semibold text-[#14121A]"> ‘똑똑한 온라인 영업사원 한 명’</strong>이
                있다면 어떻습니까?
              </p>
            </blockquote>

            <div className="mt-10 grid gap-7 sm:mt-12 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {problems.map((item) => (
                <div key={item.no} className="border-t border-[#E4DFD6] pt-5">
                  <p className="text-[12px] font-semibold tracking-[0.22em] text-[#B4B0A8]">{item.no}</p>
                  <p className="mt-3 break-keep text-[18px] font-semibold tracking-[-.02em] text-[#14121A] sm:text-[19px]">
                    {item.title}
                  </p>
                  <p className="mt-2 break-keep text-[15px] leading-[1.85] text-[#6B7280]">{item.body}</p>
                </div>
              ))}

              <div className="flex flex-col justify-center rounded-[22px] border border-[#EFECE7] bg-white p-6 sm:p-7">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#8B8F99]">
                  OUR ANSWER
                </p>
                <p className="mt-3 break-keep text-[17.5px] font-semibold leading-[1.65] tracking-[-.02em] text-[#14121A]">
                  그래서, 내 이름으로 열리는 공간을 만들었습니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── 퍼널 — 관심이 모이는 길 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>THE FUNNEL</p>
            <h2 className={h2}>
              손님은,
              <br />
              <span className={gradText}>이 길로</span> 들어옵니다
            </h2>
            <p className={sectionLead}>
              여러 곳에서 흘러온 관심이 진단을 거쳐, 내 가게의 상담과 주문으로 모입니다.
            </p>
            <NeoraFunnelMotion />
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
                매일의 건강을
                <br />
                <span className={gradText}>먼저 보는 브랜드</span>
              </h2>
              <div className="mx-auto mt-6 max-w-[34ch] space-y-3 sm:max-w-[46ch]">
                <p className={body}>
                  메모리 포뮬러(은행잎추출물·멀티비타민·무기질)를 비롯한 건강기능식품이 니오라의 주력입니다.
                </p>
                <p className={body}>
                  스킨케어와 리빙은 손님이 가게를 처음 찾아오게 하는 입구. 건강 루틴으로 이어지도록
                  진열합니다.
                </p>
              </div>
              <ul className="mt-8 flex flex-wrap justify-center gap-2">
                {[
                  { text: "건강기능식품 중심", tone: "border-[#DDD1FE] bg-[#F5F0FF] text-[#5B34D6]" },
                  { text: "뷰티·리빙은 유입 통로", tone: "border-[#BFE0FE] bg-[#EAF4FF] text-[#1D6FB8]" },
                  { text: "본사 정품 그대로", tone: "border-[#F8CFE2] bg-[#FDF2F8] text-[#B0607F]" },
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
            <p className={sectionLead}>매일의 건강 루틴부터, 함께 쓰는 생활까지.</p>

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
              건강기능식품을 중심으로 뷰티·리빙까지 69종 · 가격은 본사 공식몰 소비자가 기준
            </p>
          </div>
        </section>

        {/* ───────── 하이브리드 비즈니스 (2026-12-10 대표님 지시) ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-20`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>HYBRID BUSINESS</p>
            <h2 className={h2}>
              파는 것만이 아니라,
              <br className="hidden sm:block" /> <span className={gradText}>설명하고 모읍니다</span>
            </h2>
            <p className={sectionLead}>
              화장품·건강식품만 파는 몰이 아닙니다. 생활에 꼭 필요한 사업 영역을 한자리에서 다룹니다.
            </p>

            <div className="mx-auto mt-10 max-w-3xl rounded-[22px] border border-[#EFECE7] bg-[#FAF9F7] p-6 sm:p-8">
              <p className="break-keep text-[16.5px] leading-[1.9] text-[#3F4652] sm:text-[17.5px]">
                니오라를 중심으로 <strong className="font-semibold text-[#14121A]">통신(알뜰폰)·렌털·상조·결제(PG)</strong>까지
                함께 다루는 하이브리드 비즈니스입니다. 상품 소개만으로는 손님이 이해하기 어려운 영역이라, 홈페이지가
                <strong className="font-semibold text-[#14121A]"> 24시간 동안 사장님 대신 설명하고 상담 신청을 모아 두는
                온라인 지사</strong> 역할을 합니다. 사장님이 잠든 시간에도 소개와 상담 접수가 멈추지 않습니다.
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {[
                  { title: "통신 · 알뜰폰", body: "요금제·혜택을 표로 비교해 보여 주고 상담으로 연결" },
                  { title: "렌털", body: "가전·정수기 등 월 요금과 조건을 한눈에 정리" },
                  { title: "상조", body: "상품 구성과 이용 절차를 차분하게 안내" },
                  { title: "결제(PG)", body: "사업자 명의 결제 계정으로 손님 결제를 직접 받는 구조" },
                ].map((item) => (
                  <div className="rounded-[16px] border border-[#EFECE7] bg-white px-4 py-3.5" key={item.title}>
                    <p className="text-[15px] font-bold tracking-[-.02em] text-[#14121A]">{item.title}</p>
                    <p className="mt-0.5 break-keep text-[14px] leading-6 text-[#6B7280]">{item.body}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 break-keep text-[13.5px] leading-6 text-[#8B8F99]">
                각 사업의 자격·조건·요금은 상품별로 다릅니다. 홈페이지는 안내와 상담 접수까지 담당하고, 실제 가입·계약은
                해당 사업자의 절차와 약관에 따릅니다. 수익을 보장하지 않습니다.
              </p>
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
              블로그는,
              <br />
              <span className={gradText}>24시간 영업사원</span>입니다
            </h2>
            <p className={sectionLead}>
              상품 설명서가 아닙니다. 하루 한 편씩 쌓인 글이 검색에서 손님을 데려옵니다.
            </p>

            {/* 이야기 — 건강·일상·희망, 그리고 공감이 문을 두드리는 순간 */}
            <div className="mx-auto mt-8 max-w-[44ch] space-y-2 text-center sm:mt-10">
              <p className="break-keep text-[16.5px] leading-[1.95] text-[#5F6470] sm:text-[17.5px]">
                아침 한 모금의 루틴이 하루의 리듬을 바꾸고, 그 리듬이 글이 됩니다.
              </p>
              <p className="break-keep text-[16.5px] leading-[1.95] text-[#5F6470] sm:text-[17.5px]">
                건강과 일상, 희망, 그리고 함께 자라는 이야기. 오늘도 한 편, 내 쇼핑몰에 쌓입니다.
              </p>
              <p className="break-keep text-[16.5px] leading-[1.95] text-[#5F6470] sm:text-[17.5px]">
                그 이야기에 마음이 머문 사람이, 검색을 거쳐 내 가게의 문을 두드립니다.
              </p>
            </div>

            {/* 두 개의 문 — 검색으로 들어오는 두 갈래 유입 */}
            <div className="mt-12 sm:mt-16">
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.32em] text-[#8B8F99]">
                TWO DOORS <span className="mx-2 text-[#C9C3B8]">/</span> 두 개의 문
              </p>
              <div className="mx-auto mt-5 grid max-w-4xl gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4">
                {[
                  {
                    no: "01",
                    en: "HEALTH",
                    title: "몸의 고민으로 들어오는 문",
                    body: "건강을 지키고 싶은 사람, 몸의 고민을 풀고 싶은 사람이 검색으로 찾아옵니다.",
                    chips: ["웰니스", "건강기능식품"],
                  },
                  {
                    no: "02",
                    en: "BUSINESS",
                    title: "새로운 기회로 들어오는 문",
                    body: "새로운 도구와 기회를 찾는 예비 파트너가 검색으로 들어옵니다.",
                    chips: ["사업 도구", "예비 파트너"],
                  },
                ].map((door) => (
                  <article
                    key={door.no}
                    className="rounded-[22px] border border-[#EFECE7] bg-white p-7 sm:p-8"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[12px] font-semibold tracking-[0.26em] text-[#B4B0A8]">{door.no}</span>
                      <span className="h-px flex-1 bg-[#EFECE7]" aria-hidden />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">
                        {door.en}
                      </span>
                    </div>
                    <h3 className="mt-6 break-keep text-[21px] font-bold leading-[1.4] tracking-[-.03em] text-[#14121A] sm:text-[23px]">
                      {door.title}
                    </h3>
                    <p className="mt-3 break-keep text-[15.5px] leading-[1.9] text-[#5F6470]">
                      {door.body}
                    </p>
                    <ul className="mt-6 flex flex-wrap gap-1.5">
                      {door.chips.map((chip) => (
                        <li
                          key={chip}
                          className="rounded-full border border-[#EFECE7] px-3 py-1 text-[12.5px] font-medium text-[#6B7280]"
                        >
                          {chip}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            {/* 그려 보는 장면 — 여유로운 아침, 함께하는 사람들 */}
            <figure className="mx-auto mt-12 max-w-[42ch] border-y border-[#EFECE7] px-2 py-9 text-center sm:mt-14 sm:py-11">
              <blockquote className="break-keep text-[19px] font-medium leading-[1.8] tracking-[-.02em] text-[#14121A] sm:text-[22px]">
                느긋한 아침, 건강한 하루.
                <br />
                좋은 사람들과 계획하는 여행, 함께 웃는 저녁.
              </blockquote>
              <figcaption className="mt-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8B8F99]">
                THE LIFE WE DRAW
              </figcaption>
            </figure>

            {/* 한 줄 약속 — 번거로운 일은 스튜디오가 */}
            <div className="mx-auto mt-10 max-w-[46ch] text-center sm:mt-12">
              <p className="break-keep text-[20px] font-semibold leading-[1.65] tracking-[-.025em] text-[#14121A] sm:text-[25px]">
                콘텐츠 작성과 고객 유입 설계,
                <br className="hidden sm:block" /> 그 번거로운 일은 저희가 가져갑니다.
              </p>
              <p className="mt-3 break-keep text-[15.5px] leading-[1.85] text-[#6B7280]">
                남는 시간은 상품과 사람, 그리고 내가 그리는 다음 장면의 몫입니다.
              </p>
            </div>

            {/* 실제로 어떻게 도착하는지 */}
            <div className="mt-12 grid gap-8 border-t border-[#EFECE7] pt-12 sm:mt-16 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-14">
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
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8B8F99]">BLOG · 매일</p>
                  <p className="mt-3 break-keep text-[19px] font-semibold leading-[1.55] tracking-[-.025em] text-[#14121A] sm:text-[21px]">
                    쇼핑몰에는 매일 자동으로, 티스토리와 네이버에는 원고로 도착합니다.
                  </p>
                  <p className="mt-2 break-keep text-[15.5px] leading-[1.85] text-[#5F6470]">
                    네 요금제 모두 같은 구성입니다. 차이는 월 편수({neoraEditionList()})뿐.
                  </p>
                  <div className="mt-5 rounded-[16px] border border-[#EFECE7] bg-[#FCFBF9] p-4 sm:p-5">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#6D4AFF]">
                      AI 블로그 포스팅 도우미
                    </p>
                    <p className="mt-2 break-keep text-[14px] leading-[1.85] text-[#5F6470]">
                      매일 자동 발행은 기본. 스튜디오에서{' '}
                      <strong className="font-semibold text-[#14121A]">메모 몇 줄과 폰 사진 한 장</strong>만
                      올리면 문단과 여백, 어울리는 상품 연결, 화사한 사진 보정까지 — 매거진처럼 다듬어
                      발행됩니다.
                    </p>
                  </div>
                  <ul className="mt-4 break-keep text-[14px] leading-6 text-[#6B7280]">
                    <li className="border-b border-[#F3F0EB] py-2">내 쇼핑몰(/blog) 매일 자동 발행</li>
                    <li className="border-b border-[#F3F0EB] py-2">
                      티스토리·네이버·구글 블로거는 직접 올리는 유입용
                    </li>
                    <li className="py-2">사업자·회차별 개별 제작 — 유사 문서 없음</li>
                  </ul>
                </div>
                <div className="border-t border-[#EFECE7] pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8B8F99]">SHORT-FORM · 매달</p>
                  <p className="mt-3 break-keep text-[19px] font-semibold leading-[1.55] tracking-[-.025em] text-[#14121A] sm:text-[21px]">
                    매번 새로 찍지 않습니다. 본사 재료로 사장님 몫을 다시 조립합니다.
                  </p>
                  <ul className="mt-4 break-keep text-[14px] leading-6 text-[#6B7280]">
                    <li className="border-b border-[#F3F0EB] py-2">
                      자동 업로드 아님 — 카톡 프로필·인스타·유튜브 쇼츠·틱톡·릴스·네이버 클립·스레드에 직접
                    </li>
                    <li className="py-2">날마다 다른 구성 — 유사 영상 없음</li>
                  </ul>
                </div>
              </div>
            </div>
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
            <p className={sectionLead}>주소뿐 아니라, 매일 쌓이는 글과 손님까지 내 것이 됩니다.</p>
            <p className="mx-auto mt-6 max-w-[38ch] break-keep text-center text-[14.5px] leading-[1.9] text-[#8B8F99] sm:mt-7">
              아래 샘플은 하루 한 편씩 쌓이는 글의 실제 화면입니다. 건강과 일상, 희망의 이야기가
              검색으로 이어지는 곳.
            </p>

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

        {/* ───────── 가격 ───────── */}
        <section className={`${hairlines} bg-white py-16 sm:py-24`}>
          <div className="mx-auto w-full max-w-6xl px-5">
            <p className={kicker}>PRICING</p>
            <h2 className={h2}>
              금액은 <span className={gradText}>단순</span>합니다
            </h2>
            <p className={sectionLead}>
              제작비는 한 번, 유지비는 매달, 콘텐츠는 쓰는 만큼. 부가세 포함, 숨은 비용 없습니다.
            </p>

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
                <p className="mt-1 text-[15.5px] font-semibold tracking-[-.02em] text-[#14121A]">블로그 자동 포스팅</p>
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
                  쇼핑몰 자동 + 티스토리·네이버 원고 3종 포함 · 한 달 기준 · 부가세 포함. 맥스(월{" "}
                  {TOP_NEORA_BLOG_PLAN.postsPerMonth}편)는 하루 {TOP_NEORA_BLOG_PLAN.postsPerDay}편씩 발행됩니다.
                </p>
              </div>
              <div className="rounded-[22px] border border-[#EFECE7] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">SHORT-FORM · 매달</p>
                <p className="mt-1 text-[15.5px] font-semibold tracking-[-.02em] text-[#14121A]">숏폼 콘텐츠 생산</p>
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
                  월 단위로 편수를 정해 결제합니다. 선택 사항 · 부가세 포함. 월{" "}
                  {TOP_NEORA_SHORTS_PLAN.postsPerMonth}편은 하루 {TOP_NEORA_SHORTS_PLAN.postsPerDay}편씩입니다.
                </p>
              </div>
            </div>

            <p className="mt-5 break-keep text-[14.5px] leading-7 text-[#8B8F99]">
              카드(5만 원 이상 최대 12개월 할부) · 계좌이체 · 무통장 같은 금액
            </p>

            {/* 2026-12-10 대표님 확정 — 개월 차별 안전 성장 로드맵 */}
            <div className="mt-8 rounded-[22px] border border-[#EFECE7] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B8F99]">GROWTH ORDER · 성장 순서</p>
              <p className="mt-1 text-[15.5px] font-semibold tracking-[-.02em] text-[#14121A]">
                도메인 개월 차에 맞춘 안전 성장 로드맵
              </p>
              <p className="mt-2 break-keep text-[14.5px] leading-7 text-[#5F6470]">
                새 도메인은 처음부터 하루 10편씩 올리는 것보다, 검색엔진이 믿는 순서대로 올리는 편이 훨씬 빨리 잡힙니다.
                아래 네 단계가 그 순서입니다(금액은 모두 부가세 포함).
              </p>
              <ol className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {salesman365GrowthRoadmap.map((stageItem, index) => (
                  <li
                    className={`flex min-w-0 flex-col rounded-[16px] border p-4 ${
                      index === 0 ? "border-[#6D4AFF] bg-[#F6F3FF]" : "border-[#EFECE7] bg-white"
                    }`}
                    key={stageItem.id}
                  >
                    <span className="text-[11.5px] font-bold tracking-[.04em] text-[#6D4AFF]">{stageItem.month}</span>
                    <span className="mt-1.5 text-[16px] font-extrabold tracking-[-.02em] text-[#14121A]">
                      하루 {stageItem.postsPerDay}편
                    </span>
                    <span className="mt-0.5 text-[12.5px] font-semibold text-[#5F6470]">
                      월 {stageItem.postsPerMonth}편 / {neoraWon(stageItem.priceKrw)}
                    </span>
                    <span className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-semibold leading-5 text-[#4B2FD6] ring-1 ring-[#EFECE7]">
                      {stageItem.stage}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 break-keep rounded-[14px] bg-[#FFF9EC] px-4 py-3 text-[13.5px] font-semibold leading-6 text-[#8a6a1f]">
                {salesman365GrowthRoadmapNote}
              </p>
            </div>

            {/* 2026-12-10 대표님 확정 — 개인 도메인 .com 구매·연결 대행 공통 정가 */}
            <div className="mt-4 rounded-[18px] border border-[#EFECE7] bg-[#FAF9F7] px-5 py-4">
              <p className="break-keep text-[14.5px] leading-7 text-[#5F6470]">
                <strong className="font-semibold text-[#14121A]">개인 .com 홈페이지 주소</strong>를 쓰고 싶으시면 직접 구매하지
                마세요. .com 주소 구매·연결 대행은 연 30,000원(공통 정가)입니다. 개설 후 스튜디오에서 원하는 희망 홈페이지
                주소를 적어 주시면 바로 도와드립니다.
              </p>
            </div>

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
