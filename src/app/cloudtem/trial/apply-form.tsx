"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { company } from "@/config/company";
import { ConsentBox } from "@/components/consent-box";

const storeStatusOptions = [
  { value: "none", label: "아직 쇼핑몰이 없어요" },
  { value: "preparing", label: "쇼핑몰을 준비 중이에요" },
  { value: "running", label: "이미 쇼핑몰을 운영 중이에요" },
] as const;

const interestOptions = [
  { value: "all", label: "전체 자동화 (상품등록 + 홍보)" },
  { value: "register", label: "상품 수집·쇼핑몰 등록" },
  { value: "promotion", label: "영상·SNS 홍보" },
  { value: "undecided", label: "아직 정하지 못했어요" },
] as const;

type StoreStatus = (typeof storeStatusOptions)[number]["value"];
type Interest = (typeof interestOptions)[number]["value"];

type FormState = {
  name: string;
  phone: string;
  email: string;
  storeStatus: StoreStatus;
  interest: Interest;
  note: string;
  consent: boolean;
  /** `[선택]` 마케팅 · 소식 수신 동의(기본 미체크). */
  marketing: boolean;
  website: string;
};

const initialState: FormState = {
  name: "",
  phone: "",
  email: "",
  storeStatus: "none",
  interest: "all",
  note: "",
  consent: false,
  marketing: false,
  website: "",
};

const errorMessages: Record<string, string> = {
  delivery_failed: "접수 메일 발송에 실패했습니다. 아래 방법으로 보내 주시면 바로 접수됩니다.",
  delivery_unavailable: "자동 접수 메일 발송이 아직 연결되지 않았습니다. 아래 방법으로 보내 주시면 바로 접수됩니다.",
  invalid_email: "이메일 주소를 다시 확인해 주세요.",
  invalid_name: "이름을 2자 이상 입력해 주세요.",
  invalid_phone: "연락 가능한 전화번호를 입력해 주세요.",
  consent_required: "개인정보 수집·이용에 동의해 주세요.",
  too_large: "입력한 내용이 너무 깁니다. 남기실 말을 줄여 주세요.",
};

