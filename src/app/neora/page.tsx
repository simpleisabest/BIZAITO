import type { Metadata } from "next";
import Link from "next/link";

import { NeoraShareButton } from "@/components/neora/neora-share-button";
import { NeoraSignupCta } from "@/components/neora/neora-signup-cta";
import { company } from "@/config/company";

/**
 * 니오라 사업자 마케팅 쇼핑몰 — 전용몰 오픈 페이지
 *
 * 2026-12-09 대표님 확정: 니오라 본사(neorakr.com) 톤 — 순백 + charcoal/black 버튼 + 밝은 민트 포인트.
 * 짧은 카피·중앙정렬·큰 타이포로 스크롤이 이어지는 퍼널. 50대 이상 사업자가 읽기 쉽게.
 * 일반 쇼핑 고객에게는 노출하지 않는다(noindex).
 */

export const metadata: Metadata = {
  title: "니오라 사업자 전용몰 오픈",
  description: "내 이름·내 주소로 바로 열리는 니오라 쇼핑몰. 본사 53종 상품과 30초 맞춤 진단, 블로그·쇼츠까지 한 번에.",
  robots: { index: false, follow: false, noarchive: true, nocache: true },
};

const DEMO_URL = "https://neora.bizaito.com";
const BLOG_SAMPLE_URL = "https://neora.bizaito.com/blog";
const KAKAO_URL = "https://pf.kakao.com/_TxhpeX";
const SHORTS_SAMPLE_URL = "/media/neora-shorts-v3-sample.mp4";

const highlights = [
  { value: "69종", label: "제품 53 + 렌탈 16" },
  { value: "30초", label: "맞춤 진단 전용몰" },
  { value: "하루 3개", label: "쇼핑몰 + 티스토리 + 네이버" },
  { value: "매달 30편", label: "유튜브 쇼츠" },
] as const;

const before = ["본사 링크만 보냄", "설명이 길어짐", "연락할 명단 없음"] as const;
const after = ["내 주소로 고객 저장", "30초 진단이 설명", "매달 글·영상 자동"] as const;

const features = [
  { no: "1", title: "내 쇼핑몰", body: "69종 그대로, 가격도 자동" },
  { no: "2", title: "30초 진단", body: "세 가지만 고르면 맞는 구성" },
  { no: "3", title: "사업자 스튜디오", body: "고객 이름·전화번호·접속 통계" },
  { no: "4", title: "블로그 3종", body: "쇼핑몰 자동 + 티스토리·네이버 원고" },
  { no: "5", title: "유튜브 쇼츠", body: "매달 10·20·30편 제작" },
] as const;

const journey = ["내 주소 방문", "30초 진단", "연락처 남김", "내 명단 도착", "본사 정품 주문", "다시 방문"] as const;

const faqs = [
  { q: "본사 공식몰과 다른가요?", a: "내 이름으로 운영하는 별도 쇼핑몰입니다." },
  { q: "가입하면 바로 열리나요?", a: "네. 가입과 동시에 내 주소가 열립니다." },
  { q: "컴퓨터를 잘 못해도 되나요?", a: "됩니다. 세팅은 저희가 다 합니다." },
  { q: "할부 되나요?", a: "카드 5만 원 이상이면 최대 12개월까지 됩니다." },
  { q: "매출이 보장되나요?", a: "보장하지 않습니다. 쇼핑몰과 글·영상을 드립니다." },
  { q: "그만두면 어떻게 되나요?", a: "추가 결제 없고, 받은 영상은 계속 쓰십니다." },
] as const;

const ink = "#111418";
const mint = "#2ED3BE";

const bigButton =
  "mx-auto inline-flex min-h-[58px] w-2/3 items-center justify-center rounded-full bg-[#111418] px-7 text-[18px] font-bold text-white shadow-[0_10px_24px_rgba(17,20,24,.22)] transition hover:bg-black active:translate-y-[2px] active:shadow-[0_4px_12px_rgba(17,20,24,.24)] sm:w-auto";
const kakaoButton =
  "mx-auto inline-flex min-h-[58px] w-2/3 items-center justify-center rounded-full bg-[#FEE500] px-7 text-[18px] font-bold text-[#191919] shadow-[0_8px_20px_rgba(254,229,0,.35)] transition hover:bg-[#F5DC00] active:translate-y-[2px] sm:w-auto";

const sectionTitle = "break-keep text-center text-[30px] font-black leading-[1.2] tracking-[-.03em] text-[#111418] sm:text-[40px]";
const sectionLead = "mt-3 break-keep text-center text-[17px] font-semibold leading-[1.6] text-[#5A6169] sm:text-[19px]";

