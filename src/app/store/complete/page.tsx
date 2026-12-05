import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "결제 결과",
  robots: { index: false, follow: false },
};

export default function StoreCompleteIndexPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-xl font-black text-[#18243a]">주문번호로 결제 결과를 확인하세요</h1>
      <p className="mt-2 text-[13px] leading-6 text-[#697386]">
        결제 완료 화면의 주소가 남아 있지 않다면, 주문조회에서 주문번호와 결제 이메일로 확인할 수 있습니다.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link className="rounded-xl bg-[#FF6F0F] px-5 py-3 text-[13px] font-black text-white" href="/store/orders/lookup">
          주문조회
        </Link>
        <Link className="rounded-xl border border-[#d5dce7] bg-white px-5 py-3 text-[13px] font-bold text-[#18243a]" href="/store">
          스토어로
        </Link>
      </div>
    </div>
  );
}
