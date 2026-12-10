"use client";

import { useMemo, useState } from "react";

import {
  findSalesman365BlogPlan,
  findSalesman365BuildPlan,
  findSalesman365ShortsPlan,
  salesman365Won,
} from "@/config/salesman365";

import { ShareQrTrigger } from "@/components/share/qr-panel";

import { useSalesman365Funnel } from "./funnel-state";

/**
 * 온라인 세일즈맨 365 — 4단계 인터랙티브 퀴즈 퍼널 (2026-12-10 대표님 지시)
 *
 * 한 화면에 한 질문만 두고 탭으로 넘긴다. 마지막에 업종·고민·목표·발행량을 근거로
 * 구축 단계·블로그 단계·숏폼 조합을 추천하고, 그대로 견적 계산기·신청서에 넘긴다.
 * - 수익 보장 문구는 쓰지 않는다("광고 수익은 방문 수·정책에 따라 달라집니다").
 * - 선택지·CTA는 모바일에서 가로 꽉 찬 풀폭, 최소 높이 60px 이상, 16~18px 글씨.
 */

type Option = {
  id: string;
  label: string;
  hint: string;
  icon: string;
};

type Step = {
  no: string;
  question: string;
  helper: string;
  options: readonly Option[];
};

const steps: readonly Step[] = [
  {
    no: "01",
    question: "지금 어떤 상태이신가요?",
    helper: "업종을 고르시면 그 업종에 맞는 화면·글 주제로 세팅합니다.",
    options: [
      { id: "network", label: "네트워크·리셀러", hint: "제품 안내와 가입 DB", icon: "🤝" },
      { id: "travel", label: "여행·크루즈", hint: "상품별 상담 연결", icon: "✈️" },
      { id: "beauty", label: "뷰티·웰니스", hint: "진단 퍼널·재구매", icon: "✨" },
      { id: "service", label: "청소·에어컨·설치", hint: "동네 검색·예약", icon: "🧰" },
      { id: "edu", label: "교육·강의", hint: "과정 소개·체험 신청", icon: "🎓" },
      { id: "franchise", label: "프랜차이즈·지점", hint: "본사 + 지점 구조", icon: "🏬" },
      { id: "shop", label: "쇼핑몰·자사몰", hint: "상품·후기·재구매", icon: "🛍️" },
      { id: "prep", label: "아직 준비 중", hint: "아이디어만 있는 상태", icon: "🌱" },
    ],
  },
  {
    no: "02",
    question: "가장 힘든 점은 무엇인가요?",
    helper: "고르신 고민에 맞춰 자동화 범위를 조정합니다.",
    options: [
      { id: "time", label: "글 쓸 시간이 없어요", hint: "매일 발행을 대신 돌립니다", icon: "⏰" },
      { id: "writing", label: "글쓰기가 어려워요", hint: "주제·문장을 시스템이 씁니다", icon: "✍️" },
      { id: "sales", label: "문의·영업이 없어요", hint: "검색 유입과 DB 폼을 붙입니다", icon: "📞" },
      { id: "site", label: "홈페이지가 낡았어요", hint: "새 사이트로 다시 깝니다", icon: "🏚️" },
    ],
  },
  {
    no: "03",
    question: "무엇을 이루고 싶으신가요?",
    helper: "목표에 따라 사이트 수와 언어 범위를 정합니다.",
    options: [
      { id: "adsense", label: "무인 애드센스 수익", hint: "정보·도구 사이트 여러 개", icon: "📈" },
      { id: "global", label: "내 사업 글로벌 홍보", hint: "30개 언어로 검색 노출", icon: "🌍" },
      { id: "db", label: "문의·DB 자동 수집", hint: "폼·문자·상담 동선", icon: "🗂️" },
      { id: "brand", label: "브랜드 사이트 완성", hint: "내 이름의 깔끔한 사이트", icon: "🏷️" },
    ],
  },
  {
    no: "04",
    question: "하루에 글 몇 편이 필요하신가요?",
    helper: "나중에 견적 계산기에서 언제든 바꿀 수 있습니다.",
    options: [
      { id: "d1", label: "하루 1편", hint: "월 30편 · 가볍게 시작", icon: "1" },
      { id: "d3", label: "하루 3편", hint: "월 90편 · 가장 많이 선택", icon: "3" },
      { id: "d5", label: "하루 5편", hint: "월 150편 · 여러 업종 동시", icon: "5" },
      { id: "d10", label: "하루 10편", hint: "월 300편 · 풀가동", icon: "10" },
    ],
  },
];

