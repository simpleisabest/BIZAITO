"use client";

import { useState } from "react";
import Image from "next/image";

export default function AdminLoginPreviewPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-3 py-8 text-slate-950 sm:px-6 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
          <div className="mb-8 flex flex-col items-center text-center">
            <Image
              src="/bizaito-logo-transparent.png"
              alt="BIZAITO"
              width={260}
              height={96}
              className="h-auto w-[210px] max-w-full object-contain sm:w-[250px]"
            />
            <span className="mt-5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-violet-700">
              PREVIEW ONLY · SUPER ADMIN
            </span>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setMessage("Passkey/WebAuthn 연결 전 Preview입니다.")}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true" className="text-lg">⌁</span>
              지문으로 로그인
            </button>
            <p className="text-center text-xs text-slate-400">Passkey · Windows Hello · Face</p>
          </div>

          <div className="my-7 flex items-center gap-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            또는 ID + PASSWORD
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setMessage("Preview에서는 인증 요청을 보내지 않습니다.");
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="admin-preview-id" className="mb-1.5 block text-xs font-bold text-slate-600">아이디</label>
              <input id="admin-preview-id" name="id" type="email" autoComplete="username" placeholder="admin@example.com" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-300 focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
            </div>
            <div>
              <label htmlFor="admin-preview-password" className="mb-1.5 block text-xs font-bold text-slate-600">비밀번호</label>
              <div className="relative">
                <input id="admin-preview-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pr-16 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 표시"} className="absolute inset-y-0 right-0 min-w-14 px-3 text-xs font-bold text-slate-500 underline-offset-2 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                  {showPassword ? "숨기기" : "표시"}
                </button>
              </div>
            </div>
            <button type="submit" className="min-h-11 w-full rounded-xl border border-violet-200 bg-violet-50 px-4 text-sm font-bold text-violet-800 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2">로그인</button>
          </form>

          <p aria-live="polite" className="mt-4 min-h-5 text-center text-xs font-medium text-slate-500">{message}</p>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white/70 p-4 text-xs text-slate-500">
          <p className="font-bold text-slate-700">보호 흐름</p>
          <p className="mt-1 leading-5">AUTHENTICATION → SERVER SESSION → SUPER ADMIN AUTHORIZATION → ACCESS</p>
          <p className="mt-3 leading-5">고위험 작업은 재인증·사유·확인·감사 로그 후 실행됩니다. 실제 인증과 mutation은 연결되지 않았습니다.</p>
        </section>
        <section aria-labelledby="security-events-title" className="mt-3 rounded-2xl border border-slate-200 bg-white/70 p-4">
          <h2 id="security-events-title" className="text-xs font-bold text-slate-700">Security Events · DEMO mapping</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["SUPER_ADMIN_LOGIN_SUCCESS", "PASSKEY_AUTH_FAILURE", "PASSWORD_AUTH_FAILURE", "NEW_ADMIN_DEVICE", "UNAUTHORIZED_ADMIN_ACCESS", "PRIVILEGED_REAUTH_SUCCESS", "PRIVILEGE_ESCALATION_ATTEMPT"].map((event) => (
              <span key={event} className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-500">{event}</span>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
