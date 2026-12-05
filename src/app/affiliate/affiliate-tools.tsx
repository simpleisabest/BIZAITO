"use client";

import { useMemo, useState } from "react";

import {
  affiliatePolicy,
  affiliateProducts,
  buildAffiliateLink,
  calculateEarnings,
  findAffiliateProduct,
  formatKrw,
  formatRate,
} from "@/config/affiliate";

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

const defaultSlug = affiliateProducts[0]?.slug ?? "cloudtem";

function useCopyState() {
  const [copied, setCopied] = useState<string | null>(null);
  async function copy(label: string, text: string) {
    const ok = await copyToClipboard(text);
    setCopied(ok ? label : null);
    if (ok) window.setTimeout(() => setCopied(null), 2200);
  }
  return { copied, copy };
}

export function AffiliateSimulator() {
  const [slug, setSlug] = useState(defaultSlug);
  const [price, setPrice] = useState(30000);
  const [ratePercent, setRatePercent] = useState(Math.round(affiliatePolicy.defaultAffiliateRate * 100));
  const [quantity, setQuantity] = useState(1);
  const [code, setCode] = useState("PARTNER01");
  const { copied, copy } = useCopyState();

  const product = findAffiliateProduct(slug) ?? affiliateProducts[0];
  const earnings = useMemo(() => calculateEarnings(price, ratePercent / 100, quantity), [price, ratePercent, quantity]);
  const link = buildAffiliateLink(slug, code);

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5">
        <p className="text-xs font-bold tracking-[0.14em] text-primary">SIMULATOR</p>
        <h3 className="mt-1 text-lg font-bold text-foreground">수익 시뮬레이터</h3>
        <p className="mt-1 text-xs leading-5 text-text-muted">
          플랫폼 수수료 {formatRate(affiliatePolicy.platformFeeRate)}(PG 포함)를 먼저 차감한 뒤, 남은 금액을
          판매자와 제휴 마케터가 나눕니다.
        </p>

        <div className="mt-4 grid gap-3">
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-foreground">상품</span>
            <select
              className="border border-border-strong bg-surface px-3 text-sm text-foreground"
              onChange={(event) => setSlug(event.target.value)}
              value={slug}
            >
              {affiliateProducts.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name} · 예시 {formatRate(item.exampleRate)}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold text-foreground">판매가 (원)</span>
              <input
                className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                min={1000}
                onChange={(event) => setPrice(Math.max(0, Number(event.target.value)))}
                step={1000}
                type="number"
                value={price}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold text-foreground">판매 건수</span>
              <input
                className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                min={1}
                onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))}
                type="number"
                value={quantity}
              />
            </label>
          </div>

          <label className="grid gap-1.5">
            <span className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
              <span>제휴 수수료율 (판매자가 상품별로 설정)</span>
              <span className="text-primary">{ratePercent}%</span>
            </span>
            <input
              className="w-full accent-[#123a8c]"
              max={Math.round(affiliatePolicy.affiliateRateMax * 100)}
              min={Math.round(affiliatePolicy.affiliateRateMin * 100)}
              onChange={(event) => setRatePercent(Number(event.target.value))}
              step={1}
              type="range"
              value={ratePercent}
            />
            <span className="flex justify-between text-[11px] text-text-muted">
              <span>{formatRate(affiliatePolicy.affiliateRateMin)}</span>
              <span>{formatRate(affiliatePolicy.affiliateRateMax)}</span>
            </span>
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-foreground">내 파트너 코드</span>
            <input
              className="border border-border-strong bg-surface px-3 text-sm uppercase text-foreground"
              maxLength={12}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              value={code}
            />
          </label>
        </div>
      </div>

      <div className="min-w-0 rounded-[var(--radius-card)] border border-primary/20 bg-primary-soft/60 p-5">
        <p className="text-xs font-bold tracking-[0.14em] text-primary">RESULT</p>
        <h3 className="mt-1 text-lg font-bold text-foreground">{product?.name} 예상 정산</h3>

        <dl className="mt-4 grid gap-2 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-text-secondary">구매자 결제액</dt>
            <dd className="font-bold text-foreground">{formatKrw(earnings.gross)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-text-secondary">
              플랫폼 수수료 {formatRate(affiliatePolicy.platformFeeRate)}{" "}
              <span className="text-[11px] text-text-muted">PG 포함</span>
            </dt>
            <dd className="font-bold text-error">-{formatKrw(earnings.platformFee)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-primary/15 pt-2">
            <dt className="text-text-secondary">분배 재원</dt>
            <dd className="font-bold text-foreground">{formatKrw(earnings.distributable)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-text-secondary">제휴 수수료 ({ratePercent}%)</dt>
            <dd className="font-bold text-foreground">{formatKrw(earnings.affiliateGross)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-text-secondary">
              원천징수 {formatRate(affiliatePolicy.withholdingTaxRate)}{" "}
              <span className="text-[11px] text-text-muted">개인 파트너</span>
            </dt>
            <dd className="font-bold text-error">-{formatKrw(earnings.withholding)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 rounded-xl bg-white px-3 py-2">
            <dt className="font-bold text-foreground">제휴 마케터 실수령</dt>
            <dd className="text-lg font-black text-primary">{formatKrw(earnings.affiliateNet)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 rounded-xl bg-white px-3 py-2">
            <dt className="font-bold text-foreground">판매자 정산액</dt>
            <dd className="text-lg font-black text-foreground">{formatKrw(earnings.sellerNet)}</dd>
          </div>
        </dl>

        <div className="mt-4 rounded-xl border border-border bg-surface p-3">
          <p className="text-[11px] font-bold text-text-muted">내 제휴 링크</p>
          <p className="mt-1 break-all text-xs font-semibold text-foreground">{link}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              className="interactive-button inline-flex min-h-9 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-3 text-[11px] font-semibold text-foreground hover:bg-surface-subtle"
              onClick={() => copy("제휴 링크", link)}
              type="button"
            >
              {copied === "제휴 링크" ? "복사됨 ✓" : "링크 복사"}
            </button>
            <a
              className="interactive-button inline-flex min-h-9 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-3 text-[11px] font-bold text-white hover:bg-primary-hover"
              href={`/market?product=${slug}&ref=${code.trim().toUpperCase()}`}
            >
              내 링크로 열어보기
            </a>
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-5 text-text-muted">
          환불 대기 {affiliatePolicy.refundHoldDaysMin}~{affiliatePolicy.refundHoldDaysMax}일 후 에스크로에서
          정산합니다. 제휴 수수료율은 판매자가 정하는 값이며, 위 상품별 요율은 계산 예시입니다.
        </p>
      </div>
    </div>
  );
}

export function AffiliatePromoKit() {
  const [slug, setSlug] = useState(defaultSlug);
  const [code, setCode] = useState("PARTNER01");
  const { copied, copy } = useCopyState();
  const product = findAffiliateProduct(slug) ?? affiliateProducts[0];
  const link = buildAffiliateLink(slug, code);

  const posts = useMemo(() => {
    if (!product) return [];
    return [
      {
        id: "post-1",
        label: "문제 → 해결형",
        body: `${product.tagline}\n\n반복 업무 때문에 하루가 다 가는 분께 맞는 도구입니다.\n상품 정보와 실제 이용 화면을 먼저 확인해 보세요.\n\n${link}\n\n※ 이 게시물은 제휴(추천) 링크를 포함하며, 링크를 통한 구매 시 수수료를 받을 수 있습니다.`,
      },
      {
        id: "post-2",
        label: "경험 → 추천형",
        body: `${product.name}, 직접 써보고 남는 기능만 정리했습니다.\n\n· ${product.category}\n· ${product.tagline}\n\n필요한 분만 보시라고 링크 남깁니다.\n${link}\n\n※ 제휴 링크 고지: 구매 시 소정의 수수료가 지급될 수 있습니다.`,
      },
      {
        id: "post-3",
        label: "짧은 후킹형",
        body: `“${product.tagline}”\n\n이 한 줄이 필요한 분은 아래에서 확인하세요.\n${link}\n\n※ 제휴(추천) 링크 포함`,
      },
    ];
  }, [product, link]);

  const shortsCuts = useMemo(() => {
    if (!product) return [];
    return [
      {
        no: 1,
        time: "0~3초",
        scene: `${product.name} 화면 클로즈업`,
        narration: `${product.tagline}`,
        caption: product.category,
      },
      {
        no: 2,
        time: "3~12초",
        scene: "실제 사용 화면 3컷 (전 → 중 → 후)",
        narration: "반복 업무를 어디까지 줄일 수 있는지 화면으로 보여줍니다.",
        caption: "직접 확인해 보세요",
      },
      {
        no: 3,
        time: "12~20초",
        scene: "프로필 링크 안내 화면",
        narration: "자세한 내용은 프로필 링크에서 확인하세요.",
        caption: `${link}`,
      },
    ];
  }, [product, link]);

  const hashtags = useMemo(() => {
    if (!product) return "";
    return ["AI", "자동화", "1인사업", "부업", product.category.replace(/[·\s]/g, ""), product.name.replace(/\s/g, "")]
      .map((tag) => `#${tag}`)
      .join(" ");
  }, [product]);

  const allText = useMemo(() => {
    return [
      ...posts.map((post) => `[${post.label}]\n${post.body}`),
      "",
      "[릴스·쇼츠 컷 구성]",
      ...shortsCuts.map((cut) => `CUT ${cut.no} (${cut.time}) ${cut.scene}\n내레이션: ${cut.narration}\n자막: ${cut.caption}`),
      "",
      `[해시태그] ${hashtags}`,
    ].join("\n");
  }, [posts, shortsCuts, hashtags]);

  return (
    <div className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-secondary">PROMO KIT</p>
          <h3 className="mt-1 text-lg font-bold text-foreground">홍보 키트 — SNS 카피 · 영상 소스</h3>
          <p className="mt-1 text-xs leading-5 text-text-muted">
            상품과 파트너 코드를 고르면 게시 문구 3종과 20초 영상 컷 구성을 만듭니다. 게시할 때는
            제휴 고지 문구를 함께 남겨 주세요.
          </p>
        </div>
        <button
          className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
          onClick={() => copy("홍보 키트 전체", allText)}
          type="button"
        >
          {copied === "홍보 키트 전체" ? "복사됨 ✓" : "전체 복사"}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold text-foreground">상품</span>
          <select
            className="border border-border-strong bg-surface px-3 text-sm text-foreground"
            onChange={(event) => setSlug(event.target.value)}
            value={slug}
          >
            {affiliateProducts.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold text-foreground">파트너 코드</span>
          <input
            className="border border-border-strong bg-surface px-3 text-sm uppercase text-foreground"
            maxLength={12}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            value={code}
          />
        </label>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {posts.map((post) => (
          <article className="flex min-w-0 flex-col rounded-xl border border-border bg-surface-subtle p-3" key={post.id}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-secondary">{post.label}</p>
              <button
                className="text-[11px] font-semibold text-text-secondary underline-offset-2 hover:underline"
                onClick={() => copy(post.label, post.body)}
                type="button"
              >
                {copied === post.label ? "복사됨 ✓" : "복사"}
              </button>
            </div>
            <p className="mt-2 flex-1 whitespace-pre-wrap break-words text-xs leading-6 text-text-secondary">
              {post.body}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold text-text-muted">릴스·쇼츠 20초 컷 구성</p>
          <button
            className="text-[11px] font-semibold text-text-secondary underline-offset-2 hover:underline"
            onClick={() =>
              copy(
                "영상 소스",
                shortsCuts
                  .map((cut) => `CUT ${cut.no} (${cut.time}) ${cut.scene}\n내레이션: ${cut.narration}\n자막: ${cut.caption}`)
                  .join("\n\n"),
              )
            }
            type="button"
          >
            {copied === "영상 소스" ? "복사됨 ✓" : "복사"}
          </button>
        </div>
        <ol className="mt-2 grid gap-2 sm:grid-cols-3">
          {shortsCuts.map((cut) => (
            <li className="rounded-lg bg-white p-2.5 text-[11px] leading-5 text-text-secondary" key={cut.no}>
              <p className="font-bold text-foreground">
                CUT {cut.no} · {cut.time}
              </p>
              <p className="mt-1 text-text-muted">{cut.scene}</p>
              <p className="mt-1 font-semibold text-foreground">“{cut.narration}”</p>
              <p className="mt-1 break-all text-[10px] text-text-muted">자막: {cut.caption}</p>
            </li>
          ))}
        </ol>
        <p className="mt-2 break-all text-[11px] text-text-muted">{hashtags}</p>
      </div>
    </div>
  );
}
