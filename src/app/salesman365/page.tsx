import type { Metadata } from "next";
import Link from "next/link";

import { Salesman365Calculator } from "@/components/salesman365/estimate-calculator";
import { Salesman365FunnelMotion } from "@/components/salesman365/funnel-motion";
import { Salesman365Provider } from "@/components/salesman365/funnel-state";
import { Salesman365LeadForm } from "@/components/salesman365/lead-form";
import { Salesman365Quiz } from "@/components/salesman365/quiz-funnel";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import {
  salesman365DomainNote,
  salesman365Faq,
  salesman365GrowthRoadmap,
  salesman365GrowthRoadmapNote,
  salesman365LiveSites,
  salesman365Meta,
  salesman365PlatformGroups,
  salesman365Platforms,
  salesman365Steps,
  salesman365SubdomainLimit,
  salesman365Verticals,
} from "@/config/salesman365";

/**
 * 온라인 세일즈맨 365 — 대표님 중점 사업 플래그십 세일즈 퍼널.
 *
 * 2026-12-10 구축 → 2026-12-12 대표님 확정으로 어플리케이션 퍼널 전면 전환.
 *
 * 《마케팅 설계자》·《설득의 구조》 순서를 그대로 따른다.
 *   문제 제기 → 실동작 증거(지금 켜져 있는 사이트) → 가치 스택 → 구성 설계 → 1분 신청서.
 *   공개 화면에는 고가 구축비(55만·110만·220만·330만·550만 원) 가격표를 두지 않는다.
 *   금액은 신청서를 받은 뒤 업종·규모를 보고 개별 안내한다(첫 화면 가격표 비노출 원칙).
 *   저가 디지털 상품(`/store`)과 니오라(`/neora`)는 기존 정책을 그대로 둔다.
 *
 * 그 밖에 지킨 것:
 *   - 신청 완료 화면에서만 안내 연락처를 보여 주고, 공개 화면에는 계좌번호를 두지 않는다.
 *   - 순수 텍스트 복사·공유 버튼·QR은 공통 부품을 쓴다.
 */
export const metadata: Metadata = {
  alternates: { canonical: salesman365Meta.path },
  title: `${salesman365Meta.title} | Gmail 하나로 30개 언어 자동 영업`,
  description: salesman365Meta.description,
  keywords: [
    "온라인 세일즈맨 365",
    "자동 블로그",
    "30개 언어 홈페이지",
    "무인 플랫폼",
    "DB 수집",
    "비자이토",
  ],
  openGraph: {
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],
    title: `${salesman365Meta.title} | BIZAITO`,
    description: salesman365Meta.description,
    type: "website",
    url: `https://www.bizaito.com${salesman365Meta.path}`,
  },
};

const heroBadges = [
  { label: "Gmail 하나", note: "준비물은 이것뿐", tone: "from-[#ff7a18] to-[#db2777]" },
  { label: "30개 언어", note: "전 세계 검색 노출", tone: "from-[#315dff] to-[#7a42e8]" },
  { label: "365일 자동", note: "매일 새 글 발행", tone: "from-[#059669] to-[#0ea5e9]" },
  { label: "20종 라인업", note: "광고 단가 높은 주제", tone: "from-[#7a42e8] to-[#db2777]" },
] as const;

const comparisonRows = [
  {
    label: "매일 올라가는 글",
    old: "만들 때 넣은 소개 글 몇 장이 전부",
    now: "하루 1~10편, 365일 새 글로 쌓임",
  },
  {
    label: "검색에 잡히는 방식",
    old: "주소를 아는 사람만 방문",
    now: "구글·네이버 검색과 AI가 찾고 추천하는 구조",
  },
  {
    label: "언어",
    old: "한국어 한 가지",
    now: "30개 언어로 각 나라 검색에 노출",
  },
  {
    label: "사장님이 할 일",
    old: "글 쓰고, 사진 올리고, 링크 뿌리기",
    now: "아무것도 안 하셔도 됩니다",
  },
  {
    label: "문의가 오는 길",
    old: "전화번호를 어딘가 적어 두고 기다림",
    now: "글을 읽은 손님이 그 자리에서 남기는 DB",
  },
] as const;

