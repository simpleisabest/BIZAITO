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
 * - 공개 화면에는 구축비 가격표를 두지 않고, 성명·전화번호·이메일·업종·희망 모델만 받는다.
 * - 접수는 다른 B2B 화면과 같은 `/api/leads`(D1 `salesman365_leads`, `source = salesman365`)로 보낸다.
 * - 개인정보 동의는 필수, 광고성 정보 수신 동의는 선택이다. IP는 저장하지 않는다.
 * - 저장에 실패하면 성공한 척하지 않는다(신청이 사라지는 것이 가장 나쁘다).
 */

type Status = "idle" | "submitting" | "done";

type SubmittedLead = {
  id: string;
  name: string;
  email: string;
};

export function Salesman365LeadForm() {
  const { buildId, blogId, setBuildId, setBlogId, setShortsId, build, blog, shorts, summaryText } =
    useSalesman365Funnel();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState<string>(salesman365Industries[0]);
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
      setError("연락처를 확인해 주세요. 예: 010-0000-0000");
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
      <div className="overflow-hidden rounded-3xl border border-[#dbe4f7] bg-white shadow-[0_20px_50px_rgba(15,27,62,0.10)]">
        <div className="bg-[linear-gradient(135deg,#123a8c_0%,#7a42e8_60%,#db2777_100%)] px-5 py-7 text-center text-white sm:px-8">
          <p aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-white/15 text-2xl">
            ✓
          </p>
          <h3 className="mt-3 text-2xl font-black tracking-tight">신청이 접수되었습니다</h3>
          <p className="mt-2 text-[13.5px] leading-6 text-white/85">
            {lead.name}님, 1영업일 안에 {salesman365Payment.phone} 또는 남겨 주신 연락처로 연락드립니다.
          </p>
          <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold tracking-[0.06em]">
            접수번호 {lead.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        <div className="grid gap-4 p-5 sm:p-7">
          <ol className="grid gap-2 rounded-2xl bg-[#f8faff] p-4 text-[13.5px] leading-6 text-[#3f4a5a]">
            <li>1. 남겨 주신 업종·희망 모델을 보고 준비물과 구성 초안을 정리합니다.</li>
            <li>2. 편하신 시간(문자·전화·카톡)으로 한 번 연락드립니다. 반복 전화는 드리지 않습니다.</li>
            <li>3. 내용과 금액이 확정된 뒤에만 계약·결제를 진행합니다.</li>
          </ol>

          <div className="rounded-2xl border border-[#e3e8f2] bg-[#f8faff] p-4">
            <p className="text-[12px] font-black tracking-[0.08em] text-[#123a8c]">문자·카톡으로 바로 문의</p>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#4b5563]">
              <a
                className="font-black text-[#123a8c] underline underline-offset-4"
                href={`sms:${salesman365Payment.phone}`}
              >
                {salesman365Payment.phone}
              </a>
              {" "}로 문자 주시거나, 카카오톡 채널 ‘비자이토’에 남겨 주세요. 접수번호를 함께 보내 주시면
              더 빠릅니다.
            </p>
            <p className="mt-2 text-[13.5px] leading-6 text-[#4b5563]">
              이메일 문의:{" "}
              <a
                className="font-black text-[#123a8c] underline underline-offset-4"
                href={`mailto:${salesman365Payment.emailKo}`}
              >
                {salesman365Payment.emailKo}
              </a>
              {" "}(한국어) ·{" "}
              <a
                className="font-black text-[#123a8c] underline underline-offset-4"
                href={`mailto:${salesman365Payment.emailEn}`}
              >
                {salesman365Payment.emailEn}
              </a>
              {" "}(외국어)
            </p>
            <a
              className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] px-4 py-2.5 text-[13.5px] font-black text-[#3c1e1e]"
              href="https://pf.kakao.com/_TxhpeX"
              rel="noopener noreferrer"
              target="_blank"
            >
              카카오톡 채널 열기
            </a>
          </div>

          <ShareQrTrigger
            className="flex min-h-[56px] w-full items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-5 py-3 text-[15px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
            label="QR 코드로 열어 두기"
          />
          <button
            className="justify-self-start rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13px] font-bold text-[#4b5563] hover:bg-[#f7f9fc]"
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
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] lg:items-start">
      <form
        className="grid gap-4 rounded-3xl border border-[#e3e8f2] bg-white p-5 shadow-[0_14px_40px_rgba(15,27,62,0.06)] sm:p-6"
        onSubmit={handleSubmit}
        ref={formRef}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">
              성명 <span className="text-[#db2777]">*</span>
            </span>
            <input
              autoComplete="name"
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              onChange={(event) => setName(event.target.value)}
              placeholder="홍길동"
              value={name}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">
              전화번호 <span className="text-[#db2777]">*</span>
            </span>
            <input
              autoComplete="tel"
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              inputMode="tel"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="010-0000-0000"
              value={phone}
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">
              이메일 <span className="text-[#db2777]">*</span>
            </span>
            <input
              autoComplete="email"
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              inputMode="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="받으실 메일 주소"
              type="email"
              value={email}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">업종</span>
            <select
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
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

        <fieldset className="grid gap-2 rounded-2xl bg-[#f8faff] p-4">
          <legend className="px-1 text-[13px] font-bold text-[#18243a]">희망 모델 (사이트 수)</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {salesman365BuildPlans.map((plan) => (
              <label
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-[13.5px] leading-5 transition ${
                  buildId === plan.id ? "border-[#315dff] bg-white shadow-sm" : "border-[#e3e8f2] bg-white/60"
                }`}
                key={plan.id}
              >
                <input
                  checked={buildId === plan.id}
                  className="size-4 shrink-0 accent-[#315dff]"
                  name="salesman365-form-build"
                  onChange={() => setBuildId(plan.id)}
                  type="radio"
                  value={plan.id}
                />
                <span className="font-semibold text-[#3f4a5a]">{plan.label}</span>
              </label>
            ))}
          </div>
          <p className="mt-1 text-[12px] leading-5 text-[#8290a8]">
            아직 모르시면 그대로 두셔도 됩니다. 상담에서 맞춰 드립니다.
          </p>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">희망 발행량</span>
            <select
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              onChange={(event) => setBlogId(event.target.value)}
              value={blogId}
            >
              {salesman365BlogPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.label} · 월 {plan.postsPerMonth}편
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">숏폼 (선택)</span>
            <select
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              onChange={(event) => setShortsId(event.target.value)}
              value={shorts.id}
            >
              {salesman365ShortsPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.clipsPerMonth === 0 ? "숏폼 없음" : `${plan.label} · 월 ${plan.clipsPerMonth}편`}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">하고 싶은 말 (선택)</span>
          <textarea
            className="min-h-[86px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            onChange={(event) => setMemo(event.target.value)}
            placeholder="현재 사이트 주소, 업종, 원하는 시기 등 편하게 적어 주세요."
            value={memo}
          />
        </label>

        <div className="grid gap-2 rounded-2xl bg-[#f8faff] p-4">
          <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
            <input
              checked={privacy}
              className="mt-0.5 size-4.5 shrink-0 accent-[#315dff]"
              onChange={(event) => {
                setPrivacy(event.target.checked);
                if (event.target.checked) setError("");
              }}
              type="checkbox"
            />
            <span>
              <strong className="font-bold text-[#18243a]">[필수]</strong> 개인정보 수집·이용에 동의합니다.
              (항목: 성명·전화번호·이메일·업종·희망 모델 / 목적: 구성 안내와 상담 / 보유: 목적 달성 후 3년)
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
            <input
              checked={marketing}
              className="mt-0.5 size-4.5 shrink-0 accent-[#315dff]"
              onChange={(event) => setMarketing(event.target.checked)}
              type="checkbox"
            />
            <span>
              <strong className="font-bold text-[#18243a]">[선택]</strong> 광고성 정보(신규 소식·이벤트)를
              문자·이메일로 받겠습니다. 동의하지 않아도 신청은 그대로 접수됩니다.
            </span>
          </label>
        </div>

        {error ? (
          <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-semibold leading-5 text-[#b91c1c]">
            {error}
          </p>
        ) : null}

        <button
          className="flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17.5px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.32)] transition hover:brightness-105 disabled:opacity-60"
          disabled={status === "submitting"}
          type="submit"
        >
          {status === "submitting" ? "접수 중…" : "1분 신청서 보내기"}
          <span aria-hidden="true">→</span>
        </button>
        <p className="text-center text-[12px] leading-5 text-[#8290a8]">
          신청은 무료입니다. 상담·구성 안내만으로 결제되지 않습니다.
        </p>
      </form>

      <aside className="grid gap-3">
        <div className="rounded-3xl border border-[#dbe4f7] bg-[linear-gradient(150deg,#eef3ff_0%,#f6f0ff_60%,#fff2f8_100%)] p-5">
          <p className="text-[11.5px] font-black tracking-[0.16em] text-[#123a8c]">신청 구성</p>
          <p className="mt-2 text-[15px] font-black leading-6 text-[#18243a]">{summaryText}</p>
          <dl className="mt-3 grid gap-1.5 text-[13px] text-[#4b5563]">
            <div className="flex justify-between gap-2">
              <dt>사이트</dt>
              <dd className="font-bold text-[#18243a]">{build.label}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>자동 블로그</dt>
              <dd className="font-bold text-[#18243a]">
                {blog.label} · 월 {blog.postsPerMonth}편
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>숏폼</dt>
              <dd className="font-bold text-[#18243a]">{shorts.priceKrw === 0 ? "없음" : shorts.label}</dd>
            </div>
          </dl>
          <p className="mt-3 rounded-xl bg-white/70 px-3 py-2 text-[12px] leading-5 text-[#5b6779]">
            금액은 업종·규모를 확인한 뒤 연락드릴 때 한 번에 안내합니다. 위 구성은 위쪽 구성 설계에서
            바꿀 수 있습니다.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e3e8f2] bg-white p-5">
          <p className="text-[13px] font-black text-[#18243a]">이렇게 진행됩니다</p>
          <ol className="mt-3 grid gap-2 text-[13px] leading-5 text-[#4b5563]">
            <li>1. 신청서 접수 → 구성 초안 정리</li>
            <li>2. 문자·전화·카톡 한 번으로 범위 확인</li>
            <li>3. 일정·금액 확정 후 계약</li>
            <li>4. 자동 발행 시작, 매달 리포트</li>
          </ol>
          <p className="mt-3 text-[12px] leading-5 text-[#8290a8]">
            문의 메일:{" "}
            <a className="font-bold text-[#123a8c] underline underline-offset-2" href={`mailto:${salesman365Payment.emailKo}`}>
              {salesman365Payment.emailKo}
            </a>
            {" "}(한국어) /{" "}
            <a className="font-bold text-[#123a8c] underline underline-offset-2" href={`mailto:${salesman365Payment.emailEn}`}>
              {salesman365Payment.emailEn}
            </a>
            {" "}(외국어)
          </p>
        </div>
      </aside>
    </div>
  );
}
