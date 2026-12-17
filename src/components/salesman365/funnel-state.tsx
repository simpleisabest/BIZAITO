"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  findSalesman365BlogPlan,
  findSalesman365BuildPlan,
  findSalesman365ShortsPlan,
  salesman365Defaults,
} from "@/config/salesman365";

type FunnelSelection = {
  buildId: string;
  blogId: string;
  shortsId: string;
};

type FunnelContextValue = FunnelSelection & {
  setBuildId: (id: string) => void;
  setBlogId: (id: string) => void;
  setShortsId: (id: string) => void;
  build: ReturnType<typeof findSalesman365BuildPlan>;
  blog: ReturnType<typeof findSalesman365BlogPlan>;
  shorts: ReturnType<typeof findSalesman365ShortsPlan>;
  summaryText: string;
};

const FunnelContext = createContext<FunnelContextValue | null>(null);

/**
 * 신청서·계산기가 같은 선택을 본다.
 *
 * 계산기에서 고른 구성이 아래 신청서에 그대로 붙는다.
 * 금액은 여기서 계산하지 않는다 — 공개 화면에 가격을 두지 않고 상담에서 안내한다(2026-12-17 대표님 지시).
 */
export function Salesman365Provider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<FunnelSelection>({
    buildId: salesman365Defaults.buildId,
    blogId: salesman365Defaults.blogId,
    shortsId: salesman365Defaults.shortsId,
  });

  const value = useMemo<FunnelContextValue>(() => {
    const build = findSalesman365BuildPlan(selection.buildId);
    const blog = findSalesman365BlogPlan(selection.blogId);
    const shorts = findSalesman365ShortsPlan(selection.shortsId);
    return {
      ...selection,
      setBuildId: (id) => setSelection((current) => ({ ...current, buildId: id })),
      setBlogId: (id) => setSelection((current) => ({ ...current, blogId: id })),
      setShortsId: (id) => setSelection((current) => ({ ...current, shortsId: id })),
      build,
      blog,
      shorts,
      summaryText: `${blog.label} · 월 ${blog.postsPerMonth}편${
        shorts.clipsPerMonth > 0 ? ` + 숏폼 ${shorts.label}` : ""
      }`,
    };
  }, [selection]);

  return <FunnelContext.Provider value={value}>{children}</FunnelContext.Provider>;
}

export function useSalesman365Funnel(): FunnelContextValue {
  const value = useContext(FunnelContext);
  if (!value) throw new Error("useSalesman365Funnel must be used inside Salesman365Provider");
  return value;
}
