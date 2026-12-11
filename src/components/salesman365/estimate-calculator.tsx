"use client";

import {
  salesman365BlogPlans,
  salesman365BuildPlans,
  salesman365ShortsPlans,
} from "@/config/salesman365";

import { useSalesman365Funnel } from "./funnel-state";

/**
 * 온라인 세일즈맨 365 — 구성 설계기 (2026-12-12 대표님 확정).
 *
 * 《마케팅 설계자》 어플리케이션 퍼널: 공개 화면에서는 금액을 먼저 까발리지 않는다.
 * 여기서는 "무엇을 몇 개, 얼마나 자주"만 고르게 하고, 금액은 1분 신청서를 받은 뒤
 * 업종·규모를 보고 개별 안내한다. 고른 구성은 아래 신청서에 그대로 담긴다.
 */

function OptionCard({
  checked,
  title,
  note,
  badge,
  onChange,
  name,
  value,
}: {
  checked: boolean;
  title: string;
  note: string;
  badge?: string;
  onChange: () => void;
  name: string;
  value: string;
}) {
  return (
    <label
      className={`relative flex min-h-[96px] cursor-pointer flex-col justify-center gap-1.5 rounded-2xl border-2 p-4 transition ${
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
  const { buildId, blogId, shortsId, setBuildId, setBlogId, setShortsId, build, blog, shorts } =
    useSalesman365Funnel();

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)] lg:items-start">
      <div className="grid gap-5">
        <fieldset className="rounded-3xl border border-[#e3e8f2] bg-white/90 p-4 sm:p-5">
          <legend className="rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-3.5 py-1.5 text-[12.5px] font-black tracking-[0.06em] text-white">
            STEP 1 · 사이트 몇 곳이 필요하신가요
          </legend>
          <p className="mt-3 text-[13px] leading-5 text-[#6b7891]">
            한 번 구축하면 사이트는 고객님 소유로 남습니다. 개수만 고르시면 됩니다.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {salesman365BuildPlans.map((plan) => (
              <OptionCard
                badge={plan.badge}
                checked={buildId === plan.id}
                key={plan.id}
                name="salesman365-build"
                note={plan.note}
                onChange={() => setBuildId(plan.id)}
                title={plan.label}
                value={plan.id}
              />
            ))}
          </div>
          <p className="mt-3 rounded-xl border border-[#ffe0c2] bg-[#fff7ef] px-3.5 py-2.5 text-[12.5px] font-semibold leading-5 text-[#8a5a2b]">
            고르신 개수보다 크게 필요하시면(20곳 초과·기업 맞춤) 신청서의 ‘하고 싶은 말’에 적어 주세요.
            사이트 수·언어·연동 범위를 보고 맞춰 설계합니다.
          </p>
        </fieldset>

        <fieldset className="rounded-3xl border border-[#e3e8f2] bg-white/90 p-4 sm:p-5">
          <legend className="rounded-full bg-[linear-gradient(120deg,#0ea5e9_0%,#059669_100%)] px-3.5 py-1.5 text-[12.5px] font-black tracking-[0.06em] text-white">
            STEP 2 · 매일 자동 블로그 발행량
          </legend>
          <p className="mt-3 text-[13px] leading-5 text-[#6b7891]">
            매일 정해진 시간에 새 글이 올라갑니다. 처음엔 적게 시작해도 됩니다.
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
                title={plan.label}
                value={plan.id}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-3xl border border-[#e3e8f2] bg-white/90 p-4 sm:p-5">
          <legend className="rounded-full bg-[linear-gradient(120deg,#f97316_0%,#db2777_100%)] px-3.5 py-1.5 text-[12.5px] font-black tracking-[0.06em] text-white">
            STEP 3 · 숏폼 영상 (선택)
          </legend>
          <p className="mt-3 text-[13px] leading-5 text-[#6b7891]">
            필요 없으시면 그대로 두세요. 기본값은 숏폼 없음입니다.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {salesman365ShortsPlans.map((plan) => (
              <OptionCard
                checked={shortsId === plan.id}
                key={plan.id}
                name="salesman365-shorts"
                note={plan.note}
                onChange={() => setShortsId(plan.id)}
                title={plan.label}
                value={plan.id}
              />
            ))}
          </div>
        </fieldset>
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-3xl border border-[#dbe4f7] bg-[linear-gradient(160deg,#0d1b3e_0%,#1b2a6b_45%,#4c1d95_100%)] p-5 text-white shadow-[0_24px_60px_rgba(15,27,62,0.28)]">
          <p className="text-[11.5px] font-bold tracking-[0.18em] text-[#9ec1ff]">YOUR PLAN</p>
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

          <p className="mt-4 rounded-xl bg-white/10 px-3 py-2.5 text-[12.5px] font-semibold leading-5 text-white/85">
            금액은 업종·규모를 확인한 뒤 신청서에 남겨 주신 연락처로 한 번에 안내드립니다.
            영업 전화를 반복해서 드리지 않습니다.
          </p>

          <a
            className="mt-3 flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-white px-5 py-4 text-[17px] font-black text-[#123a8c] shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition hover:bg-[#eef3ff]"
            href="#apply"
          >
            이 구성으로 1분 신청서 쓰기
            <span aria-hidden="true">↓</span>
          </a>
          <p className="mt-2.5 text-center text-[11.5px] leading-4 text-white/60">
            신청은 무료입니다. 결제는 상담과 일정이 확정된 뒤에만 진행합니다.
          </p>
        </div>
      </div>
    </div>
  );
}
