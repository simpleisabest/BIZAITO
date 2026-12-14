"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { FamilyProofGrid } from "@/components/seo-audit/family-proof-grid";
import { ShareQrTrigger } from "@/components/share/qr-panel";
import { salesman365BlogPlans, salesman365Payment, salesman365Won } from "@/config/salesman365";
import type { SeoAuditBlockedGuide, SeoAuditResult } from "@/lib/seo/audit";

/**
 * `/seo-audit` 무료 HTML·SEO 진단 퍼널의 화면.
 *
 * 2026-12-10 대표님 지시(마케팅 설계자 퍼널 전면 개편)
 *  - **진단 전에는 금액·상품 카드를 아예 그리지 않는다.** 첫 화면은 후크 → 문제 제기 →
 *    단 하나의 무료 행동(주소 입력 · 원샷 지우기 · 무료 진단)에만 집중한다.
 *  - 진단이 끝나면 러셀 브런슨 《마케팅 설계자》식 순서로만 설득한다.
 *      1단계 점수(충격) → 2단계 새는 곳(문제 구체화) → 3단계 만든 사람과 실측 증거(스토리·신뢰)
 *      → 4단계 받으시는 것(가치 스택) → 5단계 맨 마지막에만 금액과 신청.
 *  - 50대 이상 사장님이 보기 편하게 입력창 56px, 본문 16~17px, 큰 점수·굵은 제목.
 */

type Phase = "idle" | "loading" | "done" | "error" | "blocked";

/**
 * 2026-12-12 대표님 지시 — "같은 주소를 반복 이동해 검색 로봇이 못 들어가는" 사이트의 결과.
 * 진단 실패 문구 한 줄 대신, 점수 0점 카드에 원인·해결 가이드를 그린다.
 */
type BlockedResult = {
  url: string;
  host: string;
  guide: SeoAuditBlockedGuide;
};

/**
 * 가치 사다리 다음 칸(무인 유입 시스템)의 목적지.
 * 2026-12-10 대표님 지시 — 지금은 온라인 세일즈맨 365(`/salesman365`)로 보내고,
 * 별도 전용 도메인이 정해지면 이 두 줄만 바꾸면 된다.
 */
const VALUE_LADDER_NEXT = {
  label: "오토액션",
  url: "https://autoaction.site",
} as const;

/**
 * 0원 자체 이탈 분석 픽셀 — 2026-12-10 대표님 지시.
 * 외부 도구 없이 `/api/funnel`(D1)로 단계별 사건만 보낸다. 개인정보는 보내지 않는다.
 * 자동화 브라우저(QA)는 `navigator.webdriver` 로 걸러 테스트 행이 쌓이지 않게 한다.
 */
function track(event: string, step?: string, meta?: Record<string, string | number | boolean | null>) {
  if (typeof window === "undefined") return;
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return;
  try {
    const body = JSON.stringify({ event, step, path: window.location.pathname, meta });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/funnel", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/funnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // 분석은 화면을 방해하지 않는다.
  }
}

function scoreTone(score: number) {
  if (score >= 85) return { ring: "#059669", chip: "bg-[#ecfdf3] text-[#067647] border-[#bbe9cd]", text: "text-[#067647]" };
  if (score >= 70) return { ring: "#2563eb", chip: "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]", text: "text-[#1d4ed8]" };
  if (score >= 50) return { ring: "#d97706", chip: "bg-[#fff8eb] text-[#b45309] border-[#fde3b0]", text: "text-[#b45309]" };
  return { ring: "#dc2626", chip: "bg-[#fef2f2] text-[#b42318] border-[#fcc9c9]", text: "text-[#b42318]" };
}

/**
 * 3단계 증거 — 대표님이 직접 만들고 운영하는 사이트 전체.
 * 2026-12-10 지시로 목록·점수를 `src/config/seo-proof-sites.ts` 한 곳으로 뺐다.
 * (“💯 전 사이트 SEO 전수조사·100점 달성”이 끝나면 그 파일의 score만 고치면 된다.)
 */

/**
 * 4단계 가치 스택 — 금액을 말하기 전에 "받으시는 것"을 하나씩 쌓는다.
 * `gap`은 "이게 없으면 생기는 일"이다. 겁을 주는 말이 아니라 실제로 확인한 사실만 적는다.
 */
const valueStack = [
  {
    no: "01",
    title: "검색·AI 노출 100점 기술 정비",
    body: "진단에서 지적된 항목을 그대로 고칩니다. 한글 표시, 검색 로봇 안내판, 가게 지도, 카톡 미리보기, 휴대폰 화면까지 — 지금 새고 있는 곳을 하나도 남기지 않고 정리합니다.",
    gap: "이걸 안 하면: 아무리 예쁜 홈페이지도 검색 결과에 뜨지 않습니다.",
  },
  {
    no: "02",
    title: "매일 자동으로 쌓이는 블로그 시스템",
    body: "홈페이지를 고쳐 놓기만 하면 몇 달 뒤엔 다시 조용해집니다. 업종과 지역에 맞는 글을 하루 1편부터 매일 자동으로 발행해, 검색엔진과 AI가 계속 찾아오게 만듭니다. 사장님이 글을 쓸 필요는 없습니다.",
    gap: "이걸 안 하면: 첫 달은 올라가다가 서서히 잊힙니다.",
  },
  {
    no: "03",
    title: "휴대폰 앱 같은 화면 · 공유 카드 · 상담 알림",
    body: "휴대폰에서 앱처럼 설치되고, 카톡으로 보내면 제목·소개 글·대표 사진이 뜨고, 새 문의가 들어오면 바로 알림이 옵니다. 업종에 맞춰 손님이 문의까지 가는 길을 한 줄로 만듭니다.",
    gap: "이걸 안 하면: 링크를 받은 손님이 설명 없이 지나갑니다.",
  },
  {
    no: "04",
    title: "보너스 — 3일 완성 · 오픈 전 100점 실측 리포트",
    body: "작업이 끝나면 끝이 아닙니다. 이 진단 도구로 다시 재서, 오픈 전에 몇 점인지·무엇이 남았는지 사장님께 그대로 보여 드립니다. 3일 안에 마칩니다.",
    gap: "이걸 안 하면: 열어 놓고도 잘 된 건지 모른 채 몇 달이 갑니다.",
  },
] as const;

async function copyPlainText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // http 환경·권한 없음 → 임시 입력창으로 복사(마크다운 기호 없는 순수 텍스트).
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    return true;
  } catch {
    return false;
  }
}

/**
 * 100점 만점 점수 원형 뱃지 — 결과 첫 화면(hero)에서는 더 크게 쓴다.
 *
 * 2026-12-10 대표님 지시(캡처 1000151116): `100` 세 자리의 `1`이 초록 원 테두리에 닿았다.
 *  - 원(svg)은 칸 크기에 맞춰 함께 줄어들게 하고(`size-full`), 세 자리일 때만 글자를 한 단계 줄인다.
 *  - 세로 가운데 정렬은 점수+단위 묶음을 통째로 해서, 어떤 자리수든 원 안에 여유가 남는다.
 */
function ScoreRing({ score, variant = "inline" }: { score: number; variant?: "inline" | "hero" }) {
  const hero = variant === "hero";
  const tone = scoreTone(score);
  const radius = 52;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);
  const threeDigits = score >= 100;
  return (
    <div
      className={
        hero
          ? "relative grid size-[196px] shrink-0 place-items-center sm:size-[216px]"
          : "relative mx-auto grid size-[156px] shrink-0 place-items-center sm:mx-0 sm:size-[172px]"
      }
    >
      <svg aria-hidden="true" className="absolute inset-0 size-full -rotate-90" viewBox="0 0 168 168">
        <circle cx="84" cy="84" fill="none" r={radius} stroke="#e8edf7" strokeWidth={strokeWidth} />
        <circle
          cx="84"
          cy="84"
          fill="none"
          r={radius}
          stroke={tone.ring}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="relative flex flex-col items-center justify-center px-3 text-center leading-none">
        <p
          className={`font-black leading-none tracking-[-0.01em] tabular-nums ${
            hero
              ? threeDigits
                ? "text-[42px] sm:text-[46px]"
                : "text-[52px] sm:text-[58px]"
              : threeDigits
                ? "text-[34px] sm:text-[38px]"
                : "text-[44px] sm:text-[50px]"
          } ${tone.text}`}
        >
          {score}
        </p>
        <p className={`mt-1.5 font-black tracking-[0.1em] text-[#8290a8] ${hero ? "text-[12.5px]" : "text-[11.5px]"}`}>
          / 100점
        </p>
      </div>
    </div>
  );
}

/** 신청 뒤 "진행 상황 알림" — 브라우저 알림 허용만 담당한다(보내는 창구는 카카오톡·문자). */
function ProgressAlertButton() {
  const [state, setState] = useState<"idle" | "granted" | "denied" | "unsupported">("idle");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!("Notification" in window)) {
        setState("unsupported");
        return;
      }
      if (Notification.permission === "granted") setState("granted");
      else if (Notification.permission === "denied") setState("denied");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function ask() {
    if (!("Notification" in window)) return;
    try {
      const permission = await Notification.requestPermission();
      setState(permission === "granted" ? "granted" : permission === "denied" ? "denied" : "idle");
    } catch {
      setState("unsupported");
    }
  }

  if (state === "unsupported") {
    return <span className="self-center text-[12px] text-[#8290a8]">이 브라우저는 알림을 지원하지 않습니다.</span>;
  }
  if (state === "granted") {
    return (
      <span className="inline-flex min-h-[48px] items-center rounded-xl border border-[#bbe9cd] bg-[#ecfdf3] px-4 py-2.5 text-[13px] font-black text-[#067647]">
        휴대폰 알림 켜짐
      </span>
    );
  }
  return (
    <button
      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13.5px] font-black text-[#123a8c] hover:bg-[#f4f7ff]"
      onClick={ask}
      type="button"
    >
      {state === "denied" ? "브라우저 알림 다시 켜기" : "휴대폰 알림 켜기"}
    </button>
  );
}

