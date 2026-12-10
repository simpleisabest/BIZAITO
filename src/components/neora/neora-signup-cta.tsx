"use client";

import { useState } from "react";

import {
  DEFAULT_NEORA_BLOG_PLAN_ID,
  NEORA_BLOG_PLANS,
  NEORA_SHORTS_NONE_ID,
  NEORA_SHORTS_PLANS,
  TOP_NEORA_BLOG_PLAN,
  findNeoraBlogPlan,
  findNeoraShortsPlan,
  neoraWon,
} from "@/config/neora-plans";

/**
 * 원스톱 전용몰 개설 신청 — 사업자 스튜디오 계정 등록 → 즉시 오픈 결제 → 스튜디오 로그인.
 *
 * 결제 구조 (2026-12-08 대표님 확정 · 요금제는 2026-12-10 확정)
 *   - 라이프타임 제작비 550,000원 (공급가 500,000 + VAT 50,000) — 1회 결제
 *   - 블로그 요금제가 기본 월 유지비 (VAT 포함, src/config/neora-plans.ts 한 곳에서 관리)
 *     기본 30편 33,000 · 부스터 90편 66,000 · 파워 150편 99,000 · 맥스 300편 176,000
 *     네 요금제 모두 쇼핑몰 자동 발행 + 티스토리 원고 + 네이버 원고 3종을 똑같이 제공하고, 차이는 월 편수(30·90·150·300편)뿐이다.
 *   - 숏폼 옵션: 없음 / 10편 33,000 · 20편 66,000 · 30편 99,000 · 60편 176,000원 (VAT 포함)
 *   - 연간 선납: 월 금액 × 10개월 (두 달 무료)
 *   - 니오라 추천 ID는 받지 않는다. 필요하면 나중에 스튜디오에서 입력한다.
 *
 * 화면 기준: 50대 이상 사업자 — 큰 글씨(16~18px), 큰 버튼(56px), 짧은 안내, 순백 + 민트/티얼.
 */

const KAKAO_URL = "https://pf.kakao.com/_TxhpeX";
const PHONE_DISPLAY = "010-8040-7997";
const ACCOUNT_TEXT = "토스뱅크 1002-2933-0860 예금주 유광호(비자이토)";

const REGISTER_ENDPOINT = "https://neora.bizaito.com/api/auth/register";
const STUDIO_URL = "https://neora.bizaito.com/studio";
const PROVISION_URL = "https://www.bizaito.com/store/checkout?product=neora-shop-full";
const MONTHLY_URL = "https://www.bizaito.com/store/checkout?product=neora-shop-monthly";
const YEARLY_URL = "https://www.bizaito.com/store/checkout?product=neora-shop-yearly";

const PROVISION_FEE = 550_000;
/** 카드 결제 링크(neora-shop-monthly)의 고정 금액. 이보다 큰 요금제는 차액을 입금으로 안내한다. */
const MONTHLY_CARD_FEE = 33_000;
const YEARLY_FEE = 330_000;

/**
 * 카드 결제 오픈 스위치.
 * 포트원 PG 정식 심사가 끝나면 이 값을 true로 바꾸는 것만으로 두 링크가 다시 나타난다.
 * 그전에는 고객이 [카드로 결제]를 눌러 막히지 않도록 무통장 안내를 메인으로 보여 준다.
 */
const CARD_CHECKOUT_ENABLED = false;

const blogChoices = NEORA_BLOG_PLANS.map((plan) => ({
  value: plan.id,
  label: `${plan.name} · ${neoraWon(plan.price)} · 월 ${plan.postsPerMonth}편`,
}));

const shortsChoices = [
  { value: NEORA_SHORTS_NONE_ID, label: "숏폼 없음" },
  ...NEORA_SHORTS_PLANS.map((plan) => ({
    value: plan.id,
    label: `월 ${plan.postsPerMonth}편 · ${neoraWon(plan.price)}`,
  })),
];

