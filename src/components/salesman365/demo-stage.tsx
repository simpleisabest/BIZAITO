"use client";

import { useEffect, useState } from "react";

/**
 * 온라인 세일즈맨 365 — 직접 시연(체험) 무대. 2026-12-12 대표님 확정.
 *
 * 통화에서 확정한 요구: "방문자가 홈페이지에서 직접 시연해 보면서 '와, 좋다'를 느끼게."
 *   업종을 고르면 그 업종 손님의 실제 문의 → AI 응대 → 신청서 → 전자서명까지
 *   한 화면에서 저절로 흘러가고, 방문자는 버튼 몇 번으로 끝까지 본다.
 *
 * 원칙
 * - 가짜 후기·가짜 수치를 쓰지 않는다. 업종별 예시 문의와 응대 문장만 보여 준다.
 * - 실제 고객 정보는 받지 않는다(연출용 화면이며 입력칸은 비활성).
 * - 의료·법률 업종 예시는 예약·상담 접수까지만 말하고 효능·결과를 약속하지 않는다.
 */

type DemoIndustry = {
  id: string;
  label: string;
  /** 손님이 실제로 남기는 질문 */
  customer: string;
  /** 24시간 자동 응대 문장 */
  reply: string;
  /** 자동으로 도착하는 신청서 이름 */
  form: string;
  /** 전자서명 뒤 남는 결과 한 줄 */
  outcome: string;
};

const industries: readonly DemoIndustry[] = [
  {
    id: "interior",
    label: "인테리어·리모델링",
    customer: "24평 아파트 전체 리모델링 견적이 궁금합니다.",
    reply: "김민수님, 신청서에 적어 두신 24평 기준으로 예상 견적과 공정표를 정리해 드릴게요. 방문 상담 날짜만 골라 주세요.",
    form: "방문 상담 신청서",
    outcome: "상담 1건 확정",
  },
  {
    id: "cafe",
    label: "카페·음식점",
    customer: "내일 저녁 7시에 4명 예약되나요? 창가 자리요.",
    reply: "네, 내일 저녁 7시 창가 4인석 예약 가능합니다. 성함과 연락처만 남겨 주시면 바로 잡아 드릴게요.",
    form: "예약 신청서",
    outcome: "예약 1건 확정",
  },
  {
    id: "beauty",
    label: "미용실",
    customer: "토요일 오전에 펌 가능할까요?",
    reply: "토요일 오전 10시와 11시 30분, 두 자리가 남아 있습니다. 원하시는 시간과 성함·연락처를 남겨 주세요.",
    form: "시술 예약서",
    outcome: "예약 1건 확정",
  },
  {
    id: "academy",
    label: "학원·교육",
    customer: "중2 수학반 시간표랑 수강료가 궁금해요.",
    reply: "중2 수학은 화·목 오후 7시, 토 오전 10시 30분에 있습니다. 무료 진단 테스트를 먼저 봐 드릴까요?",
    form: "무료 진단 신청서",
    outcome: "상담 1건 확정",
  },
  {
    id: "estate",
    label: "부동산",
    customer: "이 매물 아직 있나요? 대출도 되는지 궁금합니다.",
    reply: "네, 아직 있습니다. 조건에 따라 대출 한도가 달라서 가능 금액을 먼저 계산해 드릴게요. 연락처를 남겨 주세요.",
    form: "매물 상담 신청서",
    outcome: "방문 상담 1건 확정",
  },
  {
    id: "clinic",
    label: "병원·한의원",
    customer: "오늘 저녁 진료 가능할까요?",
    reply: "오늘 저녁 6시 30분과 7시 10분 예약이 비어 있습니다. 성함과 연락처를 남겨 주시면 접수해 드리겠습니다.",
    form: "진료 예약 신청서",
    outcome: "예약 1건 접수",
  },
  {
    id: "rental",
    label: "렌탈·통신",
    customer: "정수기 렌탈 월 요금이 어떻게 되나요?",
    reply: "24개월 기준 월 2만 원대부터 있습니다. 설치 가능 지역과 원하시는 모델을 남겨 주시면 정확한 금액으로 안내드릴게요.",
    form: "설치 상담 신청서",
    outcome: "설치 상담 1건 확정",
  },
  {
    id: "cleaning",
    label: "청소·에어컨",
    customer: "24평 아파트 에어컨 청소 얼마인가요?",
    reply: "24평 벽걸이 1대 기준 견적을 바로 계산해 드립니다. 희망 날짜와 주소를 남겨 주세요.",
    form: "견적·방문 신청서",
    outcome: "방문 1건 확정",
  },
] as const;