export function CloudtemApplyForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const applicationText = [
    "[BIZAITO · 클라우드템 무료 체험 신청]",
    `이름: ${form.name}`,
    `연락처: ${form.phone}`,
    `이메일: ${form.email}`,
    `쇼핑몰 상태: ${storeStatusOptions.find((option) => option.value === form.storeStatus)?.label ?? form.storeStatus}`,
    `관심 범위: ${interestOptions.find((option) => option.value === form.interest)?.label ?? form.interest}`,
    form.note.trim() ? `남기실 말: ${form.note.trim()}` : "",
    "개인정보 수집·이용 동의: 예",
    "",
    "무료(0원) 체험을 시작하고 싶습니다.",
  ]
    .filter(Boolean)
    .join("\n");
  const mailtoHref = `mailto:${company.email}?subject=${encodeURIComponent(
    `[BIZAITO] 클라우드템 체험 신청 · ${form.name || "신청자"}`,
  )}&body=${encodeURIComponent(applicationText)}`;

  async function copyApplication() {
    try {
      await navigator.clipboard.writeText(applicationText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError("");
    setCopied(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "이름을 2자 이상 입력해 주세요.";
    const digits = form.phone.replace(/[^0-9]/g, "");
    if (digits.length < 9 || digits.length > 11) nextErrors.phone = "연락 가능한 전화번호를 입력해 주세요.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "다음 안내를 받을 이메일 주소를 입력해 주세요.";
    }
    if (!form.consent) nextErrors.consent = "신청 접수를 위해 개인정보 수집·이용에 동의해 주세요.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/cloudtem/apply", {
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          storeStatus: form.storeStatus,
          interest: form.interest,
          note: form.note,
          consent: form.consent,
          marketing: form.marketing,
          website: form.website,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const result = (await response.json().catch(() => ({ ok: false }))) as {
        ok?: boolean;
        error?: string;
      };
      if (response.ok && result.ok) {
        router.push("/cloudtem/trial/thanks");
        return;
      }
      setSubmitError(
        errorMessages[result.error ?? ""] ?? "신청 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
      setFallbackOpen(result.error === "delivery_unavailable" || result.error === "delivery_failed");
    } catch {
      setSubmitError("네트워크 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="relative z-40 grid gap-4 rounded-[1.4rem] border border-[#bae6fd] bg-white p-5 shadow-xl shadow-sky-900/5 sm:p-7"
      noValidate
      onSubmit={handleSubmit}
    >
      <div>
        <p className="text-xs font-bold tracking-[0.14em] text-[#0284c7]">FREE TRIAL APPLY</p>
        <h3 className="mt-2 text-xl font-bold text-[#0b2540] sm:text-2xl">무료 체험 신청서</h3>
        <p className="mt-2 text-sm leading-6 text-[#475569]">
          이름·연락처·이메일만 있으면 됩니다. 제출하면 <strong className="font-bold text-[#0b2540]">0원 체험
          시작 링크</strong>가 바로 나옵니다. 전화 상담은 하지 않습니다.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-[#0b2540]">
            이름 <span className="text-[#dc2626]">*</span>
          </span>
          <input
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            className="min-h-12 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2540] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#bae6fd]"
            onChange={(event) => update("name", event.target.value)}
            placeholder="홍길동"
            value={form.name}
          />
          {errors.name ? <span className="text-xs font-semibold text-[#dc2626]">{errors.name}</span> : null}
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-[#0b2540]">
            연락처 <span className="text-[#dc2626]">*</span>
          </span>
          <input
            aria-invalid={Boolean(errors.phone)}
            autoComplete="tel"
            className="min-h-12 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2540] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#bae6fd]"
            inputMode="tel"
            onChange={(event) => update("phone", event.target.value)}
            placeholder="010-0000-0000"
            value={form.phone}
          />
          {errors.phone ? <span className="text-xs font-semibold text-[#dc2626]">{errors.phone}</span> : null}
        </label>
      </div>

      <label className="grid gap-1.5">
        <span className="text-sm font-semibold text-[#0b2540]">
          이메일 <span className="text-[#dc2626]">*</span>
        </span>
        <input
          aria-invalid={Boolean(errors.email)}
          autoComplete="email"
          className="min-h-12 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2540] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#bae6fd]"
          inputMode="email"
          onChange={(event) => update("email", event.target.value)}
          placeholder="name@example.com"
          type="email"
          value={form.email}
        />
        {errors.email ? <span className="text-xs font-semibold text-[#dc2626]">{errors.email}</span> : null}
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-[#0b2540]">지금 쇼핑몰 상태</span>
          <select
            className="min-h-12 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2540] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#bae6fd]"
            onChange={(event) => update("storeStatus", event.target.value as StoreStatus)}
            value={form.storeStatus}
          >
            {storeStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-[#0b2540]">가장 먼저 자동화하고 싶은 것</span>
          <select
            className="min-h-12 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2540] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#bae6fd]"
            onChange={(event) => update("interest", event.target.value as Interest)}
            value={form.interest}
          >
            {interestOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="grid gap-1.5">
        <span className="text-sm font-semibold text-[#0b2540]">
          남기실 말 <span className="font-normal text-[#64748b]">(선택)</span>
        </span>
        <textarea
          className="min-h-24 rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#0b2540] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#bae6fd]"
          onChange={(event) => update("note", event.target.value)}
          placeholder="예: 판매할 상품군이 아직 정해지지 않았습니다."
          rows={3}
          value={form.note}
        />
      </label>

      <ConsentBox
        idPrefix="cloudtem-consent"
        required={form.consent}
        marketing={form.marketing}
        onRequiredChange={(checked) => update("consent", checked)}
        onMarketingChange={(checked) => update("marketing", checked)}
        requiredText="무료 체험 접수·안내를 위한 이메일 수집·이용 동의"
        marketingText="마케팅 · 소식 수신 동의"
        requiredDetail={
          <>
            <strong className="font-black text-[#3f4a5a]">[필수]</strong> 이름·연락처·이메일은 무료 체험 안내
            목적으로만 사용하며, 목적이 끝나면 지체 없이 파기합니다.{" "}
            <Link className="font-bold text-[#123a8c] underline underline-offset-2" href="/privacy">
              개인정보처리방침
            </Link>
            을 따릅니다.
          </>
        }
        optionalDetail={
          <>
            <strong className="font-black text-[#3f4a5a]">[선택]</strong> 동의하지 않아도 무료 체험 신청은
            그대로 접수됩니다. 동의하신 뒤에도 받으실 메일 맨 아래 [수신거부] 한 번으로 언제든 수신을 거부하실 수
            있습니다.
          </>
        }
      />
      {errors.consent ? (
        <span className="text-xs font-semibold text-[#dc2626]">{errors.consent}</span>
      ) : null}

      <div aria-hidden="true" className="hidden">
        <label>
          웹사이트
          <input
            autoComplete="off"
            onChange={(event) => update("website", event.target.value)}
            tabIndex={-1}
            value={form.website}
          />
        </label>
      </div>

      {submitError ? (
        <div aria-live="polite" className="rounded-lg bg-[#fef2f2] px-3 py-3 text-sm font-semibold text-[#b91c1c]">
          <p>{submitError}</p>
          {fallbackOpen ? (
            <div className="mt-3 rounded-lg border border-[#fecaca] bg-white p-3 font-normal text-[#475569]">
              <p className="text-xs leading-5">
                자동 접수 메일 발송이 연결되지 않아, 아래 버튼으로 메일 앱에서 보내면 바로
                접수됩니다. 신청 내용은 이미 채워져 있습니다.
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <a
                  className="interactive-button inline-flex min-h-11 items-center justify-center rounded-lg border border-[#0284c7] bg-[#0284c7] px-4 text-sm font-bold text-white hover:brightness-95"
                  href={mailtoHref}
                >
                  메일 앱으로 신청서 보내기
                </a>
                <button
                  className="interactive-button inline-flex min-h-11 items-center justify-center rounded-lg border border-[#cbd5e1] bg-white px-4 text-sm font-semibold text-[#0b2540] hover:bg-[#f1f5f9]"
                  onClick={copyApplication}
                  type="button"
                >
                  {copied ? "복사되었습니다" : "신청 내용 복사"}
                </button>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#64748b]">
                메일 앱이 열리지 않으면 {company.email} 로 보내 주세요.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        className="interactive-button inline-flex min-h-14 items-center justify-center rounded-[var(--radius-button)] border border-[#0284c7] bg-[#0284c7] px-6 py-4 text-base font-black text-white shadow-lg shadow-sky-600/20 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:saturate-[.35] disabled:hover:brightness-100"
        disabled={submitting || !form.consent}
        type="submit"
      >
        {submitting ? "신청 접수 중…" : "무료 체험 신청하고 0원 링크 받기"}
      </button>
      <p className="text-xs leading-5 text-[#64748b]">
        제출한 내용은 BIZAITO 자동 접수 시스템으로 전달되며, 전화 연락은 드리지 않습니다. 다음 안내는
        적어 주신 이메일로 보냅니다.
      </p>
    </form>
  );
}
