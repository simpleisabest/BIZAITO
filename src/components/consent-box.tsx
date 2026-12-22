"use client";

import { useState, type ReactNode } from "react";

/**
 * 동의 박스 — 2026-12-23 대표님 확정 전 사이트 공통 표준(이메일·DB 폼).
 *
 *  · 맨 위 `전체 동의` 1탭 → `[필수]` + `[선택]` 모두 체크 · 제출 버튼 즉시 활성화.
 *  · `[필수]` 이메일 수집·이용 동의 — 체크해야 제출 버튼 활성화(개별 해제 가능).
 *  · `[선택]` 마케팅 · 소식 수신 동의 — 기본 미체크 · 언제든 1클릭 수신거부.
 *  · 각 항목은 1줄 요약만 보이고, 세부 설명은 `더보기 ⌄` 토글을 눌렀을 때만 펼쳐진다.
 */
export function ConsentBox({
  required,
  marketing,
  onRequiredChange,
  onMarketingChange,
  requiredText,
  marketingText,
  requiredDetail,
  optionalDetail,
  extraRequired,
  idPrefix = "consent",
}: {
  required: boolean;
  marketing: boolean;
  onRequiredChange: (checked: boolean) => void;
  onMarketingChange: (checked: boolean) => void;
  /** `[필수]` 뒤에 붙는 1줄 문구 */
  requiredText: string;
  /** `[선택]` 뒤에 붙는 1줄 문구 */
  marketingText: string;
  /** 더보기 펼침 — `[필수]` 세부 설명 */
  requiredDetail: ReactNode;
  /** 더보기 펼침 — `[선택]` 세부 설명 */
  optionalDetail: ReactNode;
  /** `[필수]` 항목이 둘일 때(예: 계약 조건 동의) — 전체 동의에 함께 묶는다. */
  extraRequired?: { checked: boolean; onChange: (checked: boolean) => void; text: string };
  /** 같은 화면에 폼이 둘 이상일 때 input id 충돌을 피한다. */
  idPrefix?: string;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const allAgreed = required && marketing && (!extraRequired || extraRequired.checked);

  /** `전체 동의` 1탭 → 필수·선택 모두 같은 값으로 맞춘다. */
  function toggleAll(checked: boolean) {
    onRequiredChange(checked);
    onMarketingChange(checked);
    extraRequired?.onChange(checked);
  }

  return (
    <div className="rounded-2xl border border-[#dbe4f7] bg-white/90 p-2.5 sm:p-3.5" data-consent-box>
      <label
        className="flex min-h-[54px] cursor-pointer items-center gap-3 rounded-xl border border-[#c9d8ff] bg-[#f4f7ff] px-3 py-2.5"
        htmlFor={`${idPrefix}-all`}
      >
        <input
          className="size-[26px] shrink-0 accent-[#315dff]"
          data-consent-all
          id={`${idPrefix}-all`}
          onChange={(event) => toggleAll(event.target.checked)}
          type="checkbox"
          checked={allAgreed}
        />
        <span className="text-[18px] font-black leading-6 text-[#121a2e]">전체 동의</span>
        <span className="ml-auto shrink-0 text-[12px] font-black leading-4 text-[#123a8c]">1탭으로 모두 체크</span>
      </label>

      <div className="mt-2 grid gap-1.5">
        <label
          className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1.5 hover:bg-[#f7f9ff]"
          data-consent-required
          htmlFor={`${idPrefix}-required`}
        >
          <input
            className="size-[22px] shrink-0 accent-[#315dff]"
            id={`${idPrefix}-required`}
            onChange={(event) => onRequiredChange(event.target.checked)}
            type="checkbox"
            checked={required}
          />
          <span className="min-w-0 text-[13px] font-bold leading-5 tracking-[-0.02em] text-[#3f4a5a]">
            <strong className="font-black text-[#b42318]">[필수]</strong> {requiredText}
          </span>
        </label>

        {extraRequired ? (
          <label
            className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1.5 hover:bg-[#f7f9ff]"
            data-consent-required-extra
            htmlFor={`${idPrefix}-required-extra`}
          >
            <input
              className="size-[22px] shrink-0 accent-[#315dff]"
              id={`${idPrefix}-required-extra`}
              onChange={(event) => extraRequired.onChange(event.target.checked)}
              type="checkbox"
              checked={extraRequired.checked}
            />
            <span className="min-w-0 text-[13px] font-bold leading-5 tracking-[-0.02em] text-[#3f4a5a]">
              <strong className="font-black text-[#b42318]">[필수]</strong> {extraRequired.text}
            </span>
          </label>
        ) : null}

        <label
          className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1.5 hover:bg-[#f7f9ff]"
          data-marketing-consent
          htmlFor={`${idPrefix}-marketing`}
        >
          <input
            className="size-[22px] shrink-0 accent-[#315dff]"
            id={`${idPrefix}-marketing`}
            name="marketing"
            onChange={(event) => onMarketingChange(event.target.checked)}
            type="checkbox"
            checked={marketing}
          />
          <span className="min-w-0 text-[13px] font-bold leading-5 tracking-[-0.02em] text-[#3f4a5a]">
            <strong className="font-black text-[#123a8c]">[선택]</strong> {marketingText}
          </span>
        </label>
      </div>

      <button
        aria-controls={`${idPrefix}-details`}
        aria-expanded={detailsOpen}
        className="mt-1 inline-flex min-h-[40px] w-full items-center justify-center gap-1 rounded-xl text-[13px] font-black text-[#123a8c] hover:bg-[#f4f7ff]"
        data-consent-more
        onClick={() => setDetailsOpen((open) => !open)}
        type="button"
      >
        {detailsOpen ? "접기" : "더보기"}
        <span aria-hidden="true">{detailsOpen ? "⌃" : "⌄"}</span>
      </button>

      {detailsOpen ? (
        <div
          className="grid gap-2 rounded-xl bg-[#f8faff] px-3 py-2.5 text-[12.5px] font-semibold leading-5 break-keep text-[#5b6779]"
          data-consent-details
          id={`${idPrefix}-details`}
        >
          <p data-consent-detail="required">{requiredDetail}</p>
          <p data-consent-detail="optional">{optionalDetail}</p>
        </div>
      ) : null}
    </div>
  );
}
