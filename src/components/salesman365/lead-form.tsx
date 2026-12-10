"use client";

import { useEffect, useRef, useState } from "react";

import {
  salesman365Industries,
  salesman365Payment,
  salesman365Won,
} from "@/config/salesman365";

import { ShareQrTrigger } from "@/components/share/qr-panel";

import { useSalesman365Funnel } from "./funnel-state";

type Status = "idle" | "submitting" | "done";

type SubmittedLead = {
  id: string;
  name: string;
  email: string;
};

async function copyPlainText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 권한이 없거나 http 환경이면 임시 입력창으로 복사한다(마크다운 기호 없이 순수 텍스트).
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    return true;
  } catch {
    return false;
  }
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e3e8f2] bg-white px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-[11.5px] font-bold tracking-[0.08em] text-[#8290a8]">{label}</p>
        <p className="mt-0.5 break-words text-[15px] font-black leading-6 text-[#18243a]">{value}</p>
      </div>
      <button
        className="shrink-0 rounded-xl border border-[#d5dce7] bg-[#f7f9fc] px-4 py-2.5 text-[13px] font-bold text-[#123a8c] hover:bg-[#eef3ff]"
        onClick={async () => {
          const ok = await copyPlainText(value);
          if (!ok) return;
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }}
        type="button"
      >
        {copied ? "복사됨" : "복사"}
      </button>
    </div>
  );
}

