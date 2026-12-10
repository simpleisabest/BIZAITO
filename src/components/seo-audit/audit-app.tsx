"use client";

import { useMemo, useRef, useState } from "react";

import { ShareQrTrigger } from "@/components/share/qr-panel";
import {
  salesman365BlogPlans,
  salesman365BuildPlans,
  salesman365Payment,
  salesman365Won,
} from "@/config/salesman365";
import type { SeoAuditItem, SeoAuditResult } from "@/lib/seo/audit";

/**
 * `/seo-audit` 무료 HTML·SEO 진단 퍼널의 화면.
 *
 * 2026-12-10 대표님 지시
 *  - 주소만 넣으면 가입 없이 바로 100점 만점 점수와 항목별 O/X 진단표가 나온다.
 *  - 진단표 아래에서 ① 업그레이드 상담 ② 상세 리포트 신청이 **이 화면 안에서** 끝난다.
 *    (`/salesman365`로 보내지 않는다. 세일즈맨 365는 맨 아래 참고 링크로만.)
 *  - 50대 이상 사장님이 보기 편하게 입력창 56px, 본문 16~17px, 큰 점수·굵은 제목.
 */

type Phase = "idle" | "loading" | "done" | "error";
type LeadMode = "report" | "upgrade";

const STATUS_STYLE: Record<SeoAuditItem["status"], { mark: string; label: string; className: string }> = {
  pass: { mark: "O", label: "통과", className: "border-[#bbe9cd] bg-[#ecfdf3] text-[#067647]" },
  warn: { mark: "△", label: "주의", className: "border-[#fde3b0] bg-[#fff8eb] text-[#b45309]" },
  fail: { mark: "X", label: "미흡", className: "border-[#fcc9c9] bg-[#fef2f2] text-[#b42318]" },
};

function scoreTone(score: number) {
  if (score >= 85) return { ring: "#059669", chip: "bg-[#ecfdf3] text-[#067647] border-[#bbe9cd]", text: "text-[#067647]" };
  if (score >= 70) return { ring: "#2563eb", chip: "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]", text: "text-[#1d4ed8]" };
  if (score >= 50) return { ring: "#d97706", chip: "bg-[#fff8eb] text-[#b45309] border-[#fde3b0]", text: "text-[#b45309]" };
  return { ring: "#dc2626", chip: "bg-[#fef2f2] text-[#b42318] border-[#fcc9c9]", text: "text-[#b42318]" };
}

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

function ScoreRing({ score }: { score: number }) {
  const tone = scoreTone(score);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div className="relative grid size-[150px] shrink-0 place-items-center sm:size-[168px]">
      <svg aria-hidden="true" className="-rotate-90" height="168" viewBox="0 0 168 168" width="168">
        <circle cx="84" cy="84" fill="none" r={radius} stroke="#e8edf7" strokeWidth="14" />
        <circle
          cx="84"
          cy="84"
          fill="none"
          r={radius}
          stroke={tone.ring}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth="14"
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className={`text-[46px] font-black leading-none tracking-tight ${tone.text}`}>{score}</p>
          <p className="mt-1 text-[12px] font-black tracking-[0.14em] text-[#8290a8]">/ 100점</p>
        </div>
      </div>
    </div>
  );
}

function Bar({ earned, max, tone }: { earned: number; max: number; tone: string }) {
  const percent = max > 0 ? Math.round((earned / max) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef2f9]">
      <div className="h-full rounded-full" style={{ background: tone, width: `${percent}%` }} />
    </div>
  );
}

