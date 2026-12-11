import type { Metadata } from "next";
import Link from "next/link";

import { Apply1218Form } from "@/components/apply-1218/agreement-form";
import { Apply1218QrCard, Apply1218ShareBar } from "@/components/apply-1218/share";
import {
  afterTrialLines,
  apply1218,
  liabilityLine,
  nextSteps,
  privacyConsentDetail,
  scopeItems,
} from "@/config/apply-1218";
import { company } from "@/config/company";

/**
 * 12월 18일(금) 오후 2시 모임 — 업종별 맞춤 홈페이지 3개월 무료 체험 사전 약정·접수.
 *
 * 2026-12-12 대표님 지시.
 * - 정본(`/workspace/work/1218-free-trial-agreement.txt`) 내용을 빠짐없이 담은 1페이지 완결형.
 * - 순백 바탕, 모바일 390px에서 한눈에 읽히는 토스 톤. 형용사보다 조건 숫자를 먼저 보여 준다.
 * - 상단 공유 버튼은 스크롤해도 고정, 페이지 안에 QR을 함께 둔다(현장 배포용).
 * - 접수는 기존 `/api/leads`로 보내고 커맨드 센터 신청 DB에서 바로 조회된다.
 * - 푸터 위에 유입·전환 링크를 늘어놓지 않는다. 이 페이지의 목적은 접수 하나다.
 */
export const metadata: Metadata = {
  title: "업종별 맞춤 홈페이지 3개월 무료 체험 사전 약정 (12/18)",
  description:
    "12월 18일(금) 오후 2시 모임 참석자 중 업종별 선착순 10명. 업종 핵심 기능 1종과 명함·상담 폼이 붙은 반응형 홈페이지 1식을 3개월 무료로(제작비·서버비 0원). 연장하지 않으면 위약금 없이 종료·회수됩니다.",
  alternates: { canonical: apply1218.path },
  openGraph: {
    type: "website",
    title: "3개월 써 보고, 안 맞으면 그냥 끝내세요 | 비자이토",
    description:
      "업종별 맞춤 홈페이지 3개월 무료 체험. 제작비·서버비 0원, 위약금 0원. 12/18 모임 참석자 선착순 10명 사전 약정 접수.",
    url: apply1218.url,
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "비자이토 12.18 사전 약정" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "3개월 써 보고, 안 맞으면 그냥 끝내세요 | 비자이토",
    description: "업종별 맞춤 홈페이지 3개월 무료 체험 · 12/18 모임 선착순 10명",
    images: ["/brand/og-bizaito.png"],
  },
};

const heroChips = ["제작비 0원", "서버비 0원", "3개월 무료", "종료 위약금 0원"] as const;

const sections = [
  {
    number: "01",
    title: "무엇을 드리나요",
    lead: "업종에 맞춰 만든 홈페이지 1식, 3개월 무료",
    items: scopeItems,
  },
] as const;

