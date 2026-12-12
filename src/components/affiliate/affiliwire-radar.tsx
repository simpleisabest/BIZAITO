"use client";

import { useEffect, useState } from "react";

type AffiliwireItem = {
  id: string;
  title: string;
  brand: string;
  models: string;
  date: string;
  url: string;
  summary: string;
};

/**
 * Affiliwire 제휴 프로그램 새 소식 위젯 (0원 공개 피드).
 *
 * - 화면이 뜬 뒤 `/api/affiliate/affiliwire` 만 읽는다(페이지 캐시에 영향 없음).
 * - 소식이 없거나 외부 피드가 죽으면 아무것도 그리지 않는다(빈 상자·오류 문구 없음).
 * - 우리 커미션과 무관한 외부 소식이므로 "제휴 수익" 같은 표현을 쓰지 않는다.
 */
export function AffiliwireRadar({ variant = "app" }: { variant?: "magazine" | "app" }) {
  const [items, setItems] = useState<AffiliwireItem[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/affiliate/affiliwire")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { items?: AffiliwireItem[] } | null) => {
        if (alive) setItems(Array.isArray(data?.items) ? data.items : []);
      })
      .catch(() => {
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!items || items.length === 0) return null;

  const magazine = variant === "magazine";
  const shell = magazine
    ? "rounded-3xl border border-slate-200 bg-white p-6"
    : "rounded-[var(--radius-card)] border border-border bg-surface p-5";
  const eyebrow = magazine ? "text-slate-500" : "text-text-muted";
  const titleColor = magazine ? "text-slate-950" : "text-foreground";
  const link = magazine ? "text-slate-800 hover:text-orange-700" : "text-foreground hover:text-primary";
  const meta = magazine ? "text-slate-400" : "text-text-muted";

  return (
    <aside aria-labelledby="affiliwire-radar" className={shell}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-[10px] font-black tracking-[0.2em] ${eyebrow}`}>AFFILIATE WIRE</p>
        <span className={`text-[10px] font-bold ${meta}`}>외부 공개 피드</span>
      </div>
      <h2 className={`mt-2 text-lg font-black tracking-tight ${titleColor}`} id="affiliwire-radar">
        새로 열린 제휴 프로그램
      </h2>
      <ul className="mt-3 divide-y divide-slate-100">
        {items.slice(0, 4).map((item) => (
          <li className="py-2.5" key={item.id}>
            <a
              className={`group flex flex-col gap-1 ${link}`}
              href={item.url}
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              <span className="flex flex-wrap items-baseline gap-x-2">
                {item.brand ? <span className="text-[12px] font-black">{item.brand}</span> : null}
                <span className="text-[13px] font-semibold leading-6 group-hover:underline">{item.title}</span>
              </span>
              <span className={`text-[11px] font-semibold ${meta}`}>
                {[item.date, item.models].filter(Boolean).join(" · ")}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className={`mt-3 text-[11px] leading-5 ${meta}`}>
        Affiliwire 공개 피드에서 자동으로 받아 표시합니다. 소개된 프로그램의 조건과 수수료는 해당 사이트에서 확인하세요.
      </p>
    </aside>
  );
}
