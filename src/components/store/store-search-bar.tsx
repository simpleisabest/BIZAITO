"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { storeListHref, type StoreListingFilters } from "@/config/store-catalog";

export type StoreSearchStrings = {
  placeholder: string;
  button: string;
  clear: string;
  label: string;
};

const defaultStrings: StoreSearchStrings = {
  placeholder: "상품·앱·SaaS를 검색하세요 (예: 전자책, DB, 영어)",
  button: "검색",
  clear: "검색어 지우기",
  label: "스토어에서 상품·앱·SaaS 검색",
};

/**
 * 스토어 통합 검색창.
 *
 * 검색어를 제출하면 `/store?q=...`로 이동하고, 지금 고른 가격 필터·정렬·카테고리는
 * 그대로 유지한다. 입력 즉시가 아니라 제출 시 이동하는 이유: 결과를 서버에서
 * 만들기 때문에 검색어를 공유·뒤로가기로 재현할 수 있어야 한다.
 * 문구는 `market-copy.ts`에서 넘겨받는다(30개 언어 확장 대비).
 */
export function StoreSearchBar({
  filters,
  strings = defaultStrings,
}: {
  filters: StoreListingFilters;
  strings?: StoreSearchStrings;
}) {
  const router = useRouter();
  const [value, setValue] = useState(filters.query ?? "");

  function submit(nextQuery: string) {
    router.push(storeListHref({ ...filters, query: nextQuery.trim() }));
  }

  return (
    <form
      className="flex min-w-0 items-center gap-2 rounded-2xl bg-white py-1.5 pl-4 pr-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_12px_28px_-20px_rgba(15,23,42,0.3)] focus-within:ring-2 focus-within:ring-[#FF6F0F]/25"
      onSubmit={(event) => {
        event.preventDefault();
        submit(value);
      }}
      role="search"
    >
      <span aria-hidden="true" className="text-[15px] text-[#9aa6b8]">
        🔍
      </span>
      <label className="sr-only" htmlFor="store-search-input">
        {strings.label}
      </label>
      <input
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent py-2.5 text-[14px] text-[#0F172A] outline-none placeholder:text-[#9aa6b8]"
        id="store-search-input"
        name="q"
        onChange={(event) => setValue(event.target.value)}
        placeholder={strings.placeholder}
        type="search"
        value={value}
      />
      {value ? (
        <button
          aria-label={strings.clear}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#9aa6b8] hover:bg-[#f1f5f9]"
          onClick={() => {
            setValue("");
            submit("");
          }}
          type="button"
        >
          <span aria-hidden="true">✕</span>
        </button>
      ) : null}
      <button
        className="interactive-button inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] px-4 text-[13px] font-black text-white hover:bg-[#1b2740]"
        type="submit"
      >
        {strings.button}
      </button>
    </form>
  );
}
