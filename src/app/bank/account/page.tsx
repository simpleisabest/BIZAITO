import type { Metadata } from "next";
import Link from "next/link";

import { CopyButton } from "@/components/bank/copy-button";
import { BankMemberLoginForm } from "@/components/bank/member-login-form";
import { BankLogoutButton, VaultEntryButton } from "@/components/bank/member-actions";
import { won } from "@/config/bank";
import { getCurrentBankMember } from "@/lib/bank/session";
import { findPack } from "@/lib/bank/packs";
import { listKeysByEmail, listOrdersByEmail } from "@/lib/bank/store";

export const metadata: Metadata = {
  alternates: { canonical: "/bank/account" },
  title: "내 코드 보관함 · 비밀 프롬프트 뱅크",
  description: "가입한 이메일로 로그인해 내 Access Key와 주문 상태를 확인합니다.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  pending: "입금 대기",
  confirmed: "입금 확인 · 코드 발급",
  canceled: "취소",
};

export default async function BankAccountPage() {
  const member = await getCurrentBankMember();

  if (!member) {
    return (
      <div className="flex-1 bg-[#f7f9fc]">
        <div className="mx-auto w-full max-w-md px-5 py-12 sm:py-16">
          <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">MY CODES</p>
          <h1 className="mt-2 break-keep text-[30px] font-black tracking-tight text-[#123a8c]">내 코드 보관함</h1>
          <p className="mt-3 break-keep text-[15px] leading-7 text-[#475569]">
            가입한 이메일과 비밀번호로 로그인하면 받은 코드와 주문 상태를 다시 볼 수 있습니다.
          </p>

          <div className="mt-6 rounded-[28px] border border-[#e6eaf0] bg-white p-6 shadow-[0_24px_60px_rgba(18,58,140,0.1)] sm:p-7">
            <BankMemberLoginForm />
          </div>

          <p className="mt-5 text-center text-[14px] text-[#697386]">
            아직 계정이 없으신가요?{" "}
            <Link className="font-bold text-[#123a8c] underline underline-offset-4" href="/bank#free">
              무료로 가입하고 코드 받기
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const [keys, orders] = await Promise.all([listKeysByEmail(member.email), listOrdersByEmail(member.email)]);

  return (
    <div className="flex-1 bg-[#f7f9fc]">
      <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">MY CODES</p>
            <h1 className="mt-2 break-keep text-[28px] font-black tracking-tight text-[#123a8c]">
              {member.name}님의 코드 보관함
            </h1>
            <p className="mt-1 text-[14px] text-[#697386]">{member.email}</p>
          </div>
          <BankLogoutButton />
        </div>

        <section className="mt-6">
          <h2 className="text-[19px] font-black text-[#18243a]">내 Access Key</h2>
          {keys.length === 0 ? (
            <p className="mt-2 rounded-2xl bg-white p-4 text-[15px] text-[#697386] ring-1 ring-[#e6eaf0]">
              아직 코드가 없습니다. 무료 맛보기부터 받아 보세요.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {keys.map((key) => {
                const pack = findPack(key.packId);
                return (
                  <li className="rounded-2xl border border-[#e6eaf0] bg-white p-5" key={key.code}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[12px] font-bold text-[#8290a8]">
                          {pack?.name ?? key.packId}
                          {key.status === "revoked" ? " · 사용 중지" : ""}
                        </p>
                        <p className="mt-1 select-all break-all font-mono text-[19px] font-black tracking-[0.04em] text-[#123a8c]">
                          {key.code}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <CopyButton label="코드 복사" text={key.code} />
                        {key.status === "active" ? <VaultEntryButton code={key.code} /> : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-8">
          <h2 className="text-[19px] font-black text-[#18243a]">내 주문</h2>
          {orders.length === 0 ? (
            <p className="mt-2 rounded-2xl bg-white p-4 text-[15px] text-[#697386] ring-1 ring-[#e6eaf0]">
              아직 주문이 없습니다.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {orders.map((order) => (
                <li className="rounded-2xl border border-[#e6eaf0] bg-white p-5" key={order.id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[12px] font-bold text-[#8290a8]">{order.orderNo}</p>
                      <p className="mt-1 break-keep text-[16px] font-black text-[#18243a]">{order.packTitle}</p>
                      <p className="mt-0.5 text-[14px] font-semibold text-[#334155]">{won(order.amountKrw)}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[12px] font-black ${
                        order.status === "confirmed"
                          ? "bg-[#f0fdf4] text-[#15803d]"
                          : order.status === "canceled"
                            ? "bg-[#f1f5f9] text-[#697386]"
                            : "bg-[#fff2e8] text-[#b64b00]"
                      }`}
                    >
                      {statusLabel[order.status] ?? order.status}
                    </span>
                  </div>
                  {order.status === "pending" ? (
                    <p className="mt-3 break-keep rounded-xl bg-[#f7f9fc] p-3 text-[14px] leading-6 text-[#475569]">
                      입금 후 주문번호와 입금자명을 support@bizaito.com 으로 보내 주세요. 확인되는 대로 전용 코드를 보내 드립니다.
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#123a8c] px-5 text-[15px] font-black text-white hover:bg-[#0e2f73]"
            href="/bank#packs"
          >
            팩 더 보기
          </Link>
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-5 text-[15px] font-bold text-[#334155] hover:bg-[#f1f5f9]"
            href="/bank/login"
          >
            코드로 입장
          </Link>
        </div>
      </div>
    </div>
  );
}