const ID_PATTERN = /^[a-z0-9-]{3,63}$/;

type FormState = {
  id: string;
  name: string;
  phone: string;
  email: string;
  secret: string;
  secretConfirm: string;
  blog: string;
  shorts: string;
  plan: "monthly" | "yearly";
};

const emptyForm: FormState = {
  id: "",
  name: "",
  phone: "",
  email: "",
  secret: "",
  secretConfirm: "",
  blog: DEFAULT_NEORA_BLOG_PLAN_ID,
  shorts: NEORA_SHORTS_NONE_ID,
  plan: "monthly",
};

type Result =
  | { kind: "idle" }
  | { kind: "registered"; id: string; shopUrl: string; emailVerified: boolean; notice: string }
  | { kind: "error"; message: string }
  | { kind: "blocked"; message: string };

function money(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {open ? null : <path d="m3 3 18 18" />}
    </svg>
  );
}

const bigButton =
  "inline-flex min-h-[56px] items-center justify-center rounded-full bg-[#14121A] px-6 text-[18px] font-bold text-white shadow-[0_10px_24px_rgba(17,20,24,.22)] transition hover:bg-black active:translate-y-[2px] active:shadow-[0_4px_12px_rgba(17,20,24,.24)]";
const whiteButton =
  "inline-flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-[#14121A] bg-white px-5 text-[17px] font-bold text-[#14121A] transition hover:bg-[#F8F6FF] active:translate-y-[2px]";
const kakaoButton =
  "inline-flex min-h-[56px] items-center justify-center rounded-full bg-[#FEE500] px-5 text-[17px] font-bold text-[#191919] shadow-[0_6px_0_#e0c800] transition active:translate-y-[2px]";
const field =
  "mt-2 min-h-[56px] w-full rounded-2xl border-2 border-[#E4DFF7] bg-white px-4 text-[17px] font-medium text-[#14121A] outline-none transition focus:border-[#6D4AFF] focus:ring-4 focus:ring-[#6D4AFF]/20";
const label = "block text-[16px] font-bold text-[#14121A]";