const blogByAnswer: Record<string, string> = {
  d1: "blog-30",
  d3: "blog-90",
  d5: "blog-150",
  d10: "blog-300",
};

/** 구축 단계 순위 — 목표·업종 중 더 큰 쪽을 쓴다. */
const buildRank = ["build-1", "build-3", "build-6", "build-10", "build-20"];
const rankOf = (id: string) => Math.max(0, buildRank.indexOf(id));
const maxBuild = (a: string, b: string) => (rankOf(a) >= rankOf(b) ? a : b);

export function Salesman365Quiz() {
  const { setBuildId, setBlogId, setShortsId } = useSalesman365Funnel();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [done, setDone] = useState(false);

  const recommendation = useMemo(() => {
    const industry = answers[0] ?? "prep";
    const pain = answers[1] ?? "time";
    const goal = answers[2] ?? "global";
    const volume = answers[3] ?? "d3";

    let buildId = "build-3";

    if (industry === "franchise") {
      buildId = "build-10";
    } else if (goal === "adsense") {
      buildId = "build-10";
    } else if (goal === "brand") {
      buildId = "build-1";
    } else {
      buildId = "build-3";
    }
    if (pain === "site") buildId = maxBuild(buildId, "build-3");

    const buildReason =
      buildId === "build-10"
        ? industry === "franchise"
          ? "프랜차이즈·지점은 본사와 지점 사이트를 나눠야 해서 10개 구성을 권합니다."
          : "무인 수익형은 주제별 사이트를 여러 개 두는 편이 유리해 10개 구성을 권합니다."
        : buildId === "build-1"
          ? "브랜드 사이트 하나를 제대로 만드는 1개 구성부터 시작하시면 됩니다."
          : "업종별 랜딩과 블로그를 나눠 운영하는 3개 구성을 권합니다.";
    const reasons: string[] = [buildReason];

    const blogId = blogByAnswer[volume] ?? "blog-90";
    if (pain === "time" || pain === "writing") {
      reasons.push("글 쓸 시간·글쓰기 부담이 크시니 매일 발행을 시스템이 대신하도록 잡았습니다.");
    } else if (pain === "sales") {
      reasons.push("문의가 없으신 편이라 검색 유입과 신청 폼을 먼저 붙이는 구성으로 잡았습니다.");
    }

    const shortsId = pain === "sales" || goal === "global" || goal === "adsense" ? "shorts-20" : "shorts-0";
    if (shortsId !== "shorts-0") {
      reasons.push("검색만으로 부족한 노출은 숏폼 월 20편으로 보완합니다.");
    }

    return { buildId, blogId, shortsId, reasons };
  }, [answers]);

  const build = findSalesman365BuildPlan(recommendation.buildId);
  const blog = findSalesman365BlogPlan(recommendation.blogId);
  const shorts = findSalesman365ShortsPlan(recommendation.shortsId);

  function choose(optionId: string) {
    const next = { ...answers, [stepIndex]: optionId };
    setAnswers(next);
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
      return;
    }
    setDone(true);
  }

  function applyToForm() {
    setBuildId(recommendation.buildId);
    setBlogId(recommendation.blogId);
    setShortsId(recommendation.shortsId);
    window.setTimeout(() => {
      document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  function restart() {
    setAnswers({});
    setStepIndex(0);
    setDone(false);
  }

  const step = steps[stepIndex];
  const progress = done ? 100 : Math.round((stepIndex / steps.length) * 100);

  return (
    <div className="mx-auto w-full max-w-[620px]">
      <div className="overflow-hidden rounded-[26px] border border-[#e3e8f2] bg-white shadow-[0_18px_50px_rgba(15,27,62,0.10)]">
        {/* 진행 바 */}
        <div className="h-1.5 w-full bg-[#eef2fa]">
          <div
            className="h-1.5 rounded-r-full bg-[linear-gradient(90deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-5 sm:p-7">
          {!done ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">
                  STEP {step.no} / 04
                </p>
                <div className="flex gap-1" aria-hidden="true">
                  {steps.map((item, index) => (
                    <span
                      className={`h-1.5 w-6 rounded-full ${index <= stepIndex ? "bg-[#7a42e8]" : "bg-[#e3e8f2]"}`}
                      key={item.no}
                    />
                  ))}
                </div>
              </div>

              <h3 className="mt-2 text-[1.25rem] font-black leading-8 tracking-tight text-[#121a2e] sm:text-[1.4rem]">
                {step.question}
              </h3>
              <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">{step.helper}</p>

              <div className="mt-4 grid gap-2.5" key={stepIndex}>
                {step.options.map((option) => {
                  const selected = answers[stepIndex] === option.id;
                  return (
                    <button
                      className={`flex min-h-[64px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition active:scale-[0.99] ${
                        selected
                          ? "border-[#315dff] bg-[linear-gradient(120deg,#eef3ff_0%,#f7f0ff_100%)] shadow-[0_10px_24px_rgba(49,93,255,0.14)]"
                          : "border-[#e3e8f2] bg-white hover:border-[#b9c8ef] hover:bg-[#f8faff]"
                      }`}
                      key={option.id}
                      onClick={() => choose(option.id)}
                      type="button"
                    >
                      <span
                        aria-hidden="true"
                        className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f1f5f9] text-[17px]"
                      >
                        {option.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16.5px] font-black leading-6 text-[#18243a]">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-5 text-[#7b879b]">{option.hint}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`shrink-0 text-[18px] font-black ${selected ? "text-[#315dff]" : "text-[#c3ccdd]"}`}
                      >
                        →
                      </span>
                    </button>
                  );
                })}
              </div>

              {stepIndex > 0 ? (
                <button
                  className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#d5dce7] bg-white px-4 py-3 text-[15px] font-bold text-[#4b5563] hover:bg-[#f7f9fc]"
                  onClick={() => setStepIndex(stepIndex - 1)}
                  type="button"
                >
                  ← 이전 질문
                </button>
              ) : null}
            </>
          ) : (
            <div>
              <p className="text-[12px] font-black tracking-[0.16em] text-[#15803d]">추천 구성 완성</p>
              <h3 className="mt-2 text-[1.35rem] font-black leading-8 tracking-tight text-[#121a2e] sm:text-[1.5rem]">
                사장님께 맞는 구성은
                <br />
                <span className="bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] bg-clip-text text-transparent">
                  {build.label} + {blog.label}
                </span>
                입니다
              </h3>

              <dl className="mt-4 grid gap-2">
                {[
                  { label: "구축", value: build.label },
                  { label: "자동 블로그", value: `${blog.label} · 월 ${blog.postsPerMonth}편` },
                  { label: "숏폼", value: shorts.priceKrw === 0 ? "없음" : shorts.label },
                ].map((row) => (
                  <div
                    className="flex items-center justify-between gap-2 rounded-2xl bg-[#f7f9ff] px-4 py-3"
                    key={row.label}
                  >
                    <dt className="text-[13.5px] font-bold text-[#5b6779]">{row.label}</dt>
                    <dd className="text-[15px] font-black text-[#18243a]">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3 grid gap-2 rounded-2xl bg-[linear-gradient(120deg,#0d1b3e_0%,#1b2a6b_55%,#4c1d95_100%)] p-4 text-white">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] text-white/75">초기 구축비 (VAT 포함)</span>
                  <span className="text-[20px] font-black">{salesman365Won(build.priceKrw)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] text-white/75">월 구독료 (VAT 포함)</span>
                  <span className="text-[20px] font-black">{salesman365Won(blog.priceKrw + shorts.priceKrw)}</span>
                </div>
              </div>

              <ul className="mt-3 grid gap-2">
                {recommendation.reasons.map((reason) => (
                  <li className="flex gap-2 text-[13.5px] leading-6 text-[#4b5563]" key={reason}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#15803d]">
                      ✓
                    </span>
                    <span className="min-w-0">{reason}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 rounded-xl bg-[#fff7ef] px-3.5 py-2.5 text-[12px] leading-5 text-[#8a5a2b]">
                광고 수익은 방문 수·광고 정책에 따라 달라지며, 특정 수익을 보장하지 않습니다.
              </p>

              <div className="mt-4 grid gap-2.5">
                <button
                  className="flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.3)] hover:brightness-105"
                  onClick={applyToForm}
                  type="button"
                >
                  이 구성으로 무료 상담 신청
                  <span aria-hidden="true">↓</span>
                </button>
                <a
                  className="flex min-h-[60px] w-full items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-6 py-3.5 text-[16px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
                  href="#estimate"
                >
                  견적 계산기에서 직접 조정
                </a>
                <ShareQrTrigger label="QR 코드로 휴대폰에서 열기" />
                <button
                  className="flex min-h-[52px] w-full items-center justify-center rounded-2xl px-4 py-3 text-[14.5px] font-bold text-[#7b879b] hover:text-[#123a8c]"
                  onClick={restart}
                  type="button"
                >
                  다시 고르기
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {!done ? (
        <p className="mt-3 text-center text-[12px] leading-5 text-[#8290a8]">
          네 번만 고르시면 맞춤 구성을 바로 보여 드립니다. 결제는 없습니다.
        </p>
      ) : null}
    </div>
  );
}
