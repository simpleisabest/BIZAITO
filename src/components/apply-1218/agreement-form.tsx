"use client";

import { useState } from "react";

import {
  CUSTOM_INDUSTRY,
  afterTrialLines,
  apply1218,
  industryOptions,
  liabilityLine,
  privacyConsentDetail,
  scopeItems,
} from "@/config/apply-1218";
import { company } from "@/config/company";

/**
 * 12/18 사전 약정·접수서 작성 폼.
 *
 * - 접수는 기존 `/api/leads`로 보낸다. `source`·`inquiryType`으로 이 화면을 구분하고,
 *   성명·연락처·이메일 외의 세부 항목은 `details`(구조화)와 `memo`(한 줄 요약)에 함께 남긴다.
 * - 개인정보 수집·이용 동의는 필수, 프로모션 수신 동의는 선택으로 분리한다.
 * - 실패하면 성공한 척하지 않고, 그대로 복사해 카톡·문자로 보낼 수 있는 순수 텍스트를 보여 준다.
 */

type Status = "idle" | "submitting" | "done";

type Receipt = { id: string; at: string };

const INPUT =
  "rounded-xl border border-[#d5dce7] bg-white px-3.5 py-3 text-[16px] font-semibold text-[#18243a] outline-none placeholder:font-medium placeholder:text-[#a3adbd] focus:border-[#315dff] focus:ring-2 focus:ring-[#315dff]/20";
const LABEL = "text-[13px] font-bold text-[#18243a]";

async function copyPlainText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 권한이 없거나 http 환경이면 임시 입력창으로 복사한다.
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

