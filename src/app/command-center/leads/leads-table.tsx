"use client";

import { useState } from "react";

export type Salesman365LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  industry: string;
  plan: string;
  estimateBuildKrw: number;
  estimateMonthlyKrw: number;
  locale: string;
  marketingConsent: boolean;
  memo: string;
  /** `/apply-1218` 사전 약정서가 보낸 세부 항목(JSON 문자열). */
  details?: string;
  createdAt: string;
};

/**
 * 세부 항목(JSON)을 관리 화면에서 읽히는 줄로 바꾼다.
 * 2026-12-12 `/apply-1218`처럼 화면마다 다른 항목을 보내므로, 표에 컬럼을 늘리는 대신
 * 신청 한 건 안에서 펼쳐 보게 한다.
 */
const DETAIL_LABELS: Record<string, string> = {
  title: "직함",
  companyName: "상호명",
  industry: "업종",
  kakao: "카카오톡",
  address: "사업장 주소",
  businessNumber: "사업자등록번호",
  domain: "희망 도메인",
  license: "등록·심의필",
  privacyConsent: "개인정보 동의",
  marketingConsent: "프로모션 동의",
  agreementConsent: "회수·책임 확인",
  submittedAt: "작성 시각",
  page: "접수 화면",
};

function detailLines(json?: string): { label: string; value: string }[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    return Object.entries(parsed)
      .filter(([, value]) => typeof value === "string" && value.trim() !== "")
      .map(([key, value]) => ({
        label: DETAIL_LABELS[key] ?? key,
        value: key === "submittedAt" ? formatWhen(String(value)) : String(value),
      }));
  } catch {
    return [{ label: "세부 항목", value: json }];
  }
}

function csvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, " ");
  return /[",]/.test(normalized) ? `"${normalized.replaceAll('"', '""')}"` : normalized;
}

function toCsv(rows: Salesman365LeadRow[]): string {
  const header = [
    "접수일시",
    "이름",
    "이메일",
    "연락처",
    "관심 업종",
    "선택 구성",
    "초기 구축비",
    "월 구독료",
    "언어",
    "광고 수신",
    "메모",
    "세부 항목",
  ];
  const body = rows.map((row) =>
    [
      row.createdAt,
      row.name,
      row.email,
      row.phone,
      row.industry,
      row.plan,
      String(row.estimateBuildKrw),
      String(row.estimateMonthlyKrw),
      row.locale,
      row.marketingConsent ? "동의" : "미동의",
      row.memo,
      detailLines(row.details)
        .map((line) => `${line.label} ${line.value}`)
        .join(" · "),
    ].map(csvCell),
  );
  return [header.map(csvCell).join(","), ...body.map((line) => line.join(","))].join("\n");
}

function formatWhen(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(date);
}

const won = (value: number) => (value > 0 ? `${new Intl.NumberFormat("ko-KR").format(value)}원` : "-");