const painPoints = [
  {
    title: "홈페이지는 있는데 방문자가 없습니다",
    body: "만들어만 두면 검색에 나오지 않습니다. 매일 새 글이 올라가야 검색과 AI가 그 사이트를 기억합니다.",
  },
  {
    title: "블로그를 쓸 시간이 없습니다",
    body: "사장님이 직접 쓰면 사흘 만에 멈춥니다. 정해진 시간에 자동으로 올라가는 구조가 필요합니다.",
  },
  {
    title: "외국인 손님이 들어와도 읽지 못합니다",
    body: "30개 언어로 같은 내용을 보여 주면, 그 나라 말로 검색한 손님이 우리 사업을 찾습니다.",
  },
  {
    title: "문의가 어디로 왔는지 모릅니다",
    body: "글 → 사이트 → 신청서 → 문자·메일까지 한 줄로 이어 두면, 어떤 글이 손님을 데려왔는지 보입니다.",
  },
] as const;

/** 가치 스택 — 돈을 내기 전에 "무엇이 들어오는지"만 먼저 보여 준다. */
const stackItems = [
  { no: "01", title: "내 이름의 사이트", body: "브랜드·상품·지역 소개를 검색과 AI가 읽기 좋은 구조로 만듭니다." },
  { no: "02", title: "매일 자동 블로그", body: "하루 1~10편, 정해진 시간에 새 글이 올라갑니다. 복사 글이 아닙니다." },
  { no: "03", title: "30개 언어", body: "같은 내용을 각 나라 말과 주소로. 그 나라 검색에서 찾힙니다." },
  { no: "04", title: "무인 플랫폼 20종", body: "광고 단가가 높은 주제로 고른 라인업을 서브도메인마다 하나씩." },
  { no: "05", title: "숏폼 영상", body: "릴스·쇼츠·틱톡에 올릴 짧은 영상을 월 단위로 만들어 드립니다." },
  { no: "06", title: "신청·문의 DB", body: "글을 읽은 손님이 그 자리에서 남기는 신청서를 문자·메일로 받습니다." },
  { no: "07", title: "검색 등록·운영", body: "구글·네이버 색인 등록, 사이트맵·피드, 매달 발행 리포트까지." },
  { no: "08", title: "계정 소유권", body: "사이트·도메인·검색 계정은 고객님 이름으로. 옮겨도 그대로 남습니다." },
] as const;