function koreanDate(date: Date): string {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function Apply1218Form() {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [industryCustom, setIndustryCustom] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [kakao, setKakao] = useState("");
  const [address, setAddress] = useState("");
  const [businessNumber, setBusinessNumber] = useState("");
  const [domain, setDomain] = useState("");
  const [license, setLicense] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [agreement, setAgreement] = useState(false);
  const [openPrivacy, setOpenPrivacy] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [copied, setCopied] = useState(false);

  const resolvedIndustry =
    industry === CUSTOM_INDUSTRY ? industryCustom.trim() : industry.trim();

  function receiptText(at: string, id?: string): string {
    const lines = [
      "[비자이토 업종별 맞춤 홈페이지 3개월 무료 체험 사전 약정·접수서]",
      id ? `접수번호: ${id}` : "",
      `작성일: ${at}`,
      "",
      "1. 신청자 및 제작 기본 정보",
      `- 성명 / 직함: ${name.trim() || "(미입력)"}${title.trim() ? ` / ${title.trim()}` : ""}`,
      `- 상호명(활동명) / 업종: ${companyName.trim() || "(미입력)"} / ${resolvedIndustry || "(미입력)"}`,
      `- 연락처(휴대폰): ${phone.trim() || "(미입력)"}`,
      `- 상담 수신 이메일 / 카카오톡 채널: ${email.trim() || "(미입력)"}${kakao.trim() ? ` / ${kakao.trim()}` : ""}`,
      `- 사업장 주소 / 사업자등록번호: ${address.trim() || "(미입력)"}${businessNumber.trim() ? ` / ${businessNumber.trim()}` : ""}`,
      `- 희망 서브도메인 아이디 또는 보유 도메인: ${domain.trim() || "(미입력)"}`,
      `- 전문직·보험설계사 등록번호 및 심의필 번호: ${license.trim() || "(미입력)"}`,
      "",
      "2. 제공 범위 및 3개월 무료 조건",
      ...scopeItems.map((item) => `- ${item.label}: ${item.value}`),
      "",
      "3. 3개월 이후 연장 및 회수 기준",
      ...afterTrialLines.map((line) => `- ${line}`),
      "",
      "4. 법적 책임 및 광고 심의 확인",
      `- ${liabilityLine}`,
      `- 신청자는 개인정보 수집·이용(${privacyConsentDetail.items.join(", ")} / ${privacyConsentDetail.retention})에 동의합니다.`,
      "",
      `동의 확인: 개인정보 수집·이용 동의함 / 프로모션 안내 ${marketing ? "동의함" : "동의하지 않음"} / 3개월 이후 회수·종료 및 법적 책임 본인 확인함`,
      "",
      `신청자 성명: ${name.trim() || "(미입력)"}   (서명)`,
      `제공사: ${apply1218.provider}`,
    ];
    return lines.filter((line) => line !== undefined).join("\n");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    if (!name.trim()) return setError("성명을 입력해 주세요.");
    if (!companyName.trim()) return setError("상호명(활동명)을 입력해 주세요.");
    if (!resolvedIndustry) return setError("업종을 선택하거나 직접 입력해 주세요.");
    if (phone.replace(/[^0-9]/g, "").length < 9) {
      return setError("연락처(휴대폰)를 확인해 주세요. 예: 010-0000-0000");
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      return setError("상담 수신 이메일 주소를 확인해 주세요.");
    }
    if (!privacy) return setError("개인정보 수집·이용에 동의해 주세요.");
    if (!agreement) {
      return setError("3개월 이후 회수·종료와 업종별 광고 심의·법적 책임 본인 확인에 동의해 주세요.");
    }

    setStatus("submitting");
    setError("");

    const submittedAt = new Date();
    const thin = (value: string, max = 24) => value.trim().slice(0, max) || "-";

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          industry: resolvedIndustry.slice(0, 40),
          inquiryType: apply1218.inquiryType,
          source: apply1218.source,
          locale: "ko",
          privacyConsent: true,
          marketingConsent: marketing,
          memo: [
            "[12/18 무료체험]",
            `상호 ${thin(companyName)}`,
            `직함 ${thin(title, 16)}`,
            `희망도메인 ${thin(domain)}`,
            `카톡 ${thin(kakao, 40)}`,
            `주소 ${thin(address, 30)}`,
            `사업자 ${thin(businessNumber, 16)}`,
            `등록·심의필 ${thin(license, 24)}`,
            `프로모션 ${marketing ? "동의" : "미동의"}`,
          ]
            .join(" · ")
            .slice(0, 380),
          details: {
            title: title.trim(),
            companyName: companyName.trim(),
            industry: resolvedIndustry,
            kakao: kakao.trim(),
            address: address.trim(),
            businessNumber: businessNumber.trim(),
            domain: domain.trim(),
            license: license.trim(),
            privacyConsent: "동의",
            marketingConsent: marketing ? "동의" : "미동의",
            agreementConsent: "확인·동의",
            submittedAt: submittedAt.toISOString(),
            page: apply1218.path,
          },
          referrer: typeof window !== "undefined" ? document.referrer || undefined : undefined,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        lead?: { id: string; createdAt?: string };
      } | null;

      if (!response.ok || !payload?.ok || !payload.lead) {
        setError(
          payload?.message ??
            "접수를 저장하지 못했습니다. 아래 내용을 복사해 카카오톡 채널이나 문자로 보내 주시면 바로 접수합니다.",
        );
        setStatus("idle");
        return;
      }

      setReceipt({ id: payload.lead.id.slice(0, 8).toUpperCase(), at: koreanDate(submittedAt) });
      setStatus("done");
    } catch {
      setError(
        "네트워크가 끊겼습니다. 아래 내용을 복사해 카카오톡 채널이나 문자로 보내 주시면 바로 접수합니다.",
      );
      setStatus("idle");
    }
  }

  if (status === "done" && receipt) {
    const text = receiptText(receipt.at, receipt.id);
    return (
      <div className="rounded-3xl border border-[#dfe6f5] bg-white p-5 shadow-[0_16px_40px_rgba(15,27,62,0.07)] sm:p-7">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e8f2ff] text-[20px] text-[#1b56d6]"
          >
            ✓
          </span>
          <div className="min-w-0">
            <h3 className="text-[20px] font-black tracking-tight text-[#101828]">
              사전 약정이 접수되었습니다
            </h3>
            <p className="mt-0.5 text-[13px] leading-5 text-[#5b6779]">
              {name.trim()} 님 · {resolvedIndustry}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid gap-2 rounded-2xl bg-[#f7f9fd] p-4 text-[13.5px] leading-6">
          {[
            { label: "접수번호", value: receipt.id },
            { label: "작성일", value: receipt.at },
            { label: "상호명(활동명)", value: companyName.trim() },
            { label: "연락처", value: phone.trim() },
            { label: "상담 수신 이메일", value: email.trim() },
            { label: "희망 도메인", value: domain.trim() || "미정 (모임에서 확정)" },
          ].map((row) => (
            <div className="flex items-start justify-between gap-3" key={row.label}>
              <dt className="shrink-0 text-[#7b879b]">{row.label}</dt>
              <dd className="min-w-0 break-all text-right font-bold text-[#18243a]">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 rounded-2xl border border-[#e3e8f2] bg-white p-4">
          <p className="text-[12.5px] font-black tracking-[0.04em] text-[#123a8c]">약정서 사본</p>
          <p className="mt-1 text-[12px] leading-5 text-[#7b879b]">
            아래 내용이 접수된 약정서입니다. 복사해서 카카오톡·문자로 보내 두시면 확인용으로 쓰실 수 있습니다.
          </p>
          <pre className="mt-2 max-h-[240px] overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-[#f8fafc] p-3 text-[12px] font-medium leading-5 text-[#3f4a5a]">
            {text}
          </pre>
          <button
            className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-xl border border-[#d5dce7] bg-white text-[14px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
            onClick={async () => {
              if (!(await copyPlainText(text))) return;
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
            type="button"
          >
            {copied ? "복사했습니다 ✓" : "약정서 사본 복사"}
          </button>
        </div>

        <div className="mt-4 grid gap-2 text-[13px] leading-6 text-[#4b5563]">
          <p>담당자가 접수 내용을 확인한 뒤 적어 주신 연락처로 연락드립니다.</p>
          <a
            className="flex min-h-[52px] items-center justify-center rounded-xl bg-[#FEE500] px-4 text-[14.5px] font-black text-[#3c1e1e]"
            href={company.kakaoChannelUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            카카오톡 채널로 바로 문의하기
          </a>
        </div>

        <button
          className="mt-3 text-[12.5px] font-bold text-[#7b879b] underline underline-offset-4"
          onClick={() => {
            setStatus("idle");
            setReceipt(null);
          }}
          type="button"
        >
          내용을 고쳐서 다시 접수하기
        </button>
      </div>
    );
  }

  return (
    <form
      className="grid gap-4 rounded-3xl border border-[#e3e8f2] bg-white p-4 shadow-[0_14px_36px_rgba(15,27,62,0.06)] sm:p-6"
      id="agreement-form"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-1">
        <h2 className="text-[19px] font-black tracking-tight text-[#101828]">사전 약정·접수서 작성</h2>
        <p className="text-[13px] leading-5 text-[#5b6779]">
          모임 전에 미리 적어 두시면 현장에서 확인만 하면 됩니다. 3분이면 충분합니다.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className={LABEL}>
            성명 <span className="text-[#db2777]">*</span>
          </span>
          <input
            autoComplete="name"
            className={INPUT}
            onChange={(event) => setName(event.target.value)}
            placeholder="홍길동"
            value={name}
          />
        </label>
        <label className="grid gap-1.5">
          <span className={LABEL}>직함</span>
          <input
            autoComplete="organization-title"
            className={INPUT}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="대표 / 원장 / 실장"
            value={title}
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className={LABEL}>
            상호명(활동명) <span className="text-[#db2777]">*</span>
          </span>
          <input
            autoComplete="organization"
            className={INPUT}
            onChange={(event) => setCompanyName(event.target.value)}
            placeholder="예: 김세무회계 / 마도남보험"
            value={companyName}
          />
        </label>
        <label className="grid gap-1.5">
          <span className={LABEL}>
            업종 <span className="text-[#db2777]">*</span>
          </span>
          <select
            className={INPUT}
            onChange={(event) => setIndustry(event.target.value)}
            value={industry}
          >
            <option value="">업종을 선택해 주세요</option>
            {industryOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {industry === CUSTOM_INDUSTRY ? (
        <label className="grid gap-1.5">
          <span className={LABEL}>업종 직접 입력</span>
          <input
            className={INPUT}
            onChange={(event) => setIndustryCustom(event.target.value)}
            placeholder="예: 반려동물 훈련소"
            value={industryCustom}
          />
        </label>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className={LABEL}>
            연락처(휴대폰) <span className="text-[#db2777]">*</span>
          </span>
          <input
            autoComplete="tel"
            className={INPUT}
            inputMode="tel"
            onChange={(event) => setPhone(event.target.value)}
            placeholder="010-0000-0000"
            value={phone}
          />
        </label>
        <label className="grid gap-1.5">
          <span className={LABEL}>
            상담 수신 이메일 <span className="text-[#db2777]">*</span>
          </span>
          <input
            autoComplete="email"
            className={INPUT}
            inputMode="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="받으실 메일 주소"
            type="email"
            value={email}
          />
        </label>
      </div>

      <label className="grid gap-1.5">
        <span className={LABEL}>카카오톡 채널(오픈채팅) 링크</span>
        <input
          className={INPUT}
          onChange={(event) => setKakao(event.target.value)}
          placeholder="https://open.kakao.com/o/… 또는 카톡 채널 주소"
          value={kakao}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className={LABEL}>사업장 주소</span>
          <input
            autoComplete="street-address"
            className={INPUT}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="예: 인천 남동구 ○○로 12, 3층"
            value={address}
          />
        </label>
        <label className="grid gap-1.5">
          <span className={LABEL}>
            사업자등록번호 <span className="font-medium text-[#8290a8]">(선택)</span>
          </span>
          <input
            className={INPUT}
            inputMode="numeric"
            onChange={(event) => setBusinessNumber(event.target.value)}
            placeholder="000-00-00000"
            value={businessNumber}
          />
        </label>
      </div>

      <label className="grid gap-1.5">
        <span className={LABEL}>희망 서브도메인 아이디 또는 보유 도메인</span>
        <input
          className={INPUT}
          onChange={(event) => setDomain(event.target.value)}
          placeholder="예: kimtax (→ kimtax.bizaito.com) 또는 보유 도메인"
          value={domain}
        />
        <span className="text-[12px] leading-5 text-[#8290a8]">
          아직 정하지 않으셨어도 됩니다. 모임에서 함께 정합니다.
        </span>
      </label>

      <label className="grid gap-1.5">
        <span className={LABEL}>
          전문직·보험설계사 등록번호 및 심의필 번호{" "}
          <span className="font-medium text-[#8290a8]">(선택)</span>
        </span>
        <input
          className={INPUT}
          onChange={(event) => setLicense(event.target.value)}
          placeholder="예: 보험설계사 제○○호 / 광고 심의필 제○○호"
          value={license}
        />
      </label>

      <div className="mt-1 grid gap-2.5 rounded-2xl bg-[#f7f9fd] p-3.5">
        <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
          <input
            checked={privacy}
            className="mt-0.5 size-[18px] shrink-0 accent-[#315dff]"
            onChange={(event) => {
              setPrivacy(event.target.checked);
              if (event.target.checked) setError("");
            }}
            type="checkbox"
          />
          <span>
            <strong className="font-bold text-[#18243a]">[필수]</strong> 개인정보 수집·이용에
            동의합니다.
            <button
              className="ml-1 font-bold text-[#123a8c] underline underline-offset-2"
              onClick={() => setOpenPrivacy((value) => !value)}
              type="button"
            >
              {openPrivacy ? "내용 접기" : "내용 보기"}
            </button>
          </span>
        </label>

        {/* 거부 권리는 접히지 않게 항상 보이게 둔다(2026-12-12 대표님 추가 지시). */}
        <p className="pl-[28px] text-[12px] leading-5 text-[#8290a8]">
          동의를 거부하실 수 있습니다. 다만 위 항목은 사전 약정 접수에 반드시 필요한 정보라 거부하시면
          신청이 불가합니다.
        </p>

        {openPrivacy ? (
          <div className="grid gap-1.5 rounded-xl border border-[#e3e8f2] bg-white p-3 text-[12.5px] leading-5 text-[#5b6779]">
            <p>
              <strong className="font-bold text-[#18243a]">수집 항목</strong>{" "}
              {privacyConsentDetail.items.join(", ")}
            </p>
            <p>
              <strong className="font-bold text-[#18243a]">이용 목적</strong>{" "}
              {privacyConsentDetail.purpose}
            </p>
            <p>
              <strong className="font-bold text-[#18243a]">보유·파기</strong>{" "}
              {privacyConsentDetail.retention}
            </p>
            <p>
              <strong className="font-bold text-[#18243a]">동의 거부 권리</strong>{" "}
              {privacyConsentDetail.refusal}
            </p>
            <p>
              자세한 내용은{" "}
              <a
                className="font-bold text-[#123a8c] underline underline-offset-2"
                href="/privacy"
                rel="noopener"
                target="_blank"
              >
                개인정보처리방침
              </a>
              에서 확인하실 수 있습니다.
            </p>
          </div>
        ) : null}

        <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
          <input
            checked={marketing}
            className="mt-0.5 size-[18px] shrink-0 accent-[#315dff]"
            onChange={(event) => setMarketing(event.target.checked)}
            type="checkbox"
          />
          <span>
            <strong className="font-bold text-[#18243a]">[선택]</strong> 앞으로 업종별 추가
            기능·프로모션 안내를 문자·카카오톡으로 받겠습니다. 동의하지 않아도 접수와 무료 체험에는
            영향이 없습니다.
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#3f4a5a]">
          <input
            checked={agreement}
            className="mt-0.5 size-[18px] shrink-0 accent-[#315dff]"
            onChange={(event) => {
              setAgreement(event.target.checked);
              if (event.target.checked) setError("");
            }}
            type="checkbox"
          />
          <span>
            <strong className="font-bold text-[#18243a]">[필수]</strong> 3개월 무료 체험 후 연장하지
            않으면 별도 위약금 없이 사이트와 서브도메인이 조건 없이 종료·회수되는 것에 동의하고,
            업종별 광고 심의필·표시 문구·상담과 계약의 최종 법적 책임이 신청자 본인에게 있음을
            확인했습니다.
          </span>
        </label>
      </div>

      {error ? (
        <div className="grid gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-3">
          <p className="text-[13px] font-semibold leading-5 text-[#b91c1c]">{error}</p>
          {error.includes("복사해") ? (
            <>
              <pre className="max-h-[220px] overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-white p-2.5 text-[11.5px] font-medium leading-5 text-[#3f4a5a]">
                {receiptText(koreanDate(new Date()))}
              </pre>
              <button
                className="flex min-h-[46px] items-center justify-center rounded-lg border border-[#f3c6c6] bg-white text-[13px] font-bold text-[#b91c1c]"
                onClick={() => void copyPlainText(receiptText(koreanDate(new Date())))}
                type="button"
              >
                접수 내용 복사
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-1 rounded-xl bg-[#f7f9fd] px-3.5 py-3 text-[12px] leading-5 text-[#5b6779]">
        <p>
          <strong className="font-bold text-[#18243a]">작성일</strong>은 접수한 날로 자동
          기록됩니다.
        </p>
        <p>
          <strong className="font-bold text-[#18243a]">신청자 성명</strong>은 위에 적어 주신
          성명을 서명으로 갈음합니다.
        </p>
        <p className="text-[#8290a8]">제공사: {apply1218.provider}</p>
      </div>

      <button
        className="flex min-h-[60px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#1b56d6] px-6 py-4 text-[17px] font-black text-white shadow-[0_10px_24px_rgba(27,86,214,0.28)] transition hover:bg-[#1748b8] disabled:opacity-60"
        disabled={status === "submitting"}
        type="submit"
      >
        {status === "submitting" ? "접수 중…" : "사전 약정 접수하기"}
      </button>
      <p className="text-center text-[12px] leading-5 text-[#8290a8]">
        접수는 무료입니다. 이 접수만으로 결제되거나 자동으로 유료 전환되지 않습니다.
      </p>
    </form>
  );
}
