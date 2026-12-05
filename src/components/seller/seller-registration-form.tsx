"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { affiliatePolicy, affiliateRateOptions, formatRate } from "@/config/affiliate";
import {
  FREE_PRODUCT_LIMIT_PER_SELLER,
  SELLER_MIN_PAID_PRICE_KRW,
  sellerCategories,
  settlementRows,
  type SellerCategoryId,
} from "@/lib/seller/domain";

type UploadSlot = "file" | "logo" | "thumbnail" | "detail";

type UploadedAsset = { path: string; fileName: string; kind: "file" | "image" };

type SubmitState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "done"; slug: string; title: string; status: "live" | "hidden"; hiddenReason: string | null; warnings: string[] }
  | { phase: "error"; message: string };

const pricePresets = [0, 9_900, 19_900, 39_000, 99_000] as const;

function won(value: number) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export function SellerRegistrationForm() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<SellerCategoryId>("saas");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [serviceUrl, setServiceUrl] = useState("");
  const [priceKrw, setPriceKrw] = useState(9_900);
  const [priceInput, setPriceInput] = useState("9900");
  const [affiliateRate, setAffiliateRate] = useState(0.2);
  const [sellerName, setSellerName] = useState("");
  const [sellerEmail, setSellerEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<UploadedAsset | null>(null);
  const [logo, setLogo] = useState<UploadedAsset | null>(null);
  const [thumbnail, setThumbnail] = useState<UploadedAsset | null>(null);
  const [detailImage, setDetailImage] = useState<UploadedAsset | null>(null);
  const [uploading, setUploading] = useState<UploadSlot | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [state, setState] = useState<SubmitState>({ phase: "idle" });
  const [showPreview, setShowPreview] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const settlement = useMemo(() => settlementRows(priceKrw, affiliateRate), [priceKrw, affiliateRate]);
  const isFree = priceKrw === 0;
  const hasAsset = Boolean(file || serviceUrl.trim());

  function updatePrice(raw: string) {
    setPriceInput(raw.replace(/[^0-9]/g, "").slice(0, 9));
    const parsed = Number(raw.replace(/[^0-9]/g, ""));
    setPriceKrw(Number.isFinite(parsed) ? parsed : 0);
  }

  async function upload(slot: UploadSlot, selected: File | null) {
    if (!selected) return;
    setUploadError(null);
    setUploading(slot);
    try {
      const form = new FormData();
      form.set("kind", slot);
      form.set("file", selected);
      const response = await fetch("/api/seller/uploads", { body: form, method: "POST" });
      const payload = (await response.json()) as { ok?: boolean; path?: string; url?: string; fileName?: string; message?: string };
      if (!response.ok || !payload.ok || !(payload.path ?? payload.url)) {
        setUploadError(payload.message ?? "업로드에 실패했습니다.");
        return;
      }
      const asset: UploadedAsset = {
        fileName: payload.fileName ?? selected.name,
        kind: slot === "file" ? "file" : "image",
        path: (payload.path ?? payload.url) as string,
      };
      if (slot === "file") setFile(asset);
      if (slot === "logo") setLogo(asset);
      if (slot === "thumbnail") setThumbnail(asset);
      if (slot === "detail") setDetailImage(asset);
    } catch {
      setUploadError("업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setUploading(null);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ phase: "submitting" });
    try {
      const response = await fetch("/api/seller/products", {
        body: JSON.stringify({
          affiliateRate,
          category,
          description,
          detailImages: detailImage ? [detailImage.path] : [],
          fileName: file?.fileName,
          fileUrl: file?.path,
          logoUrl: logo?.path,
          priceKrw,
          sellerEmail,
          sellerName,
          serviceUrl: serviceUrl.trim(),
          tagline,
          thumbnailUrl: thumbnail?.path,
          title,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        product?: { slug: string; title: string; status: "live" | "hidden"; hiddenReason: string | null };
        warnings?: string[];
      };
      if (!response.ok || !payload.ok || !payload.product) {
        setState({ phase: "error", message: payload.message ?? "등록하지 못했습니다. 입력값을 확인해 주세요." });
        return;
      }
      setState({
        hiddenReason: payload.product.hiddenReason,
        phase: "done",
        slug: payload.product.slug,
        status: payload.product.status,
        title: payload.product.title,
        warnings: payload.warnings ?? [],
      });
      document.getElementById("seller-form-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setState({ phase: "error", message: "네트워크 오류로 등록하지 못했습니다. 잠시 후 다시 시도해 주세요." });
    }
  }

  function resetForm() {
    setState({ phase: "idle" });
    setFile(null);
    setLogo(null);
    setThumbnail(null);
    setDetailImage(null);
    setTitle("");
    setTagline("");
    setDescription("");
    setServiceUrl("");
    setPriceKrw(9_900);
    setPriceInput("9900");
    setAffiliateRate(0.2);
    setConsent(false);
  }

  if (state.phase === "done") {
    return (
      <div className="rounded-[22px] border border-[#e6eaf0] bg-white p-6 sm:p-8" id="seller-form-top">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-[11px] font-black ${
            state.status === "live" ? "bg-[#eaf8ee] text-[#15803d]" : "bg-[#fff4e5] text-[#b45309]"
          }`}
        >
          {state.status === "live" ? "등록 완료 · 공개 중" : "등록 완료 · 숨김 처리"}
        </span>
        <h3 className="mt-3 text-2xl font-black tracking-tight text-[#18243a]">‘{state.title}’이(가) 등록되었습니다</h3>
        <p className="mt-2 text-[13.5px] leading-6 text-[#697386]">
          {state.status === "live"
            ? "스토어와 신상품 매거진에 바로 올라갔습니다. 아래 링크에서 확인하세요."
            : "외부 연락 수단이나 금칙어가 감지되어 이 상품만 자동 숨김 처리되었습니다. 회원 탈퇴는 아닙니다."}
        </p>
        {state.hiddenReason ? (
          <p className="mt-3 rounded-xl border border-[#ffd9bd] bg-[#fff7ef] px-4 py-3 text-[12.5px] leading-5 text-[#8a5a2b]">
            사유: {state.hiddenReason}
          </p>
        ) : null}
        {state.warnings.length > 0 ? (
          <ul className="mt-3 grid gap-1 rounded-xl bg-[#fbfcfe] px-4 py-3 text-[12px] leading-5 text-[#697386]">
            {state.warnings.map((warning) => (
              <li key={warning}>· {warning}</li>
            ))}
          </ul>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            className="interactive-button inline-flex min-h-11 items-center rounded-xl bg-[#FF6F0F] px-5 text-[13px] font-black text-white hover:brightness-95"
            href={`/store/${state.slug}`}
          >
            상품 페이지 보기
          </Link>
          <Link
            className="interactive-button inline-flex min-h-11 items-center rounded-xl border border-[#d5dce7] bg-white px-5 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
            href={`/news/${state.slug}`}
          >
            신상품 소식 보기
          </Link>
          <button
            className="interactive-button inline-flex min-h-11 items-center rounded-xl border border-[#d5dce7] bg-white px-5 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
            onClick={resetForm}
            type="button"
          >
            하나 더 등록
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="grid gap-6" id="seller-form-top" onSubmit={submit} ref={formRef}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]">
        <div className="grid min-w-0 gap-5">
          <fieldset className="rounded-[22px] border border-[#e6eaf0] bg-white p-5 sm:p-6">
            <legend className="px-1 text-[15px] font-black text-[#18243a]">1. 상품 기본 정보</legend>
            <div className="mt-4 grid gap-4">
              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">상품명 *</span>
                <input
                  className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[14px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  maxLength={80}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="예: 오토디비 마스터 전자책"
                  required
                  value={title}
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">카테고리 *</span>
                <select
                  className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3 text-[14px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  onChange={(event) => setCategory(event.target.value as SellerCategoryId)}
                  value={category}
                >
                  {sellerCategories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label} — {item.description}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">한 줄 소개 *</span>
                <input
                  className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[14px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  maxLength={120}
                  onChange={(event) => setTagline(event.target.value)}
                  placeholder="무엇을 해결하는 상품인지 한 문장으로"
                  required
                  value={tagline}
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">상세 설명 * (80자 이상)</span>
                <textarea
                  className="min-h-[180px] rounded-xl border border-[#d5dce7] bg-white px-3.5 py-3 text-[13.5px] leading-6 text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  maxLength={8000}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={"## 무엇을 받나요\n- 구성 1\n- 구성 2\n\n## 누구에게 맞나요\n..."}
                  required
                  value={description}
                />
                <span className="text-[11.5px] text-[#8290a8]">
                  마크다운 문단으로 적으면 상세페이지에 그대로 나옵니다. 카톡 오픈채팅·텔레그램·전화번호·계좌번호는 자동 숨김 사유입니다.
                </span>
              </label>
            </div>
          </fieldset>

          <fieldset className="rounded-[22px] border border-[#e6eaf0] bg-white p-5 sm:p-6">
            <legend className="px-1 text-[15px] font-black text-[#18243a]">2. 전달 방식 — 파일 또는 서비스 URL (필수)</legend>
            <p className="mt-2 text-[12px] leading-5 text-[#697386]">
              무료 상품도 실제 파일이나 작동하는 서비스 URL이 없으면 등록되지 않습니다. 홍보 링크만 올리는 빈 껍데기 등록은 차단됩니다.
            </p>
            <div className="mt-4 grid gap-4">
              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">공식 서비스 URL</span>
                <input
                  className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[14px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  onChange={(event) => setServiceUrl(event.target.value)}
                  placeholder="https://..."
                  type="url"
                  value={serviceUrl}
                />
                <span className="text-[11.5px] text-[#8290a8]">등록 시 실제로 열리는 주소인지 서버가 확인합니다. 단축 URL은 쓸 수 없습니다.</span>
              </label>

              <div className="rounded-xl border border-dashed border-[#d5dce7] bg-[#fbfcfe] p-4">
                <p className="text-[12.5px] font-bold text-[#3f4a5a]">디지털 파일 업로드 (PDF·EPUB·ZIP·문서)</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    accept=".pdf,.epub,.zip,.docx,.xlsx,.pptx,.key,.txt,.md,.csv"
                    className="block w-full max-w-xs text-[12px] text-[#697386]"
                    id="seller-file-input"
                    onChange={(event) => upload("file", event.target.files?.[0] ?? null)}
                    type="file"
                  />
                  {uploading === "file" ? <span className="text-[11.5px] text-[#c2410c]">업로드 중…</span> : null}
                </div>
                {file ? (
                  <p className="mt-2 text-[11.5px] font-bold text-[#15803d]">첨부됨 · {file.fileName}</p>
                ) : (
                  <p className="mt-2 text-[11.5px] text-[#8290a8]">최대 20MB. 업로드한 파일은 로그인한 구매자에게만 서명 링크로 전달됩니다.</p>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {(
                  [
                    { slot: "logo" as const, label: "로고 이미지", value: logo },
                    { slot: "thumbnail" as const, label: "썸네일", value: thumbnail },
                    { slot: "detail" as const, label: "상세 이미지", value: detailImage },
                  ] as const
                ).map((item) => (
                  <div className="rounded-xl border border-[#e6eaf0] bg-white p-3" key={item.slot}>
                    <p className="text-[11.5px] font-bold text-[#3f4a5a]">{item.label}</p>
                    <input
                      accept=".png,.jpg,.jpeg,.webp,.svg"
                      className="mt-2 block w-full text-[10.5px] text-[#697386]"
                      onChange={(event) => upload(item.slot, event.target.files?.[0] ?? null)}
                      type="file"
                    />
                    {uploading === item.slot ? <p className="mt-1 text-[10.5px] text-[#c2410c]">업로드 중…</p> : null}
                    {item.value ? <p className="mt-1 truncate text-[10.5px] text-[#15803d]">첨부됨</p> : null}
                  </div>
                ))}
              </div>
              {uploadError ? (
                <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-[12px] text-[#b91c1c]" role="alert">
                  {uploadError}
                </p>
              ) : null}
            </div>
          </fieldset>

          <fieldset className="rounded-[22px] border border-[#e6eaf0] bg-white p-5 sm:p-6">
            <legend className="px-1 text-[15px] font-black text-[#18243a]">3. 가격</legend>
            <div className="mt-4 grid gap-3">
              <div className="flex flex-wrap gap-1.5">
                {pricePresets.map((preset) => (
                  <button
                    className={`min-h-9 rounded-full border px-3.5 text-[12.5px] font-bold ${
                      priceKrw === preset
                        ? "border-[#18243a] bg-[#18243a] text-white"
                        : "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#FF6F0F]"
                    }`}
                    key={preset}
                    onClick={() => {
                      setPriceKrw(preset);
                      setPriceInput(String(preset));
                    }}
                    type="button"
                  >
                    {preset === 0 ? "무료 0원" : won(preset)}
                  </button>
                ))}
              </div>
              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">판매가(VAT 포함)</span>
                <div className="flex items-center gap-2">
                  <input
                    className="min-h-11 w-40 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-right text-[14px] font-bold text-[#18243a] outline-none focus:border-[#FF6F0F]"
                    inputMode="numeric"
                    onChange={(event) => updatePrice(event.target.value)}
                    value={priceInput}
                  />
                  <span className="text-[13px] font-bold text-[#697386]">원</span>
                </div>
                <span className={`text-[11.5px] ${priceKrw !== 0 && priceKrw < SELLER_MIN_PAID_PRICE_KRW ? "font-bold text-[#b91c1c]" : "text-[#8290a8]"}`}>
                  무료(0원) 또는 {SELLER_MIN_PAID_PRICE_KRW.toLocaleString("ko-KR")}원 이상. 무료 상품은 판매자당 {FREE_PRODUCT_LIMIT_PER_SELLER}개까지.
                </span>
              </label>
            </div>
          </fieldset>

          <fieldset className="rounded-[22px] border border-[#e6eaf0] bg-white p-5 sm:p-6">
            <legend className="px-1 text-[15px] font-black text-[#18243a]">4. 제휴 마케팅 요율 & 마케터 보호</legend>
            <p className="mt-2 text-[12px] leading-5 text-[#697386]">
              마케터가 내 상품을 추천하고 판매하면, 판매자 정산액에서 요율만큼 마케터에게 지급됩니다. 0%는 제휴 미사용입니다.
            </p>
            <div className="mt-4">
              <div className="flex flex-wrap gap-1.5">
                {affiliateRateOptions.map((rate) => (
                  <button
                    aria-pressed={affiliateRate === rate}
                    className={`min-h-9 rounded-full border px-3 text-[12.5px] font-bold ${
                      affiliateRate === rate
                        ? "border-[#c2410c] bg-[#fff2e8] text-[#c2410c]"
                        : "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#FF6F0F]"
                    }`}
                    key={rate}
                    onClick={() => setAffiliateRate(rate)}
                    type="button"
                  >
                    {rate === 0 ? "0% 미사용" : formatRate(rate)}
                  </button>
                ))}
              </div>
              <ul className="mt-4 grid gap-1.5 rounded-xl bg-[#f7f9fc] px-4 py-3 text-[11.5px] leading-5 text-[#5b6779]">
                <li>· 요율은 0% 또는 10%~80%까지 5% 단위로 정할 수 있습니다.</li>
                <li>· 등록 후 요율 변경은 <strong>월 1회</strong>만 가능합니다.</li>
                <li>· 변경할 때는 직전 요율 대비 <strong>±10%p</strong>를 넘을 수 없습니다(예: 30% → 최대 40%).</li>
                <li>· 제휴는 단층(1단계)만 운영하며, 마케터 지급액에는 {formatRate(affiliatePolicy.withholdingTaxRate)} 원천징수가 적용됩니다.</li>
              </ul>
            </div>
          </fieldset>

          <fieldset className="rounded-[22px] border border-[#e6eaf0] bg-white p-5 sm:p-6">
            <legend className="px-1 text-[15px] font-black text-[#18243a]">5. 판매자 정보</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">판매자 이름/상호 *</span>
                <input
                  className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[14px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  maxLength={40}
                  onChange={(event) => setSellerName(event.target.value)}
                  required
                  value={sellerName}
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-bold text-[#3f4a5a]">연락 이메일 *</span>
                <input
                  className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[14px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                  onChange={(event) => setSellerEmail(event.target.value)}
                  placeholder="seller@example.com"
                  required
                  type="email"
                  value={sellerEmail}
                />
              </label>
            </div>
            <label className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-[#5b6779]">
              <input
                checked={consent}
                className="mt-0.5 size-4 accent-[#FF6F0F]"
                onChange={(event) => setConsent(event.target.checked)}
                required
                type="checkbox"
              />
              <span>
                판매자로서 상품·가격·환불 고지를 직접 관리하고, 외부 연락처·직거래 유도 문구를 넣지 않겠습니다. 위반 시 회원 탈퇴가 아니라 해당 상품만
                숨김 처리될 수 있습니다.
              </span>
            </label>
          </fieldset>
        </div>

        <div className="grid min-w-0 gap-4 lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="settlement-title" className="rounded-[22px] border border-[#ffd9bd] bg-[#fff7ef] p-5">
            <h3 className="text-[14px] font-black text-[#18243a]" id="settlement-title">
              실시간 정산 비교표
            </h3>
            <p className="mt-1 text-[11.5px] leading-5 text-[#8a5a2b]">
              판매가·요율을 고르면 바로 계산됩니다. 모든 금액은 VAT 포함 기준입니다.
            </p>
            <table className="mt-3 w-full border-collapse text-[12px]">
              <caption className="sr-only">판매가와 제휴 요율에 따른 정산 비교</caption>
              <tbody>
                {[
                  { label: "판매가", value: settlement.priceKrw, note: "VAT 포함" },
                  { label: "입점 수수료 10%", value: -settlement.platformFee, note: "PG 포함" },
                  { label: `제휴 마케팅 ${formatRate(settlement.affiliateRate)}`, value: -settlement.affiliateGross, note: "판매자 부담" },
                ].map((row) => (
                  <tr className="border-b border-[#f3e2d3]" key={row.label}>
                    <th className="py-2 pr-2 text-left font-semibold text-[#5b6779]" scope="row">
                      {row.label}
                      <span className="ml-1 text-[10px] font-normal text-[#a38262]">{row.note}</span>
                    </th>
                    <td className={`py-2 text-right font-bold ${row.value < 0 ? "text-[#b91c1c]" : "text-[#18243a]"}`}>
                      {row.value < 0 ? "−" : ""}
                      {won(Math.abs(row.value))}
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-[#f3e2d3] bg-white/60">
                  <th className="py-2.5 pr-2 text-left font-bold text-[#18243a]" scope="row">
                    직접 판매 시 실수령
                  </th>
                  <td className="py-2.5 text-right text-[15px] font-black text-[#15803d]">{won(settlement.sellerNetDirect)}</td>
                </tr>
                <tr className="bg-white/60">
                  <th className="py-2.5 pr-2 text-left font-bold text-[#18243a]" scope="row">
                    제휴 판매 시 실수령
                  </th>
                  <td className="py-2.5 text-right text-[15px] font-black text-[#15803d]">{won(settlement.sellerNetAffiliate)}</td>
                </tr>
              </tbody>
            </table>

            <dl className="mt-3 grid gap-1.5 rounded-xl bg-white/70 px-3.5 py-3 text-[11px] leading-5 text-[#6b5a48]">
              <div className="flex justify-between gap-2">
                <dt>마케터 지급(세전)</dt>
                <dd className="font-bold">{won(settlement.affiliateGross)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>원천징수 3.3%</dt>
                <dd className="font-bold">−{won(settlement.affiliateWithholding)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>마케터 실수령</dt>
                <dd className="font-bold text-[#18243a]">{won(settlement.affiliateNet)}</dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-[#f3e2d3] pt-1.5">
                <dt>제휴로 줄어드는 내 수령액</dt>
                <dd className="font-bold">−{won(settlement.affiliateCost)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[10.5px] leading-4 text-[#a38262]">
              부가세: 판매가는 VAT 포함입니다. 정산·세무 처리는 계약 전에 문서로 다시 안내합니다. 원천징수는 개인 마케터 지급액 기준입니다.
            </p>
          </section>

          <section className="rounded-[22px] border border-[#e6eaf0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-black text-[#18243a]">등록 전 미리보기</h3>
              <button
                className="text-[11.5px] font-bold text-[#c2410c] underline underline-offset-2"
                onClick={() => setShowPreview((value) => !value)}
                type="button"
              >
                {showPreview ? "접기" : "펼치기"}
              </button>
            </div>
            {showPreview ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#e6eaf0]">
                <div className="flex h-24 items-center justify-center bg-[linear-gradient(135deg,#fb923c,#ea580c)] text-[26px] font-black text-white">
                  {title.trim().slice(0, 2) || "상품"}
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-bold text-[#c2410c]">
                    {sellerCategories.find((item) => item.id === category)?.label} · {isFree ? "무료" : won(priceKrw)}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[13px] font-black text-[#18243a]">{title || "상품명을 입력하세요"}</p>
                  <p className="mt-1 line-clamp-2 text-[11.5px] leading-5 text-[#697386]">{tagline || "한 줄 소개가 여기에 나옵니다."}</p>
                  {affiliateRate > 0 ? (
                    <p className="mt-2 inline-flex rounded-full bg-[#f0edff] px-2 py-0.5 text-[10.5px] font-bold text-[#5b21b6]">
                      추천하면 {formatRate(affiliateRate)} 수익
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[11.5px] leading-5 text-[#8290a8]">
                스토어 카드에 보일 모습을 확인한 뒤 등록하세요. 등록 즉시 공개되며 승인 대기는 없습니다.
              </p>
            )}
          </section>

          <button
            className="interactive-button min-h-12 rounded-xl bg-[#FF6F0F] px-6 text-[15px] font-black text-white shadow-[0_10px_24px_rgba(255,111,15,0.28)] hover:brightness-95 disabled:opacity-50"
            disabled={state.phase === "submitting" || !consent || !hasAsset}
            type="submit"
          >
            {state.phase === "submitting" ? "등록 중…" : "지금 바로 등록하기"}
          </button>
          {!hasAsset ? (
            <p className="text-center text-[11.5px] font-bold text-[#b45309]">
              파일 업로드 또는 서비스 URL 중 하나가 있어야 등록할 수 있습니다.
            </p>
          ) : null}
          {state.phase === "error" ? (
            <p className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[12.5px] leading-5 text-[#b91c1c]" role="alert">
              {state.message}
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