export default function Salesman365Page() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: salesman365Meta.title,
    serviceType: "자동 블로그·무인 정보형 플랫폼 구축",
    description: salesman365Meta.description,
    provider: {
      "@type": "Organization",
      name: company.legalName,
      url: "https://www.bizaito.com",
      email: company.email,
    },
    areaServed: "Worldwide",
    url: `https://www.bizaito.com${salesman365Meta.path}`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: salesman365Faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="min-w-0 overflow-x-hidden bg-white">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <Salesman365Provider>
        {/* ── 히어로 ───────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f4f7ff_0%,#ffffff_58%,#ffffff_100%)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 size-[320px] rounded-full bg-[radial-gradient(circle,rgba(49,93,255,0.20)_0%,rgba(255,255,255,0)_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-10 size-[280px] rounded-full bg-[radial-gradient(circle,rgba(219,39,119,0.16)_0%,rgba(255,255,255,0)_70%)]"
          />

          <Container className="relative pb-12 pt-10 sm:pb-16 sm:pt-14">
            <div className="grid gap-9 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#dbe4f7] bg-white/80 px-3.5 py-1.5 text-[11.5px] font-black tracking-[0.14em] text-[#123a8c] shadow-sm">
                  <span aria-hidden="true" className="size-2 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#db2777_100%)]" />
                  BIZAITO FLAGSHIP · ONLINE SALESMAN 365
                </p>

                <h1 className="mt-4 text-[2rem] font-black leading-[1.16] tracking-tight text-[#121a2e] sm:text-[2.6rem] lg:text-[3rem]">
                  홈페이지에 돈은 썼는데,
                  <br />
                  <span className="bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_45%,#db2777_100%)] bg-clip-text text-transparent">
                    손님은 한 명도 안 왔습니다.
                  </span>
                </h1>

                <p className="mt-4 max-w-[36rem] text-[16px] font-semibold leading-8 text-[#3f4a5a] sm:text-[17px]">
                  사장님이 하실 일은 <strong className="font-black text-[#121a2e]">Gmail 하나</strong>입니다.
                  매일 새 글이 올라가고, 30개 언어로 검색과 AI에 잡히고, 문의가 신청서로 쌓이는 구조를
                  통째로 깔아 드립니다.
                </p>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <a
                    className="flex min-h-[64px] items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17px] font-black text-white shadow-[0_14px_34px_rgba(49,93,255,0.34)] transition hover:brightness-105"
                    href="#apply"
                  >
                    1분 신청서 쓰기
                    <span aria-hidden="true">↓</span>
                  </a>
                  <a
                    className="flex min-h-[64px] items-center justify-center gap-1.5 rounded-2xl border border-[#cfd9ee] bg-white px-6 py-4 text-[16.5px] font-black text-[#123a8c] shadow-sm transition hover:bg-[#f4f7ff]"
                    href="#proof"
                  >
                    지금 돌아가는 사이트 16곳 보기
                  </a>
                </div>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {heroBadges.map((badge) => (
                    <li
                      className="flex items-center gap-2 rounded-2xl border border-[#e3e8f2] bg-white px-3 py-2 shadow-[0_6px_18px_rgba(15,27,62,0.06)]"
                      key={badge.label}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${badge.tone} text-[11px] font-black text-white shadow-sm`}
                      >
                        ✓
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-black leading-4 text-[#18243a]">{badge.label}</span>
                        <span className="block text-[11px] leading-4 text-[#7b879b]">{badge.note}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0">
                <Salesman365FunnelMotion />
              </div>
            </div>
          </Container>
        </section>

        {/* ── 숫자 밴드 ────────────────────────────────────────── */}
        <section className="border-y border-[#eef1f7] bg-[#fbfcff]">
          <Container className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-4 sm:py-8">
            {[
              { value: "30", unit: "개 언어", note: "자동 번역·각 언어 주소" },
              { value: "365", unit: "일", note: "매일 자동 발행" },
              { value: "20", unit: "종", note: "CPC TOP 무인 플랫폼" },
              { value: "16", unit: "곳", note: "지금 라이브 운영 중" },
            ].map((stat, index) => (
              <div
                className={`rounded-2xl p-4 text-white shadow-[0_10px_26px_rgba(15,27,62,0.14)] ${
                  [
                    "bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)]",
                    "bg-[linear-gradient(135deg,#0ea5e9_0%,#059669_100%)]",
                    "bg-[linear-gradient(135deg,#f97316_0%,#db2777_100%)]",
                    "bg-[linear-gradient(135deg,#123a8c_0%,#315dff_100%)]",
                  ][index]
                }`}
                key={stat.value}
              >
                <p className="text-[26px] font-black leading-8 tracking-tight">
                  {stat.value}
                  <span className="ml-1 text-[13px] font-bold">{stat.unit}</span>
                </p>
                <p className="mt-1 text-[12px] font-semibold leading-4 text-white/80">{stat.note}</p>
              </div>
            ))}
          </Container>
        </section>

        {/* ── 1. 문제 제기 ─────────────────────────────────────── */}
        <section className="py-12 sm:py-16" id="why">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">WHY 365</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              홈페이지는 만들었는데,
              <br className="sm:hidden" /> 왜 손님이 없을까요?
            </h2>
            <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
              홈페이지는 <strong className="font-bold text-[#18243a]">만들어만 두면 방문자가 0명</strong>입니다.
              매일 새 글이 쌓이고, 그 글이 검색과 AI에 잡혀야 손님이 옵니다. 그 반복을 대신 돌리는 것이
              온라인 세일즈맨 365입니다.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {painPoints.map((point, index) => (
                <div
                  className="rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
                  key={point.title}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-8 place-items-center rounded-xl bg-gradient-to-br text-[12px] font-black text-white ${
                      ["from-[#315dff] to-[#7a42e8]", "from-[#0ea5e9] to-[#059669]", "from-[#f97316] to-[#db2777]", "from-[#7a42e8] to-[#db2777]"][index]
                    }`}
                  >
                    {index + 1}
                  </span>
                  <p className="mt-2.5 text-[15px] font-black leading-6 text-[#18243a]">{point.title}</p>
                  <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">{point.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 overflow-hidden rounded-3xl border border-[#e3e8f2]">
              <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] bg-[#f5f7fc] text-[12px] font-black text-[#4b5563]">
                <div className="px-3 py-3">구분</div>
                <div className="border-l border-[#e3e8f2] px-3 py-3">일반 홈페이지</div>
                <div className="border-l border-[#e3e8f2] bg-[linear-gradient(120deg,#eef3ff_0%,#f7f0ff_100%)] px-3 py-3 text-[#123a8c]">
                  온라인 세일즈맨 365
                </div>
              </div>
              {comparisonRows.map((row) => (
                <div
                  className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] border-t border-[#eef1f7] text-[12.5px] leading-5"
                  key={row.label}
                >
                  <div className="bg-white px-3 py-3 font-bold text-[#18243a]">{row.label}</div>
                  <div className="border-l border-[#eef1f7] bg-white px-3 py-3 text-[#7b879b]">{row.old}</div>
                  <div className="border-l border-[#eef1f7] bg-[#f8faff] px-3 py-3 font-semibold text-[#123a8c]">
                    {row.now}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ── 2. 실동작 증거 — 라이브 쇼케이스 ─────────────────── */}
        <section className="bg-[#0c1530] py-12 text-white sm:py-16" id="proof">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#9ec1ff]">LIVE SHOWCASE</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight sm:text-[2rem]">
              지금 실제로 돌아가는 사이트 16곳
            </h2>
            <p className="mt-3 max-w-[42rem] text-[14px] leading-7 text-white/70">
              말로만 보여 드리지 않습니다. 아래 카드를 눌러 사이트와 그 사이트의 블로그를 직접 확인하세요.
              전부 같은 방식으로 만들고, 매일 글이 올라가는 곳입니다.
            </p>

            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {salesman365LiveSites.map((site) => (
                <li
                  className="flex min-w-0 flex-col rounded-2xl border border-white/12 bg-white/[0.06] p-3.5 backdrop-blur"
                  key={site.id}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${site.accent} text-[11px] font-black text-white shadow-sm`}
                    >
                      {site.monogram}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-black leading-5">{site.name}</p>
                      <p className="truncate text-[10px] font-bold tracking-[0.1em] text-white/45">{site.nameEn}</p>
                    </div>
                  </div>
                  <p className="mt-2 min-h-[32px] text-[11.5px] leading-4 text-white/65">{site.summary}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <a
                      className="rounded-lg bg-white/90 px-2.5 py-1.5 text-[11.5px] font-black text-[#0c1530] transition hover:bg-white"
                      href={site.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      사이트 열기 ↗
                    </a>
                    <a
                      className="rounded-lg border border-white/25 px-2.5 py-1.5 text-[11.5px] font-bold text-white/85 transition hover:bg-white/10"
                      href={site.blogUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {site.blogLabel} ↗
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* ── 3. 작동 방식 ─────────────────────────────────────── */}
        <section className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_100%)] py-12 sm:py-16">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">HOW IT WORKS</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              24시간 온라인 영업사원이
              <br className="sm:hidden" /> 이렇게 일합니다
            </h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { no: "01", title: "매일 새 글 발행", body: "업종·지역·질문 키워드로 오리지널 글을 씁니다.", tone: "from-[#315dff] to-[#7a42e8]" },
                { no: "02", title: "30개 언어로 노출", body: "같은 내용을 각 나라 말과 주소로 보여 줍니다.", tone: "from-[#0ea5e9] to-[#059669]" },
                { no: "03", title: "검색·AI가 찾는 구조", body: "제목·요약·질문 답변 구조로 검색과 AI에 잡힙니다.", tone: "from-[#f97316] to-[#db2777]" },
                { no: "04", title: "문의·DB로 연결", body: "글을 읽은 손님이 그 자리에서 신청서를 남깁니다.", tone: "from-[#7a42e8] to-[#123a8c]" },
              ].map((step) => (
                <div
                  className="relative overflow-hidden rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_10px_26px_rgba(15,27,62,0.06)]"
                  key={step.no}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute right-3 top-3 grid size-7 place-items-center rounded-lg bg-gradient-to-br ${step.tone} text-[11px] font-black text-white`}
                  >
                    {step.no}
                  </span>
                  <p className="pr-9 text-[15px] font-black leading-6 text-[#18243a]">{step.title}</p>
                  <p className="mt-1.5 text-[13px] leading-6 text-[#5b6779]">{step.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-2xl border border-[#ffe0c2] bg-[#fff7ef] px-4 py-3 text-[13px] leading-6 text-[#8a5a2b]">
              구매자 본인의 <strong className="font-bold text-[#b64b00]">Gmail</strong>로 검색·통계·광고 계정을
              만들고, 사이트도 고객님 소유로 등록합니다. 나중에 다른 업체로 옮기셔도 쌓인 글과 계정은 그대로
              남습니다.
            </p>
          </Container>
        </section>

        {/* ── 4. 가치 스택 — 무엇이 들어오는지 ─────────────────── */}
        <section className="py-12 sm:py-16">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">THE STACK</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              구축하면 여덟 가지가
              <br className="sm:hidden" /> 한 번에 따라옵니다
            </h2>
            <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
              홈페이지 제작, 블로그 대행, 번역, 영상, 상담 관리를 각각 다른 업체에 맡기면 연결이 끊깁니다.
              아래 여덟 가지가 한 줄로 이어져야 문의가 남습니다.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {stackItems.map((item, index) => (
                <div
                  className="relative overflow-hidden rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_10px_26px_rgba(15,27,62,0.06)]"
                  key={item.no}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute right-3 top-3 grid size-7 place-items-center rounded-lg bg-gradient-to-br text-[11px] font-black text-white ${
                      ["from-[#315dff] to-[#7a42e8]", "from-[#7a42e8] to-[#db2777]", "from-[#0ea5e9] to-[#059669]", "from-[#f97316] to-[#db2777]", "from-[#0891b2] to-[#0ea5e9]", "from-[#059669] to-[#0d9488]", "from-[#475569] to-[#123a8c]", "from-[#123a8c] to-[#315dff]"][index]
                    }`}
                  >
                    {item.no}
                  </span>
                  <p className="pr-9 text-[15px] font-black leading-6 text-[#18243a]">{item.title}</p>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">{item.body}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ── 5. 20종 라인업 (애드센스 CPC TOP 20) ──────────────── */}
        <section className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_100%)] py-12 sm:py-16">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-black tracking-[0.16em] text-[#0ea5e9]">CPC TOP 20</p>
                <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
                  애드센스 최고 단가 주제
                  <br className="sm:hidden" /> 무인 플랫폼 20종
                </h2>
              </div>
              <p className="max-w-[24rem] text-[13px] leading-6 text-[#6b7891]">
                광고 클릭 단가가 높은 주제로만 골랐습니다. 생활·취미 글보다 같은 방문에 더 높은 수익이
                붙는 구조이고, 20개 풀패키지로 받으시면 이 라인업 전체를 한 번에 깔 수 있습니다.
              </p>
            </div>

            <ul className="mt-5 flex flex-wrap gap-2">
              {salesman365PlatformGroups.map((group) => (
                <li
                  className={`flex items-center gap-2 rounded-full bg-gradient-to-r ${group.tone} px-3.5 py-1.5 text-white shadow-sm`}
                  key={group.id}
                >
                  <span className="text-[12px] font-black">{group.label}</span>
                  <span className="rounded-full bg-white/22 px-1.5 py-0.5 text-[11px] font-black">{group.count}</span>
                  <span className="text-[11px] font-semibold text-white/80">{group.note}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid gap-4">
              {salesman365PlatformGroups.map((group) => {
                const items = salesman365Platforms.filter((platform) => platform.group === group.label);
                return (
                  <div className="rounded-3xl border border-[#e9edf5] bg-white p-4" key={group.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${group.tone}`}
                      />
                      <h3 className="text-[14px] font-black text-[#18243a]">{group.label}</h3>
                      <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-black text-[#475569]">
                        {items.length}종
                      </span>
                      <span className="text-[11.5px] text-[#8290a8]">{group.note}</span>
                    </div>

                    <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((platform) => (
                        <li
                          className="flex min-w-0 items-start gap-2.5 rounded-2xl border border-[#eef1f7] bg-[#fbfcfe] p-3"
                          key={platform.no}
                        >
                          <span
                            aria-hidden="true"
                            className={`grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${platform.gradient} text-[11.5px] font-black text-white`}
                          >
                            {String(platform.no).padStart(2, "0")}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13px] font-black leading-5 text-[#18243a]">{platform.name}</span>
                            <span className="mt-0.5 block text-[11.5px] leading-5 text-[#7b879b]">{platform.summary}</span>
                            {platform.url ? (
                              <a
                                className="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#eef3ff] px-2 py-1 text-[11px] font-black text-[#123a8c] hover:bg-[#e0e9ff]"
                                href={platform.url}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                지금 운영 중 · 열어보기
                                <span aria-hidden="true">↗</span>
                              </a>
                            ) : null}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>

            <p className="mt-3 rounded-2xl border border-[#dbe4f7] bg-[#f4f7ff] px-4 py-3 text-[12.5px] leading-6 text-[#123a8c]">
              각 플랫폼은 <strong className="font-bold">독립 서브도메인</strong>(예: tax.neostools.com)으로
              구축합니다. 도메인을 새로 사지 않아도 되어 도메인비 0원이고, 사이트마다 따로 검색에 노출됩니다.
            </p>
            <p className="mt-2 rounded-2xl border border-[#ffe0c2] bg-[#fff7ef] px-4 py-3 text-[12.5px] leading-6 text-[#8a5a2b]">
              위 주제는 구글 애드센스 광고 단가가 높은 순서대로 묶은 것입니다. 실제 수익은 방문 수·광고
              채우기·정책에 따라 달라지며, 특정 수익을 보장하지 않습니다.
            </p>
          </Container>
        </section>

        {/* ── 6. 업종별 전용몰 ──────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#f97316]">INDUSTRY TRACKS</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              업종별 맞춤 전용몰 트랙
            </h2>
            <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
              같은 시스템이라도 업종마다 손님이 묻는 말이 다릅니다. 그 말에 맞춰 첫 화면·신청서·글 주제를
              세팅합니다.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {salesman365Verticals.map((vertical) => (
                <div
                  className="min-w-0 overflow-hidden rounded-2xl border border-[#e3e8f2] bg-white shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
                  key={vertical.id}
                >
                  <div className={`bg-gradient-to-br ${vertical.gradient} px-4 py-3 text-white`}>
                    <p className="text-[15px] font-black leading-5">{vertical.name}</p>
                    <p className="mt-0.5 text-[11.5px] leading-4 text-white/85">{vertical.summary}</p>
                  </div>
                  <ul className="grid gap-1.5 px-4 py-3">
                    {vertical.points.map((point) => (
                      <li className="flex gap-1.5 text-[12px] leading-5 text-[#5b6779]" key={point}>
                        <span aria-hidden="true" className="text-[#315dff]">
                          ✓
                        </span>
                        <span className="min-w-0">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ── 7. 기업·본사 트랙 연결 ───────────────────────────── */}
        <section className="border-y border-[#dbe4f7] bg-[#eef3ff] py-8">
          <Container className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[12px] font-black tracking-[0.14em] text-[#315dff]">FOR HEAD OFFICE · FRANCHISE</p>
              <p className="mt-1.5 text-[16.5px] font-black leading-6 text-[#0f1a2e]">
                프랜차이즈 본사·병원·세무·인테리어는 지점까지 필요합니다
              </p>
              <p className="mt-1 text-[13px] leading-6 text-[#4b5563]">
                본사 1곳 + 지점 100곳, 그리고 동네 사장님 월 구독까지 따로 정리했습니다.
              </p>
            </div>
            <Link
              className="flex min-h-[56px] shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#0f2a6b_0%,#315dff_100%)] px-6 py-3 text-[15.5px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.26)]"
              href="/enterprise"
            >
              기업 패키지 보기 →
            </Link>
          </Container>
        </section>

        {/* ── 8. 4단계 맞춤 진단 ───────────────────────────────── */}
        <section
          aria-labelledby="quiz-title"
          className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_100%)] py-12 sm:py-16"
          id="quiz"
        >
          <Container>
            <div className="mx-auto max-w-[46rem] text-center">
              <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">4단계 맞춤 진단</p>
              <h2
                className="mt-2 text-[1.6rem] font-black leading-[1.25] tracking-tight text-[#121a2e] sm:text-[2rem]"
                id="quiz-title"
              >
                내 사업에 딱 맞는
                <br className="sm:hidden" /> 온라인 세일즈맨 설계하기
              </h2>
              <p className="mt-3 text-[14.5px] leading-7 text-[#4b5563]">
                업종 · 고민 · 목표 · 발행량, 네 가지만 고르시면 맞춤 구성을 바로 보여 드립니다.
              </p>
            </div>
            <div className="mt-6">
              <Salesman365Quiz />
            </div>
          </Container>
        </section>

        {/* ── 9. 구성 설계 + 1분 신청서 ─────────────────────────── */}
        <section className="bg-[linear-gradient(180deg,#f7f9ff_0%,#eef3ff_100%)] py-12 sm:py-16" id="estimate">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">YOUR PLAN</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              사이트 몇 곳, 하루 몇 편이면
              <br className="sm:hidden" /> 충분한지 골라 보세요
            </h2>
            <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
              고르신 구성은 아래 1분 신청서에 그대로 담깁니다. 금액은 업종·규모에 따라 크게 달라서, 신청서를
              받은 뒤 맞춰서 한 번에 안내드립니다. 영업 전화를 반복해서 드리지 않습니다.
            </p>

            <div className="mt-6">
              <Salesman365Calculator />
            </div>

            {/* 도메인 개월 차별 안전 성장 로드맵 (금액 없이 편수·시기만) */}
            <div className="mt-4 rounded-3xl border border-[#dbe4f7] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-3 py-1 text-[11.5px] font-black text-white">
                  성장 순서
                </span>
                <h3 className="text-[1.05rem] font-black leading-6 text-[#121a2e] sm:text-[1.15rem]">
                  도메인 개월 차에 맞춘 안전 성장 로드맵
                </h3>
              </div>
              <p className="mt-2 text-[13.5px] leading-6 text-[#4b5563]">
                새 도메인은 하루아침에 전부 올리는 것보다, 검색엔진이 믿는 순서대로 올리는 편이 훨씬 빨리 잡힙니다.
                아래 네 단계가 그 순서입니다.
              </p>

              <ol className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {salesman365GrowthRoadmap.map((stageItem, index) => (
                  <li
                    className={`relative flex min-w-0 flex-col rounded-2xl border p-4 ${
                      index === 0 ? "border-[#315dff] bg-[#f4f7ff]" : "border-[#e3e8f2] bg-[#fbfcfe]"
                    }`}
                    key={stageItem.id}
                  >
                    <p className="text-[11.5px] font-black tracking-[0.06em] text-[#315dff]">{stageItem.month}</p>
                    <p className="mt-1.5 text-[16px] font-black leading-6 text-[#18243a]">하루 {stageItem.postsPerDay}편</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#5b6779]">월 {stageItem.postsPerMonth}편</p>
                    <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-bold leading-5 text-[#123a8c] ring-1 ring-[#e3e8f2]">
                      {stageItem.stage}
                    </p>
                  </li>
                ))}
              </ol>

              <p className="mt-3 rounded-2xl border border-[#ffe0c2] bg-[#fff7ef] px-4 py-3 text-[13px] font-semibold leading-6 text-[#8a5a2b]">
                {salesman365GrowthRoadmapNote}
              </p>
              <p className="mt-2 rounded-2xl border border-[#dbe4f7] bg-[#f7f9ff] px-4 py-3 text-[13px] font-semibold leading-6 text-[#123a8c]">
                도메인 1개당 서브도메인은 {salesman365SubdomainLimit.perDomain}개까지가 검색엔진 안전선입니다.
                그 {salesman365SubdomainLimit.perDomain}개 구성을 ‘20개 풀패키지’로 부르고, 처음에는 한두 곳으로
                시작해 반응을 보고 늘리시면 됩니다.
              </p>
            </div>

            {/* 방판·네트워크 전용 전산 패키지 */}
            <div className="mt-4 overflow-hidden rounded-3xl border border-[#d9c9ff] bg-[linear-gradient(140deg,#f7f0ff_0%,#ffffff_55%,#fff2f8_100%)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[linear-gradient(120deg,#7a42e8_0%,#db2777_100%)] px-3 py-1 text-[11.5px] font-black text-white">
                  추가 옵션
                </span>
                <h3 className="text-[1.05rem] font-black leading-6 text-[#2b1b6b] sm:text-[1.15rem]">
                  방판·네트워크 비즈니스 전용 전산 패키지
                </h3>
              </div>
              <p className="mt-2 text-[13.5px] leading-6 text-[#4b5563]">
                합법 등록된 방문판매·후원방판·다단계 기업(사업자)을 위한 B2B 맞춤 구축입니다. 일반 홈페이지에
                없는 전산 기능이 필요합니다.
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  { title: "추천·후원 계보도", body: "조직도·라인 배치를 한눈에" },
                  { title: "PV/BV 실적 집계", body: "기간별·라인별 실적 자동 집계" },
                  { title: "3.3% 수당 정산", body: "수당 계산·정산서 출력" },
                  { title: "마이오피스", body: "사업자별 내 실적·조직 화면" },
                ].map((item) => (
                  <li className="flex gap-2.5 rounded-2xl border border-[#e4dcfb] bg-white p-3.5" key={item.title}>
                    <span aria-hidden="true" className="mt-0.5 text-[#7a42e8]">
                      ✓
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-black leading-5 text-[#18243a]">{item.title}</span>
                      <span className="mt-0.5 block text-[12px] leading-5 text-[#6b7891]">{item.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-xl bg-white/80 px-3.5 py-2.5 text-[12px] leading-5 text-[#6b5a8a]">
                업종 특성상 요구 범위가 크게 달라집니다. 사업자등록·방문판매업 신고 여부를 확인한 뒤 법령에 맞는
                범위에서만 구축하며, 견적은 신청서를 보신 뒤 별도로 산정합니다.
              </p>
              <a
                className="mt-3 flex min-h-[60px] items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#7a42e8_0%,#db2777_100%)] px-6 py-3.5 text-[16px] font-black text-white shadow-[0_12px_28px_rgba(122,66,232,0.28)] hover:brightness-105"
                href="#apply"
              >
                전산 패키지도 신청서에 적기
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </Container>
        </section>

        {/* ── 10. 1분 신청서 ──────────────────────────────────── */}
        <section className="bg-[linear-gradient(180deg,#ffffff_0%,#f7f9ff_100%)] py-12 sm:py-16" id="apply">
          <Container>
            <div className="max-w-[46rem]">
              <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">1분 신청서</p>
              <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
                성명·연락처·업종만 있으면 됩니다
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-[#4b5563]">
                남겨 주시면 업종·규모에 맞춘 구성 초안과 준비물, 금액을 정리해 연락드립니다. 신청만으로
                결제되지 않고, 상담을 거절하셔도 다시 연락드리지 않습니다.
              </p>
            </div>

            <div className="mt-6">
              <Salesman365LeadForm />
            </div>
          </Container>
        </section>

        {/* ── 11. 진행 절차 ───────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <Container>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#059669]">PROCESS</p>
            <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              신청부터 발행까지 4단계
            </h2>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {salesman365Steps.map((step) => (
                <li
                  className="relative rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
                  key={step.no}
                >
                  <p className="text-[11.5px] font-black tracking-[0.14em] text-[#315dff]">{step.no}</p>
                  <p className="mt-1.5 text-[15px] font-black leading-6 text-[#18243a]">{step.title}</p>
                  <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">{step.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-2xl border border-[#cfe7d5] bg-[#f2fbf4] px-4 py-3 text-[13.5px] font-semibold leading-6 text-[#166534]">
              {salesman365DomainNote}
            </p>
          </Container>
        </section>

        {/* ── 12. FAQ ─────────────────────────────────────────── */}
        <section className="bg-[#fbfcff] py-12 sm:py-16">
          <Container>
            <h2 className="text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2rem]">
              자주 묻는 질문
            </h2>
            <div className="mt-5 grid gap-2.5">
              {salesman365Faq.map((item) => (
                <details
                  className="group rounded-2xl border border-[#e3e8f2] bg-white px-4 py-3.5 open:bg-[#f8faff]"
                  key={item.q}
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[14.5px] font-black leading-6 text-[#18243a]">
                    <span className="min-w-0">{item.q}</span>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#315dff] group-open:hidden">
                      +
                    </span>
                    <span aria-hidden="true" className="mt-0.5 hidden shrink-0 text-[#315dff] group-open:inline">
                      −
                    </span>
                  </summary>
                  <p className="mt-2 text-[13.5px] leading-6 text-[#4b5563]">{item.a}</p>
                </details>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <a
                className="flex min-h-[60px] items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-6 py-3.5 text-[16px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.28)]"
                href="#apply"
              >
                1분 신청서 쓰기
              </a>
              <Link
                className="flex min-h-[60px] items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-6 py-3.5 text-[15.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
                href="/store"
              >
                관련 상품 보기
              </Link>
            </div>
          </Container>
        </section>
      </Salesman365Provider>

      {/* ── 사업자 정보 · 고지 ───────────────────────────────── */}
      <section className="border-t border-[#eef1f7] bg-[#fbfcff] py-8">
        <Container>
          <p className="text-[12px] font-black text-[#18243a]">사업자 정보</p>
          <dl className="mt-2 grid gap-1 text-[12px] leading-5 text-[#6b7891] sm:grid-cols-2">
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">상호</dt>
              <dd>{company.legalName}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">대표</dt>
              <dd>{company.representative}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">사업자등록번호</dt>
              <dd>{company.businessNumber}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">통신판매업 신고</dt>
              <dd>{company.mailOrderNumber}</dd>
            </div>
            <div className="flex gap-1.5 sm:col-span-2">
              <dt className="font-bold text-[#4b5563]">사업장 주소</dt>
              <dd className="min-w-0">{company.address}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">이메일</dt>
              <dd>
                <a className="underline underline-offset-2" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">전화</dt>
              <dd>{company.phone}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[11.5px] leading-5 text-[#8290a8]">
            검색 노출과 매출은 시장·경쟁·콘텐츠 양에 따라 달라지며, 특정 순위나 수익을 보장하지 않습니다.
            광고성 정보는 동의한 분에게만 보냅니다. 비용은 상담에서 확정되며 VAT 포함으로 안내합니다.
          </p>
        </Container>
      </section>
    </div>
  );
}
