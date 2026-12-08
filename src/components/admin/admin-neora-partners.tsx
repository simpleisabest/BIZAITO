"use client";

import { useState } from "react";

import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminRefreshButton } from "@/components/admin/admin-refresh-button";
import type { NeoraPartnersOverview, NeoraPartnerRow } from "@/lib/neora/partners";

const STUDIO_URL = "https://neora.bizaito.com/studio";

function format(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString("ko-KR") : "0";
}

function maskedPhone(value: string): string {
  if (!value) return "";
  const digits = value.replace(/[^0-9]/g, "");
  if (digits.length < 7) return value.replace(/.(?=.{2})/g, "•");
  return `${value.slice(0, value.length - 4).replace(/[0-9]/g, "•")}${value.slice(-4)}`;
}

function maskedEmail(value: string): string {
  if (!value) return "";
  const [local, domain] = value.split("@");
  if (!domain) return value.replace(/.(?=.{2})/g, "•");
  const head = local.slice(0, 2);
  return `${head}${"•".repeat(Math.max(local.length - 2, 2))}@${domain}`;
}

function TrafficCell({ views, sessions }: { views: number; sessions: number }) {
  return (
    <span className="block leading-4">
      <span className="block text-[12px] font-black tabular-nums text-slate-800">{format(views)}</span>
      <span className="block text-[9.5px] font-semibold text-slate-400">방문 {format(sessions)}</span>
    </span>
  );
}

function PartnerRowView({ partner, masked }: { partner: NeoraPartnerRow; masked: boolean }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="py-3 pr-3 align-top">
        <span className="block text-[12.5px] font-black text-slate-800">{partner.id}</span>
        <span className="mt-0.5 block text-[10px] font-medium text-slate-400">{partner.name || "성함 미등록"}</span>
      </td>
      <td className="px-2 py-3 align-top text-[11px] font-semibold tabular-nums text-slate-600">
        {partner.phone ? (masked ? maskedPhone(partner.phone) : partner.phone) : "—"}
      </td>
      <td className="px-2 py-3 align-top text-[11px] font-semibold text-slate-600">
        {partner.email ? (masked ? maskedEmail(partner.email) : partner.email) : "—"}
      </td>
      <td className="px-2 py-3 align-top text-[11px] font-semibold text-slate-600">{partner.referralId || "—"}</td>
      <td className="px-2 py-3 align-top text-[10.5px]">
        <a
          href={partner.domainUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-semibold text-blue-600 hover:underline"
        >
          {partner.domain} ↗
        </a>
      </td>
      <td className="px-2 py-3 text-right align-top">
        <TrafficCell views={partner.today.views} sessions={partner.today.sessions} />
      </td>
      <td className="px-2 py-3 text-right align-top">
        <TrafficCell views={partner.week.views} sessions={partner.week.sessions} />
      </td>
      <td className="py-3 pl-2 text-right align-top">
        <TrafficCell views={partner.total.views} sessions={partner.total.sessions} />
      </td>
    </tr>
  );
}

/**
 * 니오라 분양 사업자 현황 — 사업자 스튜디오(/studio)에 등록된 사업자와 쇼핑몰 접속 통계.
 * 연락처는 기본으로 가리고, 대표님이 필요할 때만 편다.
 */
