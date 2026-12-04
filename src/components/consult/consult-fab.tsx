import { company } from "@/config/company";

/**
 * 우측 하단 플로팅 상담 버튼.
 * AI 챗봇 런처(.chatbot-launcher) 위에 쌓이도록 globals.css의 `.consult-fab` 위치를 쓴다.
 */
export function ConsultFab() {
  return (
    <div className="consult-fab fixed z-40 flex flex-col items-end gap-2">
      <a
        aria-label="카카오톡 1:1 상담 열기"
        className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-full border border-[#FEE500] bg-[#FEE500] px-4 text-sm font-bold text-[#191919] shadow-md hover:brightness-95"
        href={company.kakaoChannelUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24">
          <path
            d="M12 3C6.48 3 2 6.51 2 10.84c0 2.8 1.88 5.25 4.7 6.64l-.96 3.54c-.09.33.29.59.57.4l4.2-2.79c.49.05.99.08 1.49.08 5.52 0 10-3.52 10-7.87S17.52 3 12 3Z"
            fill="currentColor"
          />
        </svg>
        <span className="whitespace-nowrap">카톡 상담</span>
      </a>
      <a
        aria-label={`전화 상담 ${company.phone}`}
        className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-full border border-primary bg-primary px-4 text-sm font-bold text-white shadow-md hover:bg-primary-hover"
        href={company.phoneHref}
      >
        <svg
          aria-hidden="true"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          viewBox="0 0 24 24"
        >
          <path
            d="M6.6 3.5a1.9 1.9 0 0 1 1.7 1l.9 1.7a1.9 1.9 0 0 1-.4 2.3l-.9.8a12.3 12.3 0 0 0 5.1 5.1l.8-.9a1.9 1.9 0 0 1 2.3-.4l1.7.9a1.9 1.9 0 0 1 1 1.7v2.2a2.1 2.1 0 0 1-2.3 2.1A16.4 16.4 0 0 1 4.4 5.8 2.1 2.1 0 0 1 6.6 3.5Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="whitespace-nowrap">전화 상담</span>
      </a>
    </div>
  );
}