export function NeoraSignupCta() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const [accountCopied, setAccountCopied] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const blogMonthly = findNeoraBlogPlan(form.blog).price;
  const shortsMonthly = findNeoraShortsPlan(form.shorts)?.price ?? 0;
  const monthlyTotal = blogMonthly + shortsMonthly;
  const planTotal = form.plan === "monthly" ? monthlyTotal : monthlyTotal * 10;
  const firstPaymentTotal = PROVISION_FEE + planTotal;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function clientError(): string | null {
    if (!ID_PATTERN.test(form.id)) return "아이디는 3자 이상 영문 소문자·숫자로 입력해 주세요.";
    if (form.name.trim().length < 2) return "성명을 2자 이상 적어 주세요.";
    if (form.phone.replace(/[^0-9]/g, "").length < 9) return "전화번호를 정확히 적어 주세요.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) return "이메일 주소를 확인해 주세요.";
    if (form.secret.length < 4) return "비밀번호는 4자리 이상으로 정해 주세요.";
    if (form.secret !== form.secretConfirm) return "비밀번호가 서로 다릅니다. 한 번 더 확인해 주세요.";
    return null;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const invalid = clientError();
    if (invalid) {
      setResult({ kind: "error", message: invalid });
      return;
    }

    setSending(true);
    setResult({ kind: "idle" });

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15_000);

    try {
      const response = await fetch(REGISTER_ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "omit",
        body: JSON.stringify({
          id: form.id,
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          secret: form.secret,
          secretConfirm: form.secretConfirm,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; notice?: string; emailVerified?: boolean; partner?: { id?: string; shopUrl?: string } }
        | null;

      if (response.ok && payload?.ok) {
        const createdId = payload.partner?.id ?? form.id;
        setResult({
          kind: "registered",
          id: createdId,
          shopUrl: payload.partner?.shopUrl ?? `https://neora.bizaito.com/p/${createdId}`,
          emailVerified: payload.emailVerified !== false,
          notice: payload.notice ?? "가입과 쇼핑몰 오픈이 끝났습니다. 아래에서 첫 결제를 해 주세요.",
        });
        setForm((prev) => ({ ...emptyForm, blog: prev.blog, shorts: prev.shorts, plan: prev.plan }));
        return;
      }

      setResult({ kind: "error", message: payload?.error ?? "가입을 마치지 못했습니다. 잠시 뒤 다시 시도해 주세요." });
    } catch {
      setResult({
        kind: "blocked",
        message: "지금은 이 화면에서 가입 접수가 연결되지 않았습니다. 스튜디오에서 직접 가입하시거나, 전화로 알려 주세요.",
      });
    } finally {
      window.clearTimeout(timer);
      setSending(false);
    }
  }

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(ACCOUNT_TEXT);
      setAccountCopied(true);
      window.setTimeout(() => setAccountCopied(false), 1500);
    } catch {
      setAccountCopied(false);
    }
  }

  if (result.kind === "registered") {
    return (
      <section id="apply" className="bg-white px-5 py-12">
        <div className="mx-auto w-full max-w-3xl">
          <div className="rounded-[26px] bg-[#F6F3FF] p-6 ring-2 ring-[#6D4AFF] sm:p-8">
            <p className="text-[16px] font-bold text-[#4B2FD6]">가입 완료 · 다음은 결제입니다</p>
            <h2 className="mt-2 break-keep text-[24px] font-black leading-snug sm:text-[28px]">
              쇼핑몰이 열렸습니다 · {result.id}
            </h2>
            <p className="mt-2 break-keep text-[16px] leading-7 text-[#4a5b60]">{result.notice}</p>
            {!result.emailVerified ? (
              <p className="mt-3 break-keep rounded-2xl bg-white p-4 text-[15px] leading-7 text-[#6b7a7f] ring-1 ring-[#EFECE7]">
                이메일 인증은 나중에 안내드립니다. 지금 바로 로그인하실 수 있습니다.
              </p>
            ) : null}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-4 ring-1 ring-[#EFECE7]">
                <p className="text-[14px] font-bold text-[#8a979b]">내 쇼핑몰 주소</p>
                <p className="mt-1 break-all text-[17px] font-bold">{result.shopUrl}</p>
              </div>
              <div className="rounded-2xl bg-white p-4 ring-1 ring-[#EFECE7]">
                <p className="text-[14px] font-bold text-[#8a979b]">첫 결제 합계</p>
                <p className="mt-1 text-[17px] font-bold">{money(firstPaymentTotal)}</p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-[#EFECE7]">
                <div>
                  <p className="text-[17px] font-bold">① 라이프타임 제작비</p>
                  <p className="text-[15px] text-[#6b7a7f]">550,000원 (부가세 포함)</p>
                </div>
                {CARD_CHECKOUT_ENABLED ? (
                  <a href={PROVISION_URL} className={`${bigButton} min-h-[52px] px-4 text-[16px]`}>
                    카드로 결제
                  </a>
                ) : (
                  <span className="rounded-full bg-[#F2F0EC] px-3 py-2 text-[13px] font-bold text-[#8a979b]">
                    카드 결제 준비 중
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-[#EFECE7]">
                <div>
                  <p className="text-[17px] font-bold">② {form.plan === "monthly" ? "이번 달 유지비" : "1년 유지비"}</p>
                  <p className="text-[15px] text-[#6b7a7f]">
                    {money(planTotal)} · {form.plan === "monthly" ? "매월 같은 날 결제" : "두 달 무료 적용"}
                    {planTotal !== (form.plan === "monthly" ? MONTHLY_CARD_FEE : YEARLY_FEE)
                      ? " · 차액은 입금으로 안내"
                      : ""}
                  </p>
                </div>
                {CARD_CHECKOUT_ENABLED ? (
                  <a
                    href={form.plan === "monthly" ? MONTHLY_URL : YEARLY_URL}
                    className={`${bigButton} min-h-[52px] px-4 text-[16px]`}
                  >
                    카드로 결제
                  </a>
                ) : (
                  <span className="rounded-full bg-[#F2F0EC] px-3 py-2 text-[13px] font-bold text-[#8a979b]">
                    카드 결제 준비 중
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 rounded-2xl bg-[#F6F3FF] p-5 ring-2 ring-[#6D4AFF]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#6D4AFF] px-3 py-1 text-[13px] font-bold text-white">
                  지금 바로 개설
                </span>
                <p className="text-[19px] font-black text-[#2B1B6B]">무통장으로 한 번에</p>
              </div>
              <p className="mt-2 break-all text-[17px] font-bold text-[#1f2430]">{ACCOUNT_TEXT}</p>
              <p className="mt-1 text-[15px] leading-6 text-[#5F6470]">
                입금자명을 아이디({result.id})와 같게 적어 주세요. 입금 확인 후 쇼핑몰이 바로 열립니다.
              </p>
              <p className="mt-2 break-keep rounded-xl bg-white p-3 text-[16px] font-bold leading-6 text-[#B42318] ring-1 ring-[#FBD5D0]">
                송금 후 꼭 문자({PHONE_DISPLAY})나 카카오톡으로 연락 주세요.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={copyAccount} className={`${whiteButton} min-h-[52px] px-4 text-[16px]`}>
                  {accountCopied ? "복사했습니다" : "계좌 복사"}
                </button>
                <a href="sms:01080407997" className={`${whiteButton} min-h-[52px] px-4 text-[16px]`}>
                  문자 보내기
                </a>
                <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={`${kakaoButton} min-h-[52px] px-4 text-[16px]`}>
                  카카오톡으로 입금·세금계산서 연락
                </a>
              </div>
              {!CARD_CHECKOUT_ENABLED ? (
                <p className="mt-3 break-keep rounded-xl bg-white p-3 text-[15px] leading-6 text-[#5F6470] ring-1 ring-[#E4DEFB]">
                  카드 결제는 PG 심사 완료 후 오픈 예정이며, 지금은 계좌이체(무통장)로 바로 개설됩니다.
                </p>
              ) : null}
            </div>

            {/* 2026-12-10 대표님 지시 — 가입 완료 후 꼭 알아야 할 3가지 */}
            <div className="mt-3 rounded-2xl bg-white p-5 ring-1 ring-[#E4DEFB]">
              <p className="text-[14px] font-black tracking-[0.14em] text-[#4B2FD6]">가입 후 꼭 확인하세요</p>
              <ol className="mt-3 space-y-3">
                <li className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#6D4AFF] text-[13px] font-black text-white"
                  >
                    1
                  </span>
                  <p className="break-keep text-[16px] leading-7 text-[#1f2430]">
                    가입하신 스튜디오(
                    <a className="font-bold text-[#4B2FD6] underline underline-offset-2" href={STUDIO_URL}>
                      neora.bizaito.com/studio
                    </a>
                    )에 로그인하시면 <strong className="font-black">본인 니오라 추천 ID·카카오톡 오픈채팅 링크·프로필
                    사진·인사말</strong>을 직접 입력하실 수 있습니다.
                  </p>
                </li>
                <li className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#6D4AFF] text-[13px] font-black text-white"
                  >
                    2
                  </span>
                  <p className="break-keep text-[16px] leading-7 text-[#1f2430]">
                    모든 상품의 <strong className="font-black">공식몰에서 구매</strong> 버튼에 입력하신 추천 ID(
                    <span className="rounded bg-[#F2EEFF] px-1.5 py-0.5 font-mono text-[14px] font-bold text-[#4B2FD6]">
                      ?sponsor=추천ID
                    </span>
                    )가 기본으로 자동 연결됩니다.
                  </p>
                </li>
                <li className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#6D4AFF] text-[13px] font-black text-white"
                  >
                    3
                  </span>
                  <p className="break-keep text-[16px] leading-7 text-[#1f2430]">
                    <strong className="font-black">개인 .com 홈페이지 주소를 쓰고 싶으시면 직접 구매하지 마시고 함께 의뢰해
                    주세요.</strong>{" "}
                    주소 구매·연결 대행은 연 30,000원(공통 정가)입니다. 개설 후 스튜디오에서 &lsquo;원하는 희망 홈페이지 주소&rsquo;를
                    적어 주시면 바로 도와드립니다.
                  </p>
                </li>
              </ol>
            </div>

            <div className="mt-4 flex justify-center">
              <a href={STUDIO_URL} className={`${bigButton} w-2/3`}>
                만든 아이디로 스튜디오 로그인
              </a>
            </div>
            <p className="mt-3 break-keep text-[15px] leading-7 text-[#6b7a7f]">
              비밀번호는 이 화면에 저장되지 않습니다. 따로 적어 두세요. 문의 {PHONE_DISPLAY}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="apply" className="bg-white px-5 pb-16 pt-8 sm:pb-20 sm:pt-10">
      <div className="mx-auto w-full max-w-3xl">
        <h2 className="sr-only">내 쇼핑몰 개설 신청서</h2>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <label className="block">
            <span className={label}>희망 아이디 (내 쇼핑몰 주소)</span>
            <div className="mt-2 flex items-center gap-2">
              {/* 2026-12-10 대표님 지시: 주소는 왼쪽(먼저), 아이디 입력칸은 오른쪽(뒤) — 읽는 순서대로. */}
              <span className="shrink-0 rounded-2xl bg-[#F6F3FF] px-3 py-3.5 text-[13.5px] font-bold tracking-tight text-[#4B2FD6] sm:text-[15px]">
                neora.bizaito.com/p/
              </span>
              <input
                value={form.id}
                onChange={(event) => update("id", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="예: hongskin"
                autoComplete="off"
                className="min-h-[56px] min-w-0 flex-1 rounded-2xl border-2 border-[#E4DFF7] bg-white px-4 text-[17px] outline-none focus:border-[#6D4AFF] focus:ring-4 focus:ring-[#6D4AFF]/20"
              />
            </div>
            <span className="mt-1.5 block text-[15px] text-[#8a979b]">
              {form.id ? `neora.bizaito.com/p/${form.id} 으로 열립니다.` : "영문 소문자·숫자 3자 이상"}
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={label}>성명</span>
              <input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="홍길동" autoComplete="name" className={field} />
            </label>
            <label className="block">
              <span className={label}>전화번호</span>
              <input value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="010-0000-0000" inputMode="tel" autoComplete="tel" className={field} />
            </label>
          </div>

          <label className="block">
            <span className={label}>이메일</span>
            <input value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="name@example.com" inputMode="email" autoComplete="email" className={field} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="block">
              <label className="block" htmlFor="neora-secret">
                <span className={label}>비밀번호 (4자리 이상)</span>
              </label>
              <div className="relative">
                <input
                  id="neora-secret"
                  value={form.secret}
                  onChange={(event) => update("secret", event.target.value)}
                  type={showSecret ? "text" : "password"}
                  autoComplete="new-password"
                  className={`${field} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowSecret((value) => !value)}
                  aria-label={showSecret ? "비밀번호 가리기" : "비밀번호 보기"}
                  aria-pressed={showSecret}
                  className="absolute right-2 top-1/2 mt-1 grid size-12 -translate-y-1/2 place-items-center rounded-xl text-[#4B2FD6] transition hover:bg-[#F6F3FF]"
                >
                  <EyeIcon open={showSecret} />
                </button>
              </div>
            </div>
            <div className="block">
              <label className="block" htmlFor="neora-secret-confirm">
                <span className={label}>비밀번호 한 번 더</span>
              </label>
              <div className="relative">
                <input
                  id="neora-secret-confirm"
                  value={form.secretConfirm}
                  onChange={(event) => update("secretConfirm", event.target.value)}
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  className={`${field} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((value) => !value)}
                  aria-label={showConfirm ? "비밀번호 가리기" : "비밀번호 보기"}
                  aria-pressed={showConfirm}
                  className="absolute right-2 top-1/2 mt-1 grid size-12 -translate-y-1/2 place-items-center rounded-xl text-[#4B2FD6] transition hover:bg-[#F6F3FF]"
                >
                  <EyeIcon open={showConfirm} />
                </button>
              </div>
            </div>
          </div>

          <label className="block">
            <span className={label}>블로그 요금제 (기본 포함)</span>
            <select value={form.blog} onChange={(event) => update("blog", event.target.value)} className={field}>
              {blogChoices.map((plan) => (
                <option key={plan.value} value={plan.value}>
                  {plan.label}
                </option>
              ))}
            </select>
            <div className="mt-2 break-keep rounded-2xl bg-[#F6F3FF] p-4 text-[15px] leading-7 text-[#4a5b60] ring-1 ring-[#E4DFF7]">
              <p>
                네 요금제 모두 <strong className="font-bold text-[#14121A]">쇼핑몰 자동 발행 + 티스토리 원고 + 네이버 원고</strong> 3종을
                똑같이 드립니다. 차이는 월 편수뿐입니다.
              </p>
              <p className="mt-1">· 내 쇼핑몰: 자동 발행 (30초 진단·상품 연결)</p>
              <p>· 티스토리·네이버: 복사해 붙여넣는 원고 (내 쇼핑몰·상품 링크 포함)</p>
              <p className="mt-1 font-semibold text-[#14121A]">
                {NEORA_BLOG_PLANS.map((plan) => `${plan.name} ${plan.postsPerMonth}편`).join(" · ")}
                {TOP_NEORA_BLOG_PLAN.postsPerDay ? ` (하루 ${TOP_NEORA_BLOG_PLAN.postsPerDay}편)` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white px-2.5 py-1 text-[13.5px] font-semibold text-[#4a5b60] ring-1 ring-[#E4DFF7]">
                  내 쇼핑몰(/blog)에만 매일 자동
                </span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13.5px] font-semibold text-[#4a5b60] ring-1 ring-[#E4DFF7]">
                  네이버 블로그·티스토리·구글 블로거는 직접 올리는 유입용
                </span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13.5px] font-semibold text-[#4a5b60] ring-1 ring-[#E4DFF7]">
                  사업자·회차별 개별 제작 → 유사 문서 걱정 없음
                </span>
              </div>
            </div>
          </label>

          <label className="block">
            <span className={label}>숏폼 (선택)</span>
            <select value={form.shorts} onChange={(event) => update("shorts", event.target.value)} className={field}>
              {shortsChoices.map((plan) => (
                <option key={plan.value} value={plan.value}>
                  {plan.label}
                </option>
              ))}
            </select>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-[#F6F3FF] px-2.5 py-1 text-[13.5px] font-semibold text-[#4a5b60] ring-1 ring-[#E4DFF7]">
                자동 업로드 아님 · 완성 영상을 직접 올리는 유입 도구
              </span>
              <span className="rounded-full bg-[#F6F3FF] px-2.5 py-1 text-[13.5px] font-semibold text-[#4a5b60] ring-1 ring-[#E4DFF7]">
                카톡 프로필·인스타 릴스·유튜브 쇼츠·틱톡·페이스북 릴스·네이버 클립·스레드
              </span>
              <span className="rounded-full bg-[#F6F3FF] px-2.5 py-1 text-[13.5px] font-semibold text-[#4a5b60] ring-1 ring-[#E4DFF7]">
                사업자·날마다 다른 구성 → 유사 영상 걱정 없음
              </span>
            </div>
          </label>

          <fieldset>
            <legend className={label}>유지비 결제 방식</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {([
                { value: "monthly", title: "매달 내기", detail: `매월 ${money(monthlyTotal)}` },
                { value: "yearly", title: "1년 한 번에", detail: `${money(monthlyTotal * 10)} (두 달 무료)` },
              ] as const).map((option) => {
                const active = form.plan === option.value;
                return (
                  <button
                    type="button"
                    key={option.value}
                    onClick={() => update("plan", option.value)}
                    aria-pressed={active}
                    className={`min-h-[74px] rounded-2xl border-2 p-4 text-left transition ${
                      active ? "border-[#14121A] bg-[#F6F3FF] ring-4 ring-[#6D4AFF]/25" : "border-[#EFECE7] bg-white"
                    }`}
                  >
                    <span className="block text-[17px] font-bold">{option.title}</span>
                    <span className="mt-0.5 block text-[15px] font-semibold text-[#4a5b60]">{option.detail}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="rounded-2xl bg-[#F6F3FF] p-5 ring-1 ring-[#E4DFF7]">
            <div className="flex justify-between gap-2 text-[16px] text-[#4a5b60]">
              <span>라이프타임 제작비</span>
              <span className="font-bold text-[#14121A]">{money(PROVISION_FEE)}</span>
            </div>
            <div className="mt-1 flex justify-between gap-2 text-[16px] text-[#4a5b60]">
              <span>{form.plan === "monthly" ? "이번 달 유지비" : "1년 유지비"}</span>
              <span className="font-bold text-[#14121A]">{money(planTotal)}</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#E4DFF7] pt-3">
              <span className="text-[17px] font-bold">첫 결제 합계</span>
              <span className="text-[26px] font-black text-[#14121A]">{money(firstPaymentTotal)}</span>
            </div>
            <p className="mt-1 text-[14px] text-[#8a979b]">부가세 포함 · 카드 할부(5만 원 이상, 최대 12개월) 가능</p>
          </div>

          {result.kind === "error" ? (
            <p role="alert" className="rounded-2xl bg-[#FFF4F1] p-4 text-[16px] font-semibold leading-7 text-[#b4552f]">
              {result.message}
            </p>
          ) : null}

          {result.kind === "blocked" ? (
            <div role="alert" className="rounded-2xl bg-[#FFF9EC] p-4">
              <p className="break-keep text-[16px] font-semibold leading-7 text-[#8a6a1f]">{result.message}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <a href={STUDIO_URL} target="_blank" rel="noopener noreferrer" className={`${bigButton} mx-auto min-h-[52px] w-2/3 text-[16px] sm:w-full`}>
                  스튜디오에서 가입
                </a>
                <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={`${kakaoButton} mx-auto min-h-[52px] w-2/3 text-[16px] sm:w-full`}>
                  카카오톡 채널 바로 문의
                </a>
              </div>
            </div>
          ) : null}

          <div className="flex justify-center">
            <button type="submit" disabled={sending} className={`${bigButton} w-2/3 text-[19px] disabled:opacity-70`}>
              {sending ? "가입 중입니다…" : "가입하고 결제하기"}
            </button>
          </div>
          <p className="break-keep text-center text-[15px] leading-7 text-[#6b7a7f]">
            결제하면 쇼핑몰이 즉시 열립니다.
          </p>
          <p className="break-keep text-center text-[14.5px] leading-7 text-[#8a979b]">
            개인 .com 홈페이지 주소를 쓰고 싶으시면 직접 구매하지 마시고, 개설 후 스튜디오에서 &lsquo;원하는 희망 홈페이지
            주소&rsquo;를 적어 주세요. .com 구매·연결 대행(연 30,000원)을 바로 도와드립니다.
          </p>
        </form>
      </div>
    </section>
  );
}
