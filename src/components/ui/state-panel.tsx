import type { ReactNode } from "react";

export type StatePanelTone = "loading" | "empty" | "error" | "success";

const labels: Record<StatePanelTone, string> = { loading: "확인 중", empty: "표시할 내용 없음", error: "다시 확인 필요", success: "완료" };
const tones: Record<StatePanelTone, string> = {
  loading: "border-border bg-neutral-50 text-text-secondary",
  empty: "border-dashed border-border-strong bg-white text-text-secondary",
  error: "border-error/20 bg-error-soft text-error",
  success: "border-success/20 bg-success-soft text-success",
};

export function StatePanel({ tone, title, children, action }: { tone: StatePanelTone; title?: string; children?: ReactNode; action?: ReactNode }) {
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border p-5 text-sm ${tones[tone]}`}><strong className="font-semibold">{title ?? labels[tone]}</strong>{children ? <div className="mt-2 leading-6">{children}</div> : null}{action ? <div className="mt-4">{action}</div> : null}</div>;
}
