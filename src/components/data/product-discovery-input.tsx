"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const productPrompts = [
  "숏폼 제작 고객을 찾고 싶어요",
  "홈페이지가 필요한 사업체를 찾고 싶어요",
  "AI 교육이 필요한 기업을 찾고 싶어요",
  "SaaS를 판매할 고객을 찾고 싶어요",
  "업무 자동화가 필요한 업체를 찾고 싶어요",
] as const;

function DataInputPrompt() {
  const [index, setIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = window.setInterval(() => {
      setTransitioning(true);
      transitionTimer.current = setTimeout(() => {
        setIndex((current) => (current + 1) % productPrompts.length);
        setTransitioning(false);
      }, 220);
    }, 4_200);

    return () => {
      window.clearInterval(interval);
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, []);

  return (
    <span aria-hidden="true" className="animated-search-placeholder pointer-events-none absolute inset-0 flex items-center px-4 text-sm text-text-muted sm:px-5 sm:text-base" data-transitioning={transitioning}>
      <span className="block truncate">{productPrompts[index]}</span>
    </span>
  );
}

export function ProductDiscoveryInput() {
  const [focused, setFocused] = useState(false);
  const [product, setProduct] = useState("");
  const [foundationNotice, setFoundationNotice] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product.trim()) return;
    setFoundationNotice(true);
  }

  return (
    <form className="mt-7" onSubmit={handleSubmit}>
      <label className="text-sm font-bold text-foreground" htmlFor="data-product-input">판매하려는 상품 또는 서비스</label>
      <div className="data-product-control mt-2 flex flex-col gap-2 rounded-2xl border border-border-strong bg-white p-2 shadow-sm sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          {!focused && !product ? <DataInputPrompt /> : null}
          <input
            aria-describedby={foundationNotice ? "data-foundation-notice" : undefined}
            className="min-h-12 w-full bg-transparent px-4 text-base text-foreground outline-none sm:px-5"
            id="data-product-input"
            onBlur={() => setFocused(false)}
            onChange={(event) => { setProduct(event.target.value); setFoundationNotice(false); }}
            onFocus={() => setFocused(true)}
            value={product}
          />
        </div>
        <button className="interactive-button min-h-12 rounded-xl bg-brand-gradient px-5 text-sm font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={!product.trim()} type="submit">
          내 상품으로 고객 찾기
        </button>
      </div>
      {foundationNotice ? (
        <div className="mt-3 rounded-xl border border-primary/15 bg-primary-soft px-4 py-3 text-sm leading-6 text-text-secondary" id="data-foundation-notice" role="status">
          입력 내용은 저장하거나 분석하지 않았습니다. 실제 Data Source와 Product Analysis Engine이 검증된 다음 단계에서 고객 탐색으로 연결됩니다.
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button className="min-h-11 cursor-not-allowed rounded-lg border border-border bg-white px-4 text-sm font-semibold text-text-muted" disabled type="button">사업체 직접 찾아보기</button>
        <span className="text-xs text-text-muted">실제 Search/Data Source 연결 후 제공</span>
      </div>
    </form>
  );
}
