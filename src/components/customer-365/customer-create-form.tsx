"use client";

import { useFormStatus } from "react-dom";

export const customerCreatePresentationStates = ["EMPTY_FORM", "VALIDATION_ERROR", "ACTION_UNAVAILABLE", "SUBMITTING", "SUBMIT_FAILURE"] as const;
export type CustomerCreatePresentationState = (typeof customerCreatePresentationStates)[number];
type CustomerCreateAction = (formData: FormData) => void | Promise<void>;

const fields = [
  { name: "displayName", label: "고객 이름", required: true, type: "text", autoComplete: "name", inputMode: "text", maxLength: 120, hint: "고객을 구분할 수 있는 이름을 입력하세요." },
  { name: "company", label: "회사", required: false, type: "text", autoComplete: "organization", inputMode: "text", maxLength: 120, hint: "선택 입력" },
  { name: "source", label: "유입 경로", required: false, type: "text", autoComplete: "off", inputMode: "text", maxLength: 120, hint: "예: 소개, 검색, 행사" },
  { name: "email", label: "이메일", required: false, type: "email", autoComplete: "email", inputMode: "email", maxLength: 254, hint: "선택 입력" },
  { name: "phone", label: "전화번호", required: false, type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 40, hint: "선택 입력" },
] as const;

function SubmitButton({ scenario, hasAction }: Readonly<{ scenario: CustomerCreatePresentationState; hasAction: boolean }>) {
  const { pending } = useFormStatus();
  const submitting = pending || scenario === "SUBMITTING";
  const unavailable = !hasAction || scenario === "ACTION_UNAVAILABLE";
  return <button type="submit" disabled={submitting || unavailable} aria-disabled={unavailable || undefined} className="min-h-12 w-full rounded-xl bg-slate-950 px-5 py-3 text-base font-black text-white outline-none transition hover:bg-violet-700 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600">{submitting ? "등록 내용을 확인하는 중…" : unavailable ? "고객 등록을 사용할 수 없습니다" : "고객 등록"}</button>;
}

export function CustomerCreateForm({ action, scenario = "EMPTY_FORM" }: Readonly<{ action?: CustomerCreateAction; scenario?: CustomerCreatePresentationState }>) {
  const validationError = scenario === "VALIDATION_ERROR";
  const formError = scenario === "SUBMIT_FAILURE" ? "고객을 등록하지 못했습니다. 입력 내용을 유지한 채 잠시 후 다시 시도해 주세요." : scenario === "ACTION_UNAVAILABLE" ? "현재 고객 등록 기능을 사용할 수 없습니다. 입력한 내용은 저장되지 않습니다." : null;
  return <form action={action} aria-busy={scenario === "SUBMITTING" || undefined} className="max-w-xl space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" noValidate={scenario !== "EMPTY_FORM"}><p className="text-sm font-semibold text-slate-600"><span className="text-red-700" aria-hidden="true">*</span> 표시는 필수 입력입니다.</p>{fields.map((field) => { const error = validationError && field.name === "displayName" ? "고객 이름을 입력해 주세요." : validationError && field.name === "email" ? "이메일 형식을 확인해 주세요." : null; const hintId = `${field.name}-hint`; const errorId = `${field.name}-error`; return <div key={field.name}><label htmlFor={field.name} className="block text-sm font-bold text-slate-800">{field.label}{field.required ? <><span className="ml-1 text-red-700" aria-hidden="true">*</span><span className="sr-only"> 필수</span></> : <span className="ml-2 text-xs font-semibold text-slate-500">선택</span>}</label><input id={field.name} name={field.name} required={field.required} type={field.type} inputMode={field.inputMode} autoComplete={field.autoComplete} maxLength={field.maxLength} aria-invalid={error ? true : undefined} aria-describedby={error ? `${hintId} ${errorId}` : hintId} defaultValue={validationError && field.name === "email" ? "invalid-email" : undefined} disabled={scenario === "SUBMITTING"} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition focus:border-violet-600 focus-visible:ring-4 focus-visible:ring-violet-100 disabled:bg-slate-100"/><p id={hintId} className="mt-1.5 text-sm text-slate-500">{field.hint}</p>{error ? <p id={errorId} role="alert" className="mt-1.5 text-sm font-bold text-red-700">{error}</p> : null}</div>; })}<p className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">연락처 입력은 연락 허용을 의미하지 않습니다. 연락 전에는 고객의 동의 상태를 별도로 확인하세요.</p>{formError ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold leading-6 text-red-800">{formError}</p> : null}<SubmitButton scenario={scenario} hasAction={Boolean(action)}/></form>;
}
