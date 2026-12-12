"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { formatKrw, storeMeta, vatBreakdown } from "@/config/store";

export type StoreCatalogItem = {
  sku: string;
  slug: string;
  title: string;
  shortTitle: string;
  priceKrw: number;
  badge: string;
};

export type CartLine = { sku: string; quantity: number };

type PurchaseContextValue = {
  cart: CartLine[];
  cartCount: number;
  /** localStorage 복원이 끝났는지. 복원 전에 장바구니를 바꾸면 덮어써진다. */
  ready: boolean;
  openSheet: (slug?: string) => void;
  closeSheet: () => void;
  addToCart: (slug: string) => void;
  /** 그 상품 1건만 담은 상태로 바꿉니다(결제 링크·바로 결제 진입). */
  replaceCart: (slug: string) => void;
  setCartQuantity: (sku: string, quantity: number) => void;
  removeFromCart: (sku: string) => void;
};

const PurchaseContext = createContext<PurchaseContextValue | null>(null);
const CART_KEY = "bizaito.store.cart.v1";

export function useStorePurchase() {
  const value = useContext(PurchaseContext);
  if (!value) throw new Error("useStorePurchase must be used inside StorePurchaseProvider");
  return value;
}

function clampQuantity(quantity: number) {
  return Math.min(storeMeta.maxQuantityPerItem, Math.max(1, Math.round(quantity)));
}

