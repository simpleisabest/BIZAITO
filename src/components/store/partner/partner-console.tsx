"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  buildPartnerLink,
  formatPartnerRate,
  formatWon,
  isValidPartnerCode,
  monthLabel,
  normalizePartnerCode,
  partnerProgram,
  partnerSettlement,
  recentMonthKeys,
  suggestPartnerCode,
} from "@/config/partner";
import type { PartnerMonthSummary } from "@/lib/partner/domain";
import { savePartnerRef } from "@/lib/store/partner-ref";

import { ReferralQr } from "./referral-qr";

type ConsoleProduct = {
  slug: string;
  name: string;
  summary: string;
  category: string;
  priceKrw: number;
  rate: number;
  rewardNetKrw: number;
};

type TabId = "marketer" | "seller" | "settle";

type ApplicationState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "done"; code: string; kind: "marketer" | "seller"; sampleLink: string }
  | { phase: "error"; message: string; suggestion?: string };

type SummaryState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "done"; month: string; summary: PartnerMonthSummary; kind: "marketer" | "seller"; name: string }
  | { phase: "error"; message: string };

const tabs: { id: TabId; label: string; hint: string }[] = [
  { id: "marketer", label: "제휴 마케터", hint: "링크로 소개하고 보상받기" },
  { id: "seller", label: "사업자 판매자", hint: "상품 판매·세금계산서 정산" },
  { id: "settle", label: "정산·세무 요약", hint: "월별 내역 조회" },
];

const banks = [
  "KB국민은행",
  "신한은행",
  "우리은행",
  "하나은행",
  "NH농협은행",
  "IBK기업은행",
  "카카오뱅크",
  "토스뱅크",
  "케이뱅크",
  "SC제일은행",
  "한국씨티은행",
  "새마을금고",
  "우체국",
  "수협은행",
];

