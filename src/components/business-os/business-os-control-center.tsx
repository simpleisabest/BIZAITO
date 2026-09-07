"use client";

import { useState } from "react";

import { createMockBrainEvents, type BrainEvent, type BrainTask } from "@/lib/business-os/brain";
import { premiumBusinessOsActionContracts } from "@/lib/business-os/contracts";
import { serviceCatalogMock } from "@/lib/business-os/service-catalog";

const verifiedFacts = ["회사명과 상담 목적은 고객이 직접 확인해야 합니다.", "실거래·실정산 데이터는 이 Preview에 연결되지 않았습니다."];
const inferences = ["고객 유지와 후속 접점이 우선 Opportunity일 가능성이 있습니다.", "계약 전 Service Scope 확인이 추가로 필요합니다."];

export function BusinessOsControlCenter() {
  const [command, setCommand] = useState("고객 DATA를 분석하고 다음 실행 task를 정리해줘");
  const [events, setEvents] = useState<BrainEvent[]>([]);

  function runDemo() {
    const task: BrainTask = {
      taskId: `demo-${Date.now()}`,
      command,
      allowedOperations: ["READ", "ANALYZE", "SUMMARIZE", "CREATE_TASK", "ROUTE", "DRAFT_REPORT"],
      evidenceIds: ["demo-evidence-1"],
      approvalState: "PENDING",
    };
    setEvents(createMockBrainEvents(task, new Date().toISOString()));
  }

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6">
      <header className="rounded-[var(--radius-card)] border border-slate-800 bg-slate-950 px-5 py-6 text-white sm:px-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[.16em] text-violet-300">PREMIUM BUSINESS OS · LOCAL DEMO</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Business Intelligence Control Center</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Contract, Evidence, Entitlement와 사람의 승인 경계를 한 화면에서 검토합니다. 외부 실행·결제·정산은 수행하지 않습니다.</p>
          </div>
          <span className="w-fit rounded-full border border-violet-300/30 bg-violet-400/10 px-3 py-2 text-xs font-semibold text-violet-200">MOCK EVENT STREAM</span>
        </div>
      </header>

      <section aria-labelledby="foundation-status" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <h2 className="sr-only" id="foundation-status">Foundation status</h2>
        <Kpi label="Action Contracts" value={String(premiumBusinessOsActionContracts.length)} note="권한·오류·승인 경계" color="blue" />
        <Kpi label="Service Catalog" value={String(serviceCatalogMock.length)} note="DRAFT only" color="orange" />
        <Kpi label="Evidence" value="REQUIRED" note="Fact와 AI Inference 분리" color="purple" />
        <Kpi label="Remote execution" value="BLOCKED" note="명시적 승인 전 실행 금지" color="neutral" />
      </section>

      <section aria-labelledby="brain-command" className="rounded-[var(--radius-card)] border bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <label className="min-w-0 flex-1 text-sm font-semibold text-slate-800" htmlFor="business-os-command">
            <span className="block text-xs tracking-[.14em] text-violet-700" id="brain-command">BIZAITO BRAIN COMMAND · DEMO</span>
            <input id="business-os-command" value={command} onChange={(event) => setCommand(event.target.value)} className="mt-2 w-full border border-slate-300 bg-white text-slate-950" />
          </label>
          <button type="button" onClick={runDemo} className="interactive-button min-h-11 shrink-0 bg-violet-700 px-5 text-sm font-semibold text-white hover:bg-violet-800">로컬 Routing 보기</button>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">실제 Agent·Tool·외부 API를 호출하지 않습니다. 입력 문구에 따라 deterministic DEMO event만 생성합니다.</p>
        <div aria-live="polite" className="mt-5 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {events.length ? events.map((event) => <article className="rounded-xl border border-violet-100 bg-violet-50/60 p-4" key={event.eventId}><p className="text-xs font-semibold text-violet-800">{event.type} · {event.agent}</p><p className="mt-2 text-sm text-slate-700">{event.message}</p></article>) : <p className="rounded-xl border border-dashed p-5 text-sm text-slate-500 md:col-span-2 xl:col-span-3">명령을 실행하면 명확히 DEMO로 표시된 routing event가 나타납니다.</p>}
        </div>
      </section>

      <section aria-labelledby="consulting-preview" className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-[var(--radius-card)] border bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-[.14em] text-blue-700">LIVE CONSULTING · SYNTHETIC</p>
          <h2 id="consulting-preview" className="mt-2 text-xl font-semibold">고객이 확인한 정보</h2>
          <ul className="mt-4 space-y-3">{verifiedFacts.map((item) => <li className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900" key={item}><strong className="block text-xs">VERIFIED FACT BOUNDARY</strong>{item}</li>)}</ul>
        </div>
        <div className="rounded-[var(--radius-card)] border bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-[.14em] text-violet-700">CONSULTATION INTELLIGENCE</p>
          <h2 className="mt-2 text-xl font-semibold">AI 추론과 추가 확인</h2>
          <ul className="mt-4 space-y-3">{inferences.map((item) => <li className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm leading-6 text-violet-950" key={item}><strong className="block text-xs">AI INFERENCE · HUMAN REVIEW REQUIRED</strong>{item}</li>)}</ul>
        </div>
      </section>

      <section aria-labelledby="contract-list" className="min-w-0 max-w-full overflow-hidden rounded-[var(--radius-card)] border bg-white">
        <div className="border-b px-5 py-4 sm:px-6"><h2 className="text-lg font-semibold" id="contract-list">API / Action Contract Readiness</h2><p className="mt-1 text-sm text-slate-500">실제 연결 상태와 Mock·승인 경계를 구분합니다.</p></div>
        <div className="max-w-full overflow-x-auto"><table className="min-w-[760px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-5 py-3">Action</th><th className="px-5 py-3">Domain</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Tenant</th><th className="px-5 py-3">Approval</th></tr></thead><tbody>{premiumBusinessOsActionContracts.map((item) => <tr className="border-t" key={item.name}><td className="px-5 py-3 font-semibold">{item.name}</td><td className="px-5 py-3">{item.domain}</td><td className="px-5 py-3"><Status value={item.status} /></td><td className="px-5 py-3">{item.tenantScope}</td><td className="max-w-md px-5 py-3 text-slate-600">{item.approvalRequirement ?? "Local contract work allowed"}</td></tr>)}</tbody></table></div>
      </section>
    </main>
  );
}

function Kpi({ label, value, note, color }: { label: string; value: string; note: string; color: "blue" | "purple" | "orange" | "neutral" }) {
  const colors = { blue: "border-blue-200 bg-blue-50 text-blue-900", purple: "border-violet-200 bg-violet-50 text-violet-900", orange: "border-orange-200 bg-orange-50 text-orange-900", neutral: "border-slate-200 bg-white text-slate-900" };
  return <article className={`rounded-[var(--radius-card)] border p-4 ${colors[color]}`}><p className="text-xs font-semibold uppercase tracking-wide opacity-70">{label}</p><p className="mt-3 text-2xl font-semibold">{value}</p><p className="mt-1 text-xs opacity-75">{note}</p></article>;
}

function Status({ value }: { value: string }) {
  const tone = value === "LOCAL" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : value === "MOCK" ? "border-violet-200 bg-violet-50 text-violet-800" : "border-amber-200 bg-amber-50 text-amber-800";
  return <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-semibold ${tone}`}>{value}</span>;
}
