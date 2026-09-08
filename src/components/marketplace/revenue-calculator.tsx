"use client";

import { useMemo, useState } from "react";
import {
  calculateRevenueSnapshot,
  type ProductSnapshot,
  type ProductType,
  type RevenuePolicyVersion,
} from "@/lib/marketplace/revenue-engine";

const scenarios: ReadonlyArray<{ value: ProductType; label: string }> = [
  { value: "CONTENT", label: "콘텐츠 판매" },
  { value: "EDUCATION", label: "교육비" },
  { value: "MARKETPLACE", label: "Marketplace" },
  { value: "SUBSCRIPTION", label: "구독료" },
];

const formatWon = (value: number) => new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW", maximumFractionDigits: 0 }).format(value);
const clampWon = (value: string) => Math.max(0, Math.round(Number(value) || 0));

export function RevenueCalculator() {
  const [productType, setProductType] = useState<ProductType>("CONTENT");
  const [price, setPrice] = useState(110_000);
  const [discount, setDiscount] = useState(10_000);
  const [cost, setCost] = useState(5_000);
  const [pgRate, setPgRate] = useState(3);
  const [centerRate, setCenterRate] = useState(20);
  const [supplierRate, setSupplierRate] = useState(30);

  const result = useMemo(() => {
    const splitEligible = productType !== "SUBSCRIPTION";
    const partnerRate = Math.max(0, 100 - centerRate - supplierRate);
    const product: ProductSnapshot = {
      productId: "SYNTHETIC-PREVIEW-001",
      productVersion: 1,
      productType,
      sellerUserId: "SYNTHETIC-SELLER",
      supplierUserId: supplierRate ? "SYNTHETIC-SUPPLIER" : null,
      listPrice: { amount: price, currency: "KRW" },
      vatMode: "INCLUSIVE_10_PERCENT",
      discountAmount: { amount: discount, currency: "KRW" },
      costAmount: { amount: cost, currency: "KRW" },
      centerEligible: centerRate > 0,
      creatorEligible: false,
      instructorEligible: productType === "EDUCATION",
      effectiveAt: "2026-09-02T00:00:00+09:00",
    };
    const policy: RevenuePolicyVersion = {
      policyId: `DEMO-${productType}`,
      version: 1,
      effectiveAt: "2026-09-02T00:00:00+09:00",
      contentSplitEligible: splitEligible,
      roleBasisPoints: splitEligible
        ? { HQ: partnerRate * 100, CENTER: centerRate * 100, SUPPLIER: supplierRate * 100 }
        : { HQ: 0, CENTER: 0, SUPPLIER: 0 },
    };
    try {
      return { snapshot: calculateRevenueSnapshot({ product, policy, pgFeeBasisPoints: Math.round(pgRate * 100) }), error: null };
    } catch (error) {
      return { snapshot: null, error: error instanceof Error ? error.message : "CALCULATION_ERROR" };
    }
  }, [centerRate, cost, discount, pgRate, price, productType, supplierRate]);

  const inputClass = "mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:border-violet-500";
  const disabledSplit = productType === "SUBSCRIPTION";

  return (
    <section aria-labelledby="revenue-calculator-title" className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)]">
      <form className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-black tracking-[.14em] text-violet-700">LOCAL PREVIEW</p>
            <h2 id="revenue-calculator-title" className="mt-1 text-xl font-black text-slate-900">수익·정산 계산기</h2>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-black text-amber-800">SYNTHETIC · 지급 없음</span>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-600">실제 주문·결제·정산과 연결되지 않는 로컬 정책 검토 도구입니다.</p>

        <label className="mt-5 block text-sm font-black text-slate-700">판매 유형
          <select className={inputClass} value={productType} onChange={(event) => setProductType(event.target.value as ProductType)}>
            {scenarios.map((scenario) => <option key={scenario.value} value={scenario.value}>{scenario.label}</option>)}
          </select>
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <MoneyField label="상품 정가" value={price} onChange={setPrice} className={inputClass} />
          <MoneyField label="할인" value={discount} onChange={setDiscount} className={inputClass} />
          <MoneyField label="원가" value={cost} onChange={setCost} className={inputClass} />
          <NumberField label="PG 수수료율 (%)" value={pgRate} max={10} onChange={setPgRate} className={inputClass} />
          <NumberField label="센터율 (%)" value={disabledSplit ? 0 : centerRate} max={100} disabled={disabledSplit} onChange={setCenterRate} className={inputClass} />
          <NumberField label="공급자율 (%)" value={disabledSplit ? 0 : supplierRate} max={100} disabled={disabledSplit} onChange={setSupplierRate} className={inputClass} />
        </div>
        {disabledSplit ? <p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs font-bold leading-5 text-blue-800">구독료는 콘텐츠 수익분배에서 제외됩니다. 정책 엔진이 역할별 배분을 생성하지 않습니다.</p> : null}
      </form>

      <div className="min-w-0 rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-5 shadow-sm sm:p-6" aria-live="polite">
        <p className="text-[11px] font-black tracking-[.14em] text-violet-700">TRANSACTION SNAPSHOT</p>
        {result.error || !result.snapshot ? <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">입력값을 확인하세요: {result.error}</div> : <SnapshotView snapshot={result.snapshot} />}
      </div>
    </section>
  );
}

