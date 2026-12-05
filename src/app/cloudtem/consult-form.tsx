"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { company } from "@/config/company";

const storeStatusOptions = [
  { value: "none", label: "아직 쇼핑몰이 없어요" },
  { value: "preparing", label: "쇼핑몰을 준비 중이에요" },
  { value: "running", label: "이미 쇼핑몰을 운영 중이에요" },
] as const;

const interestOptions = [
  { value: "all", label: "전체 자동화 (상품등록 + 홍보)" },
  { value: "register", label: "상품 수집·쇼핑몰 등록" },
  { value: "promotion", label: "영상·SNS 홍보" },
  { value: "consult", label: "잘 모르겠어요, 상담이 필요해요" },
] as const;

type StoreStatus = (typeof storeStatusOptions)[number]["value"];
type Interest = (typeof interestOptions)[number]["value"];

type FormState = {
  name: string;
  phone: string;
  storeStatus: StoreStatus;
  interest: Interest;
  note: string;
  consent: boolean;
};

const initialState: FormState = {
  name: "",
  phone: "",
  storeStatus: "none",
  interest: "all",
  note: "",
  consent: false,
};

function labelOf<T extends string>(options: readonly { value: T; label: string }[], value: T) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function buildMessage(state: FormState) {
  return [
    "[비자이토 · 클라우드템 무료 세팅 상담 신청]",
    `이름: ${state.name}`,
    `연락처: ${state.phone}`,
    `쇼핑몰 상태: ${labelOf(storeStatusOptions, state.storeStatus)}`,
    `관심 범위: ${labelOf(interestOptions, state.interest)}`,
    state.note.trim() ? `남기실 말: ${state.note.trim()}` : "",
    "개인정보 수집·이용 동의: 예",
    "",
    "무료(0원) 체험부터 시작하고 싶습니다. 상담 가능한 시간을 알려주세요.",
  ]
    .filter(Boolean)
    .join("\n");
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function CloudtemConsultForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [submitted, setSubmitted] = useState(false);

  const message = useMemo(() => buildMessage(form), [form]);
  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent("[클라우드템] 무료 세팅 상담 신청");
    const body = encodeURIComponent(message);
    return `mailto:${company.email}?subject=${subject}&body=${body}`;
  }, [message]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setStatus("idle");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "이름을 2자 이상 입력해 주세요.";
    const digits = form.phone.replace(/[^0-9]/g, "");
    if (digits.length < 9 || digits.length > 11) nextErrors.phone = "연락 가능한 전화번호를 입력해 주세요.";
    if (!form.consent) nextErrors.consent = "상담을 위해 개인정보 수집·이용에 동의해 주세요.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const copied = await copyText(message);
    setStatus(copied ? "copied" : "failed");
    setSubmitted(true);
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm sm:p-7">
      {submitted ? (
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-primary">신청서 준비 완료</p>
          <h3 className="mt-2 text-xl font-bold text-foreground">마지막 한 단계만 남았습니다</h3>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            {status === "copied"
              ? "신청 내용이 클립보드에 복사되었습니다. 아래 카카오톡 채널을 열고 대화창에 붙여넣어 보내주세요."
              : "아래 신청 내용을 복사해 카카오톡 채널 대화창에 붙여넣어 보내주세요."}
          </p>

          <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-surface-subtle p-4 text-xs leading-6 text-text-secondary">
            {message}
          </pre>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              className="interactive-button inline-flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-button)] border border-[#FEE500] bg-[#FEE500] px-5 py-3 text-sm font-bold text-[#191919] hover:brightness-95"
              href={company.kakaoChannelUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              카카오톡 채널 열기
            </a>
            <button
              className="interactive-button inline-flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              onClick={() => {
                void copyText(message).then((ok) => setStatus(ok ? "copied" : "failed"));
              }}
              type="button"
            >
              신청 내용 다시 복사
            </button>
          </div>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
            <a className="font-semibold text-primary hover:text-primary-hover" href={company.phoneHref}>
              전화로 바로 상담 ({company.phone})
            </a>
            <a className="font-semibold text-primary hover:text-primary-hover" href={mailtoHref}>
              이메일로 보내기
            </a>
            <button
              className="font-semibold text-text-secondary underline-offset-2 hover:underline"
              onClick={() => {
                setSubmitted(false);
                setStatus("idle");
              }}
              type="button"
            >
              내용 수정
            </button>
          </div>
          <p aria-live="polite" className="sr-only">
            {status === "copied" ? "신청 내용이 복사되었습니다." : ""}
          </p>
        </div>
      ) : (
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-primary">무료 세팅 상담 신청</p>
            <h3 className="mt-2 text-xl font-bold text-foreground">체험 전에 3가지만 알려주세요</h3>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              작성한 내용은 카카오톡 채널 대화창으로 보내집니다. 이 화면에서는 저장하지 않습니다.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-foreground">이름</span>
              <input
                aria-invalid={Boolean(errors.name)}
                autoComplete="name"
                className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                onChange={(event) => update("name", event.target.value)}
                placeholder="홍길동"
                value={form.name}
              />
              {errors.name ? <span className="text-xs font-semibold text-error">{errors.name}</span> : null}
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-foreground">연락처</span>
              <input
                aria-invalid={Boolean(errors.phone)}
                autoComplete="tel"
                className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                inputMode="tel"
                onChange={(event) => update("phone", event.target.value)}
                placeholder="010-0000-0000"
                value={form.phone}
              />
              {errors.phone ? <span className="text-xs font-semibold text-error">{errors.phone}</span> : null}
            </label>
          </div>

          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-foreground">지금 쇼핑몰 상태</span>
            <select
              className="border border-border-strong bg-surface px-3 text-sm text-foreground"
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
            <span className="text-sm font-semibold text-foreground">가장 먼저 자동화하고 싶은 것</span>
            <select
              className="border border-border-strong bg-surface px-3 text-sm text-foreground"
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

          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-foreground">
              남기실 말 <span className="font-normal text-text-muted">(선택)</span>
            </span>
            <textarea
              className="border border-border-strong bg-surface px-3 text-sm text-foreground"
              onChange={(event) => update("note", event.target.value)}
              placeholder="예: 판매할 상품군이 아직 정해지지 않았습니다."
              rows={3}
              value={form.note}
            />
          </label>

          <label className="flex items-start gap-2 rounded-xl border border-border bg-surface-subtle p-3">
            <input
              checked={form.consent}
              className="mt-0.5 size-4 shrink-0"
              onChange={(event) => update("consent", event.target.checked)}
              type="checkbox"
            />
            <span className="text-xs leading-5 text-text-secondary">
              상담을 위해 이름·연락처를 수집·이용하는 데 동의합니다. 수집한 정보는 상담 목적으로만
              사용하며, 상담이 끝나면 지체 없이 파기합니다. 자세한 내용은{" "}
              <Link className="font-semibold text-primary hover:text-primary-hover" href="/legal#privacy-policy">
                개인정보처리방침
              </Link>
              을 확인해 주세요.
            </span>
          </label>
          {errors.consent ? <span className="text-xs font-semibold text-error">{errors.consent}</span> : null}

          <button
            className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#0284c7] bg-[#0284c7] px-6 py-3 text-sm font-bold text-white hover:brightness-95"
            type="submit"
          >
            무료 상담 신청서 만들기
          </button>
          <p className="text-xs leading-5 text-text-muted">
            신청서는 전송 전에 화면에서 확인할 수 있습니다. 무료 체험은 상담 후 안내드립니다.
          </p>
        </form>
      )}
    </div>
  );
}
