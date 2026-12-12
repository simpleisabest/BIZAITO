"use client";

import { useState } from "react";

import { formatRate } from "@/config/affiliate";
import { partnerRateFor } from "@/config/partner";
import { readPartnerRef, savePartnerRef } from "@/lib/store/partner-ref";

/** 무료 상품 다운로드 — 로그인 확인은 서버가 한다. */
export function SellerDownloadButton({ slug, fileName }: { slug: string; fileName?: string | null }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [started, setStarted] = useState(false);

  async function download() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/seller/download?slug=${encodeURIComponent(slug)}`);
      const payload = (await response.json()) as { ok?: boolean; url?: string; message?: string };
      if (response.status === 401) {
        setNeedLogin(true);
        setError(payload.message ?? "로그인 후 다운로드할 수 있습니다.");
        return;
      }
      if (!response.ok || !payload.ok || !payload.url) {
        setError(payload.message ?? "다운로드를 시작하지 못했습니다.");
        return;
      }
      // 다운로드 후에도 이 화면(땡큐 화면)이 남아 마케터 전환 버튼을 볼 수 있게 한다.
      const anchor = document.createElement("a");
      anchor.href = payload.url;
      anchor.rel = "noopener noreferrer";
      anchor.target = "_blank";
      if (fileName) anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setStarted(true);
    } catch {
      setError("다운로드를 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        className="interactive-button w-full rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white shadow-[0_8px_20px_rgba(255,111,15,0.26)] hover:brightness-95 disabled:opacity-50"
        disabled={loading}
        onClick={download}
        type="button"
      >
        {loading ? "다운로드 준비 중…" : started ? "다시 받기" : "로그인 후 무료 다운로드"}
      </button>
      {started ? (
        <p className="mt-2 rounded-lg bg-[#eaf8ee] px-3 py-2 text-center text-[11.5px] font-bold text-[#15803d]">
          새 창에서 다운로드가 시작되었습니다. 창이 안 열리면 다시 눌러 주세요.
        </p>
      ) : (
        <p className="mt-2 text-center text-[11px] leading-4 text-[#8290a8]">
          {fileName ? `${fileName} · ` : ""}비자이토 회원만 받을 수 있어요. 외부 링크로 나가지 않습니다.
        </p>
      )}
      {needLogin ? (
        <a
          className="mt-2 block rounded-xl border border-[#d5dce7] bg-white py-2.5 text-center text-[12.5px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
          href={`/login?next=${encodeURIComponent(`/store/${slug}`)}`}
        >
          로그인 화면으로 이동
        </a>
      ) : null}
      {error && !needLogin ? (
        <p className="mt-2 rounded-lg bg-[#fef2f2] px-3 py-2 text-[11.5px] leading-5 text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function affiliateCode() {
  try {
    const saved = window.localStorage.getItem("bizaito:affiliate-code");
    if (saved && /^[A-Z0-9]{4,12}$/.test(saved)) return saved;
    const code = `MK${Math.random().toString(36).slice(2, 8).toUpperCase()}`.slice(0, 12);
    window.localStorage.setItem("bizaito:affiliate-code", code);
    return code;
  } catch {
    return "MARKETER";
  }
}

/** 추천 링크 복사 — 요율이 0%보다 큰 상품에서만 보여준다. */
export function AffiliateCopyButton({
  slug,
  rate,
  tone = "light",
}: {
  slug: string;
  rate: number;
  tone?: "light" | "dark";
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    // 파트너 포털에서 정한 코드가 있으면 그 코드를 쓰고, 없으면 브라우저 임시 코드를 만든다.
    const code = readPartnerRef() || affiliateCode();
    savePartnerRef(code);
    const link = `https://www.bizaito.com/store/${slug}?ref=${code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const displayRate = partnerRateFor(slug, rate) ?? rate;
  if (displayRate <= 0) return null;

  return (
    <div
      className={`rounded-xl border p-4 ${
        tone === "dark" ? "border-white/20 bg-white/5 text-white" : "border-[#dcd4ff] bg-[#f7f4ff] text-[#3b1d80]"
      }`}
    >
      <p className="text-[13px] font-black">이 상품 추천 링크 복사하고 {formatRate(displayRate)} 보상 받기</p>
      <p className={`mt-1 text-[11.5px] leading-5 ${tone === "dark" ? "text-white/70" : "text-[#5b4b8a]"}`}>
        내 링크로 판매되면 보상이 지급됩니다. 정식 파트너 코드는 파트너 포털에서 만들 수 있고, 링크는 내 브라우저에만 저장됩니다.
      </p>
      <button
        className={`mt-2.5 w-full rounded-lg py-2.5 text-[12.5px] font-black ${
          tone === "dark" ? "bg-white text-[#18243a]" : "bg-[#5b21b6] text-white"
        }`}
        onClick={copy}
        type="button"
      >
        {copied ? "복사 완료 — 붙여넣기만 하세요" : "추천 링크 복사하기"}
      </button>
    </div>
  );
}

