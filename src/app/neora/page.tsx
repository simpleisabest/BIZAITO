import type { Metadata } from "next";
import Link from "next/link";

import { NeoraShareButton } from "@/components/neora/neora-share-button";
import { NeoraSignupCta } from "@/components/neora/neora-signup-cta";

/**
 * 니오라 사업자 마케팅 쇼핑몰 — 분양 전용 페이지 (2026-12-08 대표님 지시)
 *
 * 50대 이상 사업자용: 순백 + 니오라 민트/티얼, 큰 글씨, 한 카드에 한두 줄, 큰 버튼.
 * 전문용어·긴 설명 없음. 일반 쇼핑 고객에게는 노출하지 않는다(noindex).
 */

export const metadata: Metadata = {
  title: "니오라 사업자 마케팅 쇼핑몰 분양",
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
  { value: "30~150건", label: "블로그 한 달" },
  { value: "최대 30편", label: "유튜브 쇼츠 매달" },
] as const;

const before = ["본사 링크만 보냄", "설명이 길어짐", "연락할 명단 없음"] as const;
const after = ["내 주소로 고객 저장", "30초 진단이 설명", "매달 글·영상 자동"] as const;

const features = [
  { no: "1", title: "내 쇼핑몰", body: "69종(제품 53 + 렌탈 16) 그대로, 가격도 자동" },
  { no: "2", title: "30초 맞춤 진단", body: "세 가지만 고르면 맞는 구성" },
  { no: "3", title: "사업자 스튜디오", body: "고객 이름·전화번호·접속 통계" },
  { no: "4", title: "블로그 자동", body: "매일 새 글, 티스토리·네이버 원고까지" },
  { no: "5", title: "유튜브 쇼츠", body: "매달 10·20·30편 제작" },
] as const;

const journey = ["내 주소 방문", "30초 진단", "연락처 남김", "내 명단 도착", "본사 정품 주문", "다시 방문"] as const;

const faqs = [
  { q: "본사 공식몰과 다른가요?", a: "다릅니다. 내 이름으로 운영하는 별도 쇼핑몰입니다." },
  { q: "가입하면 바로 열리나요?", a: "네. 가입과 동시에 내 주소가 열립니다." },
  { q: "컴퓨터를 잘 못해도 되나요?", a: "됩니다. 세팅은 저희가 다 합니다." },
  { q: "할부 되나요?", a: "카드 5만 원 이상이면 최대 12개월까지 됩니다." },
  { q: "매출이 보장되나요?", a: "보장하지 않습니다. 쇼핑몰과 글·영상을 드립니다." },
  { q: "그만두면 어떻게 되나요?", a: "추가 결제 없고, 받은 영상은 계속 쓰십니다." },
] as const;

const bigButton =
  "inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-[#3B93A1] px-6 text-[18px] font-bold text-white shadow-[0_6px_0_#2b7280,0_10px_22px_rgba(59,147,161,.28)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#2b7280]";
const sampleButton =
  "inline-flex min-h-[58px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#5cbccb] to-[#3B93A1] px-5 text-[18px] font-bold text-white shadow-[0_7px_0_#2b7280,0_14px_26px_rgba(59,147,161,.30)] transition active:translate-y-[3px] active:shadow-[0_4px_0_#2b7280]";
const kakaoButton =
  "inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-[#FEE500] px-6 text-[18px] font-bold text-[#191919] shadow-[0_6px_0_#e0c800,0_10px_22px_rgba(254,229,0,.30)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#e0c800]";

