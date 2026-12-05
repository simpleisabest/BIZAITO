"use client";

import Link from "next/link";

import { useStorePurchase } from "@/components/store/purchase-provider";
import { findStoreProductBySku, formatKrw, storeMeta, vatBreakdown } from "@/config/store";

export function StoreCartView() {
  const { cart, setCartQuantity, removeFromCart } = useStorePurchase();
  const lines = cart.flatMap((line) => {
    const product = findStoreProductBySku(line.sku);
    return product ? [{ product, quantity: line.quantity }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.product.priceKrw * line.quantity, 0);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[#c2410c]">CART</p>
      <h1 className="mt-2 text-2xl font-black tracking-tight text-[#18243a] sm:text-3xl">장바구니</h1>

      {lines.length === 0 ? (
        <div className="mt-8 rounded-[18px] border border-[#e6eaf0] bg-white px-5 py-14 text-center">
          <p className="text-[15px] font-bold text-[#18243a]">장바구니가 비어 있습니다</p>
          <p className="mt-2 text-[13px] text-[#697386]">필요한 단계의 상품을 골라 담아 보세요.</p>
          <Link className="mt-5 inline-flex rounded-xl bg-[#FF6F0F] px-6 py-3 text-[14px] font-black text-white" href="/store">
            스토어 둘러보기
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          <ul className="grid gap-2">
            {lines.map(({ product, quantity }) => (
              <li className="rounded-[16px] border border-[#e6eaf0] bg-white p-4" key={product.sku}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link className="text-[14px] font-bold text-[#18243a] hover:text-[#FF6F0F]" href={`/store/${product.slug}`}>
                      {product.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-[#8290a8]">{product.sku}</p>
                    <p className="mt-1 text-[12px] text-[#697386]">{product.delivery}</p>
                  </div>
                  <p className="shrink-0 text-[15px] font-black text-[#18243a]">
                    {formatKrw(product.priceKrw * quantity)}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-lg border border-[#e6eaf0]">
                    <button
                      aria-label="수량 줄이기"
                      className="h-8 w-8 text-[15px] text-[#697386] disabled:opacity-30"
                      disabled={quantity <= 1}
                      onClick={() => setCartQuantity(product.sku, quantity - 1)}
                      type="button"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-[13px] font-bold text-[#18243a]">{quantity}</span>
                    <button
                      aria-label="수량 늘리기"
                      className="h-8 w-8 text-[15px] text-[#697386] disabled:opacity-30"
                      disabled={quantity >= storeMeta.maxQuantityPerItem}
                      onClick={() => setCartQuantity(product.sku, quantity + 1)}
                      type="button"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-[12px] font-semibold text-[#8290a8] hover:text-[#dc2626]"
                    onClick={() => removeFromCart(product.sku)}
                    type="button"
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-[18px] border border-[#e6eaf0] bg-white p-5">
            <dl className="grid gap-1.5 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-[#697386]">주문금액</dt>
                <dd className="font-semibold text-[#18243a]">{formatKrw(total)}</dd>
              </div>
              <div className="flex justify-between text-[12px]">
                <dt className="text-[#8290a8]">부가세</dt>
                <dd className="text-[#8290a8]">포함 {formatKrw(vatBreakdown(total).vat)}</dd>
              </div>
              <div className="flex justify-between text-[12px]">
                <dt className="text-[#8290a8]">배송비</dt>
                <dd className="text-[#8290a8]">무료 · 디지털 즉시 다운로드</dd>
              </div>
              <div className="mt-1 flex justify-between border-t border-[#eef1f5] pt-2">
                <dt className="text-[14px] font-bold text-[#18243a]">결제금액</dt>
                <dd className="text-[20px] font-black text-[#18243a]">{formatKrw(total)}</dd>
              </div>
            </dl>
            <Link
              className="mt-4 flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95"
              href="/store/checkout"
            >
              구매하기
            </Link>
            <p className="mt-2 text-center text-[11px] leading-4 text-[#8290a8]">
              다음 단계에서 주문자 정보와 청약철회 동의를 확인합니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