export function StorePurchaseProvider({
  catalog,
  children,
}: {
  catalog: StoreCatalogItem[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<CartLine[]>([]);
  const [toast, setToast] = useState("");

  const bySku = useMemo(() => new Map(catalog.map((item) => [item.sku, item])), [catalog]);

  const persist = useCallback((lines: CartLine[]) => {
    setCart(lines);
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      // 저장소를 쓸 수 없는 브라우저에서는 이번 세션만 유지한다.
    }
  }, []);

  useEffect(() => {
    let next: CartLine[] = [];
    try {
      const raw = window.localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          next = parsed.flatMap((line) => {
            if (!line || typeof line !== "object") return [];
            const candidate = line as { sku?: unknown; quantity?: unknown };
            if (typeof candidate.sku !== "string" || !bySku.has(candidate.sku)) return [];
            const quantity = typeof candidate.quantity === "number" ? clampQuantity(candidate.quantity) : 1;
            return [{ sku: candidate.sku, quantity }];
          });
        }
      }
    } catch {
      next = [];
    }
    // 마운트 시 1회: localStorage는 서버 렌더 시점에 읽을 수 없어 하이드레이션 후 복원한다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCart(next);
    setReady(true);
  }, [bySku]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const openSheet = useCallback(
    (slug?: string) => {
      const product = slug ? catalog.find((item) => item.slug === slug) : undefined;
      setDraft((current) => {
        const base = cart.length > 0 ? cart : current.filter((line) => bySku.has(line.sku));
        if (!product) return base;
        if (base.some((line) => line.sku === product.sku)) return base;
        return [...base, { sku: product.sku, quantity: 1 }];
      });
      setSheetOpen(true);
    },
    [cart, catalog, bySku],
  );

  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [sheetOpen]);

  const value = useMemo<PurchaseContextValue>(
    () => ({
      cart,
      cartCount: cart.reduce((count, line) => count + line.quantity, 0),
      ready,
      openSheet,
      closeSheet,
      addToCart: (slug: string) => {
        const product = catalog.find((item) => item.slug === slug);
        if (!product) return;
        const next = cart.some((line) => line.sku === product.sku)
          ? cart.map((line) =>
              line.sku === product.sku
                ? { ...line, quantity: clampQuantity(line.quantity + 1) }
                : line,
            )
          : [...cart, { sku: product.sku, quantity: 1 }];
        persist(next);
        setToast("장바구니에 담았습니다.");
      },
      replaceCart: (slug: string) => {
        const product = catalog.find((item) => item.slug === slug);
        if (!product) return;
        persist([{ sku: product.sku, quantity: 1 }]);
      },
      setCartQuantity: (sku: string, quantity: number) => {
        persist(
          cart.map((line) => (line.sku === sku ? { ...line, quantity: clampQuantity(quantity) } : line)),
        );
      },
      removeFromCart: (sku: string) => {
        persist(cart.filter((line) => line.sku !== sku));
      },
    }),
    [cart, catalog, closeSheet, openSheet, persist, ready],
  );

  const total = draft.reduce((sum, line) => sum + (bySku.get(line.sku)?.priceKrw ?? 0) * line.quantity, 0);
  const vat = vatBreakdown(total).vat;

  function addLine(sku: string) {
    setDraft((current) => {
      if (current.some((line) => line.sku === sku)) return current;
      return [...current, { sku, quantity: 1 }];
    });
  }

  function setQuantity(sku: string, quantity: number) {
    setDraft((current) =>
      current.map((line) => (line.sku === sku ? { ...line, quantity: clampQuantity(quantity) } : line)),
    );
  }

  function removeLine(sku: string) {
    setDraft((current) => current.filter((line) => line.sku !== sku));
  }

  function saveToCart() {
    persist(draft);
    setToast("장바구니에 담았습니다.");
    setSheetOpen(false);
  }

  function buyNow() {
    persist(draft);
    setSheetOpen(false);
    router.push("/store/checkout");
  }

  return (
    <PurchaseContext.Provider value={value}>
      {children}

      {sheetOpen ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center">
          <button
            aria-label="옵션 선택 닫기"
            className="store-sheet-backdrop absolute inset-0 cursor-default bg-black/55"
            onClick={closeSheet}
            type="button"
          />
          <div
            aria-labelledby="store-sheet-title"
            aria-modal="true"
            className="store-sheet-enter relative flex max-h-[92dvh] w-full max-w-[520px] flex-col rounded-t-[22px] bg-white shadow-2xl sm:max-h-[86dvh] sm:rounded-[22px]"
            role="dialog"
          >
            <div className="flex items-center justify-between border-b border-[#eef1f5] px-5 pb-3 pt-2 sm:pt-4">
              <div>
                <span className="mx-auto mb-2 block h-1 w-10 rounded-full bg-[#e6eaf0] sm:hidden" aria-hidden="true" />
                <h2 className="text-[17px] font-black tracking-tight text-[#18243a]" id="store-sheet-title">
                  옵션 선택
                </h2>
              </div>
              <button
                aria-label="닫기"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#697386] hover:bg-[#f1f5f9]"
                onClick={closeSheet}
                type="button"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ✕
                </span>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <label className="block text-[12px] font-bold text-[#697386]" htmlFor="store-option-select">
                상품 선택
              </label>
              <div className="relative mt-2">
                <select
                  className="w-full appearance-none rounded-xl border border-[#e6eaf0] bg-white px-4 py-3 pr-10 text-[14px] font-semibold text-[#18243a] focus:border-[#FF6F0F] focus:outline-none focus:ring-2 focus:ring-[#FF6F0F]/25"
                  id="store-option-select"
                  onChange={(event) => {
                    if (event.target.value) addLine(event.target.value);
                    event.target.value = "";
                  }}
                  value=""
                >
                  <option value="">{draft.length > 0 ? "다른 옵션 추가…" : "옵션을 선택하세요"}</option>
                  {catalog.map((item) => (
                    <option key={item.sku} value={item.sku}>
                      {item.shortTitle} — {formatKrw(item.priceKrw)}
                    </option>
                  ))}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8290a8]">
                  ▾
                </span>
              </div>

              <div className="mt-4 grid gap-2">
                {draft.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#d5dce7] px-4 py-8 text-center text-[13px] text-[#8290a8]">
                    위에서 상품을 선택하면 여기에 담깁니다.
                  </p>
                ) : (
                  draft.map((line) => {
                    const product = bySku.get(line.sku);
                    if (!product) return null;
                    return (
                      <div
                        className="rounded-xl border border-[#e6eaf0] bg-[#fbfcfe] p-3"
                        key={line.sku}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-[#18243a]">{product.title}</p>
                            <p className="mt-0.5 text-[11px] text-[#8290a8]">{product.sku}</p>
                            <p className="mt-1 text-[15px] font-black text-[#18243a]">
                              {formatKrw(product.priceKrw * line.quantity)}
                            </p>
                          </div>
                          <button
                            aria-label={`${product.shortTitle} 삭제`}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#e6eaf0] bg-white text-[12px] text-[#8290a8] hover:text-[#dc2626]"
                            onClick={() => removeLine(line.sku)}
                            type="button"
                          >
                            <span aria-hidden="true">✕</span>
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-end gap-2">
                          <span className="mr-1 text-[12px] text-[#8290a8]">수량</span>
                          <div className="inline-flex items-center rounded-lg border border-[#e6eaf0] bg-white">
                            <button
                              aria-label="수량 줄이기"
                              className="flex h-8 w-8 items-center justify-center text-[16px] text-[#697386] disabled:opacity-30"
                              disabled={line.quantity <= 1}
                              onClick={() => setQuantity(line.sku, line.quantity - 1)}
                              type="button"
                            >
                              −
                            </button>
                            <span className="min-w-8 text-center text-[13px] font-bold text-[#18243a]">{line.quantity}</span>
                            <button
                              aria-label="수량 늘리기"
                              className="flex h-8 w-8 items-center justify-center text-[16px] text-[#697386] disabled:opacity-30"
                              disabled={line.quantity >= storeMeta.maxQuantityPerItem}
                              onClick={() => setQuantity(line.sku, line.quantity + 1)}
                              type="button"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="border-t border-[#eef1f5] bg-white px-5 pb-5 pt-3">
              <dl className="grid gap-1 text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-[#697386]">주문금액</dt>
                  <dd className="font-semibold text-[#18243a]">{formatKrw(total)}</dd>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <dt className="text-[#8290a8]">부가세</dt>
                  <dd className="text-[#8290a8]">포함 {formatKrw(vat)}</dd>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <dt className="text-[#8290a8]">배송비</dt>
                  <dd className="text-[#8290a8]">무료 · 디지털 즉시 다운로드</dd>
                </div>
                <div className="mt-1 flex items-center justify-between border-t border-[#eef1f5] pt-2">
                  <dt className="text-[14px] font-bold text-[#18243a]">결제금액</dt>
                  <dd className="text-[18px] font-black text-[#18243a]">{formatKrw(total)}</dd>
                </div>
              </dl>

              <div className="mt-3 flex gap-2">
                <button
                  className="flex-1 rounded-xl border border-[#d5dce7] bg-white py-3 text-[14px] font-bold text-[#18243a] hover:bg-[#f7f9fc] disabled:opacity-40"
                  disabled={draft.length === 0}
                  onClick={saveToCart}
                  type="button"
                >
                  장바구니 담기
                </button>
                <button
                  className="flex-[1.35] rounded-xl bg-[#FF6F0F] py-3 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95 disabled:opacity-40"
                  disabled={draft.length === 0}
                  onClick={buyNow}
                  type="button"
                >
                  구매하기
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] leading-4 text-[#8290a8]">
                비회원 구매 · 다운로드 전 전액 환불 ·{" "}
                <button
                  className="underline underline-offset-2 hover:text-[#FF6F0F]"
                  onClick={() => {
                    setSheetOpen(false);
                    router.push("/store/refund");
                  }}
                  type="button"
                >
                  환불 규정 보기
                </button>
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div
          className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-[#18243a] px-4 py-2 text-[13px] font-semibold text-white shadow-lg"
          role="status"
        >
          {toast}
        </div>
      ) : null}
    </PurchaseContext.Provider>
  );
}

export function StoreCartLink({ className = "" }: { className?: string }) {
  const { cartCount } = useStorePurchase();
  return (
    <Link
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#e6eaf0] bg-white px-3 py-2 text-[13px] font-bold text-[#18243a] hover:border-[#FF6F0F] ${className}`}
      href="/store/cart"
    >
      <span aria-hidden="true">🛒</span>
      장바구니
      {cartCount > 0 ? (
        <span className="rounded-full bg-[#FF6F0F] px-1.5 py-0.5 text-[11px] font-black text-white">{cartCount}</span>
      ) : null}
    </Link>
  );
}

export function StoreBuyButton({
  slug,
  children = "구매하기",
  className = "",
}: {
  slug: string;
  children?: ReactNode;
  className?: string;
}) {
  const { openSheet } = useStorePurchase();
  return (
    <button
      className={`interactive-button inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6F0F] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.24)] hover:brightness-95 ${className}`}
      onClick={() => openSheet(slug)}
      type="button"
    >
      {children}
    </button>
  );
}

export function StoreAddToCartButton({
  slug,
  className = "",
  children = "장바구니 담기",
}: {
  slug: string;
  className?: string;
  children?: ReactNode;
}) {
  const { addToCart } = useStorePurchase();
  return (
    <button
      className={`interactive-button inline-flex items-center justify-center gap-2 rounded-xl border border-[#d5dce7] bg-white font-bold text-[#18243a] hover:bg-[#f7f9fc] ${className}`}
      onClick={() => addToCart(slug)}
      type="button"
    >
      {children}
    </button>
  );
}

export function StoreBuyBar({ slug, priceKrw }: { slug: string; priceKrw?: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2e8f0] bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur sm:hidden">
      <div className="flex items-center gap-2">
        {typeof priceKrw === "number" ? (
          <div className="min-w-0 shrink-0 pl-1 pr-1">
            <p className="text-[10px] font-bold text-[#94a3b8]">판매가</p>
            <p className="text-[15px] font-black leading-5 text-[#0F172A]">{priceKrw.toLocaleString("ko-KR")}원</p>
          </div>
        ) : null}
        <Link
          className="flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#cbd5e1] bg-white px-3 text-[12.5px] font-bold text-[#0F172A] touch-manipulation"
          href="/store/cart"
        >
          장바구니
        </Link>
        <Link
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF6F0F] px-4 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.3)] touch-manipulation"
          href={`/store/checkout?product=${encodeURIComponent(slug)}`}
        >
          구매하기
        </Link>
      </div>
    </div>
  );
}
