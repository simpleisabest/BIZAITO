import type { Metadata } from "next";

import { CancelOrderButton, ConfirmOrderButton, ManualIssueForm } from "@/components/bank/admin-actions";
import { CopyButton } from "@/components/bank/copy-button";
import { paidOffers, won } from "@/config/bank";
import { requireAdminAccess } from "@/lib/admin/authorization";
import { bankStats, listOrders } from "@/lib/bank/store";
import { findPack } from "@/lib/bank/packs";

export const metadata: Metadata = {
  title: "비밀 프롬프트 뱅크 운영",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  pending: "입금 대기",
  confirmed: "확인 완료",
  canceled: "취소",
};

export default async function BankAdminPage() {
  await requireAdminAccess();
  const [orders, stats] = await Promise.all([listOrders(150), bankStats()]);
  const pending = orders.filter((order) => order.status === "pending");
  const others = orders.filter((order) => order.status !== "pending");

  return (
    <div className="min-h-screen bg-[#f7f9fc] px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">BIZAITO OPERATOR</p>
        <h1 className="mt-2 text-[28px] font-black text-[#123a8c]">비밀 프롬프트 뱅크 운영</h1>
        <p className="mt-1 text-[14px] text-[#697386]">커맨드 센터와 같은 대표님 계정으로만 열립니다.</p>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { term: "회원", value: stats.members },
            { term: "주문", value: stats.orders },
            { term: "입금 대기", value: stats.pendingOrders, warn: stats.pendingOrders > 0 },
            { term: "유효 코드", value: stats.keys },
            { term: "확인 매출", value: won(stats.revenueKrw) },
          ].map((item) => (
            <div
              className={`rounded-2xl border bg-white p-4 ${item.warn ? "border-[#f0b429] bg-[#fffbeb]" : "border-[#e6eaf0]"}`}
              key={item.term}
            >
              <dt className="text-[12px] font-bold text-[#8290a8]">{item.term}</dt>
              <dd className="mt-1 text-[22px] font-black text-[#123a8c]">{item.value}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-8">
          <h2 className="text-[20px] font-black text-[#18243a]">입금 대기 {pending.length}건</h2>
          <p className="mt-1 text-[13px] text-[#697386]">이메일·전화로 받은 주문번호와 입금 내역을 대조한 뒤 한 번만 눌러 주세요.</p>
          {pending.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-white p-4 text-[15px] text-[#697386] ring-1 ring-[#e6eaf0]">
              대기 중인 주문이 없습니다.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {pending.map((order) => (
                <li className="rounded-2xl border border-[#e6eaf0] bg-white p-5" key={order.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[12px] font-bold text-[#8290a8]">{order.orderNo}</p>
                      <p className="mt-1 break-keep text-[16px] font-black text-[#18243a]">
                        {order.packTitle} · {won(order.amountKrw)}
                      </p>
                      <p className="mt-1 text-[14px] text-[#334155]">
                        {order.name} · {order.email} · {order.phone}
                      </p>
                      {order.memo ? <p className="mt-1 text-[13px] text-[#b45309]">요청: {order.memo}</p> : null}
                      <p className="mt-1 text-[12px] text-[#8290a8]">{new Date(order.createdAt).toLocaleString("ko-KR")}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <ConfirmOrderButton orderId={order.id} />
                      <CancelOrderButton orderId={order.id} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-[#e6eaf0] bg-white p-5">
          <h2 className="text-[18px] font-black text-[#18243a]">주문 없이 직접 발급</h2>
          <p className="mt-1 text-[13px] text-[#697386]">전화·현장에서 입금받은 건에 코드를 만들어 이메일로 보내세요.</p>
          <div className="mt-3">
            <ManualIssueForm
              offers={paidOffers.map((offer) => ({
                id: offer.id,
                name: findPack(offer.id)?.name ?? offer.id,
                priceKrw: offer.priceKrw,
              }))}
            />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-[20px] font-black text-[#18243a]">최근 주문</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-[#e6eaf0] bg-white">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className="bg-[#f1f5f9] text-[12px] font-black text-[#475569]">
                <tr>
                  <th className="px-3 py-2">주문번호</th>
                  <th className="px-3 py-2">팩</th>
                  <th className="px-3 py-2">이름</th>
                  <th className="px-3 py-2">이메일</th>
                  <th className="px-3 py-2">금액</th>
                  <th className="px-3 py-2">상태</th>
                  <th className="px-3 py-2">코드</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6eaf0]">
                {others.length === 0 ? (
                  <tr>
                    <td className="px-3 py-4 text-[#697386]" colSpan={7}>
                      아직 처리된 주문이 없습니다.
                    </td>
                  </tr>
                ) : (
                  others.map((order) => (
                    <tr key={order.id}>
                      <td className="whitespace-nowrap px-3 py-2 font-mono">{order.orderNo}</td>
                      <td className="px-3 py-2">{order.packTitle}</td>
                      <td className="px-3 py-2">{order.name}</td>
                      <td className="px-3 py-2">{order.email}</td>
                      <td className="whitespace-nowrap px-3 py-2">{won(order.amountKrw)}</td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                            order.status === "confirmed" ? "bg-[#f0fdf4] text-[#15803d]" : "bg-[#f1f5f9] text-[#697386]"
                          }`}
                        >
                          {statusLabel[order.status] ?? order.status}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {order.keyCode ? (
                          <span className="inline-flex items-center gap-2">
                            <code className="font-mono text-[12px] font-bold text-[#123a8c]">{order.keyCode}</code>
                            <CopyButton label="복사" text={order.keyCode} />
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
