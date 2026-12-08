import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PaymentPanel } from "@/components/store/payment-panel";
import { findStoreProductBySku } from "@/config/store";
import { getStoreRepository } from "@/lib/store/repository";
import { getStorePaymentMode, publicPaymentConfig } from "@/lib/store/portone";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "주문 확인 · 결제",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ orderNo: string }>;
  searchParams: Promise<{ auto?: string | string[] }>;
};

export default async function StoreOrderCheckoutPage({ params, searchParams }: PageProps) {
  const { orderNo } = await params;
  const query = await searchParams;
  const auto = Array.isArray(query.auto) ? query.auto[0] : query.auto;
  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(decodeURIComponent(orderNo).trim().toUpperCase());

  if (!order) notFound();
  if (order.status === "PAID") redirect(`/store/complete/${order.orderNo}`);

  if (order.status !== "PENDING" && order.status !== "FAILED") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-black text-[#18243a]">결제할 수 없는 주문입니다</h1>
        <p className="mt-2 text-sm text-[#697386]">
          주문 상태: <strong>{order.status}</strong>
        </p>
        <Link className="mt-6 inline-flex rounded-xl bg-[#FF6F0F] px-6 py-3 text-sm font-black text-white" href="/store/orders/lookup">
          주문조회로 이동
        </Link>
      </div>
    );
  }

  const { storeId, channelKey, testChannel } = publicPaymentConfig();
  const firstProduct = order.items[0] ? findStoreProductBySku(order.items[0].sku) : undefined;
  const orderName =
    order.items.length === 1 && firstProduct
      ? firstProduct.shortTitle
      : `BIZAITO 스토어 주문 ${order.items.length}건`;

  return (
    <PaymentPanel
      autoStart={auto === "1"}
      channelKey={channelKey}
      mode={getStorePaymentMode()}
      orderName={orderName}
      testChannel={testChannel}
      order={{
        orderNo: order.orderNo,
        amountKrw: order.amountKrw,
        buyerName: order.buyerName,
        buyerEmail: order.buyerEmail,
        buyerPhone: order.buyerPhone,
        items: order.items,
      }}
      storeId={storeId}
    />
  );
}