export default function NeoraLandingPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white text-[#111418]">
      <header className="sticky top-0 z-30 border-b border-[#EDF0EF] bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-[#111418] text-[15px] font-bold text-white">N</span>
            <span className="text-[17px] font-bold tracking-[-.02em]">니오라 사업자 전용몰</span>
          </Link>
          <NeoraShareButton />
        </div>
      </header>

      <main>
        {/* 첫 화면 */}
        <section className="relative overflow-hidden bg-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
            style={{ background: `radial-gradient(closest-side, ${mint}55, transparent 70%)` }}
          />
          <div className="relative mx-auto w-full max-w-4xl px-4 pt-14 pb-10 text-center sm:pt-20">
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#CBEFE9] bg-[#F1FFFC] px-4 py-1.5 text-[14px] font-bold text-[#0A6B5E]">
              <span className="size-1.5 rounded-full" style={{ background: mint }} aria-hidden />
              니오라 사업자 마케팅 쇼핑몰
            </p>
            <h1 className="mt-5 break-keep text-[42px] font-black leading-[1.12] tracking-[-.045em] sm:text-[64px]">
              본사 링크 말고,
              <br />
              <span className="relative inline-block">
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-[6px] h-[16px] rounded-full opacity-80 sm:h-[22px]"
                  style={{ background: mint }}
                />
                <span className="relative">내 쇼핑몰.</span>
              </span>
            </h1>
            <p className="mt-5 break-keep text-[20px] font-bold leading-[1.5] text-[#3B4248] sm:text-[24px]">
              내 이름 · 내 주소로
              <br className="sm:hidden" /> 바로 열립니다
            </p>
            <p className="mt-3 break-keep text-[16px] leading-7 text-[#6A7176]">69종 상품 · 30초 맞춤 진단 · 블로그·쇼츠까지</p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <a href="#samples" className={bigButton}>
                실제 데모 구경하기
              </a>
              <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={kakaoButton}>
                카카오톡으로 물어보기
              </a>
            </div>
          </div>

          {/* 비주얼 */}
          <div className="relative mx-auto w-full max-w-5xl px-4 pb-12">
            <div className="relative rounded-[28px] bg-[#F7FAF9] p-2 ring-1 ring-[#E7ECEA]">
              <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_24px_60px_rgba(17,20,24,.14)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- 니오라 원본 사진을 그대로 쓴다. */}
                <img src="/media/neora/hero-1.webp" alt="니오라 제품" className="aspect-[16/10] w-full object-cover" />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["/media/neora/hero-2.webp", "/media/neora/1160F_KR_2.webp", "/media/neora/7628_KR_2.webp"].map((src) => (
                  <div key={src} className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#E7ECEA]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- 니오라 원본 사진을 그대로 쓴다. */}
                    <img src={src} alt="니오라 제품" loading="lazy" className="aspect-square w-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#111418] px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_12px_24px_rgba(17,20,24,.28)] whitespace-nowrap">
                <span className="inline-block size-2 rounded-full" style={{ background: mint }} aria-hidden />
                30초 맞춤 진단 탑재
              </div>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-2 px-4 pb-14 sm:grid-cols-4">
            {highlights.map((item) => (
              <div key={item.label} className="rounded-2xl bg-white p-5 text-center ring-1 ring-[#E7ECEA]">
                <p className="text-[26px] font-black tracking-[-.03em] text-[#111418]">{item.value}</p>
                <p className="mt-1 break-keep text-[14px] font-semibold leading-5 text-[#6A7176]">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 전 / 후 */}
        <section className="bg-[#F7FAF9] py-16">
          <div className="mx-auto w-full max-w-4xl px-4">
            <h2 className={sectionTitle}>
              같은 링크,
              <br />
              <span className="relative inline-block px-1">
                <span aria-hidden className="absolute inset-x-0 bottom-[3px] h-[14px] rounded-full opacity-80 sm:h-[18px]" style={{ background: mint }} />
                <span className="relative">다른 결과</span>
              </span>
            </h2>
            <p className={sectionLead}>고객이 내 주소로 들어옵니다</p>

            <div className="mt-8 grid gap-3 md:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 ring-1 ring-[#E7ECEA]">
                <p className="text-center text-[15px] font-bold text-[#9AA1A5]">지금</p>
                <ul className="mt-4 space-y-3">
                  {before.map((item) => (
                    <li key={item} className="flex items-center justify-center gap-2 break-keep text-center text-[17px] leading-7 text-[#7A8186]">
                      <span aria-hidden className="text-[#C3C8CB]">—</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative rounded-3xl bg-[#111418] p-6 text-white shadow-[0_18px_40px_rgba(17,20,24,.22)]">
                <p className="text-center text-[15px] font-bold" style={{ color: mint }}>
                  바뀌면
                </p>
                <ul className="mt-4 space-y-3">
                  {after.map((item) => (
                    <li key={item} className="flex items-center justify-center gap-2 break-keep text-center text-[18px] font-bold leading-7">
                      <span aria-hidden className="text-[15px]" style={{ color: mint }}>
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 기능 */}
        <section className="bg-white py-16">
          <div className="mx-auto w-full max-w-5xl px-4">
            <h2 className={sectionTitle}>다 들어 있습니다</h2>
            <p className={sectionLead}>하나씩 붙일 필요 없습니다</p>
            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {features.map((feature, index) => (
                <div
                  key={feature.no}
                  className={`rounded-3xl p-6 text-center ring-1 ${
                    index === 0
                      ? "bg-[#111418] text-white ring-[#111418] sm:col-span-2"
                      : "bg-white text-[#111418] ring-[#E7ECEA]"
                  }`}
                >
                  <span
                    className="mx-auto grid size-9 place-items-center rounded-full text-[15px] font-black"
                    style={
                      index === 0
                        ? { background: mint, color: ink }
                        : { background: "#F1FFFC", color: "#0A6B5E" }
                    }
                  >
                    {feature.no}
                  </span>
                  <p className={`mt-3 break-keep text-[23px] font-black tracking-[-.03em] ${index === 0 ? "sm:text-[28px]" : ""}`}>
                    {feature.title}
                  </p>
                  <p className={`mt-1 break-keep text-[16px] leading-7 ${index === 0 ? "text-white/75" : "text-[#5A6169]"}`}>
                    {feature.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 샘플 */}
        <section id="samples" className="relative overflow-hidden bg-[#111418] py-16 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 right-[-120px] h-[380px] w-[380px] rounded-full opacity-30 blur-3xl"
            style={{ background: mint }}
          />
          <div className="relative mx-auto w-full max-w-5xl px-4">
            <h2 className={`${sectionTitle} text-white`}>먼저 눈으로 보세요</h2>
            <p className={`${sectionLead} text-white/70`}>지금 열려 있는 실제 화면입니다</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" className="mx-auto flex min-h-[58px] w-2/3 items-center justify-center gap-2 rounded-full bg-white px-5 text-[17px] font-bold text-[#111418] transition hover:bg-[#F1FFFC] sm:w-full">
                데모 쇼핑몰
                <span aria-hidden className="text-[16px]" style={{ color: "#0A6B5E" }}>↗</span>
              </a>
              <a href={BLOG_SAMPLE_URL} target="_blank" rel="noopener noreferrer" className="mx-auto flex min-h-[58px] w-2/3 items-center justify-center gap-2 rounded-full bg-white px-5 text-[17px] font-bold text-[#111418] transition hover:bg-[#F1FFFC] sm:w-full">
                블로그 샘플
                <span aria-hidden className="text-[16px]" style={{ color: "#0A6B5E" }}>↗</span>
              </a>
              <a href={SHORTS_SAMPLE_URL} target="_blank" rel="noopener noreferrer" className="mx-auto flex min-h-[58px] w-2/3 items-center justify-center gap-2 rounded-full px-5 text-[17px] font-bold text-[#111418] transition hover:brightness-95 sm:w-full" style={{ background: mint }}>
                쇼츠 영상
                <span aria-hidden className="text-[16px]">↗</span>
              </a>
            </div>

            <div className="relative mx-auto mt-9 w-full max-w-[380px]">
              <div
                aria-hidden
                className="absolute inset-0 -z-10 rounded-[40px] opacity-40 blur-2xl"
                style={{ background: mint }}
              />
              <div className="overflow-hidden rounded-[32px] bg-black ring-1 ring-white/15">
                <video
                  className="aspect-[9/16] w-full max-h-[76vh] bg-black object-cover"
                  src={SHORTS_SAMPLE_URL}
                  poster="/media/neora-shorts-poster.jpg"
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="쇼츠 샘플 영상"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 고객 동선 */}
        <section className="bg-white py-16">
          <div className="mx-auto w-full max-w-4xl px-4">
            <h2 className={sectionTitle}>고객은 이렇게 옵니다</h2>
            <p className={sectionLead}>한 번 들어온 고객이 내 명단에 남습니다</p>
            <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {journey.map((label, index) => (
                <div key={label} className="rounded-2xl bg-[#F7FAF9] p-4 text-center ring-1 ring-[#EDF0EF]">
                  <span
                    className="mx-auto grid size-8 place-items-center rounded-full text-[14px] font-black"
                    style={{ background: "#111418", color: mint }}
                  >
                    {index + 1}
                  </span>
                  <p className="mt-2 break-keep text-[16px] font-bold leading-6">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 가격 */}
        <section className="bg-[#F7FAF9] py-16">
          <div className="mx-auto w-full max-w-4xl px-4">
            <h2 className={sectionTitle}>비용은 세 가지</h2>
            <p className={sectionLead}>숨은 비용 없습니다</p>

            <div className="mt-9 space-y-3">
              <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-[#E7ECEA]">
                <p className="text-[16px] font-bold text-[#5A6169]">처음 한 번 · 초기 개설비</p>
                <p className="mt-1 text-[38px] font-black tracking-[-.04em] text-[#111418]">550,000원</p>
                <p className="mt-1 text-[15px] text-[#7A8186]">전용몰 · 69종 · 30초 진단</p>
              </div>

              <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-[#E7ECEA]">
                <p className="text-[16px] font-bold text-[#5A6169]">매달 · 관리비</p>
                <p className="mt-1 text-[38px] font-black tracking-[-.04em] text-[#111418]">33,000원~</p>
                <p className="mt-1 text-[15px] text-[#7A8186]">블로그 3종 기본 포함</p>
              </div>

              <div className="relative rounded-3xl bg-[#111418] p-6 text-center text-white shadow-[0_18px_40px_rgba(17,20,24,.22)]">
                <span className="absolute right-4 top-4 rounded-full px-3 py-1 text-[13px] font-black" style={{ background: mint, color: ink }}>
                  두 달 무료
                </span>
                <p className="text-[16px] font-bold text-white/70">1년 한 번에</p>
                <p className="mt-1 text-[38px] font-black tracking-[-.04em]">330,000원</p>
                <p className="mt-1 text-[15px] text-white/70">12개월을 10개월 가격으로</p>
              </div>
            </div>

            <div className="mx-auto mt-6 max-w-2xl space-y-1 break-keep text-center text-[15px] leading-7 text-[#6A7176]">
              <p>블로그 기본 33,000원 · 부스터 55,000원 · 파워 77,000원</p>
              <p>하루 1·3·5세트 · 모두 쇼핑몰 자동 + 티스토리·네이버 원고 3종</p>
              <p>쇼츠 10편 33,000원~30편 77,000원 · 모두 부가세 포함</p>
              <p>카드(5만 원 이상 할부) · 계좌이체 · 무통장 같은 금액</p>
            </div>
          </div>
        </section>

        {/* 신청 폼 */}
        <section className="bg-white px-4 py-16 text-center">
          <div className="mx-auto w-full max-w-3xl">
            <h2 className={sectionTitle}>아이디만 정하면 끝</h2>
            <p className={sectionLead}>2분이면 내 쇼핑몰이 열립니다</p>
          </div>
        </section>

        <NeoraSignupCta />

        {/* FAQ */}
        <section className="bg-[#F7FAF9] py-16">
          <div className="mx-auto w-full max-w-4xl px-4">
            <h2 className={sectionTitle}>자주 묻는 질문</h2>
            <div className="mt-8 divide-y divide-[#E7ECEA] overflow-hidden rounded-3xl bg-white ring-1 ring-[#E7ECEA]">
              {faqs.map((faq) => (
                <details key={faq.q} className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-start gap-3 break-keep text-[17px] font-bold leading-7">
                    <span style={{ color: "#0A6B5E" }}>Q</span>
                    <span className="flex-1">{faq.q}</span>
                    <span aria-hidden className="text-[20px] leading-6 text-[#9AA1A5] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-1 break-keep pl-7 text-[16px] leading-[1.8] text-[#5A6169]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 상담 */}
        <section className="bg-white px-4 py-14">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <a href="tel:01080407997" className={bigButton}>
              도입·결제 상담 010-8040-7997
            </a>
            <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={kakaoButton}>
              카카오톡 채널 바로 문의
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-white px-4 py-8 text-[#6A7176]">
        <div className="mx-auto w-full max-w-5xl border-t border-[#EDF0EF] pt-6">
          <div className="space-y-0.5 break-keep text-[14px] leading-6 sm:text-[15px]">
            <p className="font-bold text-[#111418]">{company.legalName}</p>
            <p>대표 {company.representative}</p>
            <p>
              <span className="whitespace-nowrap">사업자등록번호 {company.businessNumber}</span> ·{" "}
              <span className="whitespace-nowrap">통신판매업신고 {company.mailOrderNumber}</span>
            </p>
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
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FEE500] px-4 text-[13px] font-bold text-[#191919] shadow-[0_6px_0_#e0c800,0_10px_20px_rgba(254,229,0,.28)] transition active:translate-y-[2px] active:shadow-[0_3px_0_#e0c800]"
          >
            카카오톡 채널 바로 문의
          </a>
          <p className="mt-3 break-keep text-[13px] leading-6 text-[#9AA1A5]">
            본사 공식몰(neorakr.com)과 별개로 운영되는 사업자 쇼핑몰입니다. 일반 쇼핑 고객에게 노출하지 않습니다.
          </p>
        </div>
      </footer>

      <div className="h-4" aria-hidden />
    </div>
  );
}
