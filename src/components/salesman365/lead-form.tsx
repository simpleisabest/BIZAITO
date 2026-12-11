"use client";

import { useRef, useState } from "react";

import {
  salesman365BlogPlans,
  salesman365BuildPlans,
  salesman365Industries,
  salesman365Payment,
  salesman365ShortsPlans,
} from "@/config/salesman365";

import { ShareQrTrigger } from "@/components/share/qr-panel";

import { useSalesman365Funnel } from "./funnel-state";

/**
 * 온라인 세일즈맨 365 — 1분 신청서 (2026-12-12 대표님 확정).
 *
 * 《마케팅 설계자》 어플리케이션 퍼널의 마지막 단계.
 * - 고객이 직접 입력하는 칸은 성명·전화번호·이메일 세 가지(+ 개인정보 동의)가 기본이다.
 * - 공개 화면에는 구축비 가격표를 두지 않고, 접수 뒤 업종·규모를 보고 개별 안내한다.
 * - 접수는 다른 B2B 화면과 같은 `/api/leads`(D1 `salesman365_leads`, `source = salesman365`)로 보낸다.
 * - 개인정보 동의는 필수, 광고성 정보 수신 동의는 선택이다. IP는 저장하지 않는다.
 * - 저장에 실패하면 성공한 척하지 않는다(신청이 사라지는 것이 가장 나쁘다).
 * - 접수 완료 화면에서 곧바로 전자서명(law.neostools.com/sign/) 단계로 이어진다.
 *
 * 디자인: 순백 카드 · 연회색 입력칸(#F2F4F6) · 블루 포인트(#3182F6) 하나. 본문 17px 이상.
 */

type Status = "idle" | "submitting" | "done";

type SubmittedLead = {
  id: string;
  name: string;
  email: string;
};

/** 전자서명 페이지 — 계약 단계(2026-12-12 대표님 확정). */
const eSignUrl = "https://law.neostools.com/sign/";

/** 2차 통화 확정: 밤 시간대 전화 불편을 막기 위해 신청서에서 직접 고른다. */
const callWindows = [
  { id: "morning", label: "오전", note: "9시~12시" },
  { id: "afternoon", label: "오후", note: "1시~6시" },
  { id: "text", label: "문자 안내만", note: "전화 없이 문자로" },
] as const;

type CallWindowId = (typeof callWindows)[number]["id"];

const inputClass =
  "w-full rounded-2xl border border-transparent bg-[#F2F4F6] px-4 py-3.5 text-[17px] font-medium text-[#191F28] outline-none transition placeholder:text-[#B0B8C1] focus:border-[#3182F6] focus:bg-white focus:ring-4 focus:ring-[#3182F6]/12";
const labelClass = "text-[15px] font-semibold text-[#4E5968]";

