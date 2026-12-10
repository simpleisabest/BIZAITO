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
  buildPriceKrw: number;
  monthlyPriceKrw: number;
  firstPaymentKrw: number;
  summaryText: string;
};

const FunnelContext = createContext<FunnelContextValue | null>(null);

/**
 * 견적 계산기와 신청서가 같은 선택을 본다.
 *
 * 계산기에서 고른 구성이 아래 신청서에 그대로 붙고, 신청서에는 그 금액이 함께 저장된다.
 * 서버 컴포넌트 사이를 child로 넘겨도 되도록 감싸는 provider만 클라이언트로 둔다.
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
    const monthlyPriceKrw = blog.priceKrw + shorts.priceKrw;
    return {
      ...selection,
      setBuildId: (id) => setSelection((current) => ({ ...current, buildId: id })),
      setBlogId: (id) => setSelection((current) => ({ ...current, blogId: id })),
      setShortsId: (id) => setSelection((current) => ({ ...current, shortsId: id })),
      build,
      blog,
      shorts,
      buildPriceKrw: build.priceKrw,
      monthlyPriceKrw,
      firstPaymentKrw: build.priceKrw + monthlyPriceKrw,
      summaryText: `${build.label} + ${blog.label}(${blog.postsPerMonth}편) + ${
        shorts.priceKrw > 0 ? `숏폼 ${shorts.label}` : "숏폼 없음"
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
