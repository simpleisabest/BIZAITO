"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-[#d5dce7] bg-white px-4 py-3.5 text-[17px] text-[#18243a] placeholder:text-[#98a4b8] focus:border-[#315dff] focus:outline-none focus:ring-4 focus:ring-[#315dff]/15";

/** 가입한 이메일로 내 코드·주문을 확인하는 로그인. */
export function BankMemberLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/bank/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!response.ok || !data.ok) {
        setError(data.message || "로그인하지 못했습니다.");
        return;
      }
      router.push("/bank/account");
      router.refresh();
    } catch {
      setError("인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-5 space-y-4" noValidate onSubmit={handleSubmit}>
      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="member-email">
          이메일
        </label>
        <input
          autoComplete="email"
          className={inputClass}
          id="member-email"
          inputMode="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          required
          type="email"
          value={email}
        />
      </div>
      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="member-password">
          비밀번호
        </label>
        <div className="relative">
          <input
            autoComplete="current-password"
            className={`${inputClass} pr-14`}
            id="member-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="비밀번호"
            required
            type={show ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}
            aria-pressed={show}
            className="absolute right-2 top-1/2 -mt-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-[#697386] hover:bg-[#f1f5f9] hover:text-[#123a8c]"
            onClick={() => setShow((current) => !current)}
            type="button"
          >
            <EyeIcon open={show} />
          </button>
        </div>
      </div>

      {error ? (
        <p aria-live="polite" className="rounded-2xl bg-[#fef2f2] px-4 py-3 text-[14px] font-semibold text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <button
        className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#123a8c_100%)] px-6 text-[17px] font-black text-white shadow-[0_12px_28px_rgba(49,93,255,0.28)] transition hover:brightness-105 disabled:opacity-60"
        disabled={busy}
        type="submit"
      >
        {busy ? "확인하는 중입니다..." : "로그인"}
      </button>
    </form>
  );
}
