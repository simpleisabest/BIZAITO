import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PaymentResult } from "@/components/store/payment-result";
import { findStoreProductBySku, storeMeta } from "@/config/store";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";
import { getStorePaymentMode, isTestChannel } from "@/lib/store/portone";
import { getStoreRepository } from "@/lib/store/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "결제 결과",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ orderNo: string }>;
  searchParams: Promise<{ paymentId?: string | string[]; code?: string | string[]; message?: string | string[] }>;
};

export default async function StoreCompletePage({ params, searchParams }: PageProps) {
  const { orderNo } = await params;
  const query = await searchParams;
  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(decodeURIComponent(orderNo).trim().toUpperCase());
  if (!order) notFound();

  const rawPaymentId = Array.isArray(query.paymentId) ? query.paymentId[0] : query.paymentId;
  const rawCode = Array.isArray(query.code) ? query.code[0] : query.code;
  const rawMessage = Array.isArray(query.message) ? query.message[0] : query.message;
  const redirectError = rawCode ? rawMessage || `결제가 완료되지 않았습니다. (${rawCode})` : undefined;
  const testPayment = order.isTest || isTestChannel();
  const hasDownload = order.items.some((item) => Boolean(findStoreProductBySku(item.sku)?.filePath));
  // 결제·다운로드 완료 = 마케터 전환 지점. 요율이 있는 상품만 버튼을 띄운다.
  const affiliateItem = order.items.find((item) => (findStoreProductBySku(item.sku)?.affiliateRate ?? 0) > 0);
  const affiliate = affiliateItem
    ? {
        rate: findStoreProductBySku(affiliateItem.sku)?.affiliateRate ?? 0,
        slug: findStoreProductBySku(affiliateItem.sku)?.slug ?? affiliateItem.slug,
      }
    : null;

  return (
    <div className="min-w-0 bg-[#f7f9fc] pb-16">
      <PaymentResult
        affiliate={testPayment ? null : affiliate}
        amountKrw={order.amountKrw}
        buyerEmail={order.buyerEmail}
        hasDownload={hasDownload}
        isTest={testPayment}
        items={order.items.map((item) => ({
          sku: item.sku,
          title: item.title,
          quantity: item.quantity,
          amountKrw: item.amountKrw,
        }))}
        mode={getStorePaymentMode()}
        orderNo={order.orderNo}
        paymentId={rawPaymentId}
        redirectError={redirectError}
        status={order.status}
      />
      <Container className="mt-2">
        <StoreBusinessInfo compact />
        <p className="mt-3 text-center text-[11px] text-[#8290a8]">
          링크는 발급 후 {storeMeta.downloadHours}시간 동안 {storeMeta.downloadMaxUses}회까지 열립니다.
        </p>
      </Container>
    </div>
  );
}
