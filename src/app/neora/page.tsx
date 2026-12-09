import type { Metadata } from "next";
import Link from "next/link";

import { NeoraShareButton } from "@/components/neora/neora-share-button";
import { NeoraSignupCta } from "@/components/neora/neora-signup-cta";
import { company } from "@/config/company";

/**
 * 니오라 사업자 마케팅 쇼핑몰 — 전용몰 오픈 페이지
 *
 * 2026-12-09 대표님 확정: 와디즈 상세페이지식 강한 후킹 + 자유로운 레이아웃·글꼴 리듬.
 *   - 첫 화면에서 바로 꽂히는 헤드 카피, 큰 숫자, 말풍선, 비교표, 하이라이트 밑줄.
 *   - 바탕은 100% 순백(#FFFFFF). 어두운 띠·검은 카드 없이 여백·타이포·민트 포인트로만 리듬을 만든다.
 *   - OS 다크 모드에서도 흰 바탕 유지(colorScheme: light).
 *   - 50대 이상 사업자가 읽기 쉽게 본문 17px 이상, 주요 CTA는 2/3 폭 알약 버튼.
 * 일반 쇼핑 고객에게는 노출하지 않는다(noindex).
 */

export const metadata: Metadata = {
  title: "니오라 사업자 전용몰 오픈",
  description: "내 이름·내 주소로 바로 열리는 니오라 쇼핑몰. 본사 69종 상품과 30초 맞춤 진단, 블로그·쇼츠까지 한 번에.",
  robots: { index: false, follow: false, noarchive: true, nocache: true },
};

const DEMO_URL = "https://neora.bizaito.com";
const BLOG_SAMPLE_URL = "https://neora.bizaito.com/blog";
const KAKAO_URL = "https://pf.kakao.com/_TxhpeX";
const SHORTS_SAMPLE_URL = "/media/neora-shorts-v3-sample.mp4";

const numbers = [
  { value: "69", unit: "종", label: "제품 53 + 렌탈 16", sub: "가격까지 그대로" },
  { value: "30", unit: "초", label: "맞춤 진단", sub: "세 가지만 고르면 끝" },
  { value: "3", unit: "개", label: "하루 자동 글", sub: "쇼핑몰·티스토리·네이버" },
  { value: "30", unit: "편", label: "쇼츠 최대", sub: "매달 만들어 드립니다" },
] as const;

const doubts = [
  "본사 링크는 보냈는데, 그 손님이 어디로 갔는지 모르겠어요.",
  "블로그는 써야 하는데, 매일 쓸 시간이 없어요.",
  "쇼핑몰 하나 만들면 얼마나 걸려요? 컴퓨터는 잘 못해요.",
] as const;

const steps = [
  {
    no: "01",
    title: "주소부터 내 이름으로",
    body: "아이디만 정하면 내 주소가 바로 열립니다. 카톡에 보내는 링크가 내 가게 주소로 바뀝니다.",
  },
  {
    no: "02",
    title: "설명은 30초 진단이 대신",
    body: "손님이 세 가지만 고르면 맞는 구성이 바로 나옵니다. 길게 설명하지 않아도 됩니다.",
  },
  {
    no: "03",
    title: "남은 손님은 내 명단에",
    body: "이름·전화번호·무엇을 골랐는지가 사업자 스튜디오에 쌓입니다. 다음 연락은 내가 합니다.",
  },
] as const;

const compareRows = [
  { item: "손님 연락처", before: "남지 않습니다", after: "내 명단에 저장" },
  { item: "가게 주소", before: "본사 주소 하나", after: "내 아이디.bizaito.com" },
  { item: "상품 설명", before: "내가 매번 설명", after: "30초 진단이 대신" },
  { item: "매일 올릴 글", before: "내가 씁니다", after: "자동 발행 + 원고 도착" },
  { item: "다시 온 손님", before: "본사로 돌아감", after: "내 가게로 돌아옴" },
] as const;