export function Salesman365LeadForm() {
  const { build, blog, shorts, buildPriceKrw, monthlyPriceKrw, firstPaymentKrw, summaryText } =
    useSalesman365Funnel();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [industry, setIndustry] = useState<string>(salesman365Industries[0]);
  const [memo, setMemo] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [locale, setLocale] = useState("ko");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [lead, setLead] = useState<SubmittedLead | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const language = (navigator.languages?.[0] ?? navigator.language ?? "ko").toLowerCase();
    // 「ko-KR」처럼 지역이 붙어도 저장은 언어 코드만 남긴다(30개 언어 확장 대비).
    setLocale(language.split("-")[0]);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    if (!name.trim()) {
      setError("이름을 입력해 주세요.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      setError("가이드를 받으실 이메일 주소를 확인해 주세요.");
      return;
    }
    if (!privacy) {
      setError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }

    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/salesman365/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          industry,
          buildPlan: build.label,
          blogPlan: `${blog.label} (월 ${blog.postsPerMonth}편)`,
          shortsPlan: shorts.priceKrw === 0 ? "숏폼 없음" : `${shorts.label} (월 ${shorts.clipsPerMonth}편)`,
          estimateBuildKrw: buildPriceKrw,
          estimateMonthlyKrw: monthlyPriceKrw,
          locale,
          marketingConsent: marketing,
          privacyConsent: privacy,
          referrer: document.referrer || undefined,
          memo: memo.trim() || undefined,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        lead?: SubmittedLead;
      } | null;
      if (!response.ok || !payload?.ok || !payload.lead) {
        setError(payload?.message ?? "신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        setStatus("idle");
        return;
      }
      setLead(payload.lead);
      setStatus("done");
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setError("네트워크가 끊겼습니다. 잠시 후 다시 시도해 주세요.");
      setStatus("idle");
    }
  }

  if (status === "done" && lead) {
    return (
      <div className="overflow-hidden rounded-3xl border border-[#dbe4f7] bg-white shadow-[0_20px_50px_rgba(15,27,62,0.10)]">
        <div className="bg-[linear-gradient(135deg,#123a8c_0%,#7a42e8_60%,#db2777_100%)] px-5 py-7 text-center text-white sm:px-8">
          <p aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-white/15 text-2xl">
            ✓
          </p>
          <h3 className="mt-3 text-2xl font-black tracking-tight">신청이 접수되었습니다</h3>
          <p className="mt-2 text-[13.5px] leading-6 text-white/85">
            {lead.name}님, 남겨 주신 <strong className="font-bold text-white">{lead.email}</strong> 로
            무료 가이드와 견적을 보내 드립니다.
          </p>
          <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold tracking-[0.06em]">
            접수번호 {lead.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        <div className="grid gap-4 p-5 sm:p-7">
          <div className="rounded-2xl border border-[#ffe0c2] bg-[linear-gradient(140deg,#fff7ef_0%,#fff1e6_100%)] p-4">
            <p className="text-[12px] font-black tracking-[0.08em] text-[#b64b00]">입금 안내</p>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#5b4a3a]">
              상담으로 일정이 확정된 뒤 아래 계좌로 입금해 주세요. 입금 확인 후 바로 구축에 들어갑니다.
            </p>
            <div className="mt-3 grid gap-2">
              <CopyRow
                label="입금 계좌"
                value={`${salesman365Payment.bank} ${salesman365Payment.accountNumber}`}
              />
              <CopyRow label="예금주" value={salesman365Payment.accountHolder} />
              <CopyRow label="첫 달 예상 금액 (VAT 포함)" value={salesman365Won(firstPaymentKrw)} />
            </div>
            <p className="mt-2.5 text-[12px] leading-5 text-[#8a5a2b]">
              카드 결제는 결제대행사 심사가 끝난 뒤 열립니다. 그전까지는 무통장 입금으로만 진행합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3e8f2] bg-[#f8faff] p-4">
            <p className="text-[12px] font-black tracking-[0.08em] text-[#123a8c]">문자·카톡으로 바로 문의</p>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#4b5563]">
              <a className="font-black text-[#123a8c] underline underline-offset-4" href={`sms:${salesman365Payment.phone}`}>
                {salesman365Payment.phone}
              </a>
              {" "}로 문자 주시거나, 카카오톡 채널 ‘비자이토’에 남겨 주세요. 접수번호를 함께 보내 주시면
              더 빠릅니다.
            </p>
            <p className="mt-2 text-[13.5px] leading-6 text-[#4b5563]">
              이메일 문의:{" "}
              <a className="font-black text-[#123a8c] underline underline-offset-4" href={`mailto:${salesman365Payment.emailKo}`}>
                {salesman365Payment.emailKo}
              </a>
              {" "}(한국어) ·{" "}
              <a className="font-black text-[#123a8c] underline underline-offset-4" href={`mailto:${salesman365Payment.emailEn}`}>
                {salesman365Payment.emailEn}
              </a>
              {" "}(외국어)
            </p>
            <a
              className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] px-4 py-2.5 text-[13.5px] font-black text-[#3c1e1e]"
              href="https://pf.kakao.com/_TxhpeX"
              rel="noopener noreferrer"
              target="_blank"
            >
              카카오톡 채널 열기
            </a>
          </div>

          <ShareQrTrigger className="flex min-h-[56px] w-full items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-5 py-3 text-[15px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]" label="QR 코드로 열어 두기" />
          <button
            className="justify-self-start rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13px] font-bold text-[#4b5563] hover:bg-[#f7f9fc]"
            onClick={() => {
              setStatus("idle");
              setLead(null);
            }}
            type="button"
          >
            다른 구성으로 한 번 더 신청하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] lg:items-start">
      <form
        className="grid gap-4 rounded-3xl border border-[#e3e8f2] bg-white p-5 shadow-[0_14px_40px_rgba(15,27,62,0.06)] sm:p-6"
        onSubmit={handleSubmit}
        ref={formRef}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">
              이름 <span className="text-[#db2777]">*</span>
            </span>
            <input
              autoComplete="name"
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              onChange={(event) => setName(event.target.value)}
              placeholder="홍길동"
              value={name}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">
              이메일 <span className="text-[#db2777]">*</span>
            </span>
            <input
              autoComplete="email"
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              inputMode="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="gmail 주소"
              type="email"
              value={email}
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">연락처 (선택)</span>
            <input
              autoComplete="tel"
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              inputMode="tel"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="010-0000-0000"
              value={phone}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-bold text-[#18243a]">관심 업종</span>
            <select
              className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
              onChange={(event) => setIndustry(event.target.value)}
              value={industry}
            >
              {salesman365Industries.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">하고 싶은 말 (선택)</span>
          <textarea
            className="min-h-[86px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            onChange={(event) => setMemo(event.target.value)}
            placeholder="현재 사이트 주소, 업종, 원하는 시기 등 편하게 적어 주세요."
            value={memo}
          />
        </label>

        <div className="grid gap-2 rounded-2xl bg-[#f8faff] p-4">
          <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
            <input
              checked={privacy}
              className="mt-0.5 size-4.5 shrink-0 accent-[#315dff]"
              onChange={(event) => setPrivacy(event.target.checked)}
              type="checkbox"
            />
            <span>
              <strong className="font-bold text-[#18243a]">[필수]</strong> 개인정보 수집·이용에 동의합니다.
              (항목: 이름·이메일·연락처·관심 업종 / 목적: 가이드 발송과 상담 / 보유: 목적 달성 후 3년)
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
            <input
              checked={marketing}
              className="mt-0.5 size-4.5 shrink-0 accent-[#315dff]"
              onChange={(event) => setMarketing(event.target.checked)}
              type="checkbox"
            />
            <span>
              <strong className="font-bold text-[#18243a]">[선택]</strong> 광고성 정보(신규 소식·이벤트)를
              문자·이메일로 받겠습니다. 동의하지 않아도 신청은 그대로 접수됩니다.
            </span>
          </label>
        </div>

        {error ? (
          <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-semibold leading-5 text-[#b91c1c]">
            {error}
          </p>
        ) : null}

        <button
          className="flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17.5px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.32)] transition hover:brightness-105 disabled:opacity-60"
          disabled={status === "submitting"}
          type="submit"
        >
          {status === "submitting" ? "신청 접수 중…" : "무료 가이드·견적 받기"}
          <span aria-hidden="true">→</span>
        </button>
        <p className="text-center text-[12px] leading-5 text-[#8290a8]">
          신청은 무료입니다. 결제 버튼은 상담과 일정 확정 뒤에 안내드립니다.
        </p>
      </form>

      <aside className="grid gap-3">
        <div className="rounded-3xl border border-[#dbe4f7] bg-[linear-gradient(150deg,#eef3ff_0%,#f6f0ff_60%,#fff2f8_100%)] p-5">
          <p className="text-[11.5px] font-black tracking-[0.16em] text-[#123a8c]">신청 구성</p>
          <p className="mt-2 text-[15px] font-black leading-6 text-[#18243a]">{summaryText}</p>
          <dl className="mt-3 grid gap-1.5 text-[13px] text-[#4b5563]">
            <div className="flex justify-between gap-2">
              <dt>초기 구축비</dt>
              <dd className="font-bold text-[#18243a]">{salesman365Won(buildPriceKrw)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>월 구독료</dt>
              <dd className="font-bold text-[#18243a]">{salesman365Won(monthlyPriceKrw)}</dd>
            </div>
          </dl>
          <p className="mt-3 rounded-xl bg-white/70 px-3 py-2 text-[12px] leading-5 text-[#5b6779]">
            위 계산기에서 구성을 바꾸면 이 금액도 함께 바뀝니다. 상담에서 조정할 수 있습니다.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e3e8f2] bg-white p-5">
          <p className="text-[13px] font-black text-[#18243a]">이렇게 진행됩니다</p>
          <ol className="mt-3 grid gap-2 text-[13px] leading-5 text-[#4b5563]">
            <li>1. 신청서 접수 → 무료 가이드·견적 메일</li>
            <li>2. 20~30분 통화 또는 문자로 범위 확인</li>
            <li>3. 계약·입금 후 Gmail 기반 구축</li>
            <li>4. 자동 발행 시작, 매달 리포트</li>
          </ol>
          <p className="mt-3 text-[12px] leading-5 text-[#8290a8]">
            문의 메일:{" "}
            <a className="font-bold text-[#123a8c] underline underline-offset-2" href={`mailto:${salesman365Payment.emailKo}`}>
              {salesman365Payment.emailKo}
            </a>
            {" "}(한국어) /{" "}
            <a className="font-bold text-[#123a8c] underline underline-offset-2" href={`mailto:${salesman365Payment.emailEn}`}>
              {salesman365Payment.emailEn}
            </a>
            {" "}(외국어)
          </p>
        </div>
      </aside>
    </div>
  );
}
