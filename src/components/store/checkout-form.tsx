"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useStorePurchase } from "@/components/store/purchase-provider";
import {
  findStoreProduct,
  findStoreProductBySku,
  formatKrw,
  storeMeta,
  vatBreakdown,
} from "@/config/store";
import type { StorePaymentMode } from "@/lib/store/domain";
import { readPartnerRef } from "@/lib/store/partner-ref";

type SubmitState = "idle" | "submitting" | "error";

export function CheckoutForm({
  defaultSlug,
  paymentMode,
  testChannel = false,
}: {
  defaultSlug?: string;
  paymentMode: StorePaymentMode;
  testChannel?: boolean;
}) {
  const router = useRouter();
  const { cart, replaceCart, setCartQuantity, removeFromCart, ready } = useStorePurchase();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consentWithdrawal, setConsentWithdrawal] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [error, setError] = useState("");

  /**
   * ?product= 로 들어온 결제 링크의 상품.
   * 장바구니 복원(localStorage)이 끝나기 전에도 이 상품으로 주문서를 그린다.
   * (예전에는 복원 전에 "장바구니가 비어 있습니다"가 먼저 떠서 결제가 막혔다.)
   */
  const defaultProduct = defaultSlug ? findStoreProduct(defaultSlug) : undefined;
  const [seededSlug, setSeededSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !defaultSlug || !defaultProduct || seededSlug === defaultSlug) return;
    // 결제 링크(?product=)로 들어오면 그 상품 1건만 결제한다(다른 장바구니 항목은 정리).
    // 같은 라우트에서 상품만 바뀌는 경우에도 다시 맞춘다.
    setSeededSlug(defaultSlug);
    replaceCart(defaultSlug);
  }, [defaultProduct, defaultSlug, ready, replaceCart, seededSlug]);

  const cartLines = cart.flatMap((line) => {
    const product = findStoreProductBySku(line.sku);
    return product ? [{ product, quantity: line.quantity }] : [];
  });
  const lines = useMemo(() => {
    if (cartLines.length > 0) return cartLines;
    // 복원·시딩이 끝나기 전에는 결제 링크의 상품을 그대로 보여 준다.
    if (defaultProduct && seededSlug !== defaultSlug) return [{ product: defaultProduct, quantity: 1 }];
    return [];
  }, [cartLines, defaultProduct, defaultSlug, seededSlug]);
  const total = lines.reduce((sum, line) => sum + line.product.priceKrw * line.quantity, 0);
  const vat = vatBreakdown(total).vat;
  const listPriceTotal = lines.reduce(
    (sum, line) => sum + (line.product.listPriceKrw ?? line.product.priceKrw) * line.quantity,
    0,
  );
  const canSubmit =
    lines.length > 0 &&
    paymentMode !== "unavailable" &&
    consentWithdrawal &&
    consentPrivacy &&
    submitState !== "submitting";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitState("submitting");
    setError("");

    try {
      const response = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((line) => ({ sku: line.product.sku, quantity: line.quantity })),
          name,
          email,
          phone,
          ref: readPartnerRef(),
          consentWithdrawalLimited: consentWithdrawal,
          consentPrivacy,
          consentMarketing,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        order?: { orderNo?: string };
      };
      if (!response.ok || !payload.ok || !payload.order?.orderNo) {
        setError(payload.message ?? "주문을 만들지 못했습니다. 잠시 후 다시 시도해 주세요.");
        setSubmitState("error");
        return;
      }
      router.push(`/store/checkout/${payload.order.orderNo}?auto=1`);
    } catch {
      setError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
      setSubmitState("error");
    }
  }

  if (lines.length === 0) {
    const unknownProduct = Boolean(defaultSlug) && !defaultProduct;
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-black text-[#18243a]">
          {unknownProduct ? "이 상품은 스토어에서 찾을 수 없습니다" : "장바구니가 비어 있습니다"}
        </h1>
        <p className="mt-2 text-sm text-[#697386]">
          {unknownProduct
            ? "상품 주소가 바뀌었거나 판메가 끝났을 수 있습니다. 스토어에서 다시 선택해 주세요."
            : "스토어에서 상품을 선택한 뒤 구매하기를 눌러 주세요."}
        </p>
        <Link
          className="mt-6 inline-flex rounded-xl bg-[#FF6F0F] px-6 py-3 text-sm font-black text-white"
          href="/store"
        >
          스토어로 이동
        </Link>
      </div>
    );
  }

  return (
    <div className="min-w-0 bg-[#f7f9fc] pb-20">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-[11px] font-bold tracking-[0.16em] text-[#c2410c]">CHECKOUT</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-[#18243a] sm:text-3xl">주문서</h1>
        <p className="mt-2 text-[13px] text-[#697386]">
          비회원으로 주문합니다. 결제·다운로드 안내를 받을 이메일을 정확히 입력해 주세요.
        </p>

        {defaultSlug ? (
          <p className="mt-4 rounded-xl border border-[#d6e4f7] bg-[#f4f9ff] px-4 py-3 text-[12px] leading-5 text-[#1d4ed8]">
            결제 링크로 들어왔습니다. 아래 상품 1건만 결제됩니다.
          </p>
        ) : null}
        {testChannel ? (
          <p className="mt-3 rounded-xl border border-[#f0c9a8] bg-[#fff7ef] px-4 py-3 text-[12px] leading-5 text-[#8a5a2b]">
            <strong className="text-[#b64b00]">테스트 결제 채널</strong>로 연결되어 있습니다. 결제창은 실제
            카드사 화면에서 열리지만 청구되지 않는 테스트 결제입니다.
          </p>
        ) : null}

        {paymentMode === "test" ? (
          <p className="mt-4 rounded-xl border border-[#f0c9a8] bg-[#fff7ef] px-4 py-3 text-[12px] leading-5 text-[#8a5a2b]">
            <strong className="text-[#b64b00]">테스트 모드</strong>입니다. 실제 결제가 일어나지 않으며,
            화면·다운로드 흐름 검수를 위해 결제 완료 처리됩니다.
          </p>
        ) : null}
        {paymentMode === "unavailable" ? (
          <p className="mt-4 rounded-xl border border-[#f3c7c7] bg-[#fef2f2] px-4 py-3 text-[12px] leading-5 text-[#b91c1c]">
            결제 연동 준비 중입니다. 지금은 주문을 진행할 수 없습니다.{" "}
            <a className="font-bold underline underline-offset-2" href={`mailto:${storeMeta.supportEmail}`}>
              {storeMeta.supportEmail}
            </a>
            로 문의해 주세요.
          </p>
        ) : null}

        <form className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-start" onSubmit={handleSubmit}>
          <div className="grid gap-4">
            <section className="rounded-[18px] border border-[#e6eaf0] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-black text-[#18243a]">주문 상품</h2>
                <Link className="text-[12px] font-semibold text-[#697386] underline underline-offset-2" href="/store/cart">
                  장바구니 편집
                </Link>
              </div>
              <ul className="mt-4 grid gap-3">
                {lines.map(({ product, quantity }) => (
                  <li className="rounded-xl border border-[#eef1f5] bg-[#fbfcfe] p-3" key={product.sku}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#18243a]">{product.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#8290a8]">{product.sku}</p>
                        <p className="mt-1 text-[14px] font-black text-[#18243a]">
                          {formatKrw(product.priceKrw * quantity)}
                        </p>
                      </div>
                      <button
                        aria-label={`${product.shortTitle} 삭제`}
                        className="text-[12px] text-[#8290a8] hover:text-[#dc2626]"
                        onClick={() => removeFromCart(product.sku)}
                        type="button"
                      >
                        삭제
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <div className="inline-flex items-center rounded-lg border border-[#e6eaf0] bg-white">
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
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-[18px] border border-[#e6eaf0] bg-white p-5">
              <h2 className="text-[15px] font-black text-[#18243a]">주문자 정보</h2>
              <div className="mt-4 grid gap-3">
                <label className="grid gap-1.5">
                  <span className="text-[12px] font-bold text-[#697386]">이름 (필수)</span>
                  <input
                    autoComplete="name"
                    className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[14px] text-[#18243a] focus:border-[#FF6F0F] focus:outline-none focus:ring-2 focus:ring-[#FF6F0F]/25"
                    maxLength={40}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="홍길동"
                    required
                    value={name}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[12px] font-bold text-[#697386]">결제·다운로드 이메일 (필수)</span>
                  <input
                    autoComplete="email"
                    className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[14px] text-[#18243a] focus:border-[#FF6F0F] focus:outline-none focus:ring-2 focus:ring-[#FF6F0F]/25"
                    inputMode="email"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={email}
                  />
                  <span className="text-[11px] leading-4 text-[#8290a8]">주문조회와 다운로드 링크에 사용됩니다.</span>
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[12px] font-bold text-[#697386]">휴대폰 번호 (선택)</span>
                  <input
                    autoComplete="tel"
                    className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[14px] text-[#18243a] focus:border-[#FF6F0F] focus:outline-none focus:ring-2 focus:ring-[#FF6F0F]/25"
                    inputMode="tel"
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="010-0000-0000"
                    type="tel"
                    value={phone}
                  />
                  <span className="text-[11px] leading-4 text-[#8290a8]">일정 안내(진단·세팅·창업반)에만 사용합니다.</span>
                </label>
              </div>
            </section>

            <section className="rounded-[18px] border border-[#e6eaf0] bg-white p-5">
              <h2 className="text-[15px] font-black text-[#18243a]">결제 전 확인·동의</h2>
              <div className="mt-4 grid gap-3 text-[12px] leading-5 text-[#4b5563]">
                <label className="flex gap-2.5 rounded-xl border border-[#f0c9a8] bg-[#fffaf5] p-3">
                  <input
                    checked={consentWithdrawal}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#FF6F0F]"
                    onChange={(event) => setConsentWithdrawal(event.target.checked)}
                    required
                    type="checkbox"
                  />
                  <span>
                    <strong className="text-[#18243a]">[필수] 청약철회 제한 고지에 동의합니다.</strong>
                    <br />
                    전자책 등 디지털 콘텐츠는 파일을 내려받으면 「전자상거래법」 제17조 제2항에 따라 청약철회가
                    제한됩니다. 다운로드 전에는 7일 이내 전액 환불됩니다.{" "}
                    <Link className="font-semibold text-[#c2410c] underline underline-offset-2" href="/store/refund">
                      규정 보기
                    </Link>
                  </span>
                </label>
                <label className="flex gap-2.5 rounded-xl border border-[#e6eaf0] p-3">
                  <input
                    checked={consentPrivacy}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#FF6F0F]"
                    onChange={(event) => setConsentPrivacy(event.target.checked)}
                    required
                    type="checkbox"
                  />
                  <span>
                    <strong className="text-[#18243a]">[필수] 만 14세 이상이며 개인정보 수집·이용에 동의합니다.</strong>
                    <br />
                    수집 항목: 이름·이메일·휴대폰(선택) · 이용 목적: 주문 처리·결제 확인·다운로드 안내 · 보유 기간:
                    전자상거래법상 보존 기간.{" "}
                    <Link className="font-semibold text-[#697386] underline underline-offset-2" href="/privacy">
                      개인정보처리방침
                    </Link>
                  </span>
                </label>
                <label className="flex gap-2.5 rounded-xl border border-[#e6eaf0] p-3">
                  <input
                    checked={consentMarketing}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#FF6F0F]"
                    onChange={(event) => setConsentMarketing(event.target.checked)}
                    type="checkbox"
                  />
                  <span>
                    <strong className="text-[#18243a]">[선택] 할인·새 상품 소식을 이메일로 받습니다.</strong>
                    <br />
                    동의하지 않아도 구매·다운로드에는 영향이 없습니다.
                  </span>
                </label>
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-[18px] border border-[#e6eaf0] bg-white p-5">
              <h2 className="text-[15px] font-black text-[#18243a]">결제 금액</h2>
              <dl className="mt-4 grid gap-1.5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-[#697386]">주문금액</dt>
                  <dd className="font-semibold text-[#18243a]">{formatKrw(total)}</dd>
                </div>
                <div className="flex justify-between text-[12px]">
                  <dt className="text-[#8290a8]">부가세</dt>
                  <dd className="text-[#8290a8]">포함 {formatKrw(vat)}</dd>
                </div>
                <div className="flex justify-between text-[12px]">
                  <dt className="text-[#8290a8]">배송비</dt>
                  <dd className="text-[#8290a8]">무료 · 디지털 즉시 다운로드</dd>
                </div>
                <div className="mt-1 flex justify-between border-t border-[#eef1f5] pt-2">
                  <dt className="text-[14px] font-bold text-[#18243a]">총 결제금액</dt>
                  <dd className="text-right">
                    {listPriceTotal > total ? (
                      <span className="block text-[11px] font-semibold text-[#9aa6b8] line-through">
                        {formatKrw(listPriceTotal)}
                      </span>
                    ) : null}
                    <span className="text-[20px] font-black text-[#18243a]">{formatKrw(total)}</span>
                  </dd>
                </div>
              </dl>

              {lines.length === 1 && lines[0].product.discountLabel ? (
                <p className="mt-2 rounded-lg bg-[#fff1e6] px-3 py-2 text-[11px] font-black text-[#c2410c]">
                  {lines[0].product.discountLabel}
                </p>
              ) : null}

              {error ? (
                <p className="mt-3 rounded-lg bg-[#fef2f2] px-3 py-2 text-[12px] leading-5 text-[#b91c1c]" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                className="mt-4 w-full rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={!canSubmit}
                type="submit"
              >
                {submitState === "submitting" ? "주문 생성 중…" : "결제하기"}
              </button>
              <p className="mt-2 text-center text-[11px] leading-4 text-[#8290a8]">
                다음 단계에서 카드·간편결제로 결제합니다. 카드 정보는 비자이토에 저장되지 않습니다.
              </p>
              <p className="mt-2 text-center text-[11px] leading-4 text-[#8290a8]">
                문의: {storeMeta.supportEmail}
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