const journey = [
  "내 주소로 들어옴",
  "30초 진단",
  "연락처 남김",
  "내 명단에 도착",
  "본사 정품 주문",
  "다시 내 가게로",
] as const;

const plans = [
  {
    tag: "처음 한 번",
    title: "초기 개설비",
    price: "550,000원",
    note: "부가세 포함 · 세팅은 저희가 다 합니다",
    detail: "전용몰 개설 · 69종 상품 연결 · 30초 맞춤 진단 탑재",
  },
  {
    tag: "매달",
    title: "관리비",
    price: "33,000원~",
    note: "블로그 3종 기본 포함",
    detail: "기본 1세트 · 부스터 3세트 · 파워 5세트 (1세트 = 3개 글)",
  },
  {
    tag: "1년 한 번",
    title: "연간 선납",
    price: "330,000원",
    note: "12개월을 10개월 가격으로 계산했습니다",
    detail: "매달 내는 금액 × 10개월, 같은 혜택 그대로",
    badge: "두 달 무료",
  },
] as const;

const faqs = [
  { q: "본사 공식몰과 다른가요?", a: "내 이름으로 운영하는 별도 쇼핑몰입니다. 본사 정품을 내 주소에서 판매합니다." },
  { q: "결제하면 바로 열리나요?", a: "네. 결제가 끝나면 내 주소가 그 자리에서 열립니다." },
  { q: "컴퓨터를 잘 못해도 되나요?", a: "됩니다. 세팅은 저희가 다 하고, 사장님은 아이디만 정하시면 됩니다." },
  { q: "할부 되나요?", a: "카드 5만 원 이상이면 최대 12개월까지 됩니다." },
  { q: "매출이 보장되나요?", a: "보장하지 않습니다. 쇼핑몰과 글·영상을 만들어 드리고, 손님은 사장님이 만나십니다." },
  { q: "그만두면 어떻게 되나요?", a: "추가 결제 없고, 그동안 받은 글과 영상은 계속 쓰실 수 있습니다." },
] as const;

const ink = "#111418";
const mint = "#2ED3BE";

/** 가격 요약 — 한 줄에 하나씩. 블로그는 '하루', 쇼츠는 '월' 단위를 값 앞에 적는다. */
const blogSummary = [
  { title: "하루 1세트", tag: "기본", price: "33,000원" },
  { title: "하루 3세트", tag: "부스터", price: "55,000원" },
  { title: "하루 5세트", tag: "파워", price: "77,000원" },
] as const;
const shortsSummary = [
  { title: "월 10편", price: "33,000원" },
  { title: "월 20편", price: "55,000원" },
  { title: "월 30편", price: "77,000원" },
] as const;

/** 주요 CTA — 모바일 2/3 폭 가운데 정렬 알약 버튼(대표님 확정 기준). */
const ctaPrimary =
  "mx-auto flex min-h-[58px] w-2/3 max-w-[420px] items-center justify-center rounded-full bg-[#111418] px-6 text-center text-[18px] font-bold text-white shadow-[0_10px_24px_rgba(17,20,24,.18)] transition hover:bg-black active:translate-y-[2px] active:shadow-[0_4px_12px_rgba(17,20,24,.2)]";
const ctaKakao =
  "mx-auto flex min-h-[58px] w-2/3 max-w-[420px] items-center justify-center rounded-full bg-[#FEE500] px-6 text-center text-[18px] font-bold text-[#191919] shadow-[0_8px_20px_rgba(254,229,0,.35)] transition hover:bg-[#F5DC00] active:translate-y-[2px]";

const kicker = "text-[15px] font-black tracking-[-.01em] text-[#0A6B5E]";
const h2 = "mt-3 break-keep text-[32px] font-black leading-[1.16] tracking-[-.04em] text-[#111418] sm:text-[48px]";
const body = "break-keep text-[17px] leading-[1.85] text-[#3B4248] sm:text-[18px]";
const highlight = "[background-image:linear-gradient(transparent_58%,rgba(46,211,190,.42)_58%)]";