/** 검증된 구매자만 후기를 쓸 수 있다(서버가 구매·다운로드 이력을 확인). */
export function SellerReviewForm({ slug }: { slug: string }) {
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setError(null);
    try {
      const response = await fetch("/api/seller/reviews", {
        body: JSON.stringify({ body, buyerEmail: email, buyerName: name, orderNo, rating, slug }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "후기를 등록하지 못했습니다.");
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("네트워크 오류로 후기를 등록하지 못했습니다.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p className="rounded-xl bg-[#eaf8ee] px-4 py-3 text-[12.5px] font-bold text-[#15803d]">
        후기가 등록되었습니다. 실제 구매·다운로드 이력이 확인된 후기로 표시됩니다.
      </p>
    );
  }

  return (
    <form className="mt-4 grid gap-2.5 rounded-xl border border-[#e6eaf0] bg-[#fbfcfe] p-4" onSubmit={submit}>
      <div className="flex items-center gap-1">
        <span className="mr-1 text-[11.5px] font-bold text-[#3f4a5a]">별점</span>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            aria-label={`${value}점`}
            aria-pressed={rating === value}
            className={`text-[20px] leading-none ${rating >= value ? "text-[#f59e0b]" : "text-[#d5dce7]"}`}
            key={value}
            onClick={() => setRating(value)}
            type="button"
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        aria-label="후기 내용"
        className="min-h-[80px] rounded-lg border border-[#d5dce7] bg-white px-3 py-2 text-[13px] leading-6 text-[#18243a] outline-none focus:border-[#FF6F0F]"
        maxLength={1000}
        onChange={(event) => setBody(event.target.value)}
        placeholder="실제로 써 본 느낌을 남겨 주세요."
        required
        value={body}
      />
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          aria-label="이름"
          className="min-h-10 rounded-lg border border-[#d5dce7] bg-white px-3 text-[12.5px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
          onChange={(event) => setName(event.target.value)}
          placeholder="이름"
          required
          value={name}
        />
        <input
          aria-label="구매·다운로드 이메일"
          className="min-h-10 rounded-lg border border-[#d5dce7] bg-white px-3 text-[12.5px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="구매·다운로드 이메일"
          required
          type="email"
          value={email}
        />
        <input
          aria-label="주문번호(선택)"
          className="min-h-10 rounded-lg border border-[#d5dce7] bg-white px-3 text-[12.5px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
          onChange={(event) => setOrderNo(event.target.value.toUpperCase())}
          placeholder="주문번호(선택)"
          value={orderNo}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10.5px] leading-4 text-[#8290a8]">구매·다운로드 이력이 확인되어야 등록됩니다. 한 상품에 한 번만 쓸 수 있어요.</p>
        <button
          className="shrink-0 rounded-lg bg-[#18243a] px-4 py-2 text-[12px] font-black text-white disabled:opacity-50"
          disabled={state === "sending"}
          type="submit"
        >
          {state === "sending" ? "등록 중…" : "후기 등록"}
        </button>
      </div>
      {error ? (
        <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-[11.5px] leading-5 text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}

/** 외부 이탈·금칙어 신고. 3건이 쌓이면 이 상품만 자동 숨김. */
export function SellerReportButton({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    try {
      const response = await fetch("/api/seller/reports", {
        body: JSON.stringify({ reason, slug }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };
      setMessage(payload.message ?? (payload.ok ? "신고가 접수되었습니다." : "신고하지 못했습니다."));
      if (payload.ok) setReason("");
    } catch {
      setMessage("신고하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button className="text-[11px] font-semibold text-[#8290a8] underline underline-offset-2" onClick={() => setOpen(true)} type="button">
        이 상품 신고하기
      </button>
    );
  }

  return (
    <form className="mt-2 grid gap-2 rounded-xl border border-[#f0e2d6] bg-[#fffaf5] p-3" onSubmit={submit}>
      <p className="text-[11.5px] font-bold text-[#8a5a2b]">신고 사유를 적어 주세요. 같은 사람의 중복 신고는 1건으로 셉니다.</p>
      <input
        aria-label="신고 사유"
        className="min-h-10 rounded-lg border border-[#e6d5c4] bg-white px-3 text-[12.5px]"
        maxLength={200}
        onChange={(event) => setReason(event.target.value)}
        placeholder="예: 카톡 오픈채팅으로 직거래를 유도합니다"
        required
        value={reason}
      />
      <div className="flex gap-2">
        <button
          className="rounded-lg bg-[#8a5a2b] px-3.5 py-2 text-[11.5px] font-black text-white disabled:opacity-50"
          disabled={sending}
          type="submit"
        >
          {sending ? "접수 중…" : "신고 접수"}
        </button>
        <button className="rounded-lg border border-[#e6d5c4] bg-white px-3 py-2 text-[11.5px] font-bold text-[#8a5a2b]" onClick={() => setOpen(false)} type="button">
          닫기
        </button>
      </div>
      {message ? <p className="text-[11px] leading-4 text-[#8a5a2b]">{message}</p> : null}
    </form>
  );
}