export default function Apply1218Page() {
  return (
    <main className="min-h-dvh flex-1 bg-white pb-16">
      <Apply1218ShareBar />

      <div className="mx-auto w-full max-w-[760px] px-4">
        {/* ── 첫 화면: 조건을 숫자로 먼저 ───────────────────────────── */}
        <section className="pt-8 pb-7 sm:pt-12">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#eef4ff] px-3 py-1 text-[11.5px] font-black tracking-tight text-[#1b56d6]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#1b56d6]" />
            {apply1218.eventLine}
          </p>

          <h1 className="mt-4 text-[30px] font-black leading-[1.22] tracking-[-0.03em] text-[#101828] sm:text-[40px]">
            3개월 써 보고,
            <br />
            안 맞으면
            <br />
            <span className="text-[#1b56d6]">그냥 끝내세요.</span>
          </h1>

          <p className="mt-4 text-[15px] leading-[1.7] text-[#5b6779] sm:text-[16px]">
            업종에 맞는 핵심 기능 1종과 명함·상담 폼이 붙은 전용 반응형 웹페이지를 만들어
            드립니다.{" "}
            <strong className="whitespace-nowrap font-bold text-[#18243a]">제작비 0원,</strong>{" "}
            <strong className="whitespace-nowrap font-bold text-[#18243a]">서버비 0원.</strong> 3개월 뒤
            연장하지 않으시면 위약금 없이 사이트와 서브도메인을 회수합니다.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {heroChips.map((chip) => (
              <div
                className="rounded-2xl border border-[#e8edf6] bg-[#fbfcfe] px-3 py-2.5 text-center text-[12.5px] font-black text-[#18243a]"
                key={chip}
              >
                {chip}
              </div>
            ))}
          </div>

          <a
            className="mt-5 flex min-h-[58px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#1b56d6] px-5 text-[16.5px] font-black text-white shadow-[0_10px_24px_rgba(27,86,214,0.26)] transition hover:bg-[#1748b8]"
            href="#agreement-form"
          >
            사전 약정 접수하기
            <span aria-hidden="true">↓</span>
          </a>
          <p className="mt-2 text-center text-[12px] leading-5 text-[#8290a8]">
            {apply1218.eventDateLabel} 모임 참석자 중 업종별 선착순 10명
          </p>
        </section>

        <hr className="border-0 border-t border-[#eef1f6]" />

        {/* ── 제공 범위 ──────────────────────────────────────────────── */}
        {sections.map((section) => (
          <section className="py-7" key={section.number}>
            <p className="text-[12px] font-black tracking-[0.1em] text-[#1b56d6]">{section.number}</p>
            <h2 className="mt-1.5 text-[21px] font-black tracking-tight text-[#101828]">
              {section.title}
            </h2>
            <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">{section.lead}</p>
            <ul className="mt-4 grid gap-2">
              {section.items.map((item) => (
                <li className="rounded-2xl bg-[#f7f9fd] px-4 py-3.5" key={item.label}>
                  <p className="text-[12px] font-black tracking-tight text-[#1b56d6]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold leading-6 text-[#18243a]">
                    {item.value}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* ── 3개월 이후 ─────────────────────────────────────────────── */}
        <section className="py-7">
          <p className="text-[12px] font-black tracking-[0.1em] text-[#1b56d6]">02</p>
          <h2 className="mt-1.5 text-[21px] font-black tracking-tight text-[#101828]">
            3개월 뒤에는 어떻게 되나요
          </h2>
          <div className="mt-4 grid gap-2.5">
            {afterTrialLines.map((line, index) => (
              <div className="flex gap-2.5 rounded-2xl bg-[#f7f9fd] px-4 py-3.5" key={line}>
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white text-[11px] font-black text-[#1b56d6]"
                >
                  {index + 1}
                </span>
                <p className="text-[13.5px] font-medium leading-6 text-[#3f4a5a]">{line}</p>
              </div>
            ))}
          </div>
          <p className="mt-2.5 rounded-2xl border border-[#dbe7fb] bg-[#f4f8ff] px-4 py-3 text-[13px] font-bold leading-6 text-[#17439e]">
            연장하지 않으셔도 됩니다. 해지 전화, 위약금 청구, 자동 결제 전환은 없습니다.
          </p>
        </section>

        {/* ── 법적 책임 ─────────────────────────────────────────────── */}
        <section className="py-7">
          <p className="text-[12px] font-black tracking-[0.1em] text-[#1b56d6]">03</p>
          <h2 className="mt-1.5 text-[21px] font-black tracking-tight text-[#101828]">
            광고 심의와 법적 책임
          </h2>
          <p className="mt-3 rounded-2xl bg-[#f7f9fd] px-4 py-4 text-[13.5px] font-medium leading-6 text-[#3f4a5a]">
            {liabilityLine}
          </p>
          <p className="mt-2 text-[12.5px] leading-6 text-[#7b879b]">
            저희는 페이지를 만들고 운영을 돕는 제작사입니다. 어떤 문구를 싣고 어떤 표현을 쓰실지는
            신청자(사업자)의 업종 규정에 따라 최종 확인해 주세요. 심의필 번호를 주시면 페이지 하단에
            그대로 표시해 드립니다.
          </p>
        </section>

        <hr className="border-0 border-t border-[#eef1f6]" />

        {/* ── 접수서 ────────────────────────────────────────────────── */}
        <section className="pt-7 pb-2" id="apply">
          <p className="text-[12px] font-black tracking-[0.1em] text-[#1b56d6]">04</p>
          <h2 className="mt-1.5 text-[21px] font-black tracking-tight text-[#101828]">
            사전 약정·접수서
          </h2>
          <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">
            아래 내용이 접수되면 사전 약정이 완료됩니다. 모임에서 확인 후 오픈일을 확정합니다.
          </p>
          <div className="mt-4">
            <Apply1218Form />
          </div>
        </section>

        {/* ── 접수 후 절차 ──────────────────────────────────────────── */}
        <section className="py-7">
          <h2 className="text-[17px] font-black tracking-tight text-[#101828]">접수 후 이렇게 진행됩니다</h2>
          <ol className="mt-3 grid gap-2">
            {nextSteps.map((step, index) => (
              <li className="flex gap-2.5 text-[13px] leading-6 text-[#3f4a5a]" key={step}>
                <span className="font-black text-[#1b56d6]">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── QR ───────────────────────────────────────────────────── */}
        <section className="pb-7">
          <Apply1218QrCard />
        </section>

        {/* ── 제공사 표기 ───────────────────────────────────────────── */}
        <footer className="border-t border-[#eef1f6] pt-6 pb-8">
          <dl className="grid gap-1 text-[12px] leading-5 text-[#7b879b]">
            <div className="flex gap-2">
              <dt className="w-[92px] shrink-0 font-bold text-[#5b6779]">제공사</dt>
              <dd>비자이토(BIZAITO) 대표 유광호</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[92px] shrink-0 font-bold text-[#5b6779]">사업자등록번호</dt>
              <dd>{company.businessNumber}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[92px] shrink-0 font-bold text-[#5b6779]">사업장 주소</dt>
              <dd>{company.address}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[92px] shrink-0 font-bold text-[#5b6779]">문의</dt>
              <dd className="break-all">
                <a className="underline underline-offset-2" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
                {" · "}
                <a
                  className="underline underline-offset-2"
                  href={company.kakaoChannelUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  카카오톡 채널
                </a>
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[92px] shrink-0 font-bold text-[#5b6779]">개인정보</dt>
              <dd>
                <Link className="underline underline-offset-2" href="/privacy">
                  개인정보처리방침
                </Link>
                <span className="text-[#a3adbd]"> · {privacyConsentDetail.retention}</span>
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-[11.5px] leading-5 text-[#a3adbd]">
            이 페이지는 12월 18일(금) 모임 참석자를 위한 3개월 무료 체험 사전 약정 접수 화면입니다.
            접수만으로 결제되거나 유료로 전환되지 않습니다.
          </p>
        </footer>
      </div>
    </main>
  );
}
