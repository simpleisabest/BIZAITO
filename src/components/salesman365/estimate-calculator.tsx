"use client";

import {
  salesman365BlogPlans,
  salesman365BuildPlans,
  salesman365ShortsPlans,
  salesman365Won,
} from "@/config/salesman365";

import { useSalesman365Funnel } from "./funnel-state";

function OptionCard({
  checked,
  title,
  price,
  note,
  badge,
  onChange,
  name,
  value,
}: {
  checked: boolean;
  title: string;
  price: string;
  note: string;
  badge?: string;
  onChange: () => void;
  name: string;
  value: string;
}) {
  return (
    <label
      className={`relative flex min-h-[108px] cursor-pointer flex-col justify-center gap-1.5 rounded-2xl border-2 p-4 transition ${
        checked
          ? "border-[#315dff] bg-[linear-gradient(140deg,#eef3ff_0%,#f7f0ff_100%)] shadow-[0_10px_26px_rgba(49,93,255,0.18)]"
          : "border-[#e3e8f2] bg-white hover:border-[#b9c8ef]"
      }`}
    >
      <input
        checked={checked}
        className="sr-only"
        name={name}
        onChange={onChange}
        type="radio"
        value={value}
      />
      <span className="flex items-start justify-between gap-2">
        <span className="text-[16.5px] font-black leading-6 text-[#18243a]">{title}</span>
        <span
          aria-hidden="true"
          className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-[12px] font-black ${
            checked ? "border-[#315dff] bg-[#315dff] text-white" : "border-[#cbd5e1] bg-white text-transparent"
          }`}
        >
          ✓
        </span>
      </span>
      <span className="text-[18.5px] font-black tracking-tight text-[#123a8c]">{price}</span>
      <span className="text-[12.5px] font-semibold leading-5 text-[#6b7891]">{note}</span>
      {badge ? (
        <span className="absolute -top-2.5 left-3 rounded-full bg-[linear-gradient(120deg,#ff7a18_0%,#db2777_100%)] px-2 py-0.5 text-[10.5px] font-black text-white shadow-sm">
          {badge}
        </span>
      ) : null}
    </label>
  );
}

export function Salesman365Calculator() {
  const {
    buildId,
    blogId,
    shortsId,
    setBuildId,
    setBlogId,
    setShortsId,
    build,
    blog,
    shorts,
    buildPriceKrw,
    monthlyPriceKrw,
    firstPaymentKrw,
  } = useSalesman365Funnel();

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)] lg:items-start">
      <div className="grid gap-5">
        <fieldset className="rounded-3xl border border-[#e3e8f2] bg-white/90 p-4 sm:p-5">
          <legend className="rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-3.5 py-1.5 text-[12.5px] font-black tracking-[0.06em] text-white">
            STEP 1 · 구축 사이트 수
          </legend>
          <p className="mt-3 text-[13px] leading-5 text-[#6b7891]">
            한 번 구축하면 사이트는 고객님 소유로 남습니다. VAT 포함 금액입니다.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {salesman365BuildPlans.map((plan) => (
              <OptionCard
                badge={plan.badge}
                checked={buildId === plan.id}
                key={plan.id}
                name="salesman365-build"
                note={`${plan.note} · 개당 ${salesman365Won(plan.perSiteKrw)}`}
                onChange={() => setBuildId(plan.id)}
                price={salesman365Won(plan.priceKrw)}
                title={plan.label}
                value={plan.id}
              />
            ))}
          </div>
          <p className="mt-3 rounded-xl border border-[#ffe0c2] bg-[#fff7ef] px-3.5 py-2.5 text-[12.5px] font-semibold leading-5 text-[#8a5a2b]">
            20개 초과 대량 홈페이지 제작 및 기업 맞춤 구축은 별도 문의해 주세요. 사이트 수·언어·연동
            범위에 맞춰 견적을 따로 드립니다.
          </p>
        </fieldset>

        <fieldset className="rounded-3xl border border-[#e3e8f2] bg-white/90 p-4 sm:p-5">
          <legend className="rounded-full bg-[linear-gradient(120deg,#0ea5e9_0%,#059669_100%)] px-3.5 py-1.5 text-[12.5px] font-black tracking-[0.06em] text-white">
            STEP 2 · 매일 자동 블로그
          </legend>
          <p className="mt-3 text-[13px] leading-5 text-[#6b7891]">
            매일 정해진 시간에 새 글이 올라갑니다. 월 구독료(VAT 포함)입니다.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {salesman365BlogPlans.map((plan) => (
              <OptionCard
                badge={plan.highlight ? "추천" : undefined}
                checked={blogId === plan.id}
                key={plan.id}
                name="salesman365-blog"
                note={`${plan.note} · 월 ${plan.postsPerMonth}편`}
                onChange={() => setBlogId(plan.id)}
                price={`${salesman365Won(plan.priceKrw)}/월`}
                title={plan.label}
                value={plan.id}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-3xl border border-[#e3e8f2] bg-white/90 p-4 sm:p-5">
          <legend className="rounded-full bg-[linear-gradient(120deg,#f97316_0%,#db2777_100%)] px-3.5 py-1.5 text-[12.5px] font-black tracking-[0.06em] text-white">
            STEP 3 · 숏폼 (선택)
          </legend>
          <p className="mt-3 text-[13px] leading-5 text-[#6b7891]">
            필요 없으시면 그대로 두세요. 기본값은 숏폼 없음(0원)입니다.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {salesman365ShortsPlans.map((plan) => (
              <OptionCard
                checked={shortsId === plan.id}
                key={plan.id}
                name="salesman365-shorts"
                note={plan.note}
                onChange={() => setShortsId(plan.id)}
                price={plan.priceKrw === 0 ? "0원" : `${salesman365Won(plan.priceKrw)}/월`}
                title={plan.label}
                value={plan.id}
              />
            ))}
          </div>
        </fieldset>
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-3xl border border-[#dbe4f7] bg-[linear-gradient(160deg,#0d1b3e_0%,#1b2a6b_45%,#4c1d95_100%)] p-5 text-white shadow-[0_24px_60px_rgba(15,27,62,0.28)]">
          <p className="text-[11.5px] font-bold tracking-[0.18em] text-[#9ec1ff]">YOUR ESTIMATE</p>
          <h3 className="mt-1.5 text-xl font-black leading-7">선택하신 구성</h3>

          <dl className="mt-4 grid gap-2 text-[14px]">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2">
              <dt className="text-white/75">구축</dt>
              <dd className="text-right font-bold">{build.label}</dd>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2">
              <dt className="text-white/75">자동 블로그</dt>
              <dd className="text-right font-bold">
                {blog.label} · 월 {blog.postsPerMonth}편
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2">
              <dt className="text-white/75">숏폼</dt>
              <dd className="text-right font-bold">
                {shorts.priceKrw === 0 ? "없음" : shorts.label}
              </dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-2 border-t border-white/15 pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13px] text-white/75">초기 구축비 (VAT 포함)</span>
              <span className="text-[22px] font-black tracking-tight">{salesman365Won(buildPriceKrw)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13px] text-white/75">월 구독료 (VAT 포함)</span>
              <span className="text-[22px] font-black tracking-tight">{salesman365Won(monthlyPriceKrw)}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 rounded-xl bg-[linear-gradient(120deg,rgba(255,122,24,0.95)_0%,rgba(219,39,119,0.95)_100%)] px-3 py-2.5">
              <span className="text-[13px] font-bold">첫 달 합계</span>
              <span className="text-[24px] font-black tracking-tight">{salesman365Won(firstPaymentKrw)}</span>
            </div>
          </div>

          <a
            className="mt-4 flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-white px-5 py-4 text-[17px] font-black text-[#123a8c] shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition hover:bg-[#eef3ff]"
            href="#apply"
          >
            이 조건으로 무료 상담 신청
            <span aria-hidden="true">↓</span>
          </a>
          <p className="mt-2.5 text-center text-[11.5px] leading-4 text-white/60">
            신청은 무료입니다. 결제 전 견적·일정을 메일로 먼저 보내 드립니다.
          </p>
        </div>
      </div>
    </div>
  );
}