export function AdminNeoraPartners({ overview }: { overview: NeoraPartnersOverview }) {
  const [masked, setMasked] = useState(true);
  const { available, reason, source, partners, totals } = overview;

  const sourceLabel =
    source === "d1" ? "사업자 스튜디오 D1 직접 조회" : source === "api" ? "사업자 스튜디오 관리 API" : "연동 대기";

  return (
    <section
      aria-labelledby="neora-partners-title"
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_36px_rgba(15,23,42,.04)] sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black tracking-[.14em] text-teal-600">NEORA PARTNERS</p>
          <h2 id="neora-partners-title" className="mt-1 flex flex-wrap items-center gap-2 text-xl font-black tracking-[-.02em] text-slate-950">
            니오라 분양 사업자 현황
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-black text-indigo-600 ring-1 ring-indigo-100">대표님 전용</span>
          </h2>
          <p className="mt-1 break-keep text-xs leading-5 text-slate-500">
            사업자 스튜디오에 등록된 사업자와 그 사업자 쇼핑몰의 접속 통계입니다. 연락처는 기본으로 가려 둡니다.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-black ring-1 ${
              available ? "bg-emerald-50 text-emerald-700 ring-emerald-100" : "bg-amber-50 text-amber-700 ring-amber-100"
            }`}
          >
            {sourceLabel}
          </span>
          <button
            type="button"
            onClick={() => setMasked((value) => !value)}
            className="inline-flex min-h-8 items-center rounded-full border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600 transition hover:border-teal-200 hover:text-teal-700"
            aria-pressed={!masked}
          >
            {masked ? "연락처 보기" : "연락처 가리기"}
          </button>
          <AdminRefreshButton />
          <a
            href={STUDIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-teal-600 px-3 text-[10px] font-bold text-white transition hover:bg-teal-700"
          >
            사업자 스튜디오 열기
            <AdminIcon name="arrow" className="size-3" />
          </a>
        </div>
      </header>

      {!available ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-black text-amber-800">
            {reason === "api-failed"
              ? "사업자 스튜디오 관리 API 응답을 받지 못했습니다."
              : reason === "query-failed"
                ? "사업자 DB 조회에 실패했습니다."
                : "사업자 명단 연동이 아직 붙지 않았습니다."}
          </p>
          <p className="mt-1 break-keep text-[11px] leading-5 text-amber-700">
            {reason === "not-configured"
              ? "사업자 스튜디오 DB(neora-shop) 바인딩(NEORA_DB) 또는 보호된 관리 API(NEORA_PARTNERS_API_URL·NEORA_PARTNERS_API_SECRET)가 준비되면 이 표가 자동으로 채워집니다. 그전까지 명단을 지어내지 않습니다."
              : "잠시 뒤 새로고침해 보세요. 계속 실패하면 사업자 스튜디오 배포 상태를 확인해야 합니다."}
          </p>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-2xl bg-slate-50/80 p-3">
          <dt className="text-[10px] font-black tracking-[.08em] text-slate-400">등록 사업자</dt>
          <dd className="mt-1 text-lg font-black tabular-nums text-slate-900">
            {available ? format(totals.partners) : "—"}
            <span className="ml-1 text-[10px] font-bold text-slate-400">명</span>
          </dd>
        </div>
        {([
          { label: "오늘 접속", value: totals.today },
          { label: "7일 접속", value: totals.week },
          { label: "누적 접속", value: totals.total },
        ] as const).map((item) => (
          <div key={item.label} className="rounded-2xl bg-slate-50/80 p-3">
            <dt className="text-[10px] font-black tracking-[.08em] text-slate-400">{item.label}</dt>
            <dd className="mt-1 text-lg font-black tabular-nums text-slate-900">
              {available ? format(item.value.views) : "—"}
              <span className="ml-1 text-[10px] font-bold text-slate-400">PV</span>
            </dd>
            <dd className="text-[10px] font-semibold text-slate-400">방문 {available ? format(item.value.sessions) : "—"}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 max-h-[420px] overflow-auto rounded-xl">
        <table className="w-full min-w-[860px] table-fixed border-collapse text-left">
          <thead>
            <tr className="sticky top-0 z-10 border-b border-slate-200 bg-white text-[9px] font-black tracking-[.1em] text-slate-400">
              <th scope="col" className="w-[13%] pb-2 pr-3 text-left">아이디 · 성함</th>
              <th scope="col" className="w-[14%] px-2 pb-2 text-left">전화번호</th>
              <th scope="col" className="w-[20%] px-2 pb-2 text-left">이메일</th>
              <th scope="col" className="w-[10%] px-2 pb-2 text-left">추천 ID</th>
              <th scope="col" className="w-[19%] px-2 pb-2 text-left">도메인</th>
              <th scope="col" className="w-[8%] px-2 pb-2 text-right">오늘</th>
              <th scope="col" className="w-[8%] px-2 pb-2 text-right">7일</th>
              <th scope="col" className="w-[8%] pb-2 pl-2 text-right">누적</th>
            </tr>
          </thead>
          <tbody>
            {partners.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-[11px] font-semibold text-slate-400">
                  {available ? "아직 등록된 분양 사업자가 없습니다." : "연동되면 이 자리에 사업자 명단이 표시됩니다."}
                </td>
              </tr>
            ) : (
              partners.map((partner) => <PartnerRowView key={partner.id} partner={partner} masked={masked} />)
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 break-keep text-[10px] leading-5 text-slate-400">
        접속 통계는 사업자별 쇼핑몰 화면(예: <code className="rounded bg-slate-100 px-1">{"{아이디}"}.bizaito.com</code>)에서 일어난 페이지뷰와,
        같은 브라우저 방문을 묶은 방문(세션) 수입니다. 사업자 비밀번호 같은 인증 값은 이 화면에서 읽지 않습니다.
        {" "}화면 기준 {new Date(overview.generatedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}
      </p>
    </section>
  );
}
