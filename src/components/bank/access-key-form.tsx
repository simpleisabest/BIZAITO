"use client";

import Link from "next/link";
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

/**
 * Access Key 한 칸 입장.
 *
 * 붙여넣을 때 생기는 공백·소문자·하이픈 누락은 서버가 같은 코드로 정규화한다.
 * 한글 자판이 켜져 있어도 입력 자체는 막지 않는다(오류 안내로 되돌린다).
 */
export function AccessKeyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!code.trim()) {
      setError("코드를 입력해 주세요.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/bank/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!response.ok || !data.ok) {
        setError(data.message || "코드를 확인하지 못했습니다.");
        return;
      }
      router.push("/bank/vault");
      router.refresh();
    } catch {
      setError("인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6" noValidate onSubmit={handleSubmit}>
      <label className="text-[15px] font-bold text-[#18243a]" htmlFor="bank-key">
        비밀코드 (Access Key)
      </label>
      <div className="relative mt-1.5">
        <input
          autoCapitalize="characters"
          autoComplete="one-time-code"
          className="w-full rounded-2xl border-2 border-[#d5dce7] bg-white px-4 py-4 pr-14 font-mono text-[18px] tracking-[0.04em] text-[#18243a] placeholder:font-sans placeholder:text-[15px] placeholder:tracking-normal placeholder:text-[#98a4b8] focus:border-[#315dff] focus:outline-none focus:ring-4 focus:ring-[#315dff]/15"
          id="bank-key"
          onChange={(event) => setCode(event.target.value)}
          placeholder="BIZ-XXXX-XXXX-XXXX"
          spellCheck={false}
          type={show ? "text" : "password"}
          value={code}
        />
        <button
          aria-label={show ? "코드 숨기기" : "코드 보기"}
          aria-pressed={show}
          className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-[#697386] hover:bg-[#f1f5f9] hover:text-[#123a8c]"
          onClick={() => setShow((current) => !current)}
          type="button"
        >
          <EyeIcon open={show} />
        </button>
      </div>

      {error ? (
        <p aria-live="polite" className="mt-3 rounded-2xl bg-[#fef2f2] px-4 py-3 text-[14px] font-semibold text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <button
        className="mt-4 flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#123a8c_100%)] px-6 text-[18px] font-black text-white shadow-[0_12px_28px_rgba(49,93,255,0.3)] transition hover:brightness-105 disabled:opacity-60"
        disabled={busy}
        type="submit"
      >
        {busy ? "코드를 확인하는 중입니다..." : "자료실 입장하기"}
      </button>

      <div className="mt-5 rounded-2xl border border-[#e6eaf0] bg-[#f7f9fc] p-4 text-[14px] leading-7 text-[#334155]">
        <p className="font-bold text-[#18243a]">입장이 안 될 때 확인할 것</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>직접 입력하지 말고 복사해서 붙여넣으세요.</li>
          <li>모바일 팁: 앞뒤 공백은 자동으로 제거됩니다.</li>
          <li>코드는 BIZ로 시작하는 16자입니다. 대문자·소문자는 구분하지 않습니다.</li>
          <li>메일로 받은 코드는 메일함(스팸함·프로모션함)도 함께 확인해 주세요.</li>
        </ul>
        <p className="mt-2">
          코드를 잃어버렸다면{" "}
          <Link className="font-bold text-[#123a8c] underline underline-offset-4" href="/bank/account">
            내 코드 보관함
          </Link>
          에서 가입한 이메일로 로그인해 확인할 수 있습니다.
        </p>
      </div>
    </form>
  );
}
