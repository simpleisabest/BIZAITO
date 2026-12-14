import type { Metadata } from "next";
import Link from "next/link";

import { AccessKeyForm } from "@/components/bank/access-key-form";
import { getVaultAccess } from "@/lib/bank/session";

export const metadata: Metadata = {
  alternates: { canonical: "/bank/login" },
  title: "비밀코드 입장 · 비밀 프롬프트 뱅크",
  description: "구매한 Access Key 한 칸으로 비자이토 비밀 프롬프트 뱅크 자료실에 입장합니다. 앞뒤 공백은 자동으로 제거됩니다.",
};

export default async function BankLoginPage() {
  const access = await getVaultAccess();

  return (
    <div className="flex-1 bg-[#f7f9fc]">
      <div className="mx-auto w-full max-w-xl px-5 py-12 sm:px-6 sm:py-16">
        <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">ACCESS KEY</p>
        <h1 className="mt-2 break-keep text-[30px] font-black tracking-tight text-[#123a8c] sm:text-[34px]">비밀코드로 입장</h1>
        <p className="mt-3 break-keep text-[15px] leading-7 text-[#475569]">
          결제하거나 무료 가입으로 받은 코드를 한 칸에 넣으면 됩니다. 코드는 BIZ로 시작하는 16자입니다.
        </p>

        {access ? (
          <div className="mt-5 rounded-2xl border border-[#bfe3c9] bg-[#f4fdf7] p-4 text-[15px] leading-7 text-[#166534]">
            지금 <strong className="font-black">{access.code}</strong> 코드로 자료실에 들어와 있습니다.{" "}
            <Link className="font-bold underline underline-offset-4" href="/bank/vault">
              자료실 바로 가기
            </Link>
          </div>
        ) : null}

        <div className="mt-6 rounded-[28px] border border-[#e6eaf0] bg-white p-6 shadow-[0_24px_60px_rgba(18,58,140,0.1)] sm:p-7">
          <AccessKeyForm />
        </div>

        <div className="mt-5 rounded-2xl bg-white p-5 ring-1 ring-[#e6eaf0]">
          <p className="text-[15px] font-black text-[#18243a]">코드가 없으신가요?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#123a8c] px-4 text-sm font-black text-white hover:bg-[#0e2f73]"
              href="/bank#free"
            >
              무료 코드 받기
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#d5dce7] px-4 text-sm font-bold text-[#334155] hover:bg-[#f1f5f9]"
              href="/bank#purchase"
            >
              팩 구매하기
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-bold text-[#123a8c] hover:bg-[#edf2ff]"
              href="/bank/account"
            >
              내 코드 확인
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
