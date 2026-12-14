"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CopyButton } from "./copy-button";

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-[#d5dce7] bg-white px-4 py-3.5 text-[17px] text-[#18243a] placeholder:text-[#98a4b8] focus:border-[#315dff] focus:outline-none focus:ring-4 focus:ring-[#315dff]/15";

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 24 24" width="20">
      {open ? (
        <>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" fill="currentColor" r="3" />
        </>
      ) : (
        <>
          <path d="M2.5 12S6 5.5 12 5.5c1.7 0 3.2.5 4.5 1.3M21.5 12S18 18.5 12 18.5c-1.7 0-3.2-.5-4.5-1.3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

type SignupResponse = {
  ok?: boolean;
  key?: string;
  message?: string;
  code?: string;
};

/**
 * 무료 체험 회원가입 폼.
 *
 * 가입이 끝나면 받은 Access Key를 화면에 크게 보여 준다. 이 화면을 닫으면
 * 다시 보기 어려우므로 복사 버튼과 내 코드 링크를 함께 둔다.
 */
export function BankSignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [issuedKey, setIssuedKey] = useState("");

  const trimmedEmail = email.trim();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("비밀번호는 8자 이상으로 정해 주세요.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    if (!privacy) {
      setError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/bank/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          password,
          passwordConfirm,
          marketingConsent: marketing,
          privacyConsent: privacy,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as SignupResponse;
      if (!response.ok || !data.ok || !data.key) {
        setError(data.message || "가입을 마치지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
        return;
      }
      setIssuedKey(data.key);
      setPassword("");
      setPasswordConfirm("");
    } catch {
      setError("인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  async function enterVault() {
    if (!issuedKey) return;
    try {
      const response = await fetch("/api/bank/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: issuedKey }),
      });
      if (response.ok) {
        router.push("/bank/vault");
        router.refresh();
        return;
      }
    } catch {
      // 아래 안내로 넘어간다.
    }
    router.push("/bank/login");
  }

  if (issuedKey) {
    return (
      <div aria-live="polite" className="rounded-3xl border border-[#bfe3c9] bg-[#f4fdf7] p-6 sm:p-7">
        <p className="text-[13px] font-black tracking-[0.16em] text-[#15803d]">가입 완료 · 무료 코드 발급</p>
        <h3 className="mt-2 break-keep text-[22px] font-black leading-8 text-[#123a8c]">
          무료 맛보기 5종 코드가 나왔습니다
        </h3>
        <div className="mt-4 rounded-2xl border border-[#15803d]/25 bg-white px-4 py-4">
          <p className="text-xs font-bold text-[#697386]">내 Access Key</p>
          <p className="mt-1 select-all break-all font-mono text-[20px] font-black tracking-[0.06em] text-[#123a8c] sm:text-[24px]">
            {issuedKey}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton label="코드 복사" ariaLabel="무료 체험 코드 복사" text={issuedKey} />
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#123a8c]/25 bg-white px-4 text-sm font-bold text-[#123a8c] hover:bg-[#edf2ff]"
              onClick={enterVault}
              type="button"
            >
              코드로 자료실 바로 입장
            </button>
          </div>
        </div>
        <p className="mt-4 break-keep text-[15px] leading-7 text-[#334155]">
          이 코드는 다시 로그인하면 내 코드 화면에서 확인할 수 있습니다. 문자로 보낸 것이 아니니 지금 복사해 두세요.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
          <Link className="text-[#123a8c] underline underline-offset-4" href="/bank/account">
            내 코드 보관함
          </Link>
          <Link className="text-[#123a8c] underline underline-offset-4" href="/bank/login">
            코드로 입장하기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="mt-5 space-y-4" noValidate onSubmit={handleSubmit}>
      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="bank-name">
          이름
        </label>
        <input
          autoComplete="name"
          className={inputClass}
          id="bank-name"
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
          placeholder="홍길동"
          required
          value={name}
        />
      </div>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="bank-email">
          이메일
        </label>
        <input
          autoComplete="email"
          className={inputClass}
          id="bank-email"
          inputMode="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          required
          type="email"
          value={email}
        />
      </div>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="bank-password">
          비밀번호
        </label>
        <div className="relative">
          <input
            autoComplete="new-password"
            className={`${inputClass} pr-14`}
            id="bank-password"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="8자 이상"
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 -mt-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-[#697386] hover:bg-[#f1f5f9] hover:text-[#123a8c]"
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
        <p className="mt-1.5 text-xs text-[#8290a8]">비밀번호는 8자 이상. 이메일과 비밀번호로 다시 로그인할 수 있습니다.</p>
      </div>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="bank-password-confirm">
          비밀번호 확인
        </label>
        <div className="relative">
          <input
            autoComplete="new-password"
            className={`${inputClass} pr-14`}
            id="bank-password-confirm"
            minLength={8}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            placeholder="한 번 더 입력"
            required
            type={showPassword ? "text" : "password"}
            value={passwordConfirm}
          />
          <button
            aria-label={showPassword ? "비밀번호 확인 숨기기" : "비밀번호 확인 보기"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 -mt-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-[#697386] hover:bg-[#f1f5f9] hover:text-[#123a8c]"
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
        {passwordConfirm.length > 0 ? (
          <p className={`mt-1.5 text-xs font-semibold ${password === passwordConfirm ? "text-[#15803d]" : "text-[#dc2626]"}`}>
            {password === passwordConfirm ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다."}
          </p>
        ) : null}
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#f7f9fc] p-3.5 text-[14px] leading-6 text-[#334155]">
        <input
          checked={privacy}
          className="mt-1 size-5 shrink-0 accent-[#123a8c]"
          onChange={(event) => setPrivacy(event.target.checked)}
          type="checkbox"
        />
        <span>
          <strong className="font-bold">[필수]</strong> 개인정보 수집·이용에 동의합니다.{" "}
          <Link className="underline underline-offset-2" href="/legal#privacy-consent" target="_blank">
            내용 보기
          </Link>
        </span>
      </label>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#f7f9fc] p-3.5 text-[14px] leading-6 text-[#334155]">
        <input
          checked={marketing}
          className="mt-1 size-5 shrink-0 accent-[#123a8c]"
          onChange={(event) => setMarketing(event.target.checked)}
          type="checkbox"
        />
        <span>
          <strong className="font-bold">[선택]</strong> 새 프롬프트와 할인 소식을 문자·이메일로 받습니다. 동의하지 않아도 가입됩니다.
        </span>
      </label>

      {error ? (
        <p aria-live="polite" className="rounded-2xl bg-[#fef2f2] px-4 py-3 text-[14px] font-semibold text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <button
        className="flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#123a8c_100%)] px-6 text-[18px] font-black text-white shadow-[0_12px_28px_rgba(49,93,255,0.3)] transition hover:brightness-105 disabled:opacity-60"
        disabled={busy}
        type="submit"
      >
        {busy ? "코드를 만드는 중입니다..." : "무료 코드 받기 (0원)"}
      </button>

      <p className="text-center text-xs leading-5 text-[#8290a8]">
        카드 정보를 받지 않습니다. 무료 체험은 결제 없이 끝납니다.
      </p>
    </form>
  );
}