function CheckRow({ item }: { item: SeoAuditItem }) {
  const style = STATUS_STYLE[item.status];
  return (
    <li className="grid gap-1.5 border-t border-[#eef1f7] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-3">
      <span
        aria-label={style.label}
        className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border text-[13px] font-black ${style.className}`}
      >
        {style.mark}
      </span>
      <div className="min-w-0">
        <p className="text-[15px] font-black leading-6 text-[#18243a] sm:text-[15.5px]">{item.label}</p>
        <p className="mt-0.5 break-words text-[13.5px] leading-6 text-[#5b6779]">{item.detail}</p>
        {item.status !== "pass" ? (
          <p className="mt-1.5 rounded-lg bg-[#f8faff] px-3 py-2 text-[13px] leading-6 text-[#4b5563]">
            <span className="font-black text-[#123a8c]">고치는 법 </span>
            {item.fix}
          </p>
        ) : null}
      </div>
      <span className="text-[12.5px] font-black text-[#8290a8] sm:pt-0.5 sm:text-right">
        {item.earned}/{item.max}점
      </span>
    </li>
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
      title: "구글·네이버·AI 검색 최적화 (sitemap.xml · JSON-LD)",
      body: "모든 글에 사이트맵 등록·구조화 데이터(JSON-LD)·요약 설명을 붙입니다. 구글·네이버는 물론 ChatGPT 같은 AI 검색이 업체 정보와 글을 정확히 읽고 인용하기 좋은 형태가 됩니다.",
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
            sitemap · JSON-LD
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

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-white bg-white/70 px-3.5 py-2.5">
        <p className="text-[12.5px] font-black text-[#18243a] text-nowrap">자동 블로그는</p>
        <span className="text-[12.5px] font-black text-[#123a8c]">
          월 {salesman365Won(salesman365BlogPlans[0]?.priceKrw ?? 33_000)}부터 (VAT 포함)
        </span>
        <span className="text-[12px] leading-5 text-[#8290a8]">
          · 하루 1편부터, 많이 선택하는 것은 하루 3편 {salesman365Won(salesman365BlogPlans[1]?.priceKrw ?? 66_000)}
        </span>
      </div>
    </section>
  );
}

export function SeoAuditApp() {
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<SeoAuditResult | null>(null);

  const [mode, setMode] = useState<LeadMode>("upgrade");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [scope, setScope] = useState("basic");
  const [memo, setMemo] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [submitted, setSubmitted] = useState<{ id: string; email: string; name: string } | null>(null);
  const [copied, setCopied] = useState("");

  const resultRef = useRef<HTMLDivElement | null>(null);
  const upgradeRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const scopeOptions = useMemo(
    () => [
      { id: "basic", title: "검색·AI 기본 수리", note: "지금 진단에서 지적된 항목만 정리합니다.", price: "상담 후 견적" },
      {
        id: "rebuild",
        title: "홈페이지 업그레이드 + 자동 블로그",
        note: `새 홈페이지 ${salesman365BuildPlans[0]?.label ?? "1개 사이트"} · 매일 글 발행 ${salesman365BlogPlans[0]?.note ?? ""}`,
        price: `${salesman365Won(salesman365BuildPlans[0]?.priceKrw ?? 550_000)} + 월 ${salesman365Won(salesman365BlogPlans[0]?.priceKrw ?? 33_000)}부터`,
      },
      {
        id: "multi",
        title: "지점·사업장 여러 곳",
        note: `${salesman365BuildPlans[1]?.label ?? "3개 사이트"}부터 · 업종별로 나눠 운영`,
        price: `${salesman365Won(salesman365BuildPlans[1]?.priceKrw ?? 1_100_000)}부터`,
      },
    ],
    [],
  );

  async function runAudit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "loading") return;
    const trimmed = url.trim();
    if (!trimmed) {
      setError("진단할 홈페이지 주소를 입력해 주세요.");
      setPhase("error");
      return;
    }

    setPhase("loading");
    setError("");
    setResult(null);
    setSubmitted(null);

    try {
      const response = await fetch("/api/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; audit?: SeoAuditResult }
        | null;
      if (!response.ok || !payload?.ok || !payload.audit) {
        setError(payload?.message ?? "진단하지 못했습니다. 주소를 확인하고 다시 시도해 주세요.");
        setPhase("error");
        return;
      }
      setResult(payload.audit);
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

  function openLeadForm(nextMode: LeadMode) {
    setMode(nextMode);
    setSubmitted(null);
    setLeadError("");
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  async function submitLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
          inquiryType: mode === "report" ? "무료 HTML·SEO 진단 상세 리포트" : "무료 HTML·SEO 진단 → 업그레이드 상담",
          auditScore: result?.score,
          memo: [
            result ? `진단 ${result.score}점 (${result.grade})` : "",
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

  return (
    <div className="min-w-0">
      {/* ── 진단 입력 ─────────────────────────────────────────── */}
      <div className="rounded-[28px] border border-[#dbe4f7] bg-white p-4 shadow-[0_24px_60px_rgba(15,27,62,0.12)] sm:p-6">
        <form className="grid gap-3" onSubmit={runAudit}>
          <label className="grid gap-2" htmlFor="audit-url">
            <span className="text-[13.5px] font-black text-[#18243a]">진단할 홈페이지 주소</span>
            <input
              autoComplete="url"
              className="min-h-[60px] w-full rounded-2xl border-2 border-[#d5dce7] bg-white px-4 py-3 text-[17px] font-bold text-[#18243a] outline-none placeholder:font-semibold placeholder:text-[#a8b2c4] focus:border-[#315dff] focus:ring-4 focus:ring-[#315dff]/15"
              id="audit-url"
              inputMode="url"
              onChange={(event) => setUrl(event.target.value)}
              placeholder="www.내회사.co.kr"
              type="text"
              value={url}
            />
          </label>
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
          가입·로그인 없이 바로 됩니다. 서버가 실제로 홈페이지·robots.txt·sitemap.xml을 열어 봅니다.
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
              {["홈페이지 첫 화면을 열어 보는 중", "robots.txt · sitemap.xml 확인 중", "인코딩 · 모바일 · 공유 설정 채점 중"].map(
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
      </div>

      {/* ── 진단 결과 ─────────────────────────────────────────── */}
      {result && phase === "done" ? (
        <div className="mt-6 scroll-mt-24" ref={resultRef}>
          <div className="overflow-hidden rounded-[28px] border border-[#dbe4f7] bg-white shadow-[0_24px_60px_rgba(15,27,62,0.10)]">
            <div className="grid gap-5 border-b border-[#eef1f7] bg-[linear-gradient(150deg,#f4f7ff_0%,#fbf6ff_55%,#fff5f9_100%)] p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:p-7">
              <ScoreRing score={result.score} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-3 py-1 text-[12.5px] font-black ${tone.chip}`}>
                    {result.grade}
                  </span>
                  <span className="rounded-full border border-[#e3e8f2] bg-white px-3 py-1 text-[12.5px] font-bold text-[#5b6779]">
                    {result.host}
                  </span>
                  <span className="rounded-full border border-[#e3e8f2] bg-white px-3 py-1 text-[12.5px] font-bold text-[#5b6779]">
                    {result.durationMs < 1000 ? "1초 이내" : `${(result.durationMs / 1000).toFixed(1)}초`} 실측
                  </span>
                </div>
                <h2 className="mt-2 break-words text-[22px] font-black leading-[1.25] tracking-tight text-[#121a2e] sm:text-[26px]">
                  100점 만점에 {result.score}점
                </h2>
                <p className="mt-1.5 break-words text-[14.5px] leading-7 text-[#4b5563]">
                  {result.gradeNote}
                </p>
                {result.title ? (
                  <p className="mt-1 break-words text-[12.5px] leading-5 text-[#8290a8]">
                    페이지 제목: {result.title}
                  </p>
                ) : null}
                <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { label: "인코딩", value: result.encoding || "미선언" },
                    { label: "응답", value: `${(result.responseMs / 1000).toFixed(2)}초` },
                    { label: "robots.txt", value: result.robotsStatus === 200 ? "정상" : `${result.robotsStatus || "없음"}` },
                    { label: "sitemap.xml", value: result.sitemapStatus === 200 ? "정상" : `${result.sitemapStatus || "없음"}` },
                  ].map((stat) => (
                    <div className="rounded-xl border border-[#e6ebf5] bg-white/80 px-3 py-2" key={stat.label}>
                      <dt className="text-[11px] font-black tracking-[0.06em] text-[#8290a8]">{stat.label}</dt>
                      <dd className="mt-0.5 break-words text-[14px] font-black text-[#18243a]">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="grid gap-4 p-5 sm:p-7">
              {result.categories.map((category) => {
                const items = result.items.filter((item) => item.category === category.key);
                const percent = category.max > 0 ? category.earned / category.max : 0;
                const color = percent >= 0.8 ? "#059669" : percent >= 0.5 ? "#d97706" : "#dc2626";
                return (
                  <section
                    className="rounded-2xl border border-[#e6ebf5] bg-white p-4 sm:p-5"
                    key={category.key}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[17px] font-black leading-6 text-[#121a2e]">{category.title}</h3>
                        <p className="mt-0.5 text-[13px] leading-5 text-[#8290a8]">{category.hint}</p>
                      </div>
                      <p className="shrink-0 text-[15px] font-black text-[#18243a]">
                        {category.earned}
                        <span className="text-[12px] font-bold text-[#8290a8]">/{category.max}</span>
                      </p>
                    </div>
                    <div className="mt-3">
                      <Bar earned={category.earned} max={category.max} tone={color} />
                    </div>
                    <ul className="mt-3">
                      {items.map((item) => (
                        <CheckRow item={item} key={item.id} />
                      ))}
                    </ul>
                  </section>
                );
              })}

              {result.priorities.length > 0 ? (
                <section className="rounded-2xl border border-[#fde3b0] bg-[#fffaf1] p-4 sm:p-5">
                  <h3 className="text-[17px] font-black text-[#121a2e]">먼저 고칠 것, 이 순서대로</h3>
                  <ol className="mt-3 grid gap-2">
                    {result.priorities.map((priority, index) => (
                      <li className="flex items-start gap-2.5 rounded-xl bg-white px-3.5 py-3" key={priority.id}>
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#b45309] text-[13px] font-black text-white">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-black leading-6 text-[#18243a]">
                            {priority.label}
                            <span className="ml-1.5 text-[12.5px] font-black text-[#b45309]">+{priority.gain}점</span>
                          </p>
                          <p className="mt-0.5 break-words text-[13px] leading-6 text-[#5b6779]">{priority.fix}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : (
                <section className="rounded-2xl border border-[#bbe9cd] bg-[#f2fdf6] p-4 sm:p-5">
                  <h3 className="text-[17px] font-black text-[#067647]">감점 항목이 없습니다.</h3>
                  <p className="mt-1 text-[13.5px] leading-6 text-[#3f6b57]">
                    기본 구조는 아주 좋습니다. 이제 매일 새 글이 쌓이는 자동 블로그만 붙이면 검색·AI 노출이 더 넓어집니다.
                  </p>
                </section>
              )}

              {result.notes.length > 0 ? (
                <ul className="grid gap-1 text-[12.5px] leading-5 text-[#8290a8]">
                  {result.notes.map((note) => (
                    <li key={note}>· {note}</li>
                  ))}
                </ul>
              ) : null}

              <div className="grid gap-2.5 rounded-2xl bg-[linear-gradient(140deg,#eef3ff_0%,#f7f0ff_55%,#fff2f8_100%)] p-4 sm:p-5">
                <p className="text-[15.5px] font-black leading-6 text-[#121a2e]">
                  이 문제점, 하나씩 고치실 필요 없습니다.
                </p>
                <p className="text-[13.5px] leading-6 text-[#4b5563]">
                  진단에서 지적된 항목을 한 번에 정리하고, 매일 글이 쌓이는 구조까지 붙여 드립니다.
                  아래에서 상담만 신청하시면 범위와 비용을 정리해 연락드립니다.
                </p>
                <button
                  className="mt-1 flex min-h-[62px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-5 py-4 text-[17px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.3)] transition hover:brightness-105"
                  onClick={() => openLeadForm("upgrade")}
                  type="button"
                >
                  이 문제점 한 번에 업그레이드하기
                  <span aria-hidden="true">↓</span>
                </button>
                <button
                  className="flex min-h-[56px] w-full items-center justify-center rounded-2xl border border-[#cfd9ee] bg-white px-5 py-3 text-[15.5px] font-black text-[#123a8c] hover:bg-[#f4f7ff]"
                  onClick={() => openLeadForm("report")}
                  type="button"
                >
                  상세 개선 리포트 이메일·카톡으로 받기
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── 업그레이드 견적 · 신청 (이 화면 안에서 완결) ────────── */}
      <div className="mt-10 scroll-mt-24" id="upgrade" ref={upgradeRef}>
        <div className="rounded-[28px] border border-[#dbe4f7] bg-white p-5 shadow-[0_18px_48px_rgba(15,27,62,0.08)] sm:p-7">
          <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">홈페이지 업그레이드</p>
          <h2 className="mt-2 text-[24px] font-black leading-[1.28] tracking-tight text-[#121a2e] sm:text-[30px]">
            진단한 그대로,
            <br className="sm:hidden" /> 한 번에 고쳐 드립니다.
          </h2>
          <p className="mt-2.5 max-w-[42rem] text-[15px] leading-7 text-[#4b5563]">
            한글이 깨지지 않는 UTF-8, 검색·AI가 읽는 robots·sitemap·설명, 휴대폰에서 키울 수 있는 화면,
            카톡으로 보냈을 때 제대로 뜨는 공유 카드까지. 여기에 매일 글이 쌓이는 자동 블로그를 붙입니다.
          </p>

          <AutoBlogExplainer />

          {failing.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-[#e6ebf5] bg-[#f8faff] p-4">
              <p className="text-[13px] font-black text-[#123a8c]">
                이번 진단에서 나온 {failing.length}가지, 업그레이드에 포함됩니다
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {failing.slice(0, 8).map((item) => (
                  <li
                    className="rounded-full border border-[#dbe4f7] bg-white px-2.5 py-1 text-[12px] font-bold text-[#3f4a5a]"
                    key={item.id}
                  >
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {scopeOptions.map((option) => (
              <label
                className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                  scope === option.id ? "border-[#315dff] bg-[#f4f7ff]" : "border-[#e6ebf5] bg-white hover:bg-[#fbfcff]"
                }`}
                key={option.id}
              >
                <input
                  checked={scope === option.id}
                  className="sr-only"
                  name="scope"
                  onChange={() => setScope(option.id)}
                  type="radio"
                  value={option.id}
                />
                <p className="text-[15px] font-black leading-6 text-[#18243a]">{option.title}</p>
                <p className="mt-1 text-[12.5px] leading-5 text-[#5b6779]">{option.note}</p>
                <p className="mt-2 text-[14px] font-black text-[#123a8c]">{option.price}</p>
              </label>
            ))}
          </div>
          <p className="mt-2 text-[12px] leading-5 text-[#8290a8]">
            표시 금액은 VAT 포함입니다. 사이트 규모·페이지 수에 따라 상담에서 정확한 견적을 확정합니다.
          </p>

          {submitted ? (
            <div className="mt-5 overflow-hidden rounded-2xl border border-[#dbe4f7]">
              <div className="bg-[linear-gradient(135deg,#123a8c_0%,#7a42e8_60%,#db2777_100%)] px-5 py-6 text-center text-white">
                <p aria-hidden="true" className="mx-auto grid size-12 place-items-center rounded-full bg-white/15 text-xl">
                  ✓
                </p>
                <h3 className="mt-2 text-[22px] font-black">신청이 접수되었습니다</h3>
                <p className="mt-1.5 text-[13.5px] leading-6 text-white/85">
                  {submitted.name}님, 남겨 주신 {submitted.email} 로 진단 리포트와 견적을 보내 드립니다.
                </p>
                <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold tracking-[0.06em]">
                  접수번호 {submitted.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <div className="grid gap-3 p-4 sm:p-5">
                <div className="rounded-2xl border border-[#ffe0c2] bg-[#fff8f1] p-4">
                  <p className="text-[12px] font-black tracking-[0.08em] text-[#b64b00]">입금 안내</p>
                  <p className="mt-1 text-[13.5px] leading-6 text-[#5b4a3a]">
                    상담으로 작업 범위와 일정이 확정된 뒤 입금해 주세요. 그 전에는 결제하지 않으셔도 됩니다.
                  </p>
                  <div className="mt-2.5 grid gap-2">
                    {[
                      { label: "입금 계좌", value: `${salesman365Payment.bank} ${salesman365Payment.accountNumber}` },
                      { label: "예금주", value: salesman365Payment.accountHolder },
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
                </div>

                <div className="rounded-2xl border border-[#e3e8f2] bg-[#f8faff] p-4">
                  <p className="text-[12px] font-black tracking-[0.08em] text-[#123a8c]">더 빠른 문의</p>
                  <p className="mt-1 text-[13.5px] leading-6 text-[#4b5563]">
                    카카오톡 채널 ‘비자이토’에 접수번호를 남겨 주시면 바로 이어서 답드립니다.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <a
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#FEE500] px-4 py-2.5 text-[13.5px] font-black text-[#3c1e1e]"
                      href="https://pf.kakao.com/_TxhpeX"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      카카오톡 채널 열기
                    </a>
                    <a
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13.5px] font-black text-[#123a8c]"
                      href={`sms:${salesman365Payment.phone}`}
                    >
                      문자로 보내기 {salesman365Payment.phone}
                    </a>
                  </div>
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
            <form
              className="mt-5 grid scroll-mt-24 gap-3.5 rounded-2xl border border-[#e6ebf5] bg-[#fbfcff] p-4 sm:p-5"
              onSubmit={submitLead}
              ref={formRef}
            >
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "upgrade", label: "홈페이지 업그레이드 상담" },
                    { id: "report", label: "상세 개선 리포트만 받기" },
                  ] as const
                ).map((option) => (
                  <button
                    className={`min-h-[46px] rounded-full border px-4 py-2 text-[13.5px] font-black transition ${
                      mode === option.id
                        ? "border-[#315dff] bg-[#315dff] text-white"
                        : "border-[#d5dce7] bg-white text-[#4b5563] hover:bg-[#f4f7ff]"
                    }`}
                    key={option.id}
                    onClick={() => setMode(option.id)}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-bold text-[#18243a]">
                    성함 <span className="text-[#db2777]">*</span>
                  </span>
                  <input
                    autoComplete="name"
                    className="min-h-[56px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16.5px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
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
                className="flex min-h-[64px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17.5px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.3)] transition hover:brightness-105 disabled:opacity-60"
                disabled={submitting}
                type="submit"
              >
                {submitting ? "접수 중…" : mode === "report" ? "상세 리포트 무료로 받기" : "업그레이드 상담 신청하기"}
                <span aria-hidden="true">→</span>
              </button>
              <p className="text-center text-[12px] leading-5 text-[#8290a8]">
                진단과 상담은 무료입니다. 결제는 범위를 확정한 뒤에 안내드립니다.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
