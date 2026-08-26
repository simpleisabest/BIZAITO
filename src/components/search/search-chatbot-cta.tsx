"use client";

export function SearchChatbotCta() {
  return (
    <button
      className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl border border-primary/20 bg-white px-4 text-sm font-bold text-primary shadow-sm hover:border-primary/35 hover:bg-primary-soft"
      onClick={() => window.dispatchEvent(new Event("bizaito:open-chatbot"))}
      type="button"
    >
      BIZAITO AI에게 물어보세요
    </button>
  );
}