function AutoBlogExplainer() {
  const features = [
    {
      no: "01",
      title: "업종·지역 맞춤 글을 매일 자동 발행",
      body: "프랜차이즈·숙박·병원·제조처럼 업종이 분명한 사업은 손님이 검색하는 말도 분명합니다. 그 업종과 지역 키워드로 하루 1편부터 매일 글이 올라갑니다. 사장님이 글을 쓸 필요는 없습니다.",
      visual: (
        <div className="grid grid-cols-7 gap-1">
          {["월", "화", "수", "목", "금", "토", "일"].map((day, index) => (
            <div className="text-center" key={day}>
              <p className="text-[10px] font-bold text-[#8290a8]">{day}</p>
              <span
                className={`mt-1 grid h-8 place-items-center rounded-lg text-[10px] font-black text-white ${
                  index < 5 ? "bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)]" : "bg-[#dbe4f7] text-[#5b6779]"
                }`}
              >
                글
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      no: "02",
      title: "9:16 썸네일과 본문 이미지까지 자동 구성",
      body: "글마다 릴스·쇼츠·인스타 규격(9:16) 썸네일과 본문 사진을 자동으로 맞춥니다. 사진을 찍어 올릴 시간이 없어도, 비어 있는 이미지 없이 나갑니다.",
      visual: (
        <div className="flex items-end gap-2">
          <div className="grid h-24 w-[54px] place-items-center rounded-lg bg-[linear-gradient(150deg,#7a42e8_0%,#db2777_100%)] text-[9px] font-black text-white">
            9:16
          </div>
          <div className="grid h-16 w-[54px] place-items-center rounded-lg bg-[linear-gradient(150deg,#315dff_0%,#0ea5e9_100%)] text-[9px] font-black text-white">
            본문
          </div>
          <div className="grid h-16 w-[54px] place-items-center rounded-lg bg-[linear-gradient(150deg,#059669_0%,#0ea5e9_100%)] text-[9px] font-black text-white">
            카드
          </div>
        </div>
      ),
    },
    {
      no: "03",
      title: "구글·네이버·AI 검색에 잘 잡히게 정리",
      body: "모든 글마다 검색엔진에 알려 주는 정리와, 업체 정보를 AI가 정확히 읽도록 하는 안내를 함께 붙입니다. 구글·네이버는 물론 ChatGPT 같은 AI 검색이 업체 정보와 글을 정확히 읽고 인용하기 좋은 형태가 됩니다.",
      visual: (
        <div className="flex flex-wrap gap-1.5">
          {["Google", "NAVER", "ChatGPT", "AI 검색"].map((name) => (
            <span
              className="rounded-full border border-[#dbe4f7] bg-white px-2.5 py-1 text-[11px] font-black text-[#123a8c]"
              key={name}
            >
              {name}
            </span>
          ))}
          <span className="rounded-full border border-[#bbe9cd] bg-[#ecfdf3] px-2.5 py-1 text-[11px] font-black text-[#067647]">
            검색에 잘 잡힘
          </span>
        </div>
      ),
    },
    {
      no: "04",
      title: "모든 글 하단에 1:1 문의 · DB 수집 CTA 자동 부착",
      body: "글을 읽은 손님이 다른 곳으로 나가지 않도록, 모든 글 끝에 1:1 문의 버튼과 신청 폼을 붙입니다. 남긴 연락처는 한곳에 쌓여 다음 영업의 재료가 됩니다.",
      visual: (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
          <span className="rounded-lg bg-[#eef3ff] px-2 py-1 text-[#123a8c]">글</span>
          <span aria-hidden="true" className="text-[#a8b2c4]">
            →
          </span>
          <span className="rounded-lg bg-[#f7f0ff] px-2 py-1 text-[#6d28d9]">문의</span>
          <span aria-hidden="true" className="text-[#a8b2c4]">
            →
          </span>
          <span className="rounded-lg bg-[#ecfdf3] px-2 py-1 text-[#067647]">연락처 DB</span>
        </div>
      ),
    },
  ] as const;

  return (
    <section className="mt-4 rounded-2xl border border-[#e0d7fb] bg-[linear-gradient(160deg,#f7f4ff_0%,#f4f8ff_55%,#fff6fb_100%)] p-4 sm:p-6">
      <p className="text-[12px] font-black tracking-[0.16em] text-[#6d28d9]">AUTO BLOG · 자동 블로그</p>
      <h3 className="mt-2 text-[21px] font-black leading-[1.3] tracking-tight text-[#121a2e] sm:text-[25px]">
        홈페이지를 고쳐도,
        <br className="sm:hidden" /> 새 글이 없으면 검색은 잊습니다.
      </h3>
      <p className="mt-2 max-w-[44rem] text-[14px] leading-7 text-[#4b5563]">
        그래서 업그레이드에 <strong className="font-black text-[#18243a]">매일 글이 쌓이는 자동 블로그</strong>를
        함께 붙입니다. 사장님이 할 일은 없습니다. 아래 네 가지가 자동으로 돌아갑니다.
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {features.map((feature) => (
          <article
            className="rounded-2xl border border-white bg-white/85 p-4 shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
            key={feature.no}
          >
            <span className="grid size-8 place-items-center rounded-xl bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)] text-[11.5px] font-black text-white">
              {feature.no}
            </span>
            <h4 className="mt-2.5 text-[15.5px] font-black leading-6 text-[#121a2e]">{feature.title}</h4>
            <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">{feature.body}</p>
            <div className="mt-3 rounded-xl bg-[#fbfcff] p-2.5">{feature.visual}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SeoAuditApp() {
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<SeoAuditResult | null>(null);
  /** 접속 불가(무한 이동) 진단 결과 — 점수 카드로 보여 준다. */
  const [blocked, setBlocked] = useState<BlockedResult | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [scope, setScope] = useState("seo");
  const [memo, setMemo] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [submitted, setSubmitted] = useState<{ id: string; email: string; name: string } | null>(null);
  const [copied, setCopied] = useState("");
  /** “비자이토 100점 직접 재보기”로 넘어갔을 때, 돌아올 내 사이트 결과를 잠시 들고 있는다. */
  const [returnResult, setReturnResult] = useState<SeoAuditResult | null>(null);
  const [verifying, setVerifying] = useState(false);
  /** ⚔️ 경쟁사 비교 — 같은 진단 엔진으로 경쟁사 주소도 재서 1:1로 보여 준다. */
  const [rivalUrl, setRivalUrl] = useState("");
  const [rival, setRival] = useState<SeoAuditResult | null>(null);
  const [rivalPhase, setRivalPhase] = useState<"idle" | "loading" | "error">("idle");
  const [rivalError, setRivalError] = useState("");

  const applyTracked = useRef(false);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const urlInputRef = useRef<HTMLInputElement | null>(null);

  /** 화면 진입·이탈 지점(스크롤 깊이) 기록 — 0원 자체 분석. */
  useEffect(() => {
    track("view", "landing");
    const onLeave = () => {
      const doc = document.documentElement;
      const depth = Math.round((window.scrollY / Math.max(1, doc.scrollHeight - window.innerHeight)) * 100);
      track("leave", "landing", { depth: Number.isFinite(depth) ? depth : 0 });
    };
    window.addEventListener("pagehide", onLeave);
    return () => window.removeEventListener("pagehide", onLeave);
  }, []);

  /** 5단계(금액·신청)까지 내려왔는지 — 여기까지 와서 나가는 사람이 가장 아깝다. */
  useEffect(() => {
    if (phase !== "done") return;
    const target = document.getElementById("price") ?? document.getElementById("apply");
    if (!target || typeof IntersectionObserver === "undefined") return;
    let fired = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (fired || !entries.some((entry) => entry.isIntersecting)) return;
        fired = true;
        track("plan_view", "price");
      },
      { threshold: 0.4 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [phase]);

  const done = result !== null && phase === "done";
  /**
   * 2026-12-10 대표님 지시
   *  - 100점이면 "완벽합니다! 현재 홈페이지에 문제가 없습니다." 만 깔끔하게 보여 주고
   *    문제 해결·상품·금액 섹션은 아예 그리지 않는다(신뢰 극대화).
   *  - 99점 이하(80~99 포함)는 5단계 설득 퍼널을 보여 준다.
   */
  const perfect = done && (result?.score ?? 0) >= 100;

  /**
   * 2026-12-10 대표님 확정 — 전화 없는 3단계 자동 견적.
   * 소형(1~10p) 330,000원 · 중형(11~30p) 550,000원 · 31p+ 는 숫자 없이 카톡·메일 별도 견적.
   * 금액은 진단으로 확인된 추정 페이지 수로만 정하고, 가치 스택 뒤 맨 마지막에만 보여 준다.
   */
  const pagePlan = useMemo(() => {
    const pages = result?.scale.pages ?? null;
    if (pages === null) {
      return { id: "consult", title: "맞춤 견적", price: null as string | null, note: "페이지 수를 확인하지 못해 범위 확인 후 견적을 드립니다.", tier: "확인 필요" };
    }
    if (pages <= 10) {
      return { id: "small", title: "소형 사이트 정비", price: salesman365Won(330_000), note: "1~10페이지 · 부가세 포함", tier: "소형" };
    }
    if (pages <= 30) {
      return { id: "medium", title: "중형 사이트 정비", price: salesman365Won(550_000), note: "11~30페이지 · 부가세 포함", tier: "중형" };
    }
    return {
      id: "large",
      title: "대규모 사이트 정비",
      price: null as string | null,
      note: "31페이지 이상 대규모 사이트 · 카톡 채널/이메일 자동 견적 신청",
      tier: "대형",
    };
  }, [result]);

  const scopeOptions = useMemo(
    () => [
      {
        id: "seo",
        title: "검색·AI 100점 정비",
        note: "진단에서 지적된 항목을 전 페이지에 일괄 반영합니다(3일).",
        price: pagePlan.price ?? pagePlan.note,
        deposit: pagePlan.price ?? "범위 확정 후 안내",
      },
      {
        id: "seo-blog",
        title: "100점 정비 + 매일 자동 블로그",
        note: "정비 뒤 매일 글이 쌓이는 구독을 함께(선택).",
        price: `${pagePlan.price ?? pagePlan.note} + 월 ${salesman365Won(salesman365BlogPlans[0]?.priceKrw ?? 33_000)}부터`,
        deposit: pagePlan.price ?? "범위 확정 후 안내",
      },
      {
        id: "multi",
        title: "여러 사이트·쇼핑몰·예약 시스템",
        note: "지점·상품군이 여러 곳이면 규모별 상담으로 진행합니다.",
        price: "규모별 맞춤 견적 · 상담 신청",
        deposit: "범위 확정 후 안내",
      },
    ],
    [pagePlan],
  );

  async function runAudit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReturnResult(null);
    await auditAddress(url);
  }

  /** 접속 불가 카드를 닫고 입력 화면으로 돌아간다. */
  function resetBlocked() {
    setBlocked(null);
    setPhase("idle");
    setError("");
    setUrl("");
    window.setTimeout(() => {
      document.getElementById("audit-start")?.scrollIntoView({ behavior: "smooth", block: "start" });
      urlInputRef.current?.focus();
    }, 60);
  }

  /**
   * 주소 하나를 실제로 진단한다.
   * 2026-12-10 대표님 지시 — “지금 바로 www.bizaito.com 점수 재보기” 버튼도 이 함수를 그대로 쓴다.
   * 즉 버튼을 누르면 같은 엔진이 그 자리에서 비자이토 사이트를 다시 재고, 100점을 눈앉에 보여 준다.
   */
  async function auditAddress(address: string) {
    if (phase === "loading") return;
    const trimmed = address.trim();
    if (!trimmed) {
      setError("진단할 홈페이지 주소를 입력해 주세요.");
      setPhase("error");
      return;
    }

    setPhase("loading");
    setError("");
    setResult(null);
    setBlocked(null);
    setSubmitted(null);
    track("audit_start", "input", { url: trimmed.slice(0, 60) });

    try {
      const response = await fetch("/api/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            message?: string;
            audit?: SeoAuditResult | null;
            blocked?: { code?: string; host?: string } & SeoAuditBlockedGuide;
          }
        | null;
      if (response.ok && payload?.ok && payload.blocked?.headline) {
        // 같은 주소를 반복 이동하는 사이트 — 실패가 아니라 ‘접속 불가’ 진단 결과로 보여 준다.
        setBlocked({
          url: trimmed,
          host: payload.blocked.host || trimmed,
          guide: {
            headline: payload.blocked.headline,
            reason: payload.blocked.reason,
            flow: payload.blocked.flow ?? [],
            fixes: payload.blocked.fixes ?? [],
            requestText: payload.blocked.requestText ?? "",
          },
        });
        track("audit_blocked", "result", { reason: payload.blocked.code ?? "redirect_loop" });
        setPhase("blocked");
        window.setTimeout(() => {
          document.getElementById("audit-blocked")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
        return;
      }
      if (!response.ok || !payload?.ok || !payload.audit) {
        setError(payload?.message ?? "진단하지 못했습니다. 주소를 확인하고 다시 시도해 주세요.");
        track("audit_error", "error", { reason: (payload?.message ?? "").slice(0, 40) });
        setPhase("error");
        return;
      }
      setResult(payload.audit);
      track("audit_done", "result", { score: payload.audit.score, pages: payload.audit.scale.pages ?? -1 });
      setUrl(payload.audit.finalUrl);
      // 진단이 끝나면 추천 묶음을 자동으로 골라 둔다(사장님이 다시 고르지 않아도 되게).
      setScope("seo");
      setSiteUrl(payload.audit.finalUrl);
      setPhase("done");
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      setError("네트워크가 끊겼습니다. 잠시 뒤 다시 시도해 주세요.");
      setPhase("error");
    }
  }

  /** 경쟁사 주소 하나를 같은 엔진으로 잰다(내 점수와 나란히 보여 주기 위해). */
  async function compareRival(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rivalPhase === "loading") return;
    const target = rivalUrl.trim();
    if (!target) {
      setRivalError("경쟁사 사이트 주소를 넣어 주세요.");
      setRivalPhase("error");
      return;
    }
    setRivalPhase("loading");
    setRivalError("");
    setRival(null);
    track("compare_start", "compare");
    try {
      const response = await fetch("/api/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; audit?: SeoAuditResult; blocked?: { headline?: string } }
        | null;
      if (response.ok && payload?.ok && payload.blocked?.headline) {
        setRivalError(`${payload.blocked.headline} — 점수를 매길 수 없습니다.`);
        setRivalPhase("error");
        return;
      }
      if (!response.ok || !payload?.ok || !payload.audit) {
        setRivalError(payload?.message ?? "경쟁사 사이트를 재지 못했습니다. 주소를 확인해 주세요.");
        setRivalPhase("error");
        return;
      }
      setRival(payload.audit);
      track("compare_done", "compare", { mine: result?.score ?? -1, rival: payload.audit.score });
      setRivalPhase("idle");
    } catch {
      setRivalError("네트워크가 끊겼습니다. 잠시 뒤 다시 시도해 주세요.");
      setRivalPhase("error");
    }
  }

  async function submitLead(event: React.FormEvent<HTMLFormElement>) {    event.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      setLeadError("성함을 입력해 주세요.");
      return;
    }
    if (!/^[0-9+\-\s()]{8,20}$/.test(phone.trim())) {
      setLeadError("연락처(휴대폰)를 확인해 주세요.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      setLeadError("리포트를 받으실 이메일 주소를 확인해 주세요.");
      return;
    }
    if (!privacy) {
      setLeadError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }

    setSubmitting(true);
    setLeadError("");

    const selected = scopeOptions.find((option) => option.id === scope);
    const issueSummary = (result?.priorities ?? [])
      .slice(0, 3)
      .map((priority) => `${priority.label}(-${priority.gain}점)`)
      .join(", ");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          siteUrl: siteUrl.trim() || url.trim() || undefined,
          source: "seo-audit",
          inquiryType: "무료 홈페이지 진단 → 업그레이드 상담",
          auditScore: result?.score,
          memo: [
            result
              ? `진단 ${result.score}점 (${result.grade}) · 추정 ${result.scale.pages === null ? "페이지 확인 중" : `약 ${result.scale.pages}페이지(${result.scale.label})`}`
              : "",
            selected ? `희망 범위: ${selected.title}` : "",
            issueSummary ? `주요 문제: ${issueSummary}` : "",
            memo.trim(),
          ]
            .filter(Boolean)
            .join(" · ")
            .slice(0, 380),
          locale: (navigator.language || "ko").split("-")[0],
          marketingConsent: marketing,
          privacyConsent: privacy,
          referrer: document.referrer || undefined,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; lead?: { id: string; name: string; email: string } }
        | null;
      if (!response.ok || !payload?.ok || !payload.lead) {
        setLeadError(payload?.message ?? "신청을 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
        setSubmitting(false);
        return;
      }
      setSubmitted(payload.lead);
      track("apply_submit", "apply", { score: result?.score ?? -1, plan: selected?.id ?? "" });
      setSubmitting(false);
      window.setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } catch {
      setLeadError("네트워크가 끊겼습니다. 잠시 뒤 다시 시도해 주세요.");
      setSubmitting(false);
    }
  }

  const tone = result ? scoreTone(result.score) : scoreTone(0);
  const failing = result?.items.filter((item) => item.earned < item.max) ?? [];
  const stepTag = "text-[12px] font-black tracking-[0.16em] text-[#315dff]";
  const selectedOption = scopeOptions.find((option) => option.id === scope) ?? scopeOptions[0];
  const smsNote = (siteUrl || url || "사이트").trim();
  return (
    <div className="min-w-0">
      {/* ── 진단 입력: 진단 전에는 이것 하나만 보인다(금액·상품 카드 없음) ───── */}
      <div
        className="scroll-mt-24 rounded-[28px] border border-[#dbe4f7] bg-white p-4 shadow-[0_24px_60px_rgba(15,27,62,0.12)] sm:p-6"
        id="audit-start"
      >
        <form className="grid gap-3" onSubmit={runAudit}>
          <div className="grid gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <label className="text-[13.5px] font-black text-[#18243a]" htmlFor="audit-url">
                진단할 홈페이지 주소
              </label>
              <span className="text-[11.5px] font-bold text-[#8290a8]">주소를 넣고 10초면 끝납니다</span>
            </div>
            <div className="relative">
              <input
                autoComplete="url"
                className="seo-audit-url min-h-[56px] w-full rounded-2xl border-2 border-[#d5dce7] bg-white py-3 pl-4 pr-16 text-[17px] font-bold text-[#18243a] outline-none placeholder:font-semibold placeholder:text-[#a8b2c4] focus:border-[#315dff] focus:ring-4 focus:ring-[#315dff]/15"
                id="audit-url"
                inputMode="url"
                onChange={(event) => setUrl(event.target.value)}
                placeholder="www.내회사.co.kr"
                ref={urlInputRef}
                type="text"
                value={url}
              />
              {/* 2026-12-11 대표님 지시 — 음성(마이크) 버튼을 빼고, 입력칸을 한 번에 비우는
                  휴지통 버튼을 같은 자리에 둔다. 다른 주소로 다시 진단할 때 백스페이스를
                  여러 번 누르지 않아도 되고, 누르면 바로 입력칸에 커서가 돌아간다. */}
              <button
                aria-label="입력한 주소 모두 지우기"
                className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-xl border border-[#e3e8f2] bg-[#f4f7ff] text-[#5b6779] transition hover:border-[#cfd9ee] hover:bg-[#eef3ff] hover:text-[#123a8c] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#e3e8f2] disabled:hover:bg-[#f4f7ff] disabled:hover:text-[#5b6779]"
                disabled={!url || phase === "loading"}
                onClick={() => {
                  setUrl("");
                  if (phase === "error" || phase === "blocked") {
                    setPhase("idle");
                    setError("");
                    setBlocked(null);
                  }
                  urlInputRef.current?.focus();
                }}
                title="입력한 주소 모두 지우기"
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path d="M4 7h16" />
                  <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
              </button>
            </div>
          </div>
          <button
            className="flex min-h-[64px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[18px] font-black text-white shadow-[0_14px_34px_rgba(49,93,255,0.34)] transition hover:brightness-105 disabled:opacity-70"
            disabled={phase === "loading"}
            type="submit"
          >
            {phase === "loading" ? "진단하는 중…" : "무료 진단 바로 시작"}
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="mt-3 text-center text-[12.5px] leading-5 text-[#8290a8]">
          가입·로그인 없이 바로 됩니다. 서버가 실제로 우리 홈페이지 첫 화면과 검색 안내판·가게 지도를 열어 봅니다.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {["가입 없이", "실제 서버 실측", "100점 만점", "무료"].map((chip) => (
            <span
              className="rounded-full border border-[#e3e8f2] bg-[#f8faff] px-3 py-1.5 text-[12px] font-bold text-[#123a8c]"
              key={chip}
            >
              ✓ {chip}
            </span>
          ))}
          <ShareQrTrigger
            className="rounded-full border border-[#e3e8f2] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#5b6779] hover:bg-[#f4f7ff]"
            label="이 진단 도구 공유"
          />
        </div>

        {phase === "loading" ? (
          <div aria-live="polite" className="mt-4 rounded-2xl border border-[#dbe4f7] bg-[#f8faff] p-4">
            <ul className="grid gap-2 text-[13.5px] font-semibold text-[#3f4a5a]">
              {["홈페이지 첫 화면을 열어 보는 중", "검색 안내판 · 가게 지도 확인 중", "한글 표시 · 휴대폰 화면 · 공유 설정 확인 중"].map(
                (step, index) => (
                  <li className="flex items-center gap-2" key={step}>
                    <span
                      className="inline-block size-2.5 animate-pulse rounded-full bg-[#315dff]"
                      style={{ animationDelay: `${index * 180}ms` }}
                    />
                    {step}
                  </li>
                ),
              )}
            </ul>
            <p className="mt-2 text-[12px] text-[#8290a8]">보통 2~6초면 끝납니다.</p>
          </div>
        ) : null}

        {phase === "error" && error ? (
          <p className="mt-4 rounded-2xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13.5px] font-semibold leading-6 text-[#b91c1c]">
            {error}
          </p>
        ) : null}

        {/* 진단 전 안내 — 약속만 한다. 금액·상품은 진단이 끝난 뒤 맨 마지막에 한 번만 나온다. */}
        {!done && phase !== "blocked" ? (
          <div className="mt-4 rounded-2xl border border-[#e6ebf5] bg-[#fbfcff] p-4">
            <p className="text-[13px] font-black text-[#18243a]">주소만 넣으면 이 세 가지가 바로 나옵니다</p>            <ul className="mt-2 grid gap-1.5">
              {[
                "지금 내 홈페이지가 몇 점인지 (100점 만점)",
                "손님과 검색이 어디서 끊기고 있는지",
                "무엇부터 손대면 가장 빨리 올라가는지",
              ].map((line, index) => (
                <li className="flex items-start gap-2 text-[13.5px] font-semibold leading-6 text-[#3f4a5a]" key={line}>
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#eef3ff] text-[11px] font-black text-[#123a8c]">
                    {index + 1}
                  </span>
                  {line}
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[12.5px] font-bold leading-5 text-[#067647]">
              진단은 무료입니다. 결제창도, 상품 안내도 없습니다.
            </p>
          </div>
        ) : null}
      </div>

      {/*
       * 2026-12-12 대표님 지시 — 접속 불가(같은 주소 반복 이동) 결과 카드.
       * “리다이렉트가 너무 많습니다” 한 줄 대신 0점 카드 + 원인 3단계 + 서버에 요청할 문장까지.
       */}
      {phase === "blocked" && blocked ? (
        <div className="mt-6 scroll-mt-24" id="audit-blocked">
          <section className="overflow-hidden rounded-[28px] border-2 border-[#f4b8b8] bg-[linear-gradient(160deg,#fff5f5_0%,#fffaf3_58%,#f7f9ff_100%)] px-4 py-7 shadow-[0_24px_60px_rgba(180,35,24,0.12)] sm:px-7 sm:py-9">
            <p className="text-center text-[12px] font-black tracking-[0.16em] text-[#b42318]">진단 결과 · 접속 불가</p>
            <h2 className="mx-auto mt-2 max-w-[34rem] text-center text-[19px] font-black leading-[1.5] break-keep text-[#121a2e] sm:text-[24px]">
              {blocked.guide.headline}
            </h2>
            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f4b8b8] bg-white px-3.5 py-1.5 text-[12.5px] font-black text-[#b42318]">
                ⚠ 치명적 오류 · 검색 노출 0점
              </span>
            </div>

            <div className="mt-5 grid place-items-center">
              <ScoreRing score={0} variant="hero" />
            </div>
            <p className="mx-auto mt-3 max-w-[30rem] break-keep text-center text-[13px] font-bold leading-6 text-[#8a4a44]">
              검색 로봇이 첫 화면을 열지 못해 <strong className="font-black text-[#b42318]">측정할 수 있는 항목이 하나도 없습니다.</strong>
              <br className="sm:hidden" /> 그래서 점수를 0점으로 표시합니다.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="rounded-full border border-[#e3e8f2] bg-white px-3 py-1 text-[12.5px] font-bold text-[#5b6779]">
                {blocked.host}
              </span>
              <span className="rounded-full border border-[#e3e8f2] bg-white px-3 py-1 text-[12.5px] font-bold text-[#5b6779]">
                접속 불가
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-[#f6d6cf] bg-white p-4">
              <p className="text-[14.5px] font-black leading-6 text-[#18243a]">왜 이렇게 됐나요?</p>
              <p className="mt-1.5 break-keep text-[13.5px] leading-7 text-[#4b5563]">{blocked.guide.reason}</p>
            </div>

            <div className="mt-3 rounded-2xl border border-[#e6ebf5] bg-white p-4">
              <p className="text-[14.5px] font-black leading-6 text-[#18243a]">지금 손님과 검색 로봇에게 벌어지는 일</p>
              <ol className="mt-2.5 grid gap-1.5">
                {blocked.guide.flow.map((line, index) => (
                  <li className="flex items-start gap-2.5" key={line}>
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#fdf0ee] text-[11.5px] font-black text-[#b42318]">
                      {index + 1}
                    </span>
                    <span className="min-w-0 break-keep text-[13.5px] leading-6 text-[#3f4a5a]">{line}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-3 rounded-2xl border border-[#c9d8ff] bg-[#f4f7ff] p-4">
              <p className="text-[14.5px] font-black leading-6 text-[#123a8c]">고치는 방법</p>
              <ol className="mt-2.5 grid gap-2">
                {blocked.guide.fixes.map((line, index) => (
                  <li className="flex items-start gap-2.5" key={line}>
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white text-[11.5px] font-black text-[#123a8c]">
                      {index + 1}
                    </span>
                    <span className="min-w-0 break-keep text-[13.5px] leading-6 text-[#3f4a5a]">{line}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-3 rounded-xl border border-[#dbe4f7] bg-white p-3.5">
                <p className="text-[12px] font-black tracking-[0.08em] text-[#8290a8]">서버 관리자에게 보낼 문장</p>
                <p className="mt-1.5 break-keep rounded-lg bg-[#f8faff] px-3 py-2.5 text-[13px] font-semibold leading-6 text-[#3f4a5a]">
                  {blocked.guide.requestText}
                </p>
                <button
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-xl border border-[#315dff] bg-white px-4 py-2.5 text-[13.5px] font-black text-[#123a8c] hover:bg-[#f4f7ff]"
                  onClick={async () => {
                    const ok = await copyPlainText(blocked.guide.requestText);
                    if (!ok) return;
                    setCopied("blocked-request");
                    window.setTimeout(() => setCopied(""), 1800);
                  }}
                  type="button"
                >
                  {copied === "blocked-request" ? "복사됨 — 붙여넣기만 하세요" : "이 문장 복사하기"}
                </button>
                <p className="mt-1.5 text-center text-[11.5px] leading-5 text-[#8290a8]">
                  복사한 문장을 카톡·메일로 그대로 보내시면 됩니다.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                className="flex min-h-[56px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-4 py-3 text-[15.5px] font-black text-white shadow-[0_12px_28px_rgba(49,93,255,0.28)] hover:brightness-105"
                onClick={resetBlocked}
                type="button"
              >
                다른 주소 진단하기
                <span aria-hidden="true">↑</span>
              </button>
              <a
                className="flex min-h-[56px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#FEE500] px-4 py-3 text-[15px] font-black text-[#3c1e1e]"
                href="https://pf.kakao.com/_TxhpeX"
                rel="noopener noreferrer"
                target="_blank"
              >
                카카오톡으로 도움 받기
              </a>
            </div>
            <p className="mt-3 text-center text-[12px] leading-5 text-[#8a7a63]">
              서버 설정을 고친 뒤 다시 진단하시면 점수가 바로 나옵니다. 진단은 공개된 첫 화면만 열어 봅니다.
            </p>
          </section>
        </div>
      ) : null}

      {/* ── 진단 후: 1단계 ~ 5단계 설득 퍼널 (금액은 5단계 맨 마지막) ───── */}
      {done ? (
        <div className="mt-6 grid scroll-mt-24 gap-4" ref={resultRef}>
          {/*
           * 2026-12-10 대표님 지시 — PWA(전체화면, 주소창 없음)로 열어도 우측 상단 공유가 항상 되게 한다.
           * 전역 헤더는 스크롤하면 올라가므로, 결과 화면 안에 고정 바를 따로 둔다.
           */}
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 rounded-2xl border border-[#dbe4f7] bg-white/95 px-3 py-2 shadow-[0_8px_22px_rgba(15,27,62,0.10)] backdrop-blur">
            <p className="min-w-0 truncate text-[12.5px] font-black text-[#123a8c]">
              진단 {result.score}점 · {result.host}
            </p>
            <ShareQrTrigger
              className="shrink-0 rounded-full border border-[#dbe4f7] bg-white px-3.5 py-1.5 text-[12px] font-black text-[#123a8c] hover:bg-[#f4f7ff]"
              label="공유"
            />
          </div>
          {!perfect ? (
            <>
          {/* 1단계 — 점수 (충격) + 항목별 막대 */}
          <section className="overflow-hidden rounded-[28px] border border-[#dbe4f7] bg-[linear-gradient(160deg,#f4f7ff_0%,#fbf6ff_55%,#fff5f9_100%)] px-4 py-7 shadow-[0_24px_60px_rgba(15,27,62,0.10)] sm:px-7 sm:py-9">
            <p className={`${stepTag} text-center`}>1단계 · 지금 상태</p>
            <h2 className="mt-2 text-center text-[18px] font-black leading-7 text-balance break-keep text-[#121a2e] sm:text-[22px]">
              확인 끝. 이게 지금 사장님 사이트 점수입니다
            </h2>
            <div className="mt-5 grid place-items-center">
              <ScoreRing score={result.score} variant="hero" />
            </div>
            <p className="mt-4 text-center text-[26px] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[30px]">
              100점 만점에 <span className={tone.text}>{result.score}점</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <span className={`rounded-full border px-3 py-1 text-[13px] font-black ${tone.chip}`}>{result.grade}</span>
              <span className="rounded-full border border-[#e3e8f2] bg-white px-3 py-1 text-[12.5px] font-bold text-[#5b6779]">
                {result.host}
              </span>
              <span className="rounded-full border border-[#e3e8f2] bg-white px-3 py-1 text-[12.5px] font-bold text-[#5b6779]">
                {result.durationMs < 1000 ? "1초 이내" : `${(result.durationMs / 1000).toFixed(1)}초`} 실측
              </span>
            </div>
            <p className="mx-auto mt-3 max-w-[34rem] break-words text-center text-[14.5px] leading-7 text-[#4b5563]">
              {result.gradeNote}
            </p>

            <div className="mt-5 rounded-2xl border border-white bg-white/80 p-3.5 sm:p-4">
              <p className="text-[13px] font-black text-[#18243a]">항목별로 보면 이렇습니다</p>
              <p className="mt-1 text-[12.5px] leading-5 text-[#5b6779]">
                항목마다 배점이 다릅니다(합계 100점). <strong className="font-black text-[#18243a]">막대가 짧은 곳</strong>이
                지금 새고 있는 곳입니다.
              </p>
              <div className="mt-3 grid gap-2.5">
                {result.categories.map((category, index) => {
                  const percent = category.max > 0 ? category.earned / category.max : 0;
                  const color =
                    percent >= 0.8
                      ? "linear-gradient(90deg, #059669 0%, #34d399 100%)"
                      : percent >= 0.5
                        ? "linear-gradient(90deg, #d97706 0%, #fbbf24 100%)"
                        : "linear-gradient(90deg, #dc2626 0%, #f87171 100%)";
                  const verdict = percent >= 0.8 ? "좋습니다" : percent >= 0.5 ? "반만 되어 있습니다" : "거의 비어 있습니다";
                  return (
                    <article className="rounded-2xl border border-[#e6ebf5] bg-[#fbfcff] p-4" key={category.key}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11.5px] font-black tracking-[0.1em] text-[#8290a8]">0{index + 1}</p>
                          <h3 className="mt-0.5 break-keep text-[16px] font-black leading-6 text-[#121a2e]">{category.title}</h3>
                        </div>
                        <p className="shrink-0 text-right text-[13px] font-bold leading-5 text-[#5b6779]">
                          {category.max}점 만점에
                          <span className="ml-1 text-[30px] font-black leading-none text-[#18243a]">{category.earned}</span>
                          <span className="ml-0.5 text-[13px] font-black text-[#5b6779]">점</span>
                        </p>
                      </div>
                      <div className="mt-3">
                        <div className="h-3 w-full overflow-hidden rounded-full bg-[#eef2f9]">
                          <div
                            className="h-full rounded-full transition-[width] duration-700"
                            style={{ background: color, width: `${Math.max(2, Math.round(percent * 100))}%` }}
                          />
                        </div>
                      </div>
                      <p className="mt-2 text-[12.5px] font-bold text-[#8290a8]">{verdict}</p>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex justify-center">
              <a
                className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-3 text-[15.5px] font-black text-white shadow-[0_12px_28px_rgba(49,93,255,0.28)] hover:brightness-105"
                href="#step2"
              >
                어디서 새는지 보기
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </section>

          {/* ⚔️ 경쟁사 1:1 비교 + 100점 기준 직접 재보기 */}
          <section
            className="scroll-mt-24 rounded-[28px] border border-[#dbe4f7] bg-white p-4 shadow-[0_18px_48px_rgba(15,27,62,0.08)] sm:p-6"
            id="compare"
          >
            <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">⚔️ 경쟁사와 비교</p>
            <h2 className="mt-2 text-[21px] font-black leading-tight tracking-tight break-keep text-[#121a2e] sm:text-[25px]">
              경쟁사 사이트 주소를 넣어 비교해 보세요
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#5b6779]">
              방금과 똑같은 엔진으로 경쟁사 사이트도 잽니다. 누가 빠른지, 누가 검색에 잘 엎히는지 숫자로 나란히 보세요.
            </p>

            <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={compareRival}>
              <input
                className="min-h-[52px] w-full rounded-xl border-2 border-[#d5dce7] bg-white px-4 py-3 text-[15.5px] font-bold text-[#18243a] outline-none placeholder:font-semibold placeholder:text-[#a8b2c4] focus:border-[#315dff] focus:ring-4 focus:ring-[#315dff]/15"
                inputMode="url"
                onChange={(event) => {
                  setRivalUrl(event.target.value);
                  setRivalError("");
                }}
                placeholder="경쟁사 홈페이지 주소"
                type="text"
                value={rivalUrl}
              />
              <button
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-xl bg-[#123a8c] px-5 py-3 text-[14.5px] font-black text-white disabled:opacity-60"
                disabled={rivalPhase === "loading"}
                type="submit"
              >
                {rivalPhase === "loading" ? "재는 중…" : "비교하기"}
              </button>
            </form>
            {rivalError ? (
              <p className="mt-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] font-semibold text-[#b91c1c]">
                {rivalError}
              </p>
            ) : null}

            {rival ? (
              <div className="mt-4 rounded-2xl border border-[#e6ebf5] bg-[#fbfcff] p-3.5">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5">
                  <p className="text-[12.5px] font-black text-[#123a8c]">
                    내 사이트 <span className="text-[20px] font-black">{result.score}</span>점
                  </p>
                  <p className="text-[11.5px] font-black text-[#a8b2c4]">vs</p>
                  <p className="text-[12.5px] font-black text-[#5b6779]">
                    경쟁사 <span className="text-[20px] font-black">{rival.score}</span>점
                  </p>
                </div>
                <p className="mt-2 text-center text-[12.5px] font-black leading-5 text-[#3f4a5a]">
                  {result.score > rival.score
                    ? `내 사이트가 ${result.score - rival.score}점 앞서 있습니다.`
                    : result.score === rival.score
                      ? "두 사이트 점수가 같습니다."
                      : `경쟁사가 ${rival.score - result.score}점 앞서 있습니다.`}
                </p>
                <div className="mt-3 grid gap-2">
                  {result.categories.map((category) => {
                    const other = rival.categories.find((item) => item.key === category.key);
                    const minePercent = category.max > 0 ? category.earned / category.max : 0;
                    const theirPercent = other && other.max > 0 ? other.earned / other.max : 0;
                    return (
                      <div className="rounded-xl border border-[#e6ebf5] bg-white p-2.5" key={category.key}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="min-w-0 break-keep text-[12.5px] font-black text-[#18243a]">{category.title}</p>
                          <p className="shrink-0 text-[11.5px] font-black text-[#5b6779]">
                            <span className={category.earned >= (other?.earned ?? 0) ? "text-[#067647]" : "text-[#b42318]"}>
                              {category.earned}
                            </span>
                            <span className="mx-1 text-[#c0c8d6]">/</span>
                            <span>{other?.earned ?? "-"}</span>
                          </p>
                        </div>
                        <div className="mt-1.5 grid gap-1">
                          <div className="flex items-center gap-2">
                            <span className="w-8 shrink-0 text-[10.5px] font-black text-[#123a8c]">나</span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef2f9]">
                              <div
                                className="h-full rounded-full bg-[linear-gradient(90deg,#315dff_0%,#7a42e8_100%)]"
                                style={{ width: `${Math.max(3, Math.round(minePercent * 100))}%` }}
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-8 shrink-0 text-[10.5px] font-black text-[#8290a8]">경쟁</span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef2f9]">
                              <div
                                className="h-full rounded-full bg-[#c7d0e0]"
                                style={{ width: `${Math.max(3, Math.round(theirPercent * 100))}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] leading-5 text-[#8290a8]">
                  경쟁사 점수도 지금 이 순간 실제로 잰 값입니다. 상대 사이트가 바뀌면 점수도 바뀝니다.
                </p>
              </div>
            ) : null}

            {/* 100점 기준 직접 재보기 — 비교 바로 옆에서 “100점이 기준”을 보여 준다 */}
            <div className="mt-4 rounded-2xl border-2 border-[#315dff] bg-[#f4f7ff] p-4">
              <p className="text-[12px] font-black tracking-[0.12em] text-[#315dff]">100점 기준</p>
              <p className="mt-1 break-keep text-[14.5px] font-black leading-6 text-[#121a2e]">
                경쟁사보다 앞서고 싶다면, 이 100점 기준에 맞추면 됩니다.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-4 py-3 text-[14.5px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.26)] hover:brightness-105 disabled:opacity-60"
                  disabled={verifying}
                  onClick={async () => {
                    if (verifying) return;
                    track("verify_click", "compare");
                    setVerifying(true);
                    setReturnResult(result);
                    try {
                      await auditAddress("https://www.bizaito.com");
                    } finally {
                      setVerifying(false);
                    }
                  }}
                  type="button"
                >
                  지금 바로 www.bizaito.com 점수 재보기 →
                </button>
                <button
                  className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[13px] font-black text-[#123a8c] hover:bg-[#f7f9ff]"
                  onClick={async () => {
                    const ok = await copyPlainText("https://www.bizaito.com");
                    if (!ok) return;
                    setCopied("verify-site");
                    window.setTimeout(() => setCopied(""), 1600);
                  }}
                  type="button"
                >
                  {copied === "verify-site" ? "복사됨" : "https://www.bizaito.com 복사"}
                </button>
              </div>
            </div>
          </section>

          {/* 2단계 — 새는 곳 (문제 구체화) */}
          <section
            className="scroll-mt-24 rounded-[28px] border border-[#fde3b0] bg-[#fffaf1] p-4 shadow-[0_18px_48px_rgba(180,83,9,0.08)] sm:p-6"
            id="step2"
          >
            <p className="text-[12px] font-black tracking-[0.16em] text-[#b45309]">2단계 · 새는 곳</p>
            <h2 className="mt-2 text-[22px] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[26px]">
              돈은 냈는데, 손님은 여기서 끊깁니다
            </h2>
            <p className="mt-1.5 text-[14px] leading-7 text-[#5b6779]">
              검색해서 우리 가게를 못 찾은 손님은 <strong className="font-black text-[#18243a]">아무 말 없이 경쟁사로 갑니다.</strong>{" "}
              광고비를 써도 도착할 곳이 없으면 그 돈은 그냥 사라집니다. 아래는 이 홈페이지에서 실제로 확인된 순서입니다.
            </p>

            {result.priorities.length > 0 ? (
              <ol className="mt-4 grid gap-2.5">
                {result.priorities.map((priority, index) => (
                  <li className="rounded-2xl border border-[#f2ddc7] bg-white p-4" key={priority.id}>
                    <div className="flex items-start gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#b45309] text-[14px] font-black text-white">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="break-keep text-[16px] font-black leading-6 text-[#18243a]">{priority.label}</p>
                        <p className="mt-1 break-words text-[14px] leading-7 text-[#5b6779]">{priority.detail}</p>
                        <p className="mt-2.5 rounded-xl bg-[#f2fdf6] px-3 py-2 text-[13.5px] font-semibold leading-6 text-[#0b6b47]">
                          <strong className="font-black text-[#067647]">이렇게 하면 됩니다.</strong> {priority.fix}
                        </p>
                        <p className="mt-2 inline-flex rounded-full bg-[#fff3e2] px-2.5 py-1 text-[12.5px] font-black text-[#b45309]">
                          고치면 +{priority.gain}점
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#bbe9cd] bg-[#f2fdf6] p-4">
                <p className="text-[16px] font-black text-[#067647]">새는 곳이 없습니다.</p>
                <p className="mt-1 text-[14px] leading-6 text-[#3f6b57]">
                  기본 구조는 아주 좋습니다. 이제 매일 새 글이 쌓이는 구조만 붙이면 검색·AI 노출이 더 넓어집니다.
                </p>
              </div>
            )}

            {result.notes.length > 0 ? (
              <ul className="mt-3 grid gap-1 text-[12.5px] leading-5 text-[#8a7a63]">
                {result.notes.map((note) => (
                  <li key={note}>· {note}</li>
                ))}
              </ul>
            ) : null}

            {result.priorities.length > 0 ? (
              <p className="mt-4 rounded-2xl border border-[#f2ddc7] bg-white px-4 py-3 text-[13.5px] font-semibold leading-6 text-[#6b4d2a]">
                이 {result.priorities.length}가지는 사실 한 묶음입니다. 하나씩 따로 맡기면 견적도 여러 번, 기간도 몇 배로 늘어납니다.
              </p>
            ) : (
              <p className="mt-4 rounded-2xl border border-[#f2ddc7] bg-white px-4 py-3 text-[13.5px] font-semibold leading-6 text-[#6b4d2a]">
                지금 손에서 새는 곳은 없습니다. 남은 건 <strong className="font-black">매일 새 글이 쌓이는 구조</strong> 하나입니다.
                다음 장에서 무엇을 받으시는지 보여 드리겠습니다.
              </p>
            )}
          </section>

          {/* 3단계 — 만든 사람과 실측 증거 ('나 이런 사람이야') */}
          <section
            className="scroll-mt-24 rounded-[28px] border border-[#dbe4f7] bg-white p-4 shadow-[0_18px_48px_rgba(15,27,62,0.08)] sm:p-6"
            id="step3"
          >
            <p className={stepTag}>3단계 · 만든 사람</p>
            <h2 className="mt-2 text-[22px] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[26px]">
              광고 대행사가 아닙니다.
              <br className="sm:hidden" /> 저도 사장님처럼 직접 만듭니다
            </h2>

            <div className="mt-3 grid gap-2.5 rounded-2xl bg-[linear-gradient(150deg,#f4f7ff_0%,#fbf6ff_100%)] p-4">
              <p className="break-keep text-[14.5px] leading-7 text-[#3f4a5a]">
                안녕하세요. 1인 사업자로 사이트를 <strong className="font-black text-[#18243a]">10곳 넘게 직접 만들고 매일 운영</strong>
                하는 사람입니다. 강의도 하고, 홈페이지 진단 도구도 제가 만든 것입니다.
              </p>
              <p className="break-keep text-[14.5px] leading-7 text-[#3f4a5a]">
                솔직히 말씀드리면 <strong className="font-black text-[#18243a]">처음엔 제 사이트도 점수가 낮았습니다.</strong> 한글이
                깨지고, 검색엔진이 들어오지 못하고, 카톡으로 보내면 아무 설명이 없었습니다. 그때마다 이 도구로 재고, 하나씩
                고쳤습니다.
              </p>
              <p className="break-keep text-[14.5px] leading-7 text-[#3f4a5a]">
                지금은 아래처럼 됐습니다. 사장님 사이트도 같은 방식으로 고치면 같은 상태가 됩니다. 바깥에 맡기고 연락이 안 되는
                일 없이, 만든 사람이 끝까지 봅니다.
              </p>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { value: "25", label: "100점 사이트" },
                { value: "100점", label: "본 사이트 실측" },
                { value: "3일", label: "작업 기간" },
              ].map((stat) => (
                <div className="rounded-2xl border border-[#e6ebf5] bg-[#fbfcff] px-2 py-3 text-center" key={stat.label}>
                  <p className="text-[20px] font-black leading-none text-[#123a8c]">{stat.value}</p>
                  <p className="mt-1.5 text-[11.5px] font-bold leading-4 text-[#5b6779]">{stat.label}</p>
                </div>
              ))}
            </div>

            <ul className="mt-4 grid gap-2">
              {[
                { label: "한글 표시", before: "한글이 물음표로 깨짐", after: "주소창·검색에 한글 그대로" },
                { label: "검색 로봇", before: "검색엔진이 못 들어옴", after: "매일 찾아와 새 글을 읽음" },
                { label: "가게 지도", before: "새 글 주소를 몰라 헤맴", after: "새 글을 바로 발견" },
                { label: "카톡 공유", before: "주소만 덩그러니", after: "제목·소개 글·대표 사진" },
                { label: "휴대폰 화면", before: "작게 보이고 확대 막힘", after: "손가락으로 키우고 앱처럼 설치" },
              ].map((row) => (
                <li
                  className="grid gap-1.5 rounded-2xl border border-[#e6ebf5] bg-[#fbfcff] p-3.5 sm:grid-cols-[92px_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-3"
                  key={row.label}
                >
                  <span className="text-[13.5px] font-black text-[#18243a]">{row.label}</span>
                  <span className="text-[13px] leading-6 text-[#98a2b3]">고치기 전 · {row.before}</span>
                  <span className="text-[13px] font-bold leading-6 text-[#067647]">고친 뒤 · {row.after}</span>
                </li>
              ))}
            </ul>

            {/*
             * 2026-12-11 대표님 지시 — 증거 카드를 3열 패밀리 아이콘 그리드로 전면 교체.
             * 실제 라이브 100점 사이트만 수록(99점 이하 절대 미노출), 실제 공식 로고,
             * 타일 클릭 시 그 사이트로 이동, `100점` 배지 + `주소 복사` 버튼.
             */}
            <FamilyProofGrid className="mt-5" />

            {/*
             * 2026-12-10 대표님 지시 — “말이 아니라 우리 사이트 100점 성적표를 직접 재어 보시라”.
             * 같은 진단 엔진을 그 자리에서 비자이토 사이트에 돌려, 100점이 눈앞에서 뜨게 한다.
             */}
            <div className="mt-4 rounded-2xl border-2 border-[#315dff] bg-[#f4f7ff] p-4">
              <p className="text-[12px] font-black tracking-[0.12em] text-[#315dff]">직접 검증</p>
              <p className="mt-1.5 break-keep text-[16.5px] font-black leading-6 text-[#121a2e]">
                이 진단을 만든 회사(BIZAITO)의 실제 점수, 지금 직접 확인해 보세요
              </p>
              <p className="mt-1 break-keep text-[13.5px] leading-6 text-[#4b5563]">
                말로 믿으시라는 게 아닙니다. 아래 버튼을 누르면 이 화면의 진단 엔진이 비자이토 사이트를 그 자리에서 다시
                잽니다. 100점이 뜨는지 눈으로 보세요.
              </p>
              <button
                className="mt-3 flex min-h-[54px] w-full items-center justify-center gap-1.5 rounded-xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-4 py-3 text-[15px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.26)] hover:brightness-105 disabled:opacity-60"
                disabled={verifying}
                onClick={async () => {
                  if (verifying) return;
                  track("verify_click", "proof");
                  setVerifying(true);
                  setReturnResult(result);
                  try {
                    await auditAddress("https://www.bizaito.com");
                  } finally {
                    setVerifying(false);
                  }
                }}
                type="button"
              >
                지금 바로 www.bizaito.com 점수 재보기
                <span aria-hidden="true">→</span>
              </button>
              <button
                className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13px] font-black text-[#123a8c] hover:bg-[#f7f9ff]"
                onClick={async () => {
                  const ok = await copyPlainText("https://www.bizaito.com");
                  if (!ok) return;
                  setCopied("verify-site");
                  window.setTimeout(() => setCopied(""), 1600);
                }}
                type="button"
              >
                {copied === "verify-site" ? "복사됨" : "https://www.bizaito.com 복사"}
              </button>
            </div>

            <p className="mt-4 rounded-2xl border border-[#dbe4f7] bg-[#f4f7ff] px-4 py-3 text-[13.5px] font-semibold leading-6 text-[#3f4a5a]">
              그래서 사장님 사이트에도, 제가 제 사이트에 한 것과 똑같은 순서로 손을 댑니다. 다음 장에서 무엇을 받으시는지
              하나씩 쌓아 보여 드리겠습니다.
            </p>
          </section>

          {/* 4단계 — 받으시는 것 (가치 스택 · 거절할 수 없는 제안) */}
          <section
            className="scroll-mt-24 rounded-[28px] border border-[#c9d8ff] bg-[linear-gradient(165deg,#f4f7ff_0%,#ffffff_45%,#fff7fb_100%)] p-4 shadow-[0_18px_48px_rgba(49,93,255,0.10)] sm:p-6"
            id="step4"
          >
            <p className={stepTag}>4단계 · 받으시는 것</p>
            <h2 className="mt-2 text-[22px] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[26px]">
              따로따로 맡기면 몇 달,
              <br className="sm:hidden" /> 여기서는 한 묶음입니다
            </h2>
            <p className="mt-1.5 text-[14px] leading-7 text-[#5b6779]">
              홈페이지를 고치는 일, 매일 글을 올리는 일, 휴대폰 화면과 알림을 다듬는 일은 원래 따로 외주를 줘야 합니다.
              견적도 여러 번, 기간도 몇 달입니다. 비자이토는 이 네 가지를 한 번에 끝냅니다.
            </p>

            <ol className="mt-4 grid gap-2.5">
              {valueStack.map((item) => (
                <li
                  className="rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
                  key={item.no}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)] text-[12.5px] font-black text-white">
                      {item.no}
                    </span>
                    <div className="min-w-0">
                      <p className="break-keep text-[16.5px] font-black leading-6 text-[#121a2e]">{item.title}</p>
                      <p className="mt-1 break-keep text-[13.5px] leading-6 text-[#5b6779]">{item.body}</p>
                      <p className="mt-2 rounded-lg bg-[#fff8eb] px-2.5 py-1.5 text-[12.5px] font-bold leading-5 text-[#b45309]">
                        {item.gap}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-4 rounded-2xl border border-[#c9d8ff] bg-white px-4 py-4">
              <p className="text-[15px] font-black leading-6 text-[#18243a]">
                이 네 가지를 한 번에, 3일 안에.
              </p>
              <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">
                작업이 끝나면 이 진단 도구로 다시 재서 오픈 전 점수를 그대로 보여 드립니다. 잘 됐는지는 말이 아니라 숫자로
                확인하시면 됩니다.
              </p>
              <a
                className="mt-3 flex min-h-[62px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17px] font-black text-white shadow-[0_14px_34px_rgba(49,93,255,0.32)] transition hover:brightness-105"
                href="#price"
              >
                내 맞춤 플랜과 금액 보기
                <span aria-hidden="true">↓</span>
              </a>
              <p className="mt-2 text-center text-[12px] leading-5 text-[#8290a8]">
                금액은 다음 화면, 맨 마지막에 한 번만 말씀드립니다.
              </p>
            </div>
          </section>

          {/* 가치 사다리 연결 — 홈페이지 수리 → 유입 자동화 → 매출 */}
          <section className="scroll-mt-24 rounded-[28px] border border-[#ffd9e6] bg-[linear-gradient(160deg,#fff7fb_0%,#f7f4ff_55%,#f4f9ff_100%)] p-4 shadow-[0_18px_48px_rgba(219,39,119,0.08)] sm:p-6">
            <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">다음 단계 · 가치 사다리</p>
            <h2 className="mt-2 text-[21px] font-black leading-[1.3] tracking-tight break-keep text-[#121a2e] sm:text-[25px]">
              홈페이지만 100점으로 고쳐 놓으면,
              <br className="sm:hidden" /> 이 홈페이지에 누가 알아서 찾아오겠습니까?
            </h2>
            <p className="mt-2 text-[14px] leading-7 text-[#4b5563]">
              100점은 <strong className="font-black text-[#18243a]">문이 열린 상태</strong>일 뿐입니다. 문이 열려도 매일
              새 글이 쌓이지 않으면 검색은 금방 잊습니다. 그래서 다음 칸을 준비했습니다.
            </p>

            <div className="mt-4 grid gap-2">
              <div className="rounded-2xl border border-[#e6ebf5] bg-white p-4">
                <p className="text-[11.5px] font-black tracking-[0.1em] text-[#123a8c]">1단계 · 지금 신청하시는 것</p>
                <p className="mt-1 text-[15.5px] font-black leading-6 text-[#121a2e]">검색 100점 홈페이지 정비</p>
                <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">
                  검색엔진과 AI가 읽고, 손님이 찾아올 수 있는 상태까지. 3일 안에 끝냅니다.
                </p>
              </div>

              <p aria-hidden="true" className="text-center text-[18px] font-black text-[#db2777]">
                ↓
              </p>

              <a
                className="block rounded-2xl border-2 border-[#db2777] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(219,39,119,0.14)]"
                href={VALUE_LADDER_NEXT.url}
                onClick={() => track("ladder_click", "ladder")}
                rel="noopener noreferrer"
                target="_blank"
              >
                <p className="text-[11.5px] font-black tracking-[0.1em] text-[#db2777]">2단계 · 무인 유입 시스템</p>
                <p className="mt-1 break-keep text-[16px] font-black leading-6 text-[#121a2e]">
                  검색 100점 홈페이지로 매일 자동으로 손님을 데려오는 무인 시스템 — {VALUE_LADDER_NEXT.label}
                  <span className="ml-1 rounded-full bg-[#fff0f6] px-2 py-0.5 text-[11px] font-black text-[#db2777]">
                    24시간 자동 영업
                  </span>
                </p>
                <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">
                  매일 업종·지역에 맞는 글을 자동으로 발행해, 검색엔진과 AI가 계속 찾아오게 만듭니다. 사장님이 쓸 글은 없습니다.
                </p>
                <p className="mt-2 text-[13.5px] font-black text-[#db2777]">{VALUE_LADDER_NEXT.label} 보러 가기 ↗</p>
                <p className="mt-0.5 break-all text-[11.5px] font-bold text-[#8290a8]">{VALUE_LADDER_NEXT.url}</p>
              </a>
              <p className="text-center text-[11.5px] leading-5 text-[#8290a8]">
                아직 페이지가 열리지 않으면{" "}
                <a
                  className="font-black text-[#b45309] underline underline-offset-2"
                  href="https://pf.kakao.com/_TxhpeX"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  카카오톡 채널
                </a>
                에 ‘오토액션’이라고 남겨 주세요. 순서대로 안내드립니다.
              </p>
            </div>

            <p className="mt-2.5 text-[12px] leading-5 text-[#8290a8]">
              SEO 정비만 원하시면 정비만 신청하셔도 됩니다. 두 단계는 따로 신청할 수 있고, 함께 하면 같은 주소·같은 방식으로 이어집니다.
            </p>
          </section>
            </>
          ) : null}
        </div>
      ) : null}

      {perfect && result ? (
        <div className="mt-6 grid scroll-mt-24 gap-4" ref={resultRef}>
          <section className="overflow-hidden rounded-[28px] border border-[#bbe9cd] bg-[linear-gradient(160deg,#f2fdf6_0%,#f7fbff_60%,#f4f7ff_100%)] px-4 py-9 text-center shadow-[0_24px_60px_rgba(6,118,71,0.10)] sm:px-7 sm:py-11">
            <p className="text-[12px] font-black tracking-[0.16em] text-[#067647]">진단 결과</p>
            <div className="mt-5 grid place-items-center">
              <ScoreRing score={result.score} variant="hero" />
            </div>
            <p className="mt-4 text-[26px] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[30px]">
              100점 만점에 <span className="text-[#067647]">100점</span>
            </p>
            <h2 className="mx-auto mt-3 max-w-[30rem] text-[21px] font-black leading-8 break-keep text-[#0b3b28] sm:text-[25px]">
              완벽합니다! 현재 홈페이지에 문제가 없습니다.
            </h2>
            <p className="mx-auto mt-3 max-w-[32rem] text-[14.5px] leading-7 break-keep text-[#3f6b57]">
              한글 표시·검색 노출·휴대폰 화면·공유·보안까지 확인한 항목이 모두 정상입니다.{" "}
              지금 상태를 그대로 유지하시면, 손님과 AI가 계속 찾아올 수 있는 사이트입니다.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <span className="rounded-full border border-[#bbe9cd] bg-white px-3.5 py-1.5 text-[12.5px] font-black text-[#067647]">
                ✓ 실측 {result.durationMs < 1000 ? "1초 이내" : `${(result.durationMs / 1000).toFixed(1)}초`}
              </span>
              <span className="rounded-full border border-[#e3e8f2] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[#5b6779]">
                {result.host}
              </span>
            </div>
            <div className="mt-6 flex flex-col items-center gap-2.5">
              {returnResult ? (
                <button
                  className="inline-flex min-h-[52px] w-full max-w-[320px] items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-5 py-3 text-[15px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.28)] hover:brightness-105"
                  onClick={() => {
                    setResult(returnResult);
                    setReturnResult(null);
                    setPhase("done");
                    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
                  }}
                  type="button"
                >
                  아까 진단한 내 사이트 결과로 돌아가기
                  <span aria-hidden="true">↑</span>
                </button>
              ) : null}
              <button
                className="inline-flex min-h-[52px] w-full max-w-[320px] items-center justify-center gap-1.5 rounded-full border border-[#bbe9cd] bg-white px-5 py-3 text-[15px] font-black text-[#067647] hover:bg-[#f2fdf6]"
                onClick={() => {
                  setResult(null);
                  setPhase("idle");
                  setUrl("");
                  document.getElementById("audit-start")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                type="button"
              >
                다른 홈페이지도 진단해 보기
                <span aria-hidden="true">↑</span>
              </button>
              <p className="text-[12px] leading-5 text-[#6b8a7c]">진단은 계속 무료입니다. 가입도 로그인도 필요 없습니다.</p>
            </div>
          </section>
        </div>
      ) : null}

      {/* ── 5단계 — 플랜 · 금액 · 신청 (금액이 나오는 유일한 곳, 100점이면 그리지 않는다) ── */}
      {done && !perfect ? (
        <div className="mt-10 scroll-mt-24" id="price">
          <section className="rounded-[28px] border border-[#dbe4f7] bg-white p-4 shadow-[0_18px_48px_rgba(15,27,62,0.08)] sm:p-6">
            <p className={stepTag}>5단계 · 플랜과 금액</p>
            <h2 className="mt-2 text-[22px] font-black leading-[1.28] tracking-tight break-keep text-[#121a2e] sm:text-[28px]">
              사이트 규모로 계산한
              <br className="sm:hidden" /> 금액입니다
            </h2>

            {/* 견적 근거 — 전화 없이도 납득되게: 페이지 수 · 고칠 항목 수 · 작업 범위 */}
            <div className="mt-3 grid gap-2 rounded-2xl border border-[#dbe4f7] bg-[#f8faff] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-bold text-[#5b6779]">추정 페이지 수</p>
                <p className="text-[14.5px] font-black text-[#18243a]">
                  {result.scale.pages === null ? "확인 중" : `약 ${result.scale.pages}페이지`}
                  <span className="ml-1.5 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-black text-[#123a8c]">
                    {result.scale.label}
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[#e6ebf5] pt-2">
                <p className="text-[13px] font-bold text-[#5b6779]">고칠 항목</p>
                <p className="text-[14.5px] font-black text-[#18243a]">{failing.length}건</p>
              </div>
              <div className="border-t border-[#e6ebf5] pt-2">
                <p className="text-[13px] font-bold text-[#5b6779]">작업 범위</p>
                <p className="mt-0.5 break-keep text-[13.5px] font-semibold leading-6 text-[#3f4a5a]">
                  전 페이지 메타·미리보기·사이트맵·속도까지 100점 기준으로 일괄 반영 · 3일 완료
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border-2 border-[#315dff] bg-[#f4f7ff] p-4">
              <p className="inline-flex rounded-full bg-[#315dff] px-2.5 py-1 text-[11.5px] font-black text-white">추천</p>
              <p className="mt-2 text-[17px] font-black leading-6 text-[#121a2e]">{pagePlan.title}</p>
              <p className="mt-1 text-[13.5px] leading-6 text-[#4b5563]">
                {result.scale.grade === "large"
                  ? "31페이지가 넘는 사이트는 한 번에 정리해야 범위가 줄어듭니다. 카카오톡 채널이나 신청서로 규모를 보내 주시면 그에 맞춰 견적을 드립니다."
                  : "진단으로 확인된 페이지 수와 고칠 항목을 기준으로 계산했습니다. 필요한 만큼만 하셔도 됩니다."}
              </p>
              <p className="mt-2 text-[22px] font-black text-[#123a8c]">
                {pagePlan.price ?? "카톡·이메일 자동 견적 신청"}
              </p>
              {pagePlan.price ? (
                <p className="mt-0.5 text-[11.5px] font-bold text-[#8290a8]">{pagePlan.note}</p>
              ) : null}
            </div>

            <div className="mt-3 grid gap-2.5">
              {scopeOptions.map((option) => {
                const selected = scope === option.id;
                return (
                  <label
                    className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                      selected ? "border-[#315dff] bg-[#f4f7ff]" : "border-[#e6ebf5] bg-white hover:bg-[#fbfcff]"
                    }`}
                    key={option.id}
                  >
                    <input
                      checked={selected}
                      className="sr-only"
                      name="scope"
                      onChange={() => setScope(option.id)}
                      type="radio"
                      value={option.id}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[16px] font-black leading-6 text-[#18243a]">{option.title}</p>
                      <span
                        className={`mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-black ${
                          selected ? "border-[#315dff] bg-white text-[#123a8c]" : "border-[#e3e8f2] bg-[#f8faff] text-[#8290a8]"
                        }`}
                      >
                        {selected ? "선택됨" : "선택"}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">{option.note}</p>
                    <p className="mt-2 text-[16px] font-black text-[#123a8c]">{option.price}</p>
                  </label>
                );
              })}
            </div>
            <p className="mt-2 text-[12px] leading-5 text-[#8290a8]">
              표시 금액은 VAT 포함입니다. 사이트 규모·페이지 수에 따라 상담에서 정확한 견적을 확정합니다.
            </p>

            <div className="mt-4 rounded-2xl border border-[#e6ebf5] bg-[#f8faff] p-4">
              <p className="text-[15px] font-black text-[#18243a]">31페이지 이상·여러 사이트는 자동 견적 신청</p>
              <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">
                페이지가 많거나 쇼핑몰·예약 시스템처럼 손이 많이 가는 일은 가격을 지어내지 않습니다. 아래 신청서에 규모를
                적어 보내 주시면, 확인한 뒤 견적을 카카오톡·이메일로 보내 드립니다(전화 없이).
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] px-4 py-3 text-[14.5px] font-black text-[#3c1e1e]"
                  href="https://pf.kakao.com/_TxhpeX"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  카카오톡 채널로 견적 신청
                </a>
              </div>
            </div>

            <details className="mt-3 rounded-2xl border border-[#e6ebf5] bg-white">
              <summary className="cursor-pointer px-4 py-3.5 text-[14.5px] font-black text-[#123a8c]">
                자동 블로그가 뭔가요? (매일 글이 쌓이는 구조 보기)
              </summary>
              <div className="px-1 pb-1 sm:px-2">
                <AutoBlogExplainer />
              </div>
            </details>
          </section>

          {/* 신청 (맨 마지막 CTA) */}
          <section className="mt-4 scroll-mt-24 rounded-[28px] border border-[#dbe4f7] bg-white p-4 shadow-[0_18px_48px_rgba(15,27,62,0.08)] sm:p-6" id="apply">
            <p className={stepTag}>신청</p>
            <h2 className="mt-2 text-[22px] font-black leading-[1.28] tracking-tight text-[#121a2e] sm:text-[28px]">
              신청하시면 바로 시작합니다
            </h2>
            <p className="mt-2 text-[14.5px] leading-7 text-[#4b5563]">
              신청 → 입금 → <strong className="font-black text-[#18243a]">3일 작업</strong> 순서입니다.
              작업이 시작되면 시작·중간 점검·완료 소식을 카카오톡과 문자로 알려 드립니다.
            </p>

            <ol className="mt-3 grid gap-2">
              {[
                { no: "1", title: "신청서 작성", body: "성함·연락처·이메일만 있으면 됩니다. 1분이면 끝납니다." },
                {
                  no: "2",
                  title: "입금 안내 확인",
                  body: "접수가 끝나면 이 화면에서만 계좌와 금액을 보여 드립니다. 입금 문자까지 주시면 확인 즉시 시작합니다.",
                },
                { no: "3", title: "3일 작업", body: "정성 검수까지 포함해 3일 안에 끝냅니다. 진행 상황은 수시로 알려 드립니다." },
              ].map((step) => (
                <li className="flex items-start gap-2.5 rounded-xl bg-[#f8faff] px-3.5 py-3" key={step.no}>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)] text-[12.5px] font-black text-white">
                    {step.no}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-black leading-6 text-[#18243a]">{step.title}</p>
                    <p className="mt-0.5 break-keep text-[13px] leading-6 text-[#5b6779]">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-3 rounded-2xl border border-[#ffe0c2] bg-[#fff8f1] p-4">
              <p className="text-[12px] font-black tracking-[0.08em] text-[#b64b00]">
                {submitted ? "입금 안내 (신청 접수 완료)" : "입금 안내"}
              </p>
              {submitted ? (
                <>
              <div className="mt-2 grid gap-2">
                {[
                  { label: "입금 계좌", value: `${salesman365Payment.bank} ${salesman365Payment.accountNumber}` },
                  { label: "예금주", value: salesman365Payment.accountHolder },
                  { label: "입금 금액", value: selectedOption.deposit },
                ].map((row) => (
                  <div
                    className="flex flex-col gap-2 rounded-xl border border-[#f2ddc7] bg-white px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    key={row.label}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold tracking-[0.08em] text-[#8290a8]">{row.label}</p>
                      <p className="mt-0.5 break-keep text-[14.5px] font-black text-[#18243a]">{row.value}</p>
                    </div>
                    <button
                      className="shrink-0 self-start rounded-xl border border-[#d5dce7] bg-[#f7f9fc] px-3.5 py-2 text-[12.5px] font-bold text-[#123a8c] hover:bg-[#eef3ff] sm:self-auto"
                      onClick={async () => {
                        const ok = await copyPlainText(row.value);
                        if (!ok) return;
                        setCopied(row.label);
                        window.setTimeout(() => setCopied(""), 1600);
                      }}
                      type="button"
                    >
                      {copied === row.label ? "복사됨" : "복사"}
                    </button>
                  </div>
                ))}
              </div>
              <a
                className="mt-2.5 flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[14.5px] font-black text-[#123a8c]"
                href={`sms:${salesman365Payment.phone}?body=${encodeURIComponent(
                  `[비자이토] ${selectedOption.title} 신청 · 입금했습니다. (${smsNote})`,
                )}`}
              >
                입금 후 문자 보내기 {salesman365Payment.phone}
              </a>
                </>
              ) : (
                <p className="mt-2 break-keep rounded-xl border border-[#f2ddc7] bg-white px-3.5 py-3 text-[13.5px] font-semibold leading-6 text-[#6b4d2a]">
                  신청서를 접수하시면 <strong className="font-black text-[#18243a]">이 자리에서만</strong> 입금 계좌와 금액을
                  안내해 드립니다. 공개 화면에는 계좌를 적지 않습니다.
                </p>
              )}
              <p className="mt-2 text-[11.5px] leading-5 text-[#8a7a63]">
                입금은 구축비만 먼저 받습니다. 매일 글 발행(월 {salesman365Won(salesman365BlogPlans[0]?.priceKrw ?? 33_000)}부터)은
                구축이 끝난 다음 달부터 시작합니다. 상담으로 범위가 바뀌면 금액도 그에 맞춰 다시 안내드립니다.
              </p>
            </div>

            <div className="mt-3 rounded-2xl border border-[#e3e8f2] bg-[#f8faff] p-4">
              <p className="text-[12px] font-black tracking-[0.08em] text-[#123a8c]">진행 상황 알림</p>
              <p className="mt-1 text-[13px] leading-6 text-[#4b5563]">
                작업 시작·중간 점검·완료 소식을 <strong className="font-bold text-[#18243a]">카카오톡 채널과 문자</strong>로
                보내 드립니다. 접수번호를 함께 남겨 주시면 바로 이어서 답드립니다.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <a
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#FEE500] px-4 py-2.5 text-[13.5px] font-black text-[#3c1e1e]"
                  href="https://pf.kakao.com/_TxhpeX"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  카카오톡 채널로 받기
                </a>
                <ProgressAlertButton />
              </div>
            </div>

            {submitted ? (
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#dbe4f7]">
                <div className="bg-[linear-gradient(135deg,#123a8c_0%,#7a42e8_60%,#db2777_100%)] px-5 py-6 text-center text-white">
                  <p aria-hidden="true" className="mx-auto grid size-12 place-items-center rounded-full bg-white/15 text-xl">
                    ✓
                  </p>
                  <h3 className="mt-2 text-[22px] font-black">신청이 접수되었습니다</h3>
                  <p className="mt-1.5 text-[13.5px] leading-6 text-white/85">
                    {submitted.name}님, 남겨 주신 {submitted.email} 로 진단 리포트와 일정을 보내 드립니다.
                  </p>
                  <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold tracking-[0.06em]">
                    접수번호 {submitted.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                <div className="grid gap-3 p-4 sm:p-5">
                  <div className="rounded-2xl border border-[#dbe4f7] bg-[#f8faff] p-4">
                    <p className="text-[14.5px] font-black text-[#18243a]">다음 할 일은 입금 한 번입니다</p>
                    <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">
                      위 계좌로 입금하고 {salesman365Payment.phone} 로 “입금했습니다 + 접수번호”만 보내 주세요.
                      확인하는 즉시 3일 작업이 시작됩니다.
                    </p>
                  </div>
                  <button
                    className="justify-self-start rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13px] font-bold text-[#4b5563] hover:bg-[#f7f9fc]"
                    onClick={() => setSubmitted(null)}
                    type="button"
                  >
                    다른 내용으로 한 번 더 신청하기
                  </button>
                </div>
              </div>
            ) : (
              <form className="mt-4 grid scroll-mt-24 gap-3.5" onSubmit={submitLead} ref={formRef}>
                <div className="rounded-xl bg-[#f4f7ff] px-3.5 py-2.5">
                  <p className="text-[12px] font-bold text-[#8290a8]">신청 상품</p>
                  <p className="mt-0.5 text-[14.5px] font-black text-[#123a8c]">
                    {selectedOption.title} · {selectedOption.price}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="text-[13px] font-bold text-[#18243a]">
                      성함 <span className="text-[#db2777]">*</span>
                    </span>
                    <input
                      autoComplete="name"
                      className="min-h-[56px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16.5px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
                      onFocus={() => {
                        if (applyTracked.current) return;
                        applyTracked.current = true;
                        track("apply_start", "apply");
                      }}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="홍길동"
                      value={name}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-[13px] font-bold text-[#18243a]">
                      연락처(휴대폰) <span className="text-[#db2777]">*</span>
                    </span>
                    <input
                      autoComplete="tel"
                      className="min-h-[56px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16.5px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
                      inputMode="tel"
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="010-0000-0000"
                      type="tel"
                      value={phone}
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="text-[13px] font-bold text-[#18243a]">
                      리포트 받을 이메일 <span className="text-[#db2777]">*</span>
                    </span>
                    <input
                      autoComplete="email"
                      className="min-h-[56px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16.5px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
                      inputMode="email"
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="name@company.co.kr"
                      type="email"
                      value={email}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-[13px] font-bold text-[#18243a]">진단한 홈페이지 주소</span>
                    <input
                      className="min-h-[56px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
                      inputMode="url"
                      onChange={(event) => setSiteUrl(event.target.value)}
                      placeholder="www.내회사.co.kr"
                      value={siteUrl}
                    />
                  </label>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[13px] font-bold text-[#18243a]">하고 싶은 말 (선택)</span>
                  <textarea
                    className="min-h-[84px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
                    onChange={(event) => setMemo(event.target.value)}
                    placeholder="업종, 원하는 시기, 지금 겪는 문제를 편하게 적어 주세요."
                    value={memo}
                  />
                </label>

                <div className="grid gap-2 rounded-2xl bg-white p-4">
                  <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
                    <input
                      checked={privacy}
                      className="mt-0.5 size-4.5 shrink-0 accent-[#315dff]"
                      onChange={(event) => setPrivacy(event.target.checked)}
                      type="checkbox"
                    />
                    <span>
                      <strong className="font-bold text-[#18243a]">[필수]</strong> 개인정보 수집·이용에 동의합니다.
                      (항목: 성함·연락처·이메일·홈페이지 주소 / 목적: 진단 리포트 발송과 상담 / 보유: 목적 달성 후 3년)
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
                    <input
                      checked={marketing}
                      className="mt-0.5 size-4.5 shrink-0 accent-[#315dff]"
                      onChange={(event) => setMarketing(event.target.checked)}
                      type="checkbox"
                    />
                    <span>
                      <strong className="font-bold text-[#18243a]">[선택]</strong> 광고성 정보(새 소식·이벤트)를
                      문자·이메일로 받겠습니다. 동의하지 않아도 신청은 그대로 접수됩니다.
                    </span>
                  </label>
                </div>

                {leadError ? (
                  <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-semibold leading-5 text-[#b91c1c]">
                    {leadError}
                  </p>
                ) : null}

                <button
                  className="flex min-h-[64px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[18px] font-black text-white shadow-[0_14px_34px_rgba(49,93,255,0.32)] transition hover:brightness-105 disabled:opacity-60"
                  disabled={submitting}
                  type="submit"
                >
                  {submitting ? "접수 중…" : "이 플랜으로 신청하기"}
                  <span aria-hidden="true">→</span>
                </button>
                <p className="text-center text-[12px] leading-5 text-[#8290a8]">
                  신청은 무료입니다. 결제는 범위를 확정한 뒤 무통장 입금으로만 받습니다.
                </p>
              </form>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