function Field({
  children,
  hint,
  label,
  required,
}: {
  children: React.ReactNode;
  hint?: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[12.5px] font-bold text-[#334155]">
        {label}
        {required ? <span className="ml-0.5 text-[#c2410c]">*</span> : null}
      </span>
      {children}
      {hint ? <span className="text-[11.5px] leading-5 text-[#8290a8]">{hint}</span> : null}
    </label>
  );
}

const inputClass =
  "min-h-11 w-full min-w-0 rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-[14px] text-[#0F172A] outline-none focus:border-[#FF6F0F]";

export function PartnerConsole({ products, supportEmail }: { products: readonly ConsoleProduct[]; supportEmail: string }) {
  const [tab, setTab] = useState<TabId>("marketer");

  /* ── 링크 만들기 ─────────────────────────────────────────────── */
  const [linkSlug, setLinkSlug] = useState(products[0]?.slug ?? "");
  const [linkCode, setLinkCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLinkCode((current) => current || suggestPartnerCode("BIZAITO"));
  }, []);

  const selectedLinkProduct = useMemo(
    () => products.find((product) => product.slug === linkSlug) ?? products[0],
    [linkSlug, products],
  );
  const normalizedCode = normalizePartnerCode(linkCode);
  const codeOk = isValidPartnerCode(normalizedCode);
  const partnerLink = codeOk && selectedLinkProduct ? buildPartnerLink(selectedLinkProduct.slug, normalizedCode) : "";
  const linkSettlement = selectedLinkProduct ? partnerSettlement(selectedLinkProduct.priceKrw, selectedLinkProduct.rate) : null;

  async function copyLink() {
    if (!partnerLink) return;
    try {
      await navigator.clipboard.writeText(partnerLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  /* ── 수익 계산기 ─────────────────────────────────────────────── */
  const [calcSlug, setCalcSlug] = useState(products[0]?.slug ?? "");
  const [calcCount, setCalcCount] = useState(10);
  const calcProduct = products.find((product) => product.slug === calcSlug) ?? products[0];
  const calcSettlement = calcProduct ? partnerSettlement(calcProduct.priceKrw, calcProduct.rate) : null;
  const calcTotal = calcSettlement
    ? {
        amountKrw: calcSettlement.amountKrw * calcCount,
        rewardGrossKrw: calcSettlement.rewardGrossKrw * calcCount,
        rewardNetKrw: calcSettlement.rewardNetKrw * calcCount,
        withholdingKrw: calcSettlement.withholdingKrw * calcCount,
      }
    : null;

  /* ── 신청서 ─────────────────────────────────────────────────── */
  const [form, setForm] = useState({
    accountHolder: "",
    accountNumber: "",
    bank: banks[0]!,
    businessNumber: "",
    ceoName: "",
    code: "",
    consent: false,
    email: "",
    mailOrderNumber: "",
    name: "",
    phone: "",
    taxEmail: "",
  });
  const [application, setApplication] = useState<ApplicationState>({ phase: "idle" });

  // 링크 만들기에서 정한 코드를 신청서에도 그대로 쓴다(한 사람 = 한 코드).
  useEffect(() => {
    const normalized = normalizePartnerCode(linkCode);
    if (!isValidPartnerCode(normalized)) return;
    setForm((current) => (current.code ? current : { ...current, code: normalized }));
  }, [linkCode]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function applyCodeSuggestion(suggestion: string) {
    setForm((current) => ({ ...current, code: suggestion }));
    setApplication({ phase: "idle" });
  }

  async function submitApplication(event: React.FormEvent<HTMLFormElement>, applicationKind: "marketer" | "seller") {
    event.preventDefault();
    setApplication({ phase: "submitting" });
    try {
      const response = await fetch("/api/store/partner/applications", {
        body: JSON.stringify({
          account: { bank: form.bank, holder: form.accountHolder, number: form.accountNumber },
          businessNumber: form.businessNumber,
          ceoName: form.ceoName,
          code: form.code,
          consent: form.consent,
          email: form.email,
          kind: applicationKind,
          mailOrderNumber: form.mailOrderNumber,
          name: form.name,
          phone: form.phone,
          taxEmail: form.taxEmail,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        suggestion?: string;
        application?: { code?: string; kind?: "marketer" | "seller"; sampleLink?: string };
      };
      if (!response.ok || !payload.ok || !payload.application?.code) {
        setApplication({
          message: payload.message ?? "신청서를 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.",
          phase: "error",
          suggestion: payload.suggestion,
        });
        return;
      }
      const savedCode = payload.application.code;
      setApplication({
        code: savedCode,
        kind: payload.application.kind ?? applicationKind,
        phase: "done",
        sampleLink: payload.application.sampleLink ?? buildPartnerLink(products[0]?.slug ?? "", savedCode),
      });
      savePartnerRef(savedCode);
      setSettleCode(savedCode);
      setSettleEmail(form.email);
    } catch {
      setApplication({ message: "네트워크 오류로 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.", phase: "error" });
    }
  }

  /* ── 정산 조회 ──────────────────────────────────────────────── */
  const months = useMemo(() => recentMonthKeys(), []);
  const [settleEmail, setSettleEmail] = useState("");
  const [settleCode, setSettleCode] = useState("");
  const [settleMonth, setSettleMonth] = useState(months[0]!);
  const [summary, setSummary] = useState<SummaryState>({ phase: "idle" });

  async function loadSummary(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSummary({ phase: "loading" });
    try {
      const response = await fetch("/api/store/partner/summary", {
        body: JSON.stringify({ code: settleCode, email: settleEmail, month: settleMonth }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        month?: string;
        summary?: PartnerMonthSummary;
        application?: { kind?: "marketer" | "seller"; name?: string };
      };
      if (!response.ok || !payload.ok || !payload.summary) {
        setSummary({ message: payload.message ?? "내역을 불러오지 못했습니다.", phase: "error" });
        return;
      }
      setSummary({
        kind: payload.application?.kind ?? "marketer",
        month: payload.month ?? settleMonth,
        name: payload.application?.name ?? "",
        phase: "done",
        summary: payload.summary,
      });
    } catch {
      setSummary({ message: "네트워크 오류로 내역을 불러오지 못했습니다.", phase: "error" });
    }
  }

  return (
    <div className="min-w-0">
      {/* 탭 */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="파트너 포털 메뉴">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              aria-selected={active}
              className={`interactive-button inline-flex min-h-11 flex-col items-start justify-center rounded-xl border px-4 py-2 text-left ${
                active
                  ? "border-[#0F172A] bg-[#0F172A] text-white"
                  : "border-[#e2e8f0] bg-white text-[#334155] hover:border-[#94a3b8]"
              }`}
              key={item.id}
              onClick={() => setTab(item.id)}
              role="tab"
              type="button"
            >
              <span className="text-[13.5px] font-black">{item.label}</span>
              <span className={`text-[11px] font-semibold ${active ? "text-[#9fb3d1]" : "text-[#94a3b8]"}`}>
                {item.hint}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "marketer" ? (
        <div className="mt-5 grid min-w-0 gap-5" role="tabpanel">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-start">
            {/* 링크 만들기 */}
            <section
              aria-labelledby="partner-links"
              className="min-w-0 rounded-[22px] border border-[#e2e8f0] bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-6"
              id="partner-links"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[17px] font-black text-[#0F172A]">제휴 링크 만들기</h2>
                <span className="rounded-full bg-[#eef4ff] px-3 py-1 text-[11px] font-bold text-[#1d4ed8]">
                  1단계 단일 보상
                </span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">
                상품을 고르면 그 상품의 보상률과 1건당 실수령액이 나옵니다. 코드는 가입할 때 정한 값을 그대로
                씁니다.
              </p>

              <div className="mt-4 grid gap-3">
                <Field label="소개할 상품 선택">
                  <select
                    className={inputClass}
                    onChange={(event) => setLinkSlug(event.target.value)}
                    value={linkSlug}
                  >
                    {products.map((product) => (
                      <option key={product.slug} value={product.slug}>
                        {product.name} · {formatWon(product.priceKrw)} · 보상 {formatPartnerRate(product.rate)}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field hint="영문·숫자 4~12자. 가입 전에 미리 정해도 되고, 가입할 때 같은 코드를 쓰면 됩니다." label="내 파트너 코드">
                  <div className="flex flex-wrap gap-2">
                    <input
                      className={`${inputClass} min-w-0 flex-1`}
                      maxLength={12}
                      onChange={(event) => setLinkCode(normalizePartnerCode(event.target.value))}
                      placeholder="예: MADO2026"
                      value={linkCode}
                    />
                    <button
                      className="interactive-button inline-flex min-h-11 items-center rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-bold text-[#334155] hover:bg-[#f8fafc]"
                      onClick={() => setLinkCode(suggestPartnerCode("MADO"))}
                      type="button"
                    >
                      새 코드
                    </button>
                  </div>
                </Field>

                <div
                  className={`rounded-2xl border px-4 py-4 ${
                    partnerLink ? "border-[#bfdbfe] bg-[#f4f8ff]" : "border-dashed border-[#cbd5e1] bg-[#f8fafc]"
                  }`}
                >
                  {partnerLink ? (
                    <>
                      <p className="text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8]">내 제휴 링크</p>
                      <p className="mt-1.5 break-all text-[13px] font-semibold leading-6 text-[#0F172A]">{partnerLink}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#FF6F0F] px-4 text-[13px] font-black text-white hover:brightness-95"
                          onClick={copyLink}
                          type="button"
                        >
                          {copied ? "복사했습니다" : "링크 복사"}
                        </button>
                        <a
                          className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#cbd5e1] bg-white px-4 text-[13px] font-bold text-[#0F172A] hover:bg-[#f1f5f9]"
                          href={partnerLink}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          내 링크로 열어 보기
                        </a>
                      </div>
                    </>
                  ) : (
                    <p className="text-[12.5px] leading-6 text-[#64748b]">
                      코드를 4자 이상 입력하면 내 제휴 링크가 만들어집니다.
                    </p>
                  )}
                </div>

                {/* 내 추천 링크 QR — 대표님 지시(#90412): 보기 + PNG 다운로드 */}
                {partnerLink && codeOk ? (
                  <ReferralQr fileName={`${normalizedCode}-referral-qr.png`} link={partnerLink} />
                ) : null}

                {linkSettlement && selectedLinkProduct ? (
                  <dl className="grid gap-1.5 rounded-2xl bg-[#f8fafc] px-4 py-3.5 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#64748b]">판매가(VAT 포함)</dt>
                      <dd className="font-bold text-[#0F172A]">{formatWon(selectedLinkProduct.priceKrw)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#64748b]">
                        마케터 보상 {formatPartnerRate(selectedLinkProduct.rate)} (세전)
                      </dt>
                      <dd className="font-bold text-[#0F172A]">{formatWon(linkSettlement.rewardGrossKrw)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#64748b]">원천징수 2.2%</dt>
                      <dd className="font-bold text-[#b91c1c]">-{formatWon(linkSettlement.withholdingKrw)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#e2e8f0] pt-1.5">
                      <dt className="font-bold text-[#0F172A]">1건 판매 시 실수령</dt>
                      <dd className="text-[15px] font-black text-[#15803d]">{formatWon(linkSettlement.rewardNetKrw)}</dd>
                    </div>
                  </dl>
                ) : null}
              </div>
            </section>

            {/* 수익 계산기 */}
            <section aria-labelledby="partner-calc" className="min-w-0 rounded-[22px] border border-[#e2e8f0] bg-white p-5 sm:p-6">
              <h2 className="text-[17px] font-black text-[#0F172A]" id="partner-calc">
                한 달 예상 수익
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">
                판매 건수를 넣어 보세요. 성과를 보장하는 숫자가 아니라 계산 예시입니다.
              </p>
              <div className="mt-4 grid gap-3">
                <Field label="상품">
                  <select className={inputClass} onChange={(event) => setCalcSlug(event.target.value)} value={calcSlug}>
                    {products.map((product) => (
                      <option key={product.slug} value={product.slug}>
                        {product.name} · 보상 {formatPartnerRate(product.rate)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="한 달 판매 건수">
                  <div className="flex items-center gap-2">
                    <button
                      aria-label="1건 줄이기"
                      className="interactive-button grid size-11 place-items-center rounded-xl border border-[#cbd5e1] bg-white text-[18px] font-black text-[#334155]"
                      onClick={() => setCalcCount((count) => Math.max(1, count - 1))}
                      type="button"
                    >
                      −
                    </button>
                    <input
                      className={`${inputClass} w-24 text-center text-[16px] font-black`}
                      inputMode="numeric"
                      max={999}
                      min={1}
                      onChange={(event) => {
                        const value = Number(event.target.value.replace(/[^0-9]/g, ""));
                        setCalcCount(Number.isFinite(value) && value > 0 ? Math.min(999, value) : 1);
                      }}
                      type="number"
                      value={calcCount}
                    />
                    <button
                      aria-label="1건 늘리기"
                      className="interactive-button grid size-11 place-items-center rounded-xl border border-[#cbd5e1] bg-white text-[18px] font-black text-[#334155]"
                      onClick={() => setCalcCount((count) => Math.min(999, count + 1))}
                      type="button"
                    >
                      +
                    </button>
                  </div>
                </Field>
                {calcTotal ? (
                  <dl className="grid gap-1.5 rounded-2xl bg-[#0F172A] px-4 py-4 text-[12.5px] text-white">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#9fb3d1]">결제액 합계</dt>
                      <dd className="font-bold">{formatWon(calcTotal.amountKrw)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#9fb3d1]">보상 합계(세전)</dt>
                      <dd className="font-bold">{formatWon(calcTotal.rewardGrossKrw)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#9fb3d1]">원천징수 2.2%</dt>
                      <dd className="font-bold text-[#fca5a5]">-{formatWon(calcTotal.withholdingKrw)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-2">
                      <dt className="font-black text-white">실수령 합계</dt>
                      <dd className="text-[18px] font-black text-[#7ee2a8]">{formatWon(calcTotal.rewardNetKrw)}</dd>
                    </div>
                  </dl>
                ) : null}
              </div>
            </section>
          </div>

          {/* 가입 폼 */}
          <section
            aria-labelledby="partner-join"
            className="min-w-0 rounded-[22px] border border-[#e2e8f0] bg-white p-5 sm:p-6"
            id="partner-join"
          >
            <h2 className="text-[17px] font-black text-[#0F172A]" id="partner-join-title">
              개인 마케터로 참여하기
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">
              성명·연락처·이메일·정산 계좌만 있으면 됩니다. 지급액에는 소득세·지방소득세 2.2%가 원천징수됩니다(2027-01-01 지급분부터, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종 3.3% 유지).
            </p>
            {application.phase === "done" && application.kind === "marketer" ? (
              <div className="mt-4 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-5">
                <p className="text-[13px] font-black text-[#166534]">접수되었습니다 · 개인 마케터</p>
                <p className="mt-1 text-[13px] leading-6 text-[#14532d]">
                  내 파트너 코드는 <strong className="font-black">{application.code}</strong>입니다. 이 코드로 링크를
                  만들면 판매가 내 실적으로 기록됩니다.
                </p>
                <p className="mt-1 break-all text-[12px] leading-5 text-[#166534]">{application.sampleLink}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#0F172A] px-4 text-[13px] font-bold text-white"
                    onClick={() => {
                      setLinkCode(application.code);
                      setTab("marketer");
                    }}
                    type="button"
                  >
                    내 코드로 링크 만들기
                  </button>
                  <button
                    className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#86efac] bg-white px-4 text-[13px] font-bold text-[#166534]"
                    onClick={() => setTab("settle")}
                    type="button"
                  >
                    정산 요약 보기
                  </button>
                </div>
              </div>
            ) : (
              <form className="mt-4 grid gap-4" onSubmit={(event) => submitApplication(event, "marketer")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="성명" required>
                    <input
                      autoComplete="name"
                      className={inputClass}
                      maxLength={40}
                      onChange={(event) => update("name", event.target.value)}
                      required
                      value={form.name}
                    />
                  </Field>
                  <Field hint="정산·안내에 쓰는 번호입니다." label="휴대폰" required>
                    <input
                      autoComplete="tel"
                      className={inputClass}
                      inputMode="tel"
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="010-1234-5678"
                      required
                      value={form.phone}
                    />
                  </Field>
                  <Field label="이메일" required>
                    <input
                      autoComplete="email"
                      className={inputClass}
                      onChange={(event) => update("email", event.target.value)}
                      placeholder="name@example.com"
                      required
                      type="email"
                      value={form.email}
                    />
                  </Field>
                  <Field hint="가입 후 링크를 만들 때 같은 코드를 씁니다." label="파트너 코드" required>
                    <input
                      className={inputClass}
                      maxLength={12}
                      onChange={(event) => update("code", normalizePartnerCode(event.target.value))}
                      placeholder="영문·숫자 4~12자"
                      required
                      value={form.code}
                    />
                  </Field>
                </div>

                <fieldset className="rounded-2xl border border-[#e2e8f0] p-4">
                  <legend className="px-1 text-[12.5px] font-black text-[#0F172A]">정산 계좌</legend>
                  <div className="mt-2 grid gap-3 sm:grid-cols-3">
                    <Field label="은행">
                      <select className={inputClass} onChange={(event) => update("bank", event.target.value)} value={form.bank}>
                        {banks.map((bank) => (
                          <option key={bank} value={bank}>
                            {bank}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="계좌번호">
                      <input
                        className={inputClass}
                        inputMode="numeric"
                        onChange={(event) => update("accountNumber", event.target.value)}
                        placeholder="숫자만"
                        value={form.accountNumber}
                      />
                    </Field>
                    <Field label="예금주">
                      <input
                        className={inputClass}
                        maxLength={30}
                        onChange={(event) => update("accountHolder", event.target.value)}
                        value={form.accountHolder}
                      />
                    </Field>
                  </div>
                  <p className="mt-2 text-[11.5px] leading-5 text-[#8290a8]">
                    본인 명의 계좌만 등록할 수 있습니다. 계좌가 바뀌면 {supportEmail}로 먼저 알려 주세요.
                  </p>
                </fieldset>

                <label className="flex items-start gap-2 rounded-2xl bg-[#f8fafc] px-4 py-3 text-[12px] leading-6 text-[#475569]">
                  <input
                    checked={form.consent}
                    className="mt-1 size-4 shrink-0 accent-[#FF6F0F]"
                    onChange={(event) => update("consent", event.target.checked)}
                    required
                    type="checkbox"
                  />
                  <span>
                    파트너 프로그램 안내(보상 {formatPartnerRate(partnerProgram.rateMin)}~
                    {formatPartnerRate(partnerProgram.rateMax)}, 1단계 단일, 2.2% 원천징수, 환불 대기 후 정산)를
                    확인했고, 신청서에 적은 개인정보를 정산·세무 처리 목적으로 수집·이용하는 데 동의합니다.
                  </span>
                </label>

                {application.phase === "error" ? (
                  <div className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[12.5px] leading-6 text-[#b91c1c]" role="alert">
                    <p>{application.message}</p>
                    {application.suggestion ? (
                      <button
                        className="mt-1 font-black underline underline-offset-2"
                        onClick={() => applyCodeSuggestion(application.suggestion as string)}
                        type="button"
                      >
                        제안 코드 {application.suggestion} 사용하기
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <button
                  className="interactive-button min-h-12 rounded-xl bg-[#FF6F0F] px-6 text-[15px] font-black text-white hover:brightness-95 disabled:opacity-50"
                  disabled={application.phase === "submitting"}
                  type="submit"
                >
                  {application.phase === "submitting" ? "접수 중…" : "개인 마케터로 신청하기"}
                </button>
              </form>
            )}
          </section>
        </div>
      ) : null}

      {tab === "seller" ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" role="tabpanel">
          <section aria-labelledby="partner-seller-join" className="min-w-0 rounded-[22px] border border-[#e2e8f0] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-black text-[#0F172A]" id="partner-seller-join">
              사업자 판매자로 참여하기
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">
              상품을 직접 올리고 판매하려면 상호·대표자·사업자등록번호·통신판매업 신고번호·세금계산서 이메일이
              필요합니다. 정산은 세금계산서 기준으로 처리합니다.
            </p>

            {application.phase === "done" && application.kind === "seller" ? (
              <div className="mt-4 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-5">
                <p className="text-[13px] font-black text-[#166534]">사업자 판매자 신청이 접수되었습니다</p>
                <p className="mt-1 text-[13px] leading-6 text-[#14532d]">
                  파트너 코드는 <strong className="font-black">{application.code}</strong>입니다. 담당자가 사업자등록증과
                  통신판매업 신고증을 확인한 뒤 상품 등록을 열어 드립니다.
                </p>
                <Link
                  className="interactive-button mt-3 inline-flex min-h-10 items-center rounded-xl bg-[#0F172A] px-4 text-[13px] font-bold text-white"
                  href="/seller"
                >
                  상품 등록 화면 보기
                </Link>
              </div>
            ) : (
              <form className="mt-4 grid gap-4" onSubmit={(event) => submitApplication(event, "seller")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="상호" required>
                    <input
                      className={inputClass}
                      maxLength={60}
                      onChange={(event) => update("name", event.target.value)}
                      value={form.name}
                    />
                  </Field>
                  <Field label="대표자 성명" required>
                    <input
                      className={inputClass}
                      maxLength={40}
                      onChange={(event) => update("ceoName", event.target.value)}
                      value={form.ceoName}
                    />
                  </Field>
                  <Field hint="숫자 10자리" label="사업자등록번호" required>
                    <input
                      className={inputClass}
                      inputMode="numeric"
                      onChange={(event) => update("businessNumber", event.target.value)}
                      placeholder="123-45-67890"
                      value={form.businessNumber}
                    />
                  </Field>
                  <Field hint="신고 면제 업종이면 ‘면제’라고 적어 주세요." label="통신판매업 신고번호" required>
                    <input
                      className={inputClass}
                      maxLength={40}
                      onChange={(event) => update("mailOrderNumber", event.target.value)}
                      placeholder="제2026-서울강서-0000호"
                      value={form.mailOrderNumber}
                    />
                  </Field>
                  <Field label="세금계산서 받을 이메일" required>
                    <input
                      className={inputClass}
                      onChange={(event) => update("taxEmail", event.target.value)}
                      placeholder="tax@example.com"
                      type="email"
                      value={form.taxEmail}
                    />
                  </Field>
                  <Field label="담당자 연락처" required>
                    <input
                      className={inputClass}
                      inputMode="tel"
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="010-1234-5678"
                      value={form.phone}
                    />
                  </Field>
                  <Field label="담당자 이메일" required>
                    <input
                      className={inputClass}
                      onChange={(event) => update("email", event.target.value)}
                      type="email"
                      value={form.email}
                    />
                  </Field>
                  <Field hint="정산 내역 조회에 쓰는 코드입니다." label="파트너 코드" required>
                    <input
                      className={inputClass}
                      maxLength={12}
                      onChange={(event) => update("code", normalizePartnerCode(event.target.value))}
                      placeholder="영문·숫자 4~12자"
                      value={form.code}
                    />
                  </Field>
                </div>

                <fieldset className="rounded-2xl border border-[#e2e8f0] p-4">
                  <legend className="px-1 text-[12.5px] font-black text-[#0F172A]">정산 계좌</legend>
                  <div className="mt-2 grid gap-3 sm:grid-cols-3">
                    <Field label="은행">
                      <select className={inputClass} onChange={(event) => update("bank", event.target.value)} value={form.bank}>
                        {banks.map((bank) => (
                          <option key={bank} value={bank}>
                            {bank}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="계좌번호">
                      <input
                        className={inputClass}
                        inputMode="numeric"
                        onChange={(event) => update("accountNumber", event.target.value)}
                        value={form.accountNumber}
                      />
                    </Field>
                    <Field label="예금주">
                      <input
                        className={inputClass}
                        maxLength={30}
                        onChange={(event) => update("accountHolder", event.target.value)}
                        value={form.accountHolder}
                      />
                    </Field>
                  </div>
                </fieldset>

                <label className="flex items-start gap-2 rounded-2xl bg-[#f8fafc] px-4 py-3 text-[12px] leading-6 text-[#475569]">
                  <input
                    checked={form.consent}
                    className="mt-1 size-4 shrink-0 accent-[#FF6F0F]"
                    onChange={(event) => update("consent", event.target.checked)}
                    required
                    type="checkbox"
                  />
                  <span>
                    입점 판매자로서 상품 정보·가격·광고·환불 책임이 판매자에게 있음을 확인했고, 사업자 정보와 정산
                    정보를 정산·세금계산서 발행 목적으로 수집·이용하는 데 동의합니다.
                  </span>
                </label>

                {application.phase === "error" ? (
                  <div className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[12.5px] leading-6 text-[#b91c1c]" role="alert">
                    <p>{application.message}</p>
                    {application.suggestion ? (
                      <button
                        className="mt-1 font-black underline underline-offset-2"
                        onClick={() => applyCodeSuggestion(application.suggestion as string)}
                        type="button"
                      >
                        제안 코드 {application.suggestion} 사용하기
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <button
                  className="interactive-button min-h-12 rounded-xl bg-[#FF6F0F] px-6 text-[15px] font-black text-white hover:brightness-95 disabled:opacity-50"
                  disabled={application.phase === "submitting"}
                  type="submit"
                >
                  {application.phase === "submitting" ? "접수 중…" : "사업자 판매자로 신청하기"}
                </button>
              </form>
            )}
          </section>

          <aside className="grid gap-4">
            <div className="rounded-[22px] border border-[#e2e8f0] bg-[#f8fafc] p-5">
              <h3 className="text-[14px] font-black text-[#0F172A]">정산 구조</h3>
              <ol className="mt-3 grid gap-2 text-[12.5px] leading-6 text-[#475569]">
                <li>1. 구매자가 결제합니다(VAT 포함).</li>
                <li>2. 플랫폼 수수료 10%(결제 수수료 포함)를 떼고 남은 금액을 판매자와 마케터가 나눕니다.</li>
                <li>3. 마케터 보상은 상품별 20~50%, 나머지가 판매자 정산액입니다.</li>
                <li>4. 환불 대기 7~14일 뒤 정산하고, 사업자는 세금계산서로 증빙합니다.</li>
              </ol>
              <p className="mt-3 text-[11.5px] leading-5 text-[#8290a8]">
                숫자는 예시가 아니라 현재 적용 중인 조건입니다. 상품별 보상률은 링크 만들기 화면에 표시됩니다.
              </p>
            </div>
            <div className="rounded-[22px] border border-[#e2e8f0] bg-white p-5">
              <h3 className="text-[14px] font-black text-[#0F172A]">판매자에게 필요한 서류</h3>
              <ul className="mt-3 grid gap-1.5 text-[12.5px] leading-6 text-[#475569]">
                <li>· 사업자등록증</li>
                <li>· 통신판매업 신고증(면제 업종은 확인 자료)</li>
                <li>· 정산 계좌 통장 사본</li>
              </ul>
              <p className="mt-2 text-[11.5px] leading-5 text-[#8290a8]">
                서류는 담당자가 이메일로 요청하고, 확인 후 상품 등록과 정산을 엽니다.
              </p>
            </div>
          </aside>
        </div>
      ) : null}

      {tab === "settle" ? (
        <div className="mt-5 grid min-w-0 gap-5" role="tabpanel">
          <section aria-labelledby="partner-settle" className="min-w-0 rounded-[22px] border border-[#e2e8f0] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-black text-[#0F172A]" id="partner-settle">
              월별 정산·세무 요약
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">
              신청할 때 쓴 이메일과 파트너 코드로 조회합니다. 결제가 확인된 건만 금액으로 잡히고, 진행 중·취소
              건은 따로 표시됩니다.
            </p>

            <form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_auto] sm:items-end" onSubmit={loadSummary}>
              <Field label="신청 이메일" required>
                <input
                  className={inputClass}
                  onChange={(event) => setSettleEmail(event.target.value)}
                  placeholder="name@example.com"
                  required
                  type="email"
                  value={settleEmail}
                />
              </Field>
              <Field label="파트너 코드" required>
                <input
                  className={inputClass}
                  maxLength={12}
                  onChange={(event) => setSettleCode(normalizePartnerCode(event.target.value))}
                  required
                  value={settleCode}
                />
              </Field>
              <Field label="정산 월">
                <select className={inputClass} onChange={(event) => setSettleMonth(event.target.value)} value={settleMonth}>
                  {months.map((month) => (
                    <option key={month} value={month}>
                      {monthLabel(month)}
                    </option>
                  ))}
                </select>
              </Field>
              <button
                className="interactive-button min-h-11 rounded-xl bg-[#0F172A] px-5 text-[13.5px] font-black text-white hover:bg-[#1E293B] disabled:opacity-50"
                disabled={summary.phase === "loading"}
                type="submit"
              >
                {summary.phase === "loading" ? "조회 중…" : "조회"}
              </button>
            </form>

            {summary.phase === "error" ? (
              <p className="mt-4 rounded-xl bg-[#fef2f2] px-4 py-3 text-[12.5px] leading-6 text-[#b91c1c]" role="alert">
                {summary.message}
              </p>
            ) : null}

            {summary.phase === "done" ? (
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-black text-[#0F172A]">
                    {summary.name}님 · {monthLabel(summary.month)} ·{" "}
                    {summary.kind === "seller" ? "사업자 판매자" : "개인 마케터"}
                  </p>
                  <p className="text-[11.5px] text-[#8290a8]">
                    완료 {summary.summary.paidCount}건 · 진행 {summary.summary.pendingCount}건 · 취소{" "}
                    {summary.summary.cancelledCount}건
                  </p>
                </div>

                {summary.summary.paidCount === 0 ? (
                  <p className="mt-3 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-center text-[12.5px] leading-6 text-[#64748b]">
                    이 달에 결제가 확인된 판매가 없습니다. 진행 중인 건은 결제가 확인되면 다음 조회부터 잡힙니다.
                  </p>
                ) : (
                  <>
                    <div className="mt-3 overflow-x-auto rounded-2xl border border-[#e2e8f0]">
                      <table className="w-full min-w-[420px] border-collapse text-[12.5px]">
                        <caption className="sr-only">{monthLabel(summary.month)} 정산 요약</caption>
                        <tbody>
                          {[
                            { label: "결제액 합계(VAT 포함)", value: formatWon(summary.summary.amountKrw) },
                            { label: "공급가액", value: formatWon(summary.summary.supplyKrw) },
                            { label: "부가세", value: formatWon(summary.summary.vatKrw) },
                            { label: "플랫폼 수수료(10%)", value: `-${formatWon(summary.summary.platformFeeKrw)}` },
                            { label: "분배 재원", value: formatWon(summary.summary.distributableKrw) },
                            { label: "마케터 보상(세전)", value: formatWon(summary.summary.rewardGrossKrw) },
                            { label: "원천징수 2.2%", value: `-${formatWon(summary.summary.withholdingKrw)}` },
                            { label: "마케터 실수령", value: formatWon(summary.summary.rewardNetKrw) },
                            { label: "판매자 정산액", value: formatWon(summary.summary.sellerNetKrw) },
                          ].map((row) => (
                            <tr className="border-b border-[#eef2f7] last:border-0" key={row.label}>
                              <th className="bg-[#f8fafc] px-4 py-2.5 text-left font-bold text-[#334155]" scope="row">
                                {row.label}
                              </th>
                              <td className="px-4 py-2.5 text-right font-semibold text-[#0F172A]">{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-3 overflow-x-auto rounded-2xl border border-[#e2e8f0]">
                      <table className="w-full min-w-[520px] border-collapse text-[12px]">
                        <thead>
                          <tr className="bg-[#f8fafc] text-left text-[#64748b]">
                            <th className="px-3 py-2 font-bold">주문번호</th>
                            <th className="px-3 py-2 font-bold">결제액</th>
                            <th className="px-3 py-2 font-bold">보상률</th>
                            <th className="px-3 py-2 text-right font-bold">마케터 실수령</th>
                          </tr>
                        </thead>
                        <tbody>
                          {summary.summary.rows.map((row) => (
                            <tr className="border-t border-[#eef2f7]" key={row.orderNo}>
                              <td className="px-3 py-2 font-mono text-[11.5px] text-[#334155]">{row.orderNo}</td>
                              <td className="px-3 py-2 text-[#334155]">{formatWon(row.amountKrw)}</td>
                              <td className="px-3 py-2 text-[#334155]">{formatPartnerRate(row.settlement.rewardRate)}</td>
                              <td className="px-3 py-2 text-right font-bold text-[#0F172A]">
                                {formatWon(row.settlement.rewardNetKrw)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                <p className="mt-3 text-[11.5px] leading-5 text-[#8290a8]">
                  {summary.kind === "seller"
                    ? "사업자 판매자는 공급가액·부가세 기준으로 세금계산서를 발행합니다. 정산 내역은 담당자가 이메일로도 보내 드립니다."
                    : "개인 마케터 지급액은 2.2% 원천징수 후 지급되며, 원천징수 영수증은 다음 달에 이메일로 보내 드립니다."}
                </p>
              </div>
            ) : null}

            <p className="mt-4 text-[11.5px] leading-5 text-[#8290a8]">
              계좌·세금 정보를 바꾸려면 {supportEmail}로 알려 주세요.
            </p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