export function Salesman365LeadForm() {
  const { buildId, blogId, setBuildId, setBlogId, setShortsId, build, blog, shorts, summaryText } =
    useSalesman365Funnel();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState<string>(salesman365Industries[0]);
  const [callWindow, setCallWindow] = useState<CallWindowId>("morning");
  const [wantsDirectCall, setWantsDirectCall] = useState(false);
  const [memo, setMemo] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [lead, setLead] = useState<SubmittedLead | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  /**
   * 신청 시점의 브라우저 언어를 한 번만 읽는다(30개 언어 확장 대비).
   * effect에서 setState하면 렌더가 한 번 더 돌아, 제출할 때 계산한다.
   */
  function browserLocale(): string {
    if (typeof navigator === "undefined") return "ko";
    const language = (navigator.languages?.[0] ?? navigator.language ?? "ko").toLowerCase();
    return language.split("-")[0];
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    if (!name.trim()) {
      setError("성명을 입력해 주세요.");
      return;
    }
    if (phone.replace(/[^0-9]/g, "").length < 9) {
      setError("전화번호를 확인해 주세요. 예: 010-0000-0000");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      setError("이메일 주소를 확인해 주세요.");
      return;
    }
    if (!privacy) {
      setError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }

    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          industry,
          inquiryType: "온라인 세일즈맨 365 1분 신청",
          source: "salesman365",
          locale: browserLocale(),
          marketingConsent: marketing,
          privacyConsent: privacy,
          referrer: document.referrer || undefined,
          details: {
            희망모델: build.label,
            발행량: `${blog.label} · 월 ${blog.postsPerMonth}편`,
            숏폼: shorts.priceKrw === 0 ? "숏폼 없음" : `${shorts.label} · 월 ${shorts.clipsPerMonth}편`,
            구성: summaryText,
            통화가능시간: callWindows.find((item) => item.id === callWindow)?.label ?? "오전",
            대표님통화희망: wantsDirectCall ? "희망함" : "희망하지 않음",
            요청: memo.trim() || "없음",
          },
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        lead?: SubmittedLead;
      } | null;
      if (!response.ok || !payload?.ok || !payload.lead) {
        setError(payload?.message ?? "신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        setStatus("idle");
        return;
      }
      setLead(payload.lead);
      setStatus("done");
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setError("네트워크가 끊겼습니다. 잠시 후 다시 시도해 주세요.");
      setStatus("idle");
    }
  }

  if (status === "done" && lead) {
    return (
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_rgba(25,31,40,0.08)]">
        <div className="px-5 pt-8 text-center sm:px-8">
          <p
            aria-hidden="true"
            className="mx-auto grid size-16 place-items-center rounded-full bg-[#E8F3FF] text-[26px] font-bold text-[#3182F6]"
          >
            ✓
          </p>
          <h3 className="mt-4 text-[1.6rem] font-bold tracking-[-0.02em] text-[#191F28]">
            신청이 접수되었습니다
          </h3>
          <p className="mt-2 text-[16.5px] leading-[1.7] text-[#4E5968]">
            {lead.name}님, {callWindow === "text"
              ? `문자로만 안내드립니다. 남겨 주신 ${salesman365Payment.emailKo} 또는 휴대폰으로 안내 문자가 갑니다.`
              : `고르신 ${callWindows.find((item) => item.id === callWindow)?.label} 시간대에 ${salesman365Payment.phone} 또는 남겨 주신 번호로 전화드립니다. 그 외 시간은 문자로 안내드립니다.`}
          </p>
          <p className="mt-3 inline-flex rounded-full bg-[#F2F4F6] px-3.5 py-1.5 text-[13px] font-semibold tracking-[0.04em] text-[#4E5968]">
            접수번호 {lead.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        <div className="grid gap-4 p-5 sm:p-7">
          {/* 접수 뒤 바로 이어지는 단계 — 전자서명 */}
          <div className="rounded-2xl border border-[#E8F3FF] bg-[#F7FBFF] p-5">
            <p className="text-[13.5px] font-bold text-[#3182F6]">다음 단계</p>
            <p className="mt-1.5 text-[19px] font-bold leading-[1.45] text-[#191F28]">
              전자서명하면 2주 무료 체험이 시작됩니다
            </p>
            <p className="mt-2 text-[15.5px] leading-[1.7] text-[#4E5968]">
              휴대폰 본인확인을 거쳐 그 자리에서 서명하시면 됩니다. 종이 계약서는 없습니다. 지금 하지
              않으셔도 되고, 안내 문자로 같은 주소를 다시 보내 드립니다.
            </p>
            <a
              className="mt-4 flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-[#3182F6] px-5 py-3.5 text-[16.5px] font-bold text-white shadow-[0_10px_22px_rgba(49,130,246,0.26)] transition hover:bg-[#1B64DA]"
              href={eSignUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              전자서명 하고 2주 무료 시작
            </a>
            <p className="mt-2.5 text-[12.5px] leading-[1.6] text-[#8B95A1]">
              본인확인이 되지 않으면 서명이 완료되지 않습니다. 서명 전에 계약 내용을 꼭 확인해 주세요.
            </p>
          </div>

          <ol className="grid gap-2 rounded-2xl bg-[#F2F4F6] p-4 text-[15px] leading-[1.7] text-[#4E5968]">
            <li>1. 남겨 주신 업종을 보고 2주 무료 체험 구성을 바로 정리합니다.</li>
            <li>2. 고르신 시간대(오전·오후)에만 전화드리고, 그 외 시간은 문자로 안내드립니다.</li>
            <li>3. 2주 뒤에 계속하실지 정하시면 됩니다. 그만하셔도 후해야 없습니다.</li>
          </ol>

          <div className="rounded-2xl bg-[#F2F4F6] p-4">
            <p className="text-[14px] font-bold text-[#4E5968]">문자·카톡으로 바로 문의</p>
            <p className="mt-2 text-[15.5px] leading-[1.7] text-[#4E5968]">
              <a
                className="font-bold text-[#1B64DA] underline underline-offset-4"
                href={`sms:${salesman365Payment.phone}`}
              >
                {salesman365Payment.phone}
              </a>
              {" "}로 문자 주시거나, 카카오톡 채널 ‘비자이토’에 남겨 주세요. 접수번호를 함께 보내 주시면 더
              빠릅니다.
            </p>
            <p className="mt-2 text-[15px] leading-[1.7] text-[#4E5968]">
              이메일:{" "}
              <a
                className="font-semibold text-[#1B64DA] underline underline-offset-4"
                href={`mailto:${salesman365Payment.emailKo}`}
              >
                {salesman365Payment.emailKo}
              </a>
              {" "}(한국어) ·{" "}
              <a
                className="font-semibold text-[#1B64DA] underline underline-offset-4"
                href={`mailto:${salesman365Payment.emailEn}`}
              >
                {salesman365Payment.emailEn}
              </a>
              {" "}(외국어)
            </p>
            <a
              className="mt-3 flex min-h-[52px] items-center justify-center rounded-2xl bg-[#FEE500] px-4 py-3 text-[15.5px] font-bold text-[#3C1E1E]"
              href="https://pf.kakao.com/_TxhpeX"
              rel="noopener noreferrer"
              target="_blank"
            >
              카카오톡 채널 열기
            </a>
          </div>

          <ShareQrTrigger
            className="flex min-h-[56px] w-full items-center justify-center rounded-2xl border border-[#E5E8EB] bg-white px-5 py-3 text-[15.5px] font-semibold text-[#4E5968] transition hover:bg-[#F2F4F6]"
            label="QR 코드로 열어 두기"
          />
          <button
            className="justify-self-start rounded-xl px-4 py-2.5 text-[14px] font-semibold text-[#6B7684] transition hover:bg-[#F2F4F6]"
            onClick={() => {
              setStatus("idle");
              setLead(null);
            }}
            type="button"
          >
            다른 구성으로 한 번 더 신청하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.58fr)] lg:items-start">
      <form
        className="grid gap-5 rounded-3xl bg-white p-5 shadow-[0_16px_44px_rgba(25,31,40,0.06)] sm:p-7"
        onSubmit={handleSubmit}
        ref={formRef}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className={labelClass}>
              성명 <span className="text-[#3182F6]">*</span>
            </span>
            <input
              autoComplete="name"
              className={inputClass}
              onChange={(event) => setName(event.target.value)}
              placeholder="홍길동"
              value={name}
            />
          </label>
          <label className="grid gap-2">
            <span className={labelClass}>
              전화번호 <span className="text-[#3182F6]">*</span>
            </span>
            <input
              autoComplete="tel"
              className={inputClass}
              inputMode="tel"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="010-0000-0000"
              value={phone}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className={labelClass}>
              이메일 <span className="text-[#3182F6]">*</span>
            </span>
            <input
              autoComplete="email"
              className={inputClass}
              inputMode="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="받으실 메일 주소"
              type="email"
              value={email}
            />
          </label>
          <label className="grid gap-2">
            <span className={labelClass}>업종</span>
            <select
              className={inputClass}
              onChange={(event) => setIndustry(event.target.value)}
              value={industry}
            >
              {salesman365Industries.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="grid gap-2.5">
          <legend className={`mb-1 ${labelClass}`}>통화 가능 시간</legend>
          <div className="grid grid-cols-3 gap-2">
            {callWindows.map((option) => {
              const selected = callWindow === option.id;
              return (
                <button
                  aria-pressed={selected}
                  className={`grid gap-1 rounded-2xl border px-2 py-3.5 text-center transition ${
                    selected
                      ? "border-[#3182F6] bg-[#F7FBFF] text-[#1B64DA]"
                      : "border-[#E5E8EB] bg-white text-[#4E5968] hover:bg-[#F2F4F6]"
                  }`}
                  key={option.id}
                  onClick={() => setCallWindow(option.id)}
                  type="button"
                >
                  <span className="text-[16.5px] font-bold">{option.label}</span>
                  <span className="text-[12px] font-medium text-[#8B95A1]">{option.note}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[13.5px] leading-[1.6] text-[#8B95A1]">
            고르신 시간대에만 전화드립니다. 그 외 시간은 문자로만 안내드리고, 밤늦게 전화드리지 않습니다.
          </p>
          <label className="mt-1 flex items-start gap-2.5 rounded-2xl bg-[#F2F4F6] px-4 py-3.5 text-[14.5px] leading-[1.6] text-[#4E5968]">
            <input
              checked={wantsDirectCall}
              className="mt-1 size-4.5 shrink-0 accent-[#3182F6]"
              onChange={(event) => setWantsDirectCall(event.target.checked)}
              type="checkbox"
            />
            <span>
              대표님과 직접 통화를 원하시면 기록에 남겨 주세요. 원하시는 경우에만 대표님이 직접 연락드립니다.
            </span>
          </label>
        </fieldset>

        <fieldset className="grid gap-2.5">
          <legend className={`mb-1 ${labelClass}`}>희망 구성 (사이트 수)</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {salesman365BuildPlans.map((plan) => {
              const selected = buildId === plan.id;
              return (
                <label
                  className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-[15.5px] font-semibold transition ${
                    selected
                      ? "border-[#3182F6] bg-[#F7FBFF] text-[#1B64DA]"
                      : "border-[#E5E8EB] bg-white text-[#4E5968]"
                  }`}
                  key={plan.id}
                >
                  <input
                    checked={selected}
                    className="size-4 shrink-0 accent-[#3182F6]"
                    name="salesman365-form-build"
                    onChange={() => setBuildId(plan.id)}
                    type="radio"
                    value={plan.id}
                  />
                  <span className="min-w-0">{plan.label}</span>
                </label>
              );
            })}
          </div>
          <p className="text-[13.5px] leading-[1.6] text-[#8B95A1]">
            아직 모르시면 그대로 두셔도 됩니다. 상담에서 맞춰 드립니다. 금액은 업종·규모를 본 뒤 한 번에
            안내드립니다.
          </p>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className={labelClass}>희망 발행량</span>
            <select className={inputClass} onChange={(event) => setBlogId(event.target.value)} value={blogId}>
              {salesman365BlogPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.label} · 월 {plan.postsPerMonth}편
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2">
            <span className={labelClass}>숏폼 (선택)</span>
            <select className={inputClass} onChange={(event) => setShortsId(event.target.value)} value={shorts.id}>
              {salesman365ShortsPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.clipsPerMonth === 0 ? "숏폼 없음" : `${plan.label} · 월 ${plan.clipsPerMonth}편`}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-2">
          <span className={labelClass}>하고 싶은 말 (선택)</span>
          <textarea
            className={`${inputClass} min-h-[96px] leading-[1.65]`}
            onChange={(event) => setMemo(event.target.value)}
            placeholder="현재 사이트 주소, 업종, 원하는 시작 시기 등 편하게 적어 주세요."
            value={memo}
          />
        </label>

        <div className="grid gap-3 rounded-2xl bg-[#F2F4F6] p-4">
          <label className="flex items-start gap-2.5 text-[14.5px] leading-[1.6] text-[#4E5968]">
            <input
              checked={privacy}
              className="mt-1 size-4.5 shrink-0 accent-[#3182F6]"
              onChange={(event) => {
                setPrivacy(event.target.checked);
                if (event.target.checked) setError("");
              }}
              type="checkbox"
            />
            <span>
              <strong className="font-bold text-[#191F28]">[필수]</strong> 개인정보 수집·이용에 동의합니다.
              (항목: 성명·전화번호·이메일·업종·희망 구성 / 목적: 구성 안내와 상담 / 보유: 목적 달성 후 3년)
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-[14.5px] leading-[1.6] text-[#4E5968]">
            <input
              checked={marketing}
              className="mt-1 size-4.5 shrink-0 accent-[#3182F6]"
              onChange={(event) => setMarketing(event.target.checked)}
              type="checkbox"
            />
            <span>
              <strong className="font-bold text-[#191F28]">[선택]</strong> 광고성 정보(신규 소식·이벤트)를
              문자·이메일로 받겠습니다. 동의하지 않아도 신청은 그대로 접수됩니다.
            </span>
          </label>
        </div>

        {error ? (
          <p
            className="rounded-2xl bg-[#FFF1F0] px-4 py-3 text-[14.5px] font-semibold leading-[1.55] text-[#D93F2A]"
            role="alert"
          >
            {error}
          </p>
        ) : null}

          <button
            className="flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#3182F6] px-6 py-4 text-[18px] font-bold text-white shadow-[0_12px_28px_rgba(49,130,246,0.3)] transition hover:bg-[#1B64DA] active:translate-y-px disabled:opacity-60"
            disabled={status === "submitting"}
            type="submit"
          >
            {status === "submitting" ? "접수 중…" : "2주 무료 체험 신청하기"}
          </button>
        <p className="text-center text-[13px] leading-[1.6] text-[#8B95A1]">
          신청은 무료입니다. 카드 등록도, 결제도 없습니다.
        </p>
      </form>

      <aside className="grid gap-3">
        <div className="rounded-3xl bg-white p-5">
          <p className="text-[14px] font-bold text-[#8B95A1]">신청 구성</p>
          <p className="mt-2 text-[17px] font-bold leading-[1.5] text-[#191F28]">{summaryText}</p>
          <dl className="mt-4 grid gap-2 text-[15px] text-[#4E5968]">
            <div className="flex justify-between gap-3">
              <dt>사이트</dt>
              <dd className="font-semibold text-[#191F28]">{build.label}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>자동 블로그</dt>
              <dd className="font-semibold text-[#191F28]">
                {blog.label} · 월 {blog.postsPerMonth}편
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>숏폼</dt>
              <dd className="font-semibold text-[#191F28]">
                {shorts.priceKrw === 0 ? "없음" : shorts.label}
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-xl bg-[#F2F4F6] px-3.5 py-3 text-[13.5px] leading-[1.65] text-[#6B7684]">
            금액은 업종·규모를 확인한 뒤 연락드릴 때 한 번에 안내합니다.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-5">
          <p className="text-[16px] font-bold text-[#191F28]">이렇게 진행됩니다</p>
          <ol className="mt-3 grid gap-2 text-[15px] leading-[1.65] text-[#4E5968]">
            <li>1. 신청서 접수 → 구성 초안 정리</li>
            <li>2. 문자·전화·카톡 한 번으로 범위 확인</li>
            <li>3. 전자서명으로 계약 → 세팅 시작</li>
            <li>4. 매일 자동 발행, 매달 리포트</li>
          </ol>
          <p className="mt-4 text-[13.5px] leading-[1.65] text-[#8B95A1]">
            문의:{" "}
            <a className="font-semibold text-[#1B64DA] underline underline-offset-2" href={`mailto:${salesman365Payment.emailKo}`}>
              {salesman365Payment.emailKo}
            </a>
            {" "}(한국어) /{" "}
            <a className="font-semibold text-[#1B64DA] underline underline-offset-2" href={`mailto:${salesman365Payment.emailEn}`}>
              {salesman365Payment.emailEn}
            </a>
            {" "}(외국어)
          </p>
        </div>
      </aside>
    </div>
  );
}
