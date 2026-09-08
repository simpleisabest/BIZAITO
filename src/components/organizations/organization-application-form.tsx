"use client";

import Link from "next/link";
import { organizationPurposes, organizationSignupPath, organizationTypeLabels, organizationTypes } from "@/lib/organizations/foundation";

const inputClass = "mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

export function OrganizationApplicationForm({ locale, authenticated }: { locale: string; authenticated: boolean }) {
  if (!authenticated) return <section id="organization-application" className="rounded-3xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8"><p className="text-xs font-black tracking-[.16em] text-blue-700">SAFE SIGNUP FLOW</p><h2 className="mt-3 text-2xl font-black text-slate-950">BIZAITO 회원가입 후 단체 신청을 이어가세요.</h2><p className="mt-3 text-sm leading-7 text-slate-600">기존 Auth와 필수동의 절차를 그대로 사용합니다. 단체 구성원의 개인정보를 대신 업로드하지 않습니다.</p><Link href={organizationSignupPath(locale)} className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-orange-500 px-6 text-sm font-black text-white hover:bg-orange-600">우리 단체 등록하기</Link></section>;

  return <section id="organization-application" className="rounded-3xl border border-blue-200 bg-white p-5 shadow-sm sm:p-8"><div><p className="text-xs font-black tracking-[.16em] text-blue-700">ORGANIZATION APPLICATION</p><h2 className="mt-2 text-2xl font-black text-slate-950">우리 단체 등록하기</h2><p className="mt-2 text-sm text-slate-600">신청 저장은 조직 격리 RLS proposal 승인·적용 후 활성화됩니다.</p></div><form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
    <label className="text-sm font-bold text-slate-700">단체명<input className={inputClass} name="name" required /></label>
    <label className="text-sm font-bold text-slate-700">단체유형<select className={inputClass} name="type" defaultValue=""><option value="" disabled>유형 선택</option>{organizationTypes.map(type => <option key={type} value={type}>{organizationTypeLabels[type]}</option>)}</select></label>
    <label className="text-sm font-bold text-slate-700">대표자/운영자<input className={inputClass} name="operator" required /></label>
    <label className="text-sm font-bold text-slate-700">지역<input className={inputClass} name="region" required /></label>
    <label className="text-sm font-bold text-slate-700">회원 규모 범위<select className={inputClass} name="memberSize" defaultValue=""><option value="" disabled>규모 선택</option>{["1–20명", "21–100명", "101–500명", "501–2,000명", "2,001명 이상"].map(value => <option key={value}>{value}</option>)}</select></label>
    <label className="text-sm font-bold text-slate-700">연락 이메일<input className={inputClass} name="email" type="email" required /></label>
    <label className="text-sm font-bold text-slate-700">연락처<input className={inputClass} name="phone" type="tel" required /></label>
    <label className="text-sm font-bold text-slate-700">홈페이지/SNS (선택)<input className={inputClass} name="website" type="url" /></label>
    <label className="text-sm font-bold text-slate-700 sm:col-span-2">주요 활동<textarea className={`${inputClass} min-h-24 py-3`} name="activities" required /></label>
    <fieldset className="sm:col-span-2"><legend className="text-sm font-bold text-slate-700">BIZAITO 활용 목적</legend><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{organizationPurposes.map(purpose => <label key={purpose} className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"><input type="checkbox" name="purposes" value={purpose} className="size-5" />{purpose.replaceAll("_", " / ")}</label>)}</div></fieldset>
    <div className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold leading-6 text-amber-900">구성원은 초대 링크에서 직접 가입하고 필수동의와 조직 가입동의를 완료합니다. 기존 명단은 자동으로 마케팅 회원이 되지 않습니다.</div>
    <button disabled type="submit" className="min-h-12 rounded-xl bg-slate-300 px-6 text-sm font-black text-slate-600 sm:col-span-2">신청 제출 · DB 승인 후 활성화</button>
  </form></section>;
}
