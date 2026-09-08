import Link from "next/link";
import { MemberPageShell } from "@/components/my/member-page-shell";
import { requireMemberSession } from "@/lib/member/member-center";

type Customer = { customer_id: string; display_name: string; crm_status: string; interested_product: string | null; source: string | null; lead_count: number; last_activity_at: string | null; next_follow_up_at: string | null };
const status: Record<string, string> = { new: "신규 문의", contacted: "상담 중", qualified: "상담 중" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { supabase } = await requireMemberSession("/my/customers");
  const filter = (await searchParams).filter;
  const result = await supabase.rpc("customer_365_list", { limit_value: 50, cursor_sort_at_value: null, cursor_customer_id_value: null });
  const rows = (result.data ?? []) as Customer[];
  const items = rows.filter((customer) => filter === "new" ? customer.crm_status === "new" : filter === "active" ? ["contacted", "qualified"].includes(customer.crm_status) : filter === "followup" ? Boolean(customer.next_follow_up_at) : true);

  return <MemberPageShell title="내 고객" description="누가 관심을 보였는지, 언제 다시 연락해야 하는지 한눈에 확인하세요.">
    <div className="flex flex-wrap gap-2">
      {[["", "전체 고객"], ["new", "신규 문의"], ["active", "상담 중"], ["followup", "오늘 연락"]].map(([key, label]) => <Link key={label} href={key ? `/my/customers?filter=${key}` : "/my/customers"} className="inline-flex min-h-11 items-center rounded-xl border border-border bg-white px-4 text-sm font-semibold">{label}</Link>)}
      <Link href="/my/customers/new" className="inline-flex min-h-11 items-center rounded-xl bg-neutral-950 px-4 text-sm font-semibold text-white">고객 추가</Link>
    </div>
    {result.error ? <section role="alert" className="mt-5 border-l-2 border-red-600 py-2 pl-4 text-red-800"><h2 className="font-semibold">고객 정보를 불러오지 못했습니다.</h2><p className="mt-1 text-sm">잠시 후 다시 시도하거나 HOME에서 다른 작업을 계속해 주세요.</p><Link href="/my" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">MY HOME</Link></section> : <div className="mt-5 divide-y divide-neutral-200 border-y border-neutral-200">
      {items.length ? items.map((customer) => <Link key={customer.customer_id} href={`/my/customers/${customer.customer_id}`} className="block min-h-12 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"><b className="font-semibold">{customer.display_name}</b><p className="mt-1 text-sm text-text-secondary">{status[customer.crm_status] ?? "고객"} · {customer.interested_product ?? "관심 상품 없음"}</p><p className="mt-2 text-xs text-text-muted">{customer.source ?? "유입경로 없음"} · 문의 {customer.lead_count}건 · 최근 활동 {customer.last_activity_at ? new Date(customer.last_activity_at).toLocaleDateString("ko-KR") : "없음"}</p>{customer.next_follow_up_at ? <span className="mt-3 inline-flex rounded-lg bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-700">추천 행동 · 후속 연락 확인</span> : null}</Link>) : <section className="py-10 text-center"><h2 className="font-semibold">아직 등록된 고객이 없습니다.</h2><p className="mt-2 text-sm text-text-secondary">처음 만난 고객을 추가하면 다음 연락 시점을 함께 관리할 수 있습니다.</p><Link href="/my/customers/new" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white">첫 고객 추가</Link></section>}
    </div>}
  </MemberPageShell>;
}