export default function NeoraLandingPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white text-[#111418]" style={{ colorScheme: "light" }}>
      {/* 전역 CSS의 연회색 바탕(--background #f7f9fc)을 이 페이지에서만 순백으로 덮는다.
          html·body까지 흰 바탕이어야 대표님 기준(모든 사이트 순백)을 지킨다. */}
      <style>{`html,body{background-color:#ffffff !important;}`}</style>
      <header className="sticky top-0 z-30 border-b border-[#EDF0EF] bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-[#111418] text-[15px] font-bold text-white">N</span>
            <span className="text-[16px] font-bold tracking-[-.02em]">니오라 사업자 전용몰</span>
          </Link>
          <NeoraShareButton />
        </div>
      </header>

      <main className="bg-white">
        {/* ───────── 첫 화면: 강한 후킹 ───────── */}
        <section className="relative bg-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-32 right-[-120px] h-[420px] w-[420px] rounded-full opacity-40 blur-3xl"
            style={{ background: `radial-gradient(closest-side, ${mint}44, transparent 70%)` }}
          />
          <div className="relative mx-auto w-full max-w-4xl px-5 pt-10 sm:pt-16">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#CBEFE9] bg-white px-4 py-1.5 text-[14px] font-bold text-[#0A6B5E]">
              <span className="size-1.5 rounded-full" style={{ background: mint }} aria-hidden />
              니오라 사업자 전용몰 · 제품 69종
            </p>

            <h1 className="mt-6 break-keep text-[38px] font-black leading-[1.1] tracking-[-.05em] text-[#111418] sm:text-[66px]">
              본사 링크만 돌리면
              <br />
              손님 이름은
              <br />
              <span className={highlight}>한 명도 안 남습니다</span>
            </h1>

            <p className="mt-6 max-w-[34ch] break-keep text-[19px] font-bold leading-[1.55] tracking-[-.02em] text-[#111418] sm:max-w-none sm:text-[24px]">
              내 이름·내 주소로 열리는 쇼핑몰을 만들면,
              <br />
              그 손님이 내 명단에 남습니다.
            </p>

            <p className="mt-3 break-keep text-[16px] leading-7 text-[#6A7176] sm:text-[17px]">
              69종 상품 · 30초 맞춤 진단 · 매일 자동으로 올라가는 블로그
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:items-start">
              <a href="#samples" className={`${ctaPrimary} sm:mx-0`}>
                실제 화면 먼저 보기
              </a>
              <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={`${ctaKakao} sm:mx-0`}>
                카카오톡으로 물어보기
              </a>
            </div>
            <p className="mt-3 break-keep text-center text-[15px] leading-6 text-[#8A979B] sm:text-left">
              결제하면 쇼핑몰이 즉시 열립니다.
            </p>
          </div>

          {/* 대표 사진 — 비대칭 스태거드 */}
          <div className="relative mx-auto mt-8 w-full max-w-5xl px-5 pb-14">
            <div className="overflow-hidden rounded-[26px] bg-[#F8FAFC]">
              {/* eslint-disable-next-line @next/next/no-img-element -- 니오라 원본 사진을 그대로 쓴다. */}
              <img src="/media/neora/hero-1.webp" alt="니오라 제품" className="aspect-[16/11] w-full object-cover" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {["/media/neora/hero-2.webp", "/media/neora/1160F_KR_2.webp", "/media/neora/7628_KR_2.webp"].map((src, index) => (
                <div
                  key={src}
                  className={`overflow-hidden rounded-2xl bg-[#F8FAFC] ring-1 ring-[#EDF0EF] ${index === 1 ? "-translate-y-3" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- 니오라 원본 사진을 그대로 쓴다. */}
                  <img src={src} alt="니오라 제품" loading="lazy" className="aspect-square w-full object-cover" />
                </div>
              ))}
            </div>
            <p className="mt-3 break-keep text-right text-[13px] font-semibold leading-5 text-[#9AA1A5]">
              본사 정품 그대로 · 30초 맞춤 진단 탑재
            </p>
          </div>
        </section>

        {/* ───────── 큰 숫자 ───────── */}
        <section className="bg-[#F8FAFC] py-12 sm:py-16">
          <div className="mx-auto w-full max-w-5xl px-5">
            <p className="break-keep text-[16px] font-bold text-[#5A6169]">말로 하면 길고, 숫자로 보면 짧습니다.</p>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 sm:gap-x-6">
              {numbers.map((item, index) => (
                <div key={item.label} className={index % 2 === 1 ? "sm:translate-y-6" : ""}>
                  <p className="flex items-end gap-0.5 font-black leading-[.9] tracking-[-.05em] text-[#111418]">
                    <span className="text-[56px] sm:text-[64px]">{item.value}</span>
                    <span className="pb-1 text-[22px] sm:text-[26px]">{item.unit}</span>
                  </p>
                  <p className="mt-3 break-keep text-[17px] font-bold leading-6 text-[#111418]">{item.label}</p>
                  <p className="mt-0.5 break-keep text-[15px] leading-6 text-[#7A8186]">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 공감: 말풍선 ───────── */}
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto w-full max-w-3xl px-5">
            <p className={kicker}>먼저, 솔직한 이야기</p>
            <h2 className={h2}>
              이런 말,
              <br />
              한 번쯤 하셨죠?
            </h2>

            <div className="mt-9 space-y-4">
              {doubts.map((line, index) => (
                <div key={line} className={index % 2 === 1 ? "flex justify-end" : "flex justify-start"}>
                  <p
                    className={`relative max-w-[92%] break-keep rounded-[22px] px-5 py-4 text-[17px] font-semibold leading-[1.7] sm:max-w-[78%] sm:text-[18px] ${
                      index % 2 === 1 ? "bg-[#F0FFFB] text-[#0A6B5E]" : "bg-[#F6F8F9] text-[#3B4248]"
                    }`}
                  >
                    {line}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 border-t border-[#EDF0EF] pt-9">
              <p className="break-keep text-[24px] font-black leading-[1.35] tracking-[-.03em] sm:text-[34px]">
                세 가지 다,
                <br />
                이유는 하나였습니다.
              </p>
              <p className="mt-3 break-keep text-[26px] font-black leading-[1.3] tracking-[-.035em] sm:text-[40px]">
                <span className={highlight}>가게가 내 것이 아니어서.</span>
              </p>
            </div>
          </div>
        </section>

        {/* ───────── 해결: 내 이름으로 옮기기 ───────── */}
        <section className="border-t border-[#EDF0EF] bg-white py-16 sm:py-24">
          <div className="mx-auto w-full max-w-3xl px-5">
            <p className={kicker}>그래서 만든 것</p>
            <h2 className={h2}>
              가게를,
              <br />
              내 이름으로 옮겼습니다
            </h2>

            <div className="mt-8 space-y-5">
              <p className={body}>
                링크를 돌리는 일은 그대로 하시면 됩니다. 달라지는 건 <strong className="font-bold text-[#111418]">주소</strong> 하나입니다.
              </p>
              <p className={body}>
                카톡에 보내는 링크가 <strong className="font-bold text-[#111418]">내 이름으로 된 주소</strong>로 바뀌고, 그 주소로 들어온 손님은
                본사가 아니라 <strong className="font-bold text-[#111418]">내 명단</strong>에 남습니다.
              </p>
              <p className={body}>
                상품 설명은 30초 진단이 대신합니다. 손님이 세 가지만 고르면, 피부와 고민에 맞는 구성이 바로 나옵니다.
              </p>
              <p className={body}>
                블로그는 매일 자동으로 올라갑니다. 내 쇼핑몰에는 자동 발행, 티스토리와 네이버에는 복사해서 붙이는 원고가 매일 도착합니다.
              </p>
              <p className={body}>
                쇼츠도 매달 만들어 드립니다. 화면 세팅은 저희가 다 하니, 사장님은 <strong className="font-bold text-[#111418]">아이디만 정하시면</strong> 됩니다.
              </p>
            </div>

            <div className="mt-10 space-y-7">
              {steps.map((step, index) => (
                <div
                  key={step.no}
                  className={`border-t-2 border-[#111418] pt-5 ${index === 1 ? "sm:ml-10" : ""} ${index === 2 ? "sm:ml-20" : ""}`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-[26px] font-black tracking-[-.04em]" style={{ color: "#0A6B5E" }}>
                      {step.no}
                    </span>
                    <div>
                      <p className="break-keep text-[21px] font-black leading-8 tracking-[-.03em] sm:text-[24px]">{step.title}</p>
                      <p className="mt-1 break-keep text-[16px] leading-[1.8] text-[#5A6169] sm:text-[17px]">{step.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:items-start">
              <a href="#apply" className={`${ctaPrimary} sm:mx-0`}>
                내 쇼핑몰 만들기
              </a>
            </div>
          </div>
        </section>

        {/* ───────── 비교표 ───────── */}
        <section className="border-t border-[#EDF0EF] bg-white py-16 sm:py-24">
          <div className="mx-auto w-full max-w-4xl px-5">
            <p className={kicker}>같은 상품, 같은 가격</p>
            <h2 className={h2}>
              남는 것만
              <br />
              다릅니다
            </h2>

            {/* 모바일: 한 줄씩 비교 */}
            <div className="mt-8 sm:hidden">
              {compareRows.map((row) => (
                <div key={row.item} className="border-t border-[#E9EEF2] py-4">
                  <p className="text-[15px] font-bold text-[#8A979B]">{row.item}</p>
                  <div className="mt-2 space-y-1.5">
                    <p className="flex items-start gap-2 break-keep text-[17px] leading-7 text-[#8A979B]">
                      <span aria-hidden className="mt-[10px] block size-[7px] shrink-0 rounded-full bg-[#D7DDE2]" />
                      <span>
                        <span className="mr-1.5 rounded-md bg-[#F1F3F5] px-1.5 py-0.5 text-[13px] font-bold text-[#7A8186]">본사 링크</span>
                        {row.before}
                      </span>
                    </p>
                    <p className="flex items-start gap-2 break-keep text-[17px] font-bold leading-7 text-[#0A6B5E]">
                      <span aria-hidden className="mt-[9px] block size-[8px] shrink-0 rounded-full" style={{ background: mint }} />
                      <span>
                        <span className="mr-1.5 rounded-md bg-[#E9FBF7] px-1.5 py-0.5 text-[13px] font-bold text-[#0A6B5E]">내 쇼핑몰</span>
                        {row.after}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* 데스크톱: 비교표 */}
            <table className="mt-9 hidden w-full border-collapse overflow-hidden rounded-2xl text-left sm:table">
              <thead>
                <tr>
                  <th className="w-[26%] border-b border-[#E9EEF2] pb-3 text-[15px] font-bold text-[#8A979B]"> </th>
                  <th className="w-[34%] border-b border-[#E9EEF2] pb-3 text-[16px] font-bold text-[#8A979B]">본사 링크만 돌릴 때</th>
                  <th className="w-[40%] border-b-2 border-[#111418] pb-3 text-[17px] font-black text-[#111418]">내 쇼핑몰이 생기면</th>
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row) => (
                  <tr key={row.item}>
                    <th scope="row" className="border-b border-[#EDF0EF] py-4 pr-4 text-[16px] font-bold text-[#111418]">
                      {row.item}
                    </th>
                    <td className="border-b border-[#EDF0EF] py-4 pr-4 text-[17px] leading-7 text-[#8A979B]">{row.before}</td>
                    <td className="border-b border-[#EDF0EF] py-4 text-[17px] font-bold leading-7 text-[#0A6B5E]">
                      <span className="mr-2 inline-block size-2 rounded-full align-middle" style={{ background: mint }} aria-hidden />
                      {row.after}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ───────── 샘플 ───────── */}
        <section id="samples" className="border-t border-[#EDF0EF] bg-[#F8FAFC] py-16 sm:py-24">
          <div className="mx-auto w-full max-w-5xl px-5">
            <p className={kicker}>먼저 눈으로</p>
            <h2 className={h2}>
              지금 열려 있는
              <br />
              실제 화면입니다
            </h2>
            <p className="mt-3 break-keep text-[17px] leading-7 text-[#5A6169] sm:text-[18px]">설명보다 화면이 빠릅니다. 세 개만 보세요.</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-auto flex min-h-[56px] w-2/3 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 text-[17px] font-bold text-white transition hover:brightness-95 sm:w-auto sm:min-w-[200px]"
              >
                데모 쇼핑몰
                <span aria-hidden className="text-[15px]">
                  ↗
                </span>
              </a>
              <a
                href={BLOG_SAMPLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-auto flex min-h-[56px] w-2/3 items-center justify-center gap-2 rounded-full bg-[#DB2777] px-5 text-[17px] font-bold text-white transition hover:brightness-95 sm:w-auto sm:min-w-[200px]"
              >
                블로그 샘플
                <span aria-hidden className="text-[15px]">
                  ↗
                </span>
              </a>
              <a
                href={SHORTS_SAMPLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-auto flex min-h-[56px] w-2/3 items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 text-[17px] font-bold text-white transition hover:brightness-95 sm:w-auto sm:min-w-[200px]"
              >
                쇼츠 영상
                <span aria-hidden className="text-[15px]">
                  ↗
                </span>
              </a>
            </div>

            <div className="mt-12 flex flex-col items-center gap-8 sm:flex-row sm:items-end sm:justify-center">
              <div className="w-full max-w-[330px] rounded-[36px] border-[6px] border-[#E9EEF2] bg-white p-1 shadow-[0_18px_40px_rgba(17,20,24,.08)]">
                <div className="overflow-hidden rounded-[28px] bg-black">
                  <video
                    className="aspect-[9/16] max-h-[74vh] w-full bg-black object-cover"
                    src={SHORTS_SAMPLE_URL}
                    poster="/media/neora-shorts-poster.jpg"
                    controls
                    playsInline
                    preload="metadata"
                    aria-label="쇼츠 샘플 영상"
                  />
                </div>
              </div>
              <div className="max-w-[300px] break-keep sm:pb-8">
                <p className="text-[15px] font-black" style={{ color: "#0A6B5E" }}>
                  쇼츠는 매달 새로
                </p>
                <p className="mt-2 text-[17px] font-bold leading-[1.7] text-[#111418]">
                  매번 새로 찍지 않습니다.
                  <br />
                  본사 재료로 사장님 몫을
                  <br />
                  다시 조립해 드립니다.
                </p>
                <p className="mt-2 text-[15px] leading-6 text-[#7A8186]">10편 33,000원 · 20편 55,000원 · 30편 77,000원</p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── 고객 동선 ───────── */}
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto w-full max-w-3xl px-5">
            <p className={kicker}>고객은 이렇게 옵니다</p>
            <h2 className={h2}>
              한 번 들어온 손님이
              <br />
              내 명단에 남습니다
            </h2>

            <ol className="mt-9 space-y-0">
              {journey.map((label, index) => (
                <li
                  key={label}
                  className={`flex items-center gap-4 border-b border-[#EDF0EF] py-4 ${index % 2 === 1 ? "sm:pl-12" : ""}`}
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-full text-[15px] font-black"
                    style={{ background: "#F0FFFB", color: "#0A6B5E" }}
                  >
                    {index + 1}
                  </span>
                  <span className="break-keep text-[18px] font-bold leading-7 text-[#111418] sm:text-[19px]">{label}</span>
                  {index === journey.length - 1 ? (
                    <span className="ml-auto rounded-full px-3 py-1 text-[13px] font-black" style={{ background: mint, color: ink }}>
                      내 것
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ───────── 가격 ───────── */}
        <section className="border-t border-[#EDF0EF] bg-white py-16 sm:py-24">
          <div className="mx-auto w-full max-w-3xl px-5">
            <p className={kicker}>비용</p>
            <h2 className={h2}>가격은 세 칸입니다</h2>
            <p className="mt-3 break-keep text-[17px] leading-7 text-[#5A6169] sm:text-[18px]">숨은 비용 없습니다. 부가세 포함 금액입니다.</p>

            <div className="mt-9">
              {plans.map((plan) => (
                <div key={plan.title} className="border-t border-[#E9EEF2] py-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F6F8F9] px-3 py-1 text-[13px] font-black text-[#5A6169]">{plan.tag}</span>
                    {"badge" in plan && plan.badge ? (
                      <span className="rounded-full px-3 py-1 text-[13px] font-black" style={{ background: mint, color: ink }}>
                        {plan.badge}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                    <p className="break-keep text-[19px] font-bold text-[#111418]">{plan.title}</p>
                    <p className="text-[34px] font-black leading-none tracking-[-.045em] text-[#111418] sm:text-[42px]">{plan.price}</p>
                  </div>
                  <p className="mt-2 break-keep text-[16px] font-semibold leading-7 text-[#0A6B5E]">{plan.note}</p>
                  <p className="mt-1 break-keep text-[15px] leading-7 text-[#7A8186]">{plan.detail}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E9EEF2] pt-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#CDEDE3] bg-[#F2FBF8] p-5">
                  <p className="text-[13px] font-black tracking-[.12em] text-[#0A6B5E]">블로그 (매일)</p>
                  <ul className="mt-3">
                    {blogSummary.map((row) => (
                      <li
                        key={row.title}
                        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[#CDEDE3] py-2.5 last:border-0"
                      >
                        <span className="break-keep text-[16px] font-bold text-[#111418]">
                          {row.title} <span className="text-[13px] font-bold text-[#0A6B5E]">({row.tag})</span>
                        </span>
                        <span className="text-[18px] font-black tracking-[-.02em] text-[#0A6B5E]">{row.price}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 break-keep text-[14px] leading-6 text-[#5A6169]">
                    세 요금제 모두 쇼핑몰 자동 + 티스토리·네이버 원고 3종, 차이는 하루 편수뿐입니다.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D9E2F2] bg-[#F4F7FE] p-5">
                  <p className="text-[13px] font-black tracking-[.12em] text-[#1D4ED8]">쇼츠 (매달)</p>
                  <ul className="mt-3">
                    {shortsSummary.map((row) => (
                      <li
                        key={row.title}
                        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[#D9E2F2] py-2.5 last:border-0"
                      >
                        <span className="break-keep text-[16px] font-bold text-[#111418]">{row.title}</span>
                        <span className="text-[18px] font-black tracking-[-.02em] text-[#1D4ED8]">{row.price}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 break-keep text-[14px] leading-6 text-[#5A6169]">월 단위로 편수를 정해 결제합니다.</p>
                </div>
              </div>
              <p className="mt-4 break-keep text-[15px] leading-7 text-[#7A8186]">
                카드(5만 원 이상 최대 12개월 할부) · 계좌이체 · 무통장 같은 금액
              </p>
            </div>

            <div className="mt-10 flex flex-col gap-3">
              <a href="#apply" className={ctaPrimary}>
                내 쇼핑몰 만들기
              </a>
              <p className="break-keep text-center text-[15px] leading-6 text-[#8A979B]">결제하면 쇼핑몰이 즉시 열립니다.</p>
            </div>
          </div>
        </section>

        {/* ───────── 신청 ───────── */}
        <section className="border-t border-[#EDF0EF] bg-white px-5 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl">
            <p className={kicker}>신청</p>
            <h2 className={h2}>
              아이디만 정하면
              <br />
              끝입니다
            </h2>
            <p className="mt-3 break-keep text-[17px] leading-7 text-[#5A6169] sm:text-[18px]">
              2분이면 내 쇼핑몰이 열립니다. 세팅은 저희가 다 합니다.
            </p>
          </div>
        </section>

        <NeoraSignupCta />

        {/* ───────── FAQ ───────── */}
        <section className="border-t border-[#EDF0EF] bg-white py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl px-5">
            <p className={kicker}>자주 묻는 질문</p>
            <h2 className={h2}>궁금한 것 먼저</h2>
            <div className="mt-8">
              {faqs.map((faq) => (
                <details key={faq.q} className="group border-b border-[#EDF0EF] py-5">
                  <summary className="flex cursor-pointer list-none items-start gap-3 break-keep text-[18px] font-bold leading-7">
                    <span style={{ color: "#0A6B5E" }}>Q</span>
                    <span className="flex-1">{faq.q}</span>
                    <span aria-hidden className="text-[20px] leading-6 text-[#9AA1A5] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 break-keep pl-7 text-[16px] leading-[1.85] text-[#5A6169] sm:text-[17px]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 마지막 후킹 ───────── */}
        <section className="border-t border-[#EDF0EF] bg-white px-5 py-16 sm:py-24">
          <div className="mx-auto w-full max-w-3xl text-center">
            <h2 className="break-keep text-[30px] font-black leading-[1.2] tracking-[-.04em] sm:text-[46px]">
              오늘 아이디만 정하면,
              <br />
              <span className={highlight}>오늘 문이 열립니다</span>
            </h2>
            <p className="mt-4 break-keep text-[17px] leading-7 text-[#5A6169] sm:text-[18px]">
              내 주소가 생기면, 카톡에 보내는 링크부터 달라집니다.
            </p>

            <div className="mt-8 flex flex-col gap-3">
              <a href="#apply" className={ctaPrimary}>
                내 쇼핑몰 만들기
              </a>
              <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={ctaKakao}>
                카카오톡 채널 바로 문의
              </a>
              <a href="tel:01080407997" className="mt-1 break-keep text-center text-[17px] font-semibold text-[#5A6169] underline decoration-[#C9D2D8] underline-offset-4">
                전화 상담 010-8040-7997
              </a>
            </div>
            <p className="mt-3 break-keep text-center text-[15px] leading-6 text-[#8A979B]">결제하면 쇼핑몰이 즉시 열립니다.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#EDF0EF] bg-white px-5 py-8 text-[#6A7176]">
        <div className="mx-auto w-full max-w-5xl">
          <div className="space-y-0.5 break-keep text-[14px] leading-6 sm:text-[15px]">
            <p className="font-bold text-[#111418]">{company.legalName}</p>
            <p>대표 {company.representative}</p>
            <p className="whitespace-nowrap">사업자등록번호 {company.businessNumber}</p>
            <p className="whitespace-nowrap">통신판매업신고 {company.mailOrderNumber}</p>
            <p>{company.address}</p>
            <p>
              <a className="break-all hover:text-[#111418] hover:underline" href={`mailto:${company.email}`}>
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
          <p className="mt-3 break-keep text-[13px] leading-6 text-[#9AA1A5]">
            본사 공식몰(neorakr.com)과 별개로 운영되는 사업자 쇼핑몰입니다. 일반 쇼핑 고객에게 노출하지 않습니다.
          </p>
        </div>
      </footer>

      <div className="h-6 bg-white" aria-hidden />
    </div>
  );
}
