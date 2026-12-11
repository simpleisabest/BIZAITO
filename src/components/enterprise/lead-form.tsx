"use client";

import { useState } from "react";

import {
  enterpriseContact,
  enterpriseIndustries,
  enterprisePlans,
  enterpriseScaleOptions,
  enterpriseTrackOptions,
  enterpriseWon,
  neighborhoodPlans,
} from "@/config/enterprise";

/**
 * B2B 영업 풀패키지 맞춤 견적 신청.
 *
 * - 접수는 `/api/leads`로 보낸다(같은 D1 표, `source = enterprise`).
 * - 받는 항목: 성명·회사명·연락처·이메일·업종·규모·관심 트랙·요청 내용. IP는 저장하지 않는다.
 * - 개인정보 동의는 필수, 광고성 정보는 선택.
 * - 접수 실패 시 성공한 척하지 않고, 문자·카톡·메일로 보낼 수 있는 순수 텍스트를 함께 보여 준다.
 */

type Status = "idle" | "submitting" | "done";

async function copyPlainText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 권한이 없거나 http 환경이면 임시 입력창으로 복사한다(마크다운 기호 없는 순수 텍스트).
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

function CopyButton({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
      onClick={async () => {
        if (!(await copyPlainText(text))) return;
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }}
      type="button"
    >
      {copied ? "복사됨" : label}
    </button>
  );
}

