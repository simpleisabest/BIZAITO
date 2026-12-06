"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui";
import {
  formatPoints,
  MIN_QUALIFYING_SPEND_KRW,
  PLANNED_MONTHS,
  won,
  type RewardQuote,
} from "@/lib/sponsor/reward";

/**
 * 첫광고 리워드 신청서.
 *
 * - 광고를 아직 집행하지 않아도 미리 신청할 수 있다(조건을 채우면 자동으로 지급 심사).
 * - 사업자 정보는 리워드 지급 대상 확인과 세금계산서 발행에만 쓴다.
 * - 성공 화면에서 신청번호를 보여 준다. 전화·메일로 물어볼 때 그 번호 하나면 된다.
 */

type FieldError = { field: string; message: string };

type SubmitState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "done"; applicationNo: string; quote: RewardQuote | null; review: boolean }
  | { phase: "error"; message: string; applicationNo?: string };

const inputClass =
  "min-h-10 rounded-[var(--radius-button)] border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary";

export function FirstAdRewardForm({ initialSpendKrw }: { initialSpendKrw: number }) {
  const [plannedSpend, setPlannedSpend] = useState(String(initialSpendKrw));
  const [state, setState] = useState<SubmitState>({ phase: "idle" });
  const [errors, setErrors] = useState<readonly FieldError[]>([]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.phase === "submitting") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const spendDigits = plannedSpend.replace(/[^0-9]/g, "");

    const body = {
      businessName: String(data.get("businessName") ?? ""),
      businessNumber: String(data.get("businessNumber") ?? ""),
      email: String(data.get("email") ?? ""),
      industry: String(data.get("industry") ?? ""),
      landingUrl: String(data.get("landingUrl") ?? ""),
      managerName: String(data.get("managerName") ?? ""),
      phone: String(data.get("phone") ?? ""),
      plannedMonth: String(data.get("plannedMonth") ?? ""),
      plannedSpendKrw: spendDigits ? Number(spendDigits) : null,
      privacyAccepted: data.get("privacyAccepted") === "on",
      termsAccepted: data.get("termsAccepted") === "on",
      website: String(data.get("website") ?? ""),
    };

    setErrors([]);
    setState({ phase: "submitting" });
    try {
      const response = await fetch("/api/sponsor/first-ad-reward", {
        body: JSON.stringify(body),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const result = (await response.json()) as {
        applicationNo?: string;
        errors?: FieldError[];
        message?: string;
        ok?: boolean;
        quote?: RewardQuote | null;
        review?: boolean;
      };
      if (!result.ok) {
        setErrors(result.errors ?? []);
        setState({ applicationNo: result.applicationNo, message: result.message ?? "신청을 접수하지 못했습니다.", phase: "error" });
        return;
      }
      setState({
        applicationNo: result.applicationNo ?? "-",
        phase: "done",
        quote: result.quote ?? null,
        review: result.review ?? false,
      });
      form.reset();
    } catch {
      setState({ message: "네트워크 오류로 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.", phase: "error" });
    }
  }

  if (state.phase === "done") {
    return (
      <div className="rounded-[var(--radius-card)] border border-[#86efac] bg-[linear-gradient(160deg,#f0fdf4_0%,#ffffff_70%)] p-6 sm:p-8">
        <p className="text-xs font-bold tracking-[0.16em] text-[#15803d]">APPLICATION RECEIVED</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">첫광고 리워드 신청이 접수되었습니다</h2>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          광고를 집행하기 전에 미리 신청해도 됩니다. 아래 조건을 채우면 별도 절차 없이 리워드 지급 심사로 넘어갑니다.
        </p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-4">
            <dt className="text-xs font-semibold text-text-muted">신청번호</dt>
            <dd className="mt-1 text-lg font-black tabular-nums tracking-tight text-foreground">{state.applicationNo}</dd>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <dt className="text-xs font-semibold text-text-muted">추가 지급 예정 포인트</dt>
            <dd className="mt-1 text-lg font-black tabular-nums tracking-tight text-[#c2410c]">
              {state.quote ? formatPoints(state.quote.totalPoints) : "집행 금액 확정 후 계산"}
            </dd>
          </div>
        </dl>
        <ul className="mt-4 space-y-1.5 text-xs leading-6 text-text-secondary">
          <li>· 첫 유상 집행이 결제 또는 세금계산서 발행으로 확정되면 접수 메일로 지급 절차를 안내합니다.</li>
          <li>· 포인트는 다음 캠페인에서만 사용할 수 있고, 현금 환급·출금은 되지 않습니다. 유효기간은 지급일부터 90일입니다.</li>
          <li>· 신청번호를 메모해 두세요. 문의할 때 번호 하나로 확인됩니다.</li>
        </ul>
        {state.review ? (
          <p className="mt-4 rounded-lg bg-warning-soft p-3 text-xs leading-5 text-warning">
            표시광고 기준 확인이 필요한 업종으로 접수되었습니다. 광고 문구를 검수한 뒤 리워드 지급 여부를 안내드립니다.
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            href="/sponsor"
          >
            월간 스폰서 자리 보기
          </Link>
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-subtle"
            href="/sponsor/first-ad-reward#terms"
          >
            리워드 조건 다시 보기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">사업자명(상호) *</span>
          <input autoComplete="organization" className={inputClass} name="businessName" required type="text" />
          <FieldErrors errors={errors} field="businessName" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">사업자등록번호 *</span>
          <input
            autoComplete="off"
            className={inputClass}
            inputMode="numeric"
            name="businessNumber"
            placeholder="123-45-67890"
            required
            type="text"
          />
          <span className="text-[11px] text-text-muted">1사업자 1회 판정 기준입니다. 지급 확인용으로만 씁니다.</span>
          <FieldErrors errors={errors} field="businessNumber" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">담당자 이름 *</span>
          <input autoComplete="name" className={inputClass} name="managerName" required type="text" />
          <FieldErrors errors={errors} field="managerName" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">연락처 *</span>
          <input autoComplete="tel" className={inputClass} name="phone" placeholder="010-0000-0000" required type="tel" />
          <FieldErrors errors={errors} field="phone" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">리워드 안내 받을 이메일 *</span>
          <input autoComplete="email" className={inputClass} name="email" placeholder="you@company.com" required type="email" />
          <FieldErrors errors={errors} field="email" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">업종 *</span>
          <input autoComplete="off" className={inputClass} name="industry" placeholder="예: 마케팅 대행" required type="text" />
          <FieldErrors errors={errors} field="industry" />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span className="font-semibold text-foreground">광고할 페이지 주소 (선택)</span>
          <input autoComplete="url" className={inputClass} name="landingUrl" placeholder="https://" type="text" />
          <FieldErrors errors={errors} field="landingUrl" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">첫 집행 예정 금액 (선택)</span>
          <span className="flex items-center gap-2">
            <input
              className={inputClass}
              inputMode="numeric"
              onChange={(event) => setPlannedSpend(event.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
              placeholder="100000"
              value={plannedSpend}
            />
            <span className="shrink-0 text-sm font-semibold text-text-muted">원</span>
          </span>
          <span className="text-[11px] text-text-muted">
            {won(MIN_QUALIFYING_SPEND_KRW)} 이상이면 보너스 30만 포인트가 함께 지급됩니다.
          </span>
          <FieldErrors errors={errors} field="plannedSpendKrw" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold text-foreground">첫 집행 예정 시기 (선택)</span>
          <select className={inputClass} defaultValue="" name="plannedMonth">
            <option value="">선택 안 함</option>
            {PLANNED_MONTHS.map((month) => (
              <option key={month.id} value={month.id}>
                {month.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="hidden" aria-hidden="true">
        <label>
          홈페이지
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>

      <label className="flex items-start gap-2 text-xs leading-5 text-text-secondary">
        <input className="mt-0.5" name="termsAccepted" required type="checkbox" />
        <span>
          <Link className="font-semibold text-primary underline" href="/sponsor/first-ad-reward#terms">
            첫광고 리워드 조건·유의사항
          </Link>
          에 동의합니다. 포인트는 현금 환급·출금이 되지 않는 무상 광고 크레딧이고, 1사업자 1회·유효기간 90일입니다.
        </span>
      </label>
      <FieldErrors errors={errors} field="termsAccepted" />

      <label className="flex items-start gap-2 text-xs leading-5 text-text-secondary">
        <input className="mt-0.5" name="privacyAccepted" required type="checkbox" />
        <span>
          리워드 지급 확인을 위한 개인정보(사업자명·사업자등록번호·담당자 이름·연락처·이메일) 수집·이용에 동의합니다.
          보관 기간은 접수일로부터 1년이며{" "}
          <Link className="font-semibold text-primary underline" href="/legal#privacy-policy">
            개인정보처리방침
          </Link>
          을 따릅니다.
        </span>
      </label>
      <FieldErrors errors={errors} field="privacyAccepted" />

      <Button disabled={state.phase === "submitting"} size="lg" type="submit" variant="primary">
        {state.phase === "submitting" ? "접수 중…" : "첫광고 리워드 신청하기"}
      </Button>

      {state.phase === "error" ? (
        <p className="rounded-lg border border-warning/30 bg-warning-soft p-3 text-xs leading-5 text-warning">
          {state.message}
          {state.applicationNo ? <span className="mt-1 block font-semibold">신청번호: {state.applicationNo}</span> : null}
        </p>
      ) : null}
      {errors.length > 0 ? (
        <p className="text-xs text-error">입력한 내용을 확인해 주세요. 표시된 항목만 고치면 됩니다.</p>
      ) : null}
      <p className="text-[11px] leading-5 text-text-muted">
        신청만으로 포인트가 지급되지는 않습니다. 첫 유상 광고 집행이 확정(부가세 제외 {won(MIN_QUALIFYING_SPEND_KRW)} 이상,
        결제 또는 세금계산서 발행 기준)되면 지급 심사로 넘어갑니다.
      </p>
    </form>
  );
}

function FieldErrors({ errors, field }: { errors: readonly FieldError[]; field: string }) {
  const matched = errors.filter((error) => error.field === field);
  if (matched.length === 0) return null;
  return (
    <>
      {matched.map((error) => (
        <span className="text-[11px] font-semibold text-error" key={error.message}>
          {error.message}
        </span>
      ))}
    </>
  );
}