/** 각 장면이 나타나는 시각(ms). 마지막 장면까지 약 6초. */
const stageDelays = [0, 900, 2000, 3300, 4500, 5700] as const;

const flowSteps = [
  { no: "1", title: "손님 문의", note: "새벽에도, 일요일에도" },
  { no: "2", title: "지니가 바로 답합니다", note: "적어 둔 업종·정보는 다시 묻지 않습니다" },
  { no: "3", title: "신청서 도착", note: "성명·전화번호·이메일만" },
  { no: "4", title: "전자서명", note: "본인 확인까지 한 번에" },
] as const;

function clampStage(value: number) {
  return Math.max(0, Math.min(stageDelays.length - 1, value));
}

function DemoPlayer({
  industry,
  onReplay,
}: {
  industry: DemoIndustry;
  onReplay: () => void;
}) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = stageDelays.map((delay, index) =>
      window.setTimeout(() => setStage(clampStage(index)), delay),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const activeStep = stage >= 5 ? 4 : stage >= 3 ? 3 : stage >= 2 ? 2 : stage >= 1 ? 2 : 1;
  const finished = stage >= 5;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12">
      {/* 연출용 휴대폰 화면 */}
      <div className="mx-auto w-full max-w-[400px] lg:max-w-[420px]">
        <div className="rounded-[2.4rem] border border-[#E5E8EB] bg-white p-2.5 shadow-[0_28px_70px_rgba(25,31,40,0.14)]">
          <div className="overflow-hidden rounded-[1.9rem] bg-[#F7F8FA]">
            {/* 화면 상단 */}
            <div className="flex items-center gap-3 bg-white px-4 py-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E8F3FF] text-[12px] font-bold text-[#1B64DA]">
                지니
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-[#191F28]">
                  지니 · {industry.label}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#8B95A1]">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#0FB37A]" />
                  24시간 응대 중
                </p>
              </div>
            </div>

            {/* 대화 */}
            <div
              aria-live="polite"
              className="flex min-h-[330px] flex-col gap-2.5 px-3.5 pb-4 pt-4 sm:min-h-[360px]"
            >
              <p className="mx-auto rounded-full bg-white/70 px-3 py-1 text-[11.5px] font-medium text-[#8B95A1]">
                신청서에 적어 두신 정보를 그대로 불러왔습니다
              </p>

              {stage >= 1 ? (
                <p className="max-w-[86%] self-start rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[14px] font-medium leading-[1.6] text-[#191F28] shadow-[0_2px_8px_rgba(25,31,40,0.05)]">
                  {industry.customer}
                </p>
              ) : (
                <p className="max-w-[86%] self-start rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[14px] leading-[1.6] text-[#B0B8C1]">
                  문의를 남기는 중…
                </p>
              )}

              {stage === 1 ? (
                <p className="flex w-14 items-center justify-center gap-1 self-end rounded-2xl rounded-tr-md bg-[#3182F6] px-3 py-3">
                  <span className="size-1.5 animate-pulse rounded-full bg-white/90" />
                  <span className="size-1.5 animate-pulse rounded-full bg-white/60 [animation-delay:150ms]" />
                  <span className="size-1.5 animate-pulse rounded-full bg-white/40 [animation-delay:300ms]" />
                </p>
              ) : null}

              {stage >= 2 ? (
                <p className="max-w-[88%] self-end rounded-2xl rounded-tr-md bg-[#3182F6] px-3.5 py-2.5 text-[14px] font-medium leading-[1.65] text-white">
                  {industry.reply}
                </p>
              ) : null}

              {stage >= 3 ? (
                <div className="mt-1 rounded-2xl border border-[#E5E8EB] bg-white p-3.5">
                  <p className="text-[11.5px] font-semibold text-[#8B95A1]">자동 발송</p>
                  <p className="mt-1 text-[14px] font-bold text-[#191F28]">{industry.form}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["성명", "전화번호", "이메일"].map((field) => (
                      <span
                        className="rounded-lg bg-[#F2F4F6] px-2 py-1 text-[11.5px] font-medium text-[#4E5968]"
                        key={field}
                      >
                        {field}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] font-medium text-[#0FB37A]">손님이 그 자리에서 작성 완료</p>
                </div>
              ) : null}

              {stage >= 4 ? (
                <div className="rounded-2xl border border-[#D6EDE3] bg-[#F1FBF6] p-3.5">
                  <p className="flex items-center gap-1.5 text-[13px] font-bold text-[#0B8A5F]">
                    <span aria-hidden="true">✓</span> 전자서명 완료
                  </p>
                  <p className="mt-1 text-[12px] leading-[1.6] text-[#3F6B5A]">
                    본인확인 절차를 거쳐 서명이 끝났습니다. 계약서는 손님 메일로 자동 발송됩니다.
                  </p>
                </div>
              ) : null}

              {finished ? (
                <p className="mt-auto pt-2 text-center text-[12px] font-medium text-[#8B95A1]">
                  {industry.outcome} · 사장님은 잠든 사이에 끝났습니다
                </p>
              ) : null}
            </div>

            {/* 입력줄(연출) */}
            <div className="flex items-center gap-2 border-t border-[#E5E8EB] bg-white px-3.5 py-3">
              <span className="flex-1 rounded-full bg-[#F2F4F6] px-3.5 py-2.5 text-[13px] font-medium text-[#B0B8C1]">
                메시지를 입력하세요
              </span>
              <span className="grid size-9 place-items-center rounded-full bg-[#E8F3FF] text-[13px] font-bold text-[#3182F6]">
                ↑
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            className="rounded-full border border-[#E5E8EB] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#4E5968] transition hover:bg-[#F2F4F6]"
            onClick={onReplay}
            type="button"
          >
            {finished ? "처음부터 다시 보기" : "바로 다시 보기"}
          </button>
          <span className="text-[12.5px] font-medium text-[#8B95A1]">연출 화면 · 실제 고객 정보 없음</span>
        </div>
      </div>

      {/* 단계 설명 */}
      <ol className="grid gap-3">
        {flowSteps.map((step, index) => {
          const isActive = activeStep === index + 1;
          return (
            <li
              className={`flex items-start gap-3.5 rounded-2xl px-4 py-3.5 transition-colors duration-300 ${
                isActive ? "bg-[#E8F3FF]" : "bg-transparent"
              }`}
              key={step.no}
            >
              <span
                aria-hidden="true"
                className={`grid size-7 shrink-0 place-items-center rounded-full text-[12.5px] font-bold transition-colors ${
                  isActive ? "bg-[#3182F6] text-white" : "bg-[#F2F4F6] text-[#8B95A1]"
                }`}
              >
                {step.no}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[17px] font-bold leading-[1.5] ${
                    isActive ? "text-[#1B64DA]" : "text-[#191F28]"
                  }`}
                >
                  {step.title}
                </span>
                <span className="mt-0.5 block text-[14.5px] leading-[1.6] text-[#6B7684]">{step.note}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function Salesman365DemoStage() {
  const [industryId, setIndustryId] = useState<DemoIndustry["id"]>("cafe");
  const [runId, setRunId] = useState(0);
  const industry = industries.find((item) => item.id === industryId) ?? industries[0];

  return (
    <div>
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        role="tablist"
        aria-label="업종 선택"
      >
        {industries.map((item) => {
          const selected = item.id === industryId;
          return (
            <button
              aria-selected={selected}
              className={`shrink-0 rounded-full px-4 py-2.5 text-[14.5px] font-semibold transition ${
                selected
                  ? "bg-[#191F28] text-white"
                  : "border border-[#E5E8EB] bg-white text-[#4E5968] hover:bg-[#F2F4F6]"
              }`}
              key={item.id}
              onClick={() => {
                setIndustryId(item.id);
                setRunId((value) => value + 1);
              }}
              role="tab"
              type="button"
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-7">
        <DemoPlayer
          industry={industry}
          key={`${industry.id}-${runId}`}
          onReplay={() => setRunId((value) => value + 1)}
        />
      </div>
    </div>
  );
}
