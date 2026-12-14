"use client";

import { useMemo, useState } from "react";

import type { BankPack } from "@/lib/bank/types";

import { CopyButton } from "./copy-button";

/**
 * 전용 자료실.
 *
 * - 가진 코드가 여러 팩을 열면 위에서 팩을 고르고, 그 안에서 카테고리 탭을 쓴다.
 * - 복사 버튼은 프롬프트 본문만 복사한다(제목·팁 제외). 마크다운 기호 없는 순수 텍스트.
 * - 본문은 길어서 모바일에서 접어 두고, 필요할 때 펼친다.
 */
export function VaultExplorer({ packs }: { packs: BankPack[] }) {
  const [packId, setPackId] = useState(packs[0]?.id ?? "");
  const activePack = packs.find((pack) => pack.id === packId) ?? packs[0];
  const [categoryId, setCategoryId] = useState(activePack?.categories[0]?.id ?? "");
  const activeCategory =
    activePack?.categories.find((category) => category.id === categoryId) ?? activePack?.categories[0];
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const total = useMemo(
    () => activePack?.categories.reduce((count, category) => count + category.prompts.length, 0) ?? 0,
    [activePack],
  );

  if (!activePack) return null;

  function choosePack(id: string) {
    setPackId(id);
    const pack = packs.find((item) => item.id === id);
    setCategoryId(pack?.categories[0]?.id ?? "");
    setExpanded({});
  }

  return (
    <div>
      {packs.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="팩 선택">
          {packs.map((pack) => {
            const selected = pack.id === activePack.id;
            return (
              <button
                aria-selected={selected}
                className={`min-h-11 rounded-full border px-4 text-sm font-bold transition ${
                  selected
                    ? "border-[#123a8c] bg-[#123a8c] text-white"
                    : "border-[#d5dce7] bg-white text-[#334155] hover:border-[#123a8c]"
                }`}
                key={pack.id}
                onClick={() => choosePack(pack.id)}
                role="tab"
                type="button"
              >
                {pack.shortName}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-5 flex items-end justify-between gap-3 border-b border-[#e6eaf0] pb-3">
        <div>
          <p className="text-[12px] font-black tracking-[0.14em] text-[#315dff]">MY PROMPT PACK</p>
          <h2 className="mt-1 break-keep text-[22px] font-black text-[#123a8c]">{activePack.name}</h2>
          <p className="mt-1 text-sm text-[#697386]">프롬프트 {total}개 · 복사해서 그대로 붙여넣으세요</p>
        </div>
      </div>

      <div className="mt-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="카테고리">
        {activePack.categories.map((category) => {
          const selected = category.id === activeCategory?.id;
          return (
            <button
              aria-selected={selected}
              className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold transition ${
                selected ? "bg-[#edf2ff] text-[#123a8c] ring-1 ring-[#315dff]/30" : "bg-[#f1f5f9] text-[#475569] hover:bg-[#e6eaf0]"
              }`}
              key={category.id}
              onClick={() => setCategoryId(category.id)}
              role="tab"
              type="button"
            >
              {category.name}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-4">
        {activeCategory?.prompts.map((prompt, index) => {
          const open = expanded[prompt.id] ?? false;
          return (
            <article className="rounded-3xl border border-[#e6eaf0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6" key={prompt.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-[#8290a8]">
                    {String(index + 1).padStart(2, "0")} · {activeCategory.name}
                  </p>
                  <h3 className="mt-1 break-keep text-[19px] font-black leading-7 text-[#18243a]">{prompt.title}</h3>
                  <p className="mt-1 break-keep text-[14px] leading-6 text-[#697386]">{prompt.useCase}</p>
                </div>
                <CopyButton ariaLabel={`${prompt.title} 프롬프트 복사`} className="shrink-0" label="프롬프트 복사" text={prompt.body} />
              </div>

              <div
                className={`mt-4 overflow-hidden rounded-2xl bg-[#f7f9fc] p-4 text-[15px] leading-7 text-[#334155] transition ${
                  open ? "" : "max-h-[168px]"
                }`}
              >
                <pre className="whitespace-pre-wrap break-keep font-sans">{prompt.body}</pre>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  aria-expanded={open}
                  className="min-h-10 rounded-full px-3 text-sm font-bold text-[#123a8c] hover:bg-[#edf2ff]"
                  onClick={() => setExpanded((current) => ({ ...current, [prompt.id]: !open }))}
                  type="button"
                >
                  {open ? "접기" : "전체 보기"}
                </button>
                <p className="break-keep text-[13px] leading-6 text-[#b45309]">TIP · {prompt.tip}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
