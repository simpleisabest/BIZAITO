"use client";

import { useEffect, useState } from "react";

import { trackMeasurement } from "@/lib/analytics/tracking-manager";

type EngagementFoundationProps = {
  contentId: string;
};

const actions = [
  { label: "도움됐어요", eventName: "reaction" },
  { label: "저장", eventName: "save" },
  { label: "공유", eventName: "share" },
] as const;

export function EngagementFoundation({ contentId }: EngagementFoundationProps) {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    trackMeasurement("post_view", { content_id: contentId });
  }, [contentId]);

  const showFoundationNotice = (label: string) => {
    setNotice(`${label} 기능은 안전한 저장 구조 승인 후 연결됩니다.`);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="community-engagement-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Community actions</p>
          <h2 id="community-engagement-title" className="mt-1 text-lg font-bold text-slate-950">
            이 경험이 도움이 되었나요?
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className="min-h-11 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:border-blue-500 hover:text-blue-700"
              onClick={() => {
                trackMeasurement(action.eventName, { content_id: contentId });
                showFoundationNotice(action.label);
              }}
            >
              {action.label}
            </button>
          ))}
          <button
            type="button"
            className="min-h-11 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:border-blue-500 hover:text-blue-700"
            onClick={() => showFoundationNotice("댓글")}
          >
            댓글
          </button>
          <button
            type="button"
            className="min-h-11 rounded-full border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:border-rose-400"
            onClick={() => showFoundationNotice("신고")}
          >
            신고
          </button>
        </div>
      </div>
      <p className="mt-3 min-h-6 text-sm text-slate-600" role="status" aria-live="polite">
        {notice || "반응 수를 임의로 만들지 않습니다. 실제 데이터가 연결되면 집계가 표시됩니다."}
      </p>
    </section>
  );
}