export function EnterpriseLeadForm() {
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState<string>(enterpriseIndustries[0]);
  const [scale, setScale] = useState<string>(enterpriseScaleOptions[0]);
  const [track, setTrack] = useState<string>(enterpriseTrackOptions[0]);
  const [memo, setMemo] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");

  const requestText = [
    "[비자이토 기업 상담 신청]",
    `회사·상점 ${companyName || "(미입력)"}`,
    `성명 ${name || "(미입력)"}`,
    `연락처 ${phone || "(미입력)"}`,
    `업종 ${industry}`,
    `규모 ${scale}`,
    `관심 ${track}`,
    memo ? `요청 ${memo}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    if (!name.trim()) return setError("성명을 입력해 주세요.");
    if (!companyName.trim()) return setError("회사·상점명을 입력해 주세요.");
    if (phone.replace(/[^0-9]/g, "").length < 9) return setError("연락처를 확인해 주세요. 예: 010-0000-0000");
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      return setError("이메일 주소를 확인해 주세요.");
    }
    if (!privacy) return setError("개인정보 수집·이용에 동의해 주세요.");

    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          // 이메일은 문의 답변용이라 비워도 접수한다(대표님 연락처·문자를 우선).
          email: email.trim() || "enterprise-no-email@bizaito.com",
          phone: phone.trim(),
          industry: enterpriseIndustries.includes(industry as never) ? industry : "B2B 문의",
          memo: [
            `[기업 B2B] 회사 ${companyName.trim()}`,
            `업종 ${industry}`,
            `규모 ${scale}`,
            `관심 ${track}`,
            memo.trim() ? `요청 ${memo.trim()}` : "",
          ]
            .filter(Boolean)
            .join(" · ")
            .slice(0, 380),
          inquiryType: "B2B AI 영업 풀패키지 상담",
          source: "enterprise",
          locale: "ko",
          privacyConsent: true,
          marketingConsent: marketing,
          referrer: typeof window !== "undefined" ? document.referrer || undefined : undefined,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        lead?: { id: string };
      } | null;
      if (!response.ok || !payload?.ok || !payload.lead) {
        setError(payload?.message ?? "신청을 저장하지 못했습니다. 아래 문자·카톡으로 보내 주시면 바로 접수합니다.");
        setStatus("idle");
        return;
      }
      setReceipt(payload.lead.id.slice(0, 8).toUpperCase());
      setStatus("done");
    } catch {
      setError("네트워크가 끊겼습니다. 아래 문자·카톡으로 보내 주시면 바로 접수합니다.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="overflow-hidden rounded-3xl border border-[#dbe4f7] bg-white shadow-[0_20px_50px_rgba(15,27,62,0.10)]">
        <div className="bg-[linear-gradient(135deg,#0f2a6b_0%,#315dff_55%,#7a42e8_100%)] px-5 py-7 text-center text-white sm:px-8">
          <p aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-white/15 text-2xl">
            ✓
          </p>
          <h3 className="mt-3 text-2xl font-black tracking-tight">상담 신청이 접수되었습니다</h3>
          <p className="mt-2 text-[14px] leading-6 text-white/85">
            {companyName} 담당자님, 1영업일 안에 {phone} 로 연락드립니다.
          </p>
          <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold tracking-[0.06em]">
            접수번호 {receipt}
          </p>
        </div>

        <div className="grid gap-4 p-5 sm:p-7">
          <ol className="grid gap-2 rounded-2xl bg-[#f8faff] p-4 text-[13.5px] leading-6 text-[#3f4a5a]">
            <li>1. 담당자가 전화·문자로 범위를 확인합니다.</li>
            <li>2. 업종·지점 수에 맞춘 견적서를 보내 드립니다.</li>
            <li>3. 일정과 금액이 확정된 뒤에만 계약합니다.</li>
          </ol>

          <div className="rounded-2xl border border-[#ffe0c2] bg-[#fff7ef] p-4">
            <p className="text-[12px] font-black tracking-[0.08em] text-[#b64b00]">지금 바로 보내고 싶으시면</p>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#5b4a3a]">
              아래 내용을 복사해 문자나 카카오톡으로 보내 주세요. 접수번호를 함께 보내면 더 빠릅니다.
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-[#f3ddc6] bg-white p-3 text-[13px] font-medium leading-6 text-[#3f4a5a]">
              {`${requestText}\n접수번호 ${receipt}`}
            </pre>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <CopyButton label="신청 내용 복사" text={`${requestText}\n접수번호 ${receipt}`} />
              <a
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#FEE500] px-4 text-[13.5px] font-black text-[#3c1e1e]"
                href={enterpriseContact.kakao}
                rel="noopener noreferrer"
                target="_blank"
              >
                카카오톡 채널 열기
              </a>
            </div>
          </div>

          <div className="grid gap-1.5 text-[13.5px] leading-6 text-[#4b5563]">
            <p>
              전화·문자{" "}
              <a className="font-black text-[#123a8c] underline underline-offset-4" href={`sms:${enterpriseContact.phone}`}>
                {enterpriseContact.phone}
              </a>
            </p>
            <p>
              메일{" "}
              <a className="font-black text-[#123a8c] underline underline-offset-4" href={`mailto:${enterpriseContact.emailKo}`}>
                {enterpriseContact.emailKo}
              </a>
            </p>
          </div>

          <button
            className="justify-self-start rounded-xl border border-[#d5dce7] bg-white px-4 py-2.5 text-[13px] font-bold text-[#4b5563] hover:bg-[#f7f9fc]"
            onClick={() => {
              setStatus("idle");
              setReceipt("");
            }}
            type="button"
          >
            내용 고쳐서 다시 신청하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="grid gap-4 rounded-3xl border border-[#e3e8f2] bg-white p-5 shadow-[0_14px_40px_rgba(15,27,62,0.06)] sm:p-6"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">
            회사·상점명 <span className="text-[#db2777]">*</span>
          </span>
          <input
            autoComplete="organization"
            className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            onChange={(event) => setCompanyName(event.target.value)}
            placeholder="예: 강남 미소치과 / ○○프랜차이즈"
            value={companyName}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">
            성명 <span className="text-[#db2777]">*</span>
          </span>
          <input
            autoComplete="name"
            className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            onChange={(event) => setName(event.target.value)}
            placeholder="홍길동"
            value={name}
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">
            연락처 <span className="text-[#db2777]">*</span>
          </span>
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
          <span className="text-[13px] font-bold text-[#18243a]">이메일 (선택)</span>
          <input
            autoComplete="email"
            className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            inputMode="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="견적서를 받으실 메일"
            type="email"
            value={email}
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">업종</span>
          <select
            className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            onChange={(event) => setIndustry(event.target.value)}
            value={industry}
          >
            {enterpriseIndustries.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-bold text-[#18243a]">지점·사업장 수</span>
          <select
            className="rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[16px] font-semibold text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
            onChange={(event) => setScale(event.target.value)}
            value={scale}
          >
            {enterpriseScaleOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="grid gap-2 rounded-2xl bg-[#f8faff] p-4">
        <legend className="px-1 text-[13px] font-bold text-[#18243a]">관심 트랙</legend>
        {enterpriseTrackOptions.map((option) => (
          <label
            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-[13.5px] leading-5 transition ${
              track === option ? "border-[#315dff] bg-white shadow-sm" : "border-[#e3e8f2] bg-white/60"
            }`}
            key={option}
          >
            <input
              checked={track === option}
              className="mt-0.5 size-4 shrink-0 accent-[#315dff]"
              name="enterprise-track"
              onChange={() => setTrack(option)}
              type="radio"
              value={option}
            />
            <span className="font-semibold text-[#3f4a5a]">{option}</span>
          </label>
        ))}
      </fieldset>

      <label className="grid gap-1.5">
        <span className="text-[13px] font-bold text-[#18243a]">하고 싶은 말 (선택)</span>
        <textarea
          className="min-h-[86px] rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18243a] outline-none focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20"
          onChange={(event) => setMemo(event.target.value)}
          placeholder="지금 쓰는 홈페이지 주소, 지점 이름, 원하는 시작 시기 등 편하게 적어 주세요."
          value={memo}
        />
      </label>

      <div className="grid gap-2 rounded-2xl bg-[#f8faff] p-4">
        <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
          <input
            checked={privacy}
            className="mt-0.5 size-4 shrink-0 accent-[#315dff]"
            onChange={(event) => {
              setPrivacy(event.target.checked);
              if (event.target.checked) setError("");
            }}
            type="checkbox"
          />
          <span>
            <strong className="font-bold text-[#18243a]">[필수]</strong> 개인정보 수집·이용에 동의합니다. (항목:
            성명·회사명·연락처·이메일·업종·규모 / 목적: 상담과 견적 안내 / 보유: 목적 달성 후 3년)
          </span>
        </label>
        <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
          <input
            checked={marketing}
            className="mt-0.5 size-4 shrink-0 accent-[#315dff]"
            onChange={(event) => setMarketing(event.target.checked)}
            type="checkbox"
          />
          <span>
            <strong className="font-bold text-[#18243a]">[선택]</strong> 광고성 정보(신규 소식·사례)를 문자·메일로
            받겠습니다. 동의하지 않아도 상담 신청은 그대로 접수됩니다.
          </span>
        </label>
      </div>

      {error ? (
        <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-semibold leading-5 text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <button
        className="flex min-h-[64px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#0f2a6b_0%,#315dff_55%,#7a42e8_100%)] px-6 py-4 text-[17.5px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.32)] transition hover:brightness-105 disabled:opacity-60"
        disabled={status === "submitting"}
        type="submit"
      >
        {status === "submitting" ? "접수 중…" : "맞춤 견적 신청하기"}
        <span aria-hidden="true">→</span>
      </button>
      <p className="text-center text-[12px] leading-5 text-[#8290a8]">
        신청은 무료입니다. 상담·견적만으로 결제되지 않습니다.
      </p>

      <div className="rounded-2xl border border-[#e3e8f2] bg-[#fbfcff] p-4">
        <p className="text-[12px] font-black tracking-[0.06em] text-[#123a8c]">본사 보고용 요약</p>
        <p className="mt-1 text-[12.5px] leading-5 text-[#6b7891]">
          아래 문장을 복사해 결재·공유용으로 쓰세요. 마크다운 기호 없이 그대로 붙습니다.
        </p>
        <p className="mt-2 whitespace-pre-wrap rounded-xl border border-[#e3e8f2] bg-white px-3 py-2.5 text-[12.5px] font-medium leading-5 text-[#3f4a5a]">
          {`비자이토 기업 영업 패키지 검토 요청\n· 구축 ${enterpriseWon(enterprisePlans[1].buildKrw)} + 월 ${enterpriseWon(enterprisePlans[1].monthlyKrw)} (VAT 포함)\n· 본사 1 + 지점 ${enterprisePlans[1].branches.replace("본사 1 + 지점 ", "")} · 자동 블로그·30개 언어·숏폼·상담 DB\n· 동네 사장님 월 구독은 월 ${enterpriseWon(neighborhoodPlans[0].monthlyKrw)}부터\n· 상담: ${enterpriseContact.phone}`}
        </p>
        <div className="mt-2">
          <CopyButton
            label="요약 복사"
            text={`비자이토 기업 영업 패키지 검토 요청\n· 구축 ${enterpriseWon(enterprisePlans[1].buildKrw)} + 월 ${enterpriseWon(enterprisePlans[1].monthlyKrw)} (VAT 포함)\n· 본사 1 + 지점 ${enterprisePlans[1].branches.replace("본사 1 + 지점 ", "")} · 자동 블로그·30개 언어·숏폼·상담 DB\n· 동네 사장님 월 구독은 월 ${enterpriseWon(neighborhoodPlans[0].monthlyKrw)}부터\n· 상담: ${enterpriseContact.phone}`}
          />
        </div>
      </div>
    </form>
  );
}
