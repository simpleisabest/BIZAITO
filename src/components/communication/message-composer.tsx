"use client";

import { useState } from "react";

import { createCampaignAction } from "@/app/my/communication/actions";
import { PaperDialog } from "@/components/ui";

type Option = { id: string; name: string };
type Customer = { id: string; display_name: string; email: string | null; phone: string | null };

export function MessageComposer({ customers, groups, templates }: { customers: Customer[]; groups: Option[]; templates: (Option & { channel: string })[] }) {
  const [open, setOpen] = useState(false);
  const [audience, setAudience] = useState("individual");
  return <>
    <button className="interactive-button min-h-12 rounded-xl bg-primary px-5 font-bold text-white" onClick={() => setOpen(true)} type="button">새 메시지</button>
    <PaperDialog aria-describedby="composer-description" aria-labelledby="composer-title" mobileSheet onRequestClose={() => setOpen(false)} open={open} size="large">
      <div className="max-h-[90dvh] overflow-y-auto p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.14em] text-primary">COMMUNICATION</p><h2 className="mt-1 text-2xl font-bold" id="composer-title">고객 메시지 작성</h2><p className="mt-2 text-sm text-text-secondary" id="composer-description">허용된 고객만 예약 대상이 되며 실제 Provider 발송은 수행하지 않습니다.</p></div><button aria-label="작성창 닫기" autoFocus className="flex size-11 shrink-0 items-center justify-center rounded-full border" onClick={() => setOpen(false)} type="button">×</button></div>
        <form action={createCampaignAction} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Campaign 이름" name="name" required />
          <Select label="채널" name="channel" options={["EMAIL", "SMS", "IN_APP", "WEB_PUSH", "PWA_PUSH"]} />
          <label className="text-sm font-bold">대상<select className="mt-1 min-h-12 w-full rounded-xl border bg-white px-3 font-normal" name="audienceType" onChange={(event) => setAudience(event.target.value)} value={audience}><option value="individual">개인 1명</option><option value="selected">여러 명 선택</option><option value="group">저장 그룹</option><option value="all_allowed">전체 발송 가능 고객</option><option value="segment">Dynamic Segment (Foundation)</option></select></label>
          <label className="text-sm font-bold">템플릿<select className="mt-1 min-h-12 w-full rounded-xl border bg-white px-3 font-normal" name="templateId"><option value="">직접 작성</option>{templates.map(item => <option key={item.id} value={item.id}>{item.name} · {item.channel}</option>)}</select></label>
          {audience === "group" ? <label className="text-sm font-bold sm:col-span-2">고객 그룹<select className="mt-1 min-h-12 w-full rounded-xl border bg-white px-3 font-normal" name="groupId"><option value="">그룹 선택</option>{groups.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label> : null}
          {audience === "individual" || audience === "selected" ? <fieldset className="rounded-2xl border p-4 sm:col-span-2"><legend className="px-2 text-sm font-bold">고객 선택</legend><div className="grid max-h-44 gap-2 overflow-y-auto sm:grid-cols-2">{customers.length ? customers.map(customer => <label className="flex min-h-12 items-center gap-3 rounded-xl border px-3 text-sm" key={customer.id}><input className="size-5" name="customerIds" type={audience === "individual" ? "radio" : "checkbox"} value={customer.id}/><span>{customer.display_name}<small className="block text-text-muted">{customer.email ?? customer.phone ?? "연락처 없음"}</small></span></label>) : <p className="text-sm text-text-secondary">등록된 고객이 없습니다.</p>}</div></fieldset> : null}
          {audience === "all_allowed" ? <p className="rounded-xl bg-warning-soft p-3 text-sm text-warning sm:col-span-2">전체 연락처가 아니라 선택 채널의 Permission이 ALLOWED인 고객만 포함합니다.</p> : null}
          {audience === "segment" ? <p className="rounded-xl bg-surface-subtle p-3 text-sm text-text-secondary sm:col-span-2">조건 정의 저장 구조만 준비됐으며 Segment 평가 실행기는 아직 구현되지 않았습니다.</p> : null}
          <Field label="제목" name="subject" />
          <Field label="발송 시각" name="scheduledAt" type="datetime-local" />
          <label className="text-sm font-bold sm:col-span-2">내용<textarea className="mt-1 min-h-36 w-full rounded-xl border bg-white p-3 font-normal" name="body" placeholder="{{customer_name}} 고객님, ..." required /></label>
          <div className="rounded-xl border border-dashed p-3 text-xs text-text-secondary sm:col-span-2">사용 가능 변수: &#123;&#123;customer_name&#125;&#125;, &#123;&#123;salesperson_name&#125;&#125;, &#123;&#123;company_name&#125;&#125;, &#123;&#123;appointment_date&#125;&#125;. 실제 보유 데이터가 없는 변수는 발송 Worker에서 거부해야 합니다.</div>
          <button className="min-h-12 rounded-xl border border-primary font-bold text-primary" name="intent" type="submit" value="draft">Draft 저장</button><button className="min-h-12 rounded-xl bg-primary font-bold text-white" name="intent" type="submit" value="schedule">예약 저장</button>
        </form>
      </div>
    </PaperDialog>
  </>;
}

function Field({ label, name, required = false, type = "text" }: { label: string; name: string; required?: boolean; type?: string }) { return <label className="text-sm font-bold">{label}<input className="mt-1 min-h-12 w-full rounded-xl border bg-white px-3 font-normal" name={name} required={required} type={type}/></label>; }
function Select({ label, name, options }: { label: string; name: string; options: string[] }) { return <label className="text-sm font-bold">{label}<select className="mt-1 min-h-12 w-full rounded-xl border bg-white px-3 font-normal" name={name}>{options.map(option => <option key={option}>{option}</option>)}</select></label>; }