export default function NeoraLandingPage() {
  return (
    <div className="min-h-dvh bg-white text-[#1F2A2E]">
      <header className="sticky top-0 z-30 border-b border-[#e6eff0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-[#4EA8B6] text-[15px] font-bold text-white">N</span>
            <span className="text-[17px] font-bold">니오라 사업자 분양</span>
          </Link>
          <NeoraShareButton />
        </div>
      </header>

      <main>
        {/* 첫 화면 */}
        <section className="bg-white">
          <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-12 md:grid-cols-[1.05fr_.95fr] md:items-center md:py-16">
            <div>
              <h1 className="break-keep text-[33px] font-black leading-[1.24] tracking-[-.035em] sm:text-[46px]">
                아직도 본사 링크만
                <br />
                보내시나요?
              </h1>
              <p className="mt-4 break-keep text-[21px] font-bold leading-[1.55] sm:text-[24px]">
                이제 고객이 먼저 상담을 남기는
                <br className="hidden sm:block" />{" "}
                <span className="bg-gradient-to-r from-[#4EA8B6] via-[#3B93A1] to-[#2b7280] bg-clip-text text-transparent">내 전용 쇼핑몰</span>
              </p>
              <p className="mt-3 break-keep text-[16px] leading-7 text-[#5b6b70]">
                내 아이디.bizaito.com · 69종 상품 · 30초 맞춤 진단
              </p>
              <a
                href="#samples"
                className="mt-7 inline-flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#5cbccb] to-[#3B93A1] px-6 text-[18px] font-bold text-white shadow-[0_7px_0_#2b7280,0_14px_26px_rgba(59,147,161,.30)] transition active:translate-y-[3px] active:shadow-[0_4px_0_#2b7280] sm:w-auto"
              >
                실제 데모 · 블로그 · 쇼츠 구경하기
                <span aria-hidden className="text-[16px]">↓</span>
              </a>
            </div>
            <div className="overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_rgba(31,42,46,.12)] ring-1 ring-[#e6eff0]">
              {/* eslint-disable-next-line @next/next/no-img-element -- 니오라 원본 사진을 그대로 쓴다. */}
              <img src="/media/neora/hero-1.webp" alt="니오라 제품" className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-3 px-4 pb-12 sm:grid-cols-4">
            {highlights.map((item) => (
              <div key={item.label} className="rounded-2xl bg-white p-4 text-center shadow-[0_6px_18px_rgba(31,42,46,.05)] ring-1 ring-[#e6eff0]">
                <p className="text-[24px] font-black text-[#3B93A1]">{item.value}</p>
                <p className="mt-1 text-[15px] font-semibold text-[#4a5b60]">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 전 / 후 */}
        <section className="mx-auto w-full max-w-5xl px-4 py-10">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-3xl border border-[#e6eff0] bg-white p-5">
              <p className="text-[16px] font-bold text-[#9db3b6]">지금</p>
              <ul className="mt-2 space-y-2">
                {before.map((item) => (
                  <li key={item} className="break-keep text-[17px] leading-7 text-[#6b7a7f]">· {item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-5 ring-2 ring-[#4EA8B6] shadow-[0_8px_24px_rgba(31,42,46,.06)]">
              <p className="text-[16px] font-bold text-[#2b7280]">바뀌면</p>
              <ul className="mt-2 space-y-2">
                {after.map((item) => (
                  <li key={item} className="break-keep text-[17px] font-semibold leading-7">· {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 기능 */}
        <section id="samples" className="bg-white py-12">
          <div className="mx-auto w-full max-w-5xl px-4">
            <h2 className="break-keep text-[26px] font-black leading-snug sm:text-[32px]">다 들어 있습니다</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <div key={feature.no} className="flex items-start gap-3 rounded-3xl bg-white p-5 ring-1 ring-[#e6eff0]">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#4EA8B6] text-[16px] font-bold text-white">{feature.no}</span>
                  <div>
                    <p className="break-keep text-[19px] font-black">{feature.title}</p>
                    <p className="mt-1 break-keep text-[16px] leading-7 text-[#4a5b60]">{feature.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" className={`${sampleButton} w-full`}>
                데모 쇼핑몰 보기
                <span aria-hidden className="text-[17px]">↗</span>
              </a>
              <a href={BLOG_SAMPLE_URL} target="_blank" rel="noopener noreferrer" className={`${sampleButton} w-full`}>
                블로그 샘플 보기
                <span aria-hidden className="text-[17px]">↗</span>
              </a>
              <a href={SHORTS_SAMPLE_URL} target="_blank" rel="noopener noreferrer" className={`${sampleButton} w-full`}>
                쇼츠 영상 샘플 보기
                <span aria-hidden className="text-[17px]">↗</span>
              </a>
            </div>

            <div className="mt-5 overflow-hidden rounded-3xl bg-black shadow-[0_18px_40px_rgba(31,42,46,.16)]">
              <video
                className="aspect-[9/16] w-full max-h-[78vh] bg-black object-cover"
                src={SHORTS_SAMPLE_URL}
                poster="/media/neora-shorts-poster.jpg"
                controls
                playsInline
                preload="metadata"
                aria-label="쇼츠 샘플 영상"
              />
            </div>
          </div>
        </section>

        {/* 고객 동선 */}
        <section className="mx-auto w-full max-w-5xl px-4 py-10">
          <h2 className="break-keep text-[26px] font-black leading-snug sm:text-[32px]">고객은 이렇게 옵니다</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {journey.map((label, index) => (
              <div key={label} className="flex items-center gap-2 rounded-2xl bg-white p-4 ring-1 ring-[#e6eff0]">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#3B93A1] text-[15px] font-bold text-white">{index + 1}</span>
                <p className="break-keep text-[16px] font-semibold">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto w-full max-w-4xl px-4 py-10">
          <h2 className="break-keep text-[26px] font-black leading-snug sm:text-[32px]">자주 묻는 질문</h2>
          <div className="mt-4 divide-y divide-[#e6eff0] overflow-hidden rounded-3xl bg-white ring-1 ring-[#e6eff0]">
            {faqs.map((faq) => (
              <details key={faq.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-start gap-3 break-keep text-[17px] font-bold leading-7">
                  <span className="text-[#3B93A1]">Q</span>
                  <span className="flex-1">{faq.q}</span>
                  <span aria-hidden className="text-[20px] leading-6 text-[#9db3b6] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-1 break-keep pl-7 text-[16px] leading-[1.8] text-[#4a5b60]">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 가격 */}
        <section className="bg-white py-12">
          <div className="mx-auto w-full max-w-5xl px-4">
            <h2 className="break-keep text-[26px] font-black leading-snug sm:text-[32px]">비용은 세 가지</h2>
            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-6 ring-2 ring-[#4EA8B6]">
                <div>
                  <p className="text-[17px] font-bold">처음 한 번 · 분양·구축비</p>
                  <p className="mt-1 text-[15px] text-[#6b7a7f]">쇼핑몰 · 69종 · 30초 진단</p>
                </div>
                <p className="text-[30px] font-black text-[#3B93A1]">550,000원</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-6 ring-1 ring-[#e6eff0]">
                <div>
                  <p className="text-[17px] font-bold">매달 · 관리비</p>
                  <p className="mt-1 text-[15px] text-[#6b7a7f]">블로그 기본 포함</p>
                </div>
                <p className="text-[30px] font-black text-[#3B93A1]">33,000원~</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#FFFFFF] p-6 ring-1 ring-[#cfe6e8]">
                <div>
                  <p className="text-[17px] font-bold">1년 한 번에 <span className="ml-1 rounded-full bg-[#4EA8B6] px-2 py-0.5 text-[13px] font-bold text-white">두 달 무료</span></p>
                  <p className="mt-1 text-[15px] text-[#6b7a7f]">12개월을 10개월 가격으로</p>
                </div>
                <p className="text-[30px] font-black text-[#3B93A1]">330,000원</p>
              </div>
              <p className="break-keep text-[16px] leading-7 text-[#6b7a7f]">
                블로그 기본 33,000원 · 부스터 55,000원 · 파워 77,000원 / 쇼츠 10편 33,000원~30편 77,000원 (모두 부가세 포함)
              </p>
              <p className="break-keep text-[15px] leading-7 text-[#8a979b]">
                카드(5만 원 이상 할부) · 계좌이체 · 무통장 모두 같은 금액입니다.
              </p>
            </div>
            <a href="#apply" className={`${bigButton} mt-5 w-full sm:w-auto`}>
              지금 신청하기
            </a>
          </div>
        </section>

        {/* 마무리 + 신청 폼 */}
        <section className="bg-[#3B93A1] px-4 py-10 text-center text-white">
          <h2 className="break-keep text-[26px] font-black leading-snug sm:text-[32px]">설명은 여기까지입니다</h2>
          <p className="mt-2 break-keep text-[18px] text-white/90">아이디만 정하면 끝납니다</p>
        </section>

        <NeoraSignupCta />

        {/* 상담 */}
        <section className="bg-white px-4 py-12">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-3 text-center">
            <h2 className="break-keep text-[24px] font-black">전화로 물어보셔도 됩니다</h2>
            <a href="tel:01080407997" className={`${bigButton} w-full sm:w-auto`}>
              도입·결제 상담 010-8040-7997
            </a>
            <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={`${kakaoButton} w-full sm:w-auto`}>
              카카오톡 채널 바로 문의
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-white px-4 py-8 text-[#6b7a7f]">
        <div className="mx-auto w-full max-w-5xl border-t border-[#e6eff0] pt-6">
          <p className="break-keep text-[15px] leading-7">
            <strong className="font-bold text-[#1F2A2E]">비자이토(BIZAITO)</strong> · 대표 유광호 · 사업자등록번호 496-11-03655 ·
            통신판매업신고 제2026-서울강서-3410호 · 서울특별시 강서구 금낭화로23길 25, 604동 403호
            <br />
            simpleisabest@gmail.com ·{" "}
            <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-[#191919] underline underline-offset-2">
              카카오톡 채널 바로 문의
            </a>
          </p>
          <p className="mt-2 break-keep text-[14px] leading-7 text-[#8a979b]">
            본사 공식몰(neorakr.com)과 별개로 운영되는 사업자 쇼핑몰입니다. 일반 쇼핑 고객에게 노출하지 않습니다.
          </p>
        </div>
      </footer>

      <div className="h-4" aria-hidden />
    </div>
  );
}