function MoneyField({ label, value, onChange, className }: { label: string; value: number; onChange: (value: number) => void; className: string }) {
  return <label className="block text-sm font-black text-slate-700">{label}<input aria-label={`${label} (원)`} className={className} inputMode="numeric" min={0} type="number" value={value} onChange={(event) => onChange(clampWon(event.target.value))} /></label>;
}

function NumberField({ label, value, max, disabled = false, onChange, className }: { label: string; value: number; max: number; disabled?: boolean; onChange: (value: number) => void; className: string }) {
  return <label className="block text-sm font-black text-slate-700">{label}<input className={`${className} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`} disabled={disabled} max={max} min={0} step="0.1" type="number" value={value} onChange={(event) => onChange(Math.max(0, Math.min(max, Number(event.target.value) || 0)))} /></label>;
}

function SnapshotView({ snapshot }: { snapshot: ReturnType<typeof calculateRevenueSnapshot> }) {
  const rows = [
    ["정가", snapshot.grossAmount.amount], ["할인", -snapshot.discountAmount.amount], ["결제 예정", snapshot.paidAmount.amount],
    ["VAT", -snapshot.vatAmount.amount], ["PG", -snapshot.pgFeeAmount.amount], ["원가", -snapshot.costAmount.amount], ["배분 기준액", snapshot.distributableAmount.amount],
  ] as const;
  return <>
    <dl className="mt-4 grid gap-2 sm:grid-cols-2">{rows.map(([label, value]) => <div key={label} className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white bg-white/80 px-3 py-3"><dt className="text-xs font-bold text-slate-500">{label}</dt><dd className="break-all text-sm font-black text-slate-900">{formatWon(value)}</dd></div>)}</dl>
    <div className="mt-5 rounded-2xl border border-violet-100 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-black text-slate-900">역할별 Revenue Split</h3><span className="text-[10px] font-bold text-slate-500">Policy {snapshot.policyId} v{snapshot.policyVersion}</span></div>
      {snapshot.allocations.length ? <ul className="mt-3 space-y-2">{snapshot.allocations.map((allocation) => <li key={allocation.role} className="flex items-center justify-between gap-3 text-sm"><span className="font-bold text-slate-600">{allocation.role} · {allocation.basisPoints / 100}%</span><strong>{formatWon(allocation.amount.amount)}</strong></li>)}</ul> : <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm font-bold text-slate-600">콘텐츠 Revenue Split 적용 대상이 아닙니다.</p>}
    </div>
    <p className="mt-4 text-xs leading-5 text-slate-500">표시 금액은 DEMO 정책의 불변 Transaction Snapshot 미리보기이며 확정 매출, 세금계산서 또는 지급액이 아닙니다.</p>
  </>;
}
