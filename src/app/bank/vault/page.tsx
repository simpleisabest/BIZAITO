import type { Metadata } from "next";
import Link from "next/link";

import { VaultExplorer } from "@/components/bank/vault-explorer";
import { VaultExitButton } from "@/components/bank/vault-exit";
import { getVaultAccess } from "@/lib/bank/session";
import { packsForKey } from "@/lib/bank/packs";

export const metadata: Metadata = {
  title: "전용 자료실 · 비밀 프롬프트 뱅크",
  description: "구매한 팩의 프롬프트를 카테고리별로 열람하고 원클릭으로 복사합니다.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function BankVaultPage() {
  const access = await getVaultAccess();

  if (!access) {
    return (
      <div className="flex-1 bg-[#f7f9fc]">
        <div className="mx-auto w-full max-w-lg px-5 py-16 text-center">
          <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">LOCKED</p>
          <h1 className="mt-2 break-keep text-[26px] font-black text-[#123a8c]">코드가 필요한 화면입니다</h1>
          <p className="mt-3 break-keep text-[15px] leading-7 text-[#475569]">
            구매하거나 무료 가입으로 받은 Access Key를 넣으면 자료실이 열립니다. 아직 코드가 없다면 무료 맛보기부터 받아 보세요.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#123a8c] px-6 text-[16px] font-black text-white hover:bg-[#0e2f73]"
              href="/bank/login"
            >
              코드로 입장
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-6 text-[16px] font-bold text-[#334155] hover:bg-[#f1f5f9]"
              href="/bank#free"
            >
              무료 코드 받기
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const packs = packsForKey(access.packId);

  return (
    <div className="flex-1 bg-[#f7f9fc]">
      <div className="border-b border-[#e6eaf0] bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0fdf4] px-3 py-1 text-[12px] font-black text-[#15803d]">
              <span className="size-2 rounded-full bg-[#15803d]" />
              입장 중
            </span>
            <p className="text-[13px] font-semibold text-[#697386]">
              내 코드 ····{access.code.slice(-4)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link className="text-[13px] font-bold text-[#123a8c] underline underline-offset-4" href="/bank/account">
              내 코드 보관함
            </Link>
            <VaultExitButton />
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
        <VaultExplorer packs={packs} />

        {/* 업셀 CTA */}
        <section className="mt-10 overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#123a8c_0%,#315dff_65%,#7a42e8_100%)] p-6 sm:p-8">
          <p className="text-[12px] font-black tracking-[0.16em] text-white/70">NEXT STEP</p>
          <h2 className="mt-2 break-keep text-[23px] font-black text-white sm:text-[27px]">
            프롬프트 다음은 고객을 받는 구조입니다
          </h2>
          <p className="mt-2 max-w-[38rem] break-keep text-[15px] leading-7 text-white/85">
            온라인 세일즈맨 365는 상담 랜딩, 블로그, 숏폼, 응대 자동화를 한 묶음으로 만듭니다. 혼자서 문의와 계약까지
            이어지게 하려면 이 단계가 필요합니다. 550,000원부터.
          </p>
          <Link
            className="mt-5 inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-white px-6 text-[16px] font-black text-[#123a8c] hover:bg-[#edf2ff]"
            href="/salesman365"
          >
            온라인 세일즈맨 365 보기
          </Link>
        </section>

        <p className="mt-6 break-keep text-center text-[13px] leading-6 text-[#8290a8]">
          이 자료실의 프롬프트는 구매자 본인의 사업·콘텐츠에 자유롭게 쓰실 수 있습니다. 묶음 그대로의 재판매·배포는 금지합니다.
        </p>
      </div>
    </div>
  );
}