export function Salesman365LeadsTable({ leads }: { leads: Salesman365LeadRow[] }) {
  const [copied, setCopied] = useState(false);

  async function copyCsv() {
    const text = toCsv(leads);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      return;
    } catch {
      // 권한이 없으면 임시 입력창으로 복사한다.
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (leads.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e3e8f2] bg-white px-5 py-12 text-center">
        <p className="text-[15px] font-black text-[#18243a]">아직 신청이 없습니다</p>
        <p className="mt-1.5 text-[13px] leading-6 text-[#7b879b]">
          /salesman365 신청 폼으로 첫 신청이 들어오면 여기에 바로 쌓입니다.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] font-bold text-[#4b5563]">최근 {leads.length}건 · 최신순</p>
        <button
          className="rounded-xl border border-[#d5dce7] bg-white px-4 py-2 text-[12.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
          onClick={copyCsv}
          type="button"
        >
          {copied ? "복사됨 ✓" : "전체 CSV 복사"}
        </button>
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-[#e3e8f2] bg-white md:block">
        <table className="w-full min-w-[880px] border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="bg-[#f5f7fc] text-[11.5px] font-black text-[#4b5563]">
              <th className="px-3 py-2.5">접수</th>
              <th className="px-3 py-2.5">이름</th>
              <th className="px-3 py-2.5">이메일</th>
              <th className="px-3 py-2.5">연락처</th>
              <th className="px-3 py-2.5">업종</th>
              <th className="px-3 py-2.5">선택 구성</th>
              <th className="px-3 py-2.5 text-right">구축비</th>
              <th className="px-3 py-2.5 text-right">월 구독</th>
              <th className="px-3 py-2.5">광고 수신</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr className="border-t border-[#eef1f7] align-top" key={lead.id}>
                <td className="px-3 py-2.5 whitespace-nowrap text-[#7b879b]">{formatWhen(lead.createdAt)}</td>
                <td className="px-3 py-2.5 font-bold text-[#18243a]">{lead.name}</td>
                <td className="px-3 py-2.5 text-[#4b5563]">
                  <a className="underline underline-offset-2" href={`mailto:${lead.email}`}>
                    {lead.email}
                  </a>
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap text-[#4b5563]">{lead.phone || "-"}</td>
                <td className="px-3 py-2.5 text-[#4b5563]">{lead.industry || "-"}</td>
                <td className="px-3 py-2.5 text-[#4b5563]">
                  <span className="block max-w-[220px]">{lead.plan || "-"}</span>
                  {lead.memo ? <span className="mt-1 block max-w-[220px] text-[11.5px] text-[#8290a8]">{lead.memo}</span> : null}
                  {lead.details ? (
                    <details className="mt-1 max-w-[240px]">
                      <summary className="cursor-pointer text-[11px] font-bold text-[#123a8c]">
                        세부 항목 보기
                      </summary>
                      <ul className="mt-1 grid gap-0.5 text-[11px] leading-4 text-[#5b6779]">
                        {detailLines(lead.details).map((line) => (
                          <li className="flex gap-1" key={line.label}>
                            <span className="shrink-0 font-bold text-[#8290a8]">{line.label}</span>
                            <span className="break-all">{line.value}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap font-semibold text-[#18243a]">
                  {won(lead.estimateBuildKrw)}
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap font-semibold text-[#18243a]">
                  {won(lead.estimateMonthlyKrw)}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-black ${
                      lead.marketingConsent ? "bg-[#e8f7ee] text-[#15803d]" : "bg-[#f1f5f9] text-[#64748b]"
                    }`}
                  >
                    {lead.marketingConsent ? "동의" : "미동의"}
                  </span>
                  <span className="mt-1 block text-[10.5px] text-[#9aa6b8]">{lead.locale || "ko"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-2 md:hidden">
        {leads.map((lead) => (
          <li className="rounded-2xl border border-[#e3e8f2] bg-white p-3.5" key={lead.id}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[14px] font-black text-[#18243a]">{lead.name}</p>
                <a className="block break-all text-[12px] text-[#4b5563] underline underline-offset-2" href={`mailto:${lead.email}`}>
                  {lead.email}
                </a>
              </div>
              <span className="shrink-0 text-[11px] text-[#9aa6b8]">{formatWhen(lead.createdAt)}</span>
            </div>
            <p className="mt-1.5 text-[12px] leading-5 text-[#5b6779]">
              {lead.industry || "-"} · {lead.plan || "-"}
            </p>
            <p className="mt-1 text-[12px] font-bold text-[#123a8c]">
              {won(lead.estimateBuildKrw)} + {won(lead.estimateMonthlyKrw)}/월
            </p>
            {lead.phone ? <p className="mt-1 text-[12px] text-[#4b5563]">{lead.phone}</p> : null}
            {lead.memo ? <p className="mt-1 text-[11.5px] leading-5 text-[#8290a8]">{lead.memo}</p> : null}
            {lead.details ? (
              <details className="mt-1">
                <summary className="cursor-pointer text-[11.5px] font-bold text-[#123a8c]">
                  세부 항목 보기
                </summary>
                <ul className="mt-1 grid gap-0.5 text-[11.5px] leading-5 text-[#5b6779]">
                  {detailLines(lead.details).map((line) => (
                    <li className="flex gap-1.5" key={line.label}>
                      <span className="shrink-0 font-bold text-[#8290a8]">{line.label}</span>
                      <span className="break-all">{line.value}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            <p className="mt-1.5 text-[11px] text-[#9aa6b8]">
              광고 수신 {lead.marketingConsent ? "동의" : "미동의"} · {lead.locale || "ko"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
