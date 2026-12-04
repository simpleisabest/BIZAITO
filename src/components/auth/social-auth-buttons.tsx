"use client";

import { useRef, useState } from "react";

import type { SocialSignupProvider } from "@/lib/auth/consent-flow";
import { startSocialOAuth } from "@/lib/auth/social/providers";
import { createClient } from "@/lib/supabase/client";

type SocialProvider = SocialSignupProvider;

const socialProviders: ReadonlyArray<{
  id: SocialProvider;
  label: string;
  className: string;
  preparing?: boolean;
}> = [
  {
    id: "google",
    label: "Google로 계속하기",
    className:
      "border-[#d2d5da] bg-white text-[#1F1F1F] hover:border-[#b7c8ee] hover:bg-[#F8FAFF] hover:shadow-[0_8px_20px_rgba(66,133,244,0.14)] focus-visible:ring-[#0B57D0]",
  },
  {
    id: "kakao",
    label: "카카오로 계속하기",
    className:
      "border-[#FEE500] bg-[#FEE500] text-[#191919] hover:border-[#FFE927] hover:bg-[#FFE927] hover:shadow-[0_8px_20px_rgba(254,229,0,0.22)] focus-visible:ring-[#191919]",
  },
  {
    id: "naver",
    label: "네이버로 계속하기",
    className:
      "border-[#03C75A] bg-[#03C75A] text-white hover:bg-[#08CE61] hover:shadow-[0_9px_22px_rgba(3,199,90,0.2)] focus-visible:ring-[#03C75A]",
  },
  {
    id: "apple",
    label: "Apple로 계속하기",
    className:
      "border-black bg-black text-white hover:bg-[#1f1f1f] hover:shadow-[0_9px_22px_rgba(15,23,42,0.2)] focus-visible:ring-black",
    // Apple Provider는 Supabase에서 아직 비활성화되어 있다(supabase/config.toml).
    // 버튼 순서(Google → Apple → 이메일)는 유지하되, 실제 로그인은 설정 완료 후 연다.
    preparing: true,
  },
];

// 로그인 순서: Google → Apple → 이메일.
// Apple은 Provider 설정 전까지 비활성 상태로 노출한다.
const visibleSocialProviders = socialProviders.filter(
  ({ id }) => id === "google" || id === "apple",
);

type SocialAuthButtonsProps = {
  nextPath?: string;
  compact?: boolean;
  title?: string;
};

export function SocialAuthButtons({ nextPath = "/", title = "간편 회원가입" }: SocialAuthButtonsProps) {
  const requestLock = useRef(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [pendingProvider, setPendingProvider] = useState<SocialProvider>();

  async function handleProvider(provider: SocialProvider) {
    if (requestLock.current) {
      return;
    }

    requestLock.current = true;
    setErrorMessage("");
    setPendingProvider(provider);

    try {
      if (provider === "naver") {
        const naverStart = new URL("/auth/naver/start", window.location.origin);
        naverStart.searchParams.set("next", nextPath);
        window.location.assign(naverStart.toString());
        return;
      }

      const supabase = createClient();
      const redirectTo = new URL("/auth/callback", window.location.origin);
      redirectTo.searchParams.set("provider", provider);
      redirectTo.searchParams.set("next", nextPath);

      const { error } = await startSocialOAuth(supabase, provider, redirectTo.toString());

      if (error) {
        setErrorMessage(
          provider === "google"
            ? "현재 Google 로그인을 시작할 수 없습니다. 이메일로 계속하거나 잠시 후 다시 시도해 주세요."
            : `${socialProviders.find((item) => item.id === provider)?.label ?? provider} 로그인을 시작하지 못했습니다. Provider 설정을 확인해 주세요.`,
        );
        requestLock.current = false;
        setPendingProvider(undefined);
      }
    } catch {
      requestLock.current = false;
      const providerLabel =
        provider === "google"
          ? "Google"
          : socialProviders.find((item) => item.id === provider)?.label ?? provider;
      setErrorMessage(
        `현재 ${providerLabel} 로그인을 사용할 수 없습니다. 이메일로 계속하거나 잠시 후 다시 시도해 주세요.`,
      );
      setPendingProvider(undefined);
    }
  }

  return (
    <section aria-labelledby="social-auth-title">
      <h2 id="social-auth-title" className="sr-only">
        소셜 계정으로 계속하기
      </h2>
      <div className="relative overflow-hidden rounded-2xl border border-primary/10 bg-gradient-to-br from-primary-soft/80 via-white to-[#fff7ed] p-3 shadow-[0_12px_32px_rgba(37,99,235,0.08)] sm:p-4">
        <span
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-primary via-secondary to-[#f97316] opacity-70"
        />
        <span
          aria-hidden="true"
          className="absolute -left-12 -top-12 size-28 rounded-full bg-primary/10 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="absolute -right-10 -top-12 size-28 rounded-full bg-secondary/10 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-16 left-1/3 size-32 rounded-full bg-[#f97316]/10 blur-3xl"
        />

        <div className="relative flex items-center justify-between gap-3 px-3 sm:px-4 mb-3">
          <p className="text-xs font-bold tracking-[0.16em] text-primary">{title}</p>
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="size-1.5 rounded-full bg-secondary" />
            <span className="size-1.5 rounded-full bg-[#f97316]" />
          </span>
        </div>

        <div className="relative space-y-2">
          {visibleSocialProviders.map((provider) => {
            const isPreparing = provider.preparing === true;

            return (
            <button
              key={provider.id}
              type="button"
              aria-label={isPreparing ? `${provider.label} (준비 중)` : provider.label}
              disabled={isPreparing || pendingProvider !== undefined}
              onClick={() => handleProvider(provider.id)}
              title={isPreparing ? "Apple 로그인은 준비 중입니다. Google 또는 이메일로 계속해 주세요." : undefined}
              className={`relative flex min-h-11 w-full touch-manipulation items-center justify-center border px-12 py-2 text-sm font-semibold rounded-[var(--radius-button)] shadow-sm transition-[transform,box-shadow,background-color,border-color] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${provider.className} ${
                isPreparing ? "cursor-not-allowed opacity-60 hover:translate-y-0" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-4 flex w-6 shrink-0 items-center justify-center"
              >
                <SocialBrandIcon provider={provider.id} />
              </span>
              <span className="whitespace-nowrap">
                {pendingProvider === provider.id ? `${provider.label}로 이동 중...` : provider.label}
              </span>
              {isPreparing ? (
                <span className="absolute right-4 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                  준비 중
                </span>
              ) : null}
            </button>
            );
          })}
        </div>
        <p aria-live="polite" className="relative mt-3 px-3 text-sm text-error sm:px-4">
          {errorMessage}
        </p>
      </div>
      <div className="my-4 flex items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="shrink-0 text-xs font-medium text-text-muted">
          또는 이메일로 계속하기
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
    </section>
  );
}

function SocialBrandIcon({ provider }: { provider: SocialProvider }) {
  if (provider === "google") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" role="img" aria-label="Google">
        <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.92h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.41Z" />
        <path fill="#34A853" d="M12 22c2.7 0 4.98-.9 6.63-2.36l-3.25-2.54c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22Z" />
        <path fill="#FBBC05" d="M6.39 13.93A6.02 6.02 0 0 1 6.08 12c0-.67.12-1.32.31-1.93V7.45H3.04A10 10 0 0 0 2 12c0 1.64.39 3.19 1.04 4.55l3.35-2.62Z" />
        <path fill="#EA4335" d="M12 5.94c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.96 5.45l3.35 2.62C7.18 7.7 9.39 5.94 12 5.94Z" />
      </svg>
    );
  }

  if (provider === "kakao") {
    return (
      <svg viewBox="0 0 24 24" className="size-6" role="img" aria-label="Kakao">
        <path fill="#191919" d="M12 3C6.48 3 2 6.51 2 10.84c0 2.8 1.88 5.25 4.7 6.64l-.96 3.54c-.09.33.29.59.57.4l4.2-2.79c.49.05.99.08 1.49.08 5.52 0 10-3.52 10-7.87S17.52 3 12 3Z" />
      </svg>
    );
  }

  if (provider === "naver") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" role="img" aria-label="Naver">
        <path fill="white" d="M15.64 12.67 8.02 2H2v20h6.36V11.33L15.98 22H22V2h-6.36v10.67Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="size-5" role="img" aria-label="Apple">
      <path fill="currentColor" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.34.07 2.27.74 3.05.79 1.17-.24 2.29-.93 3.54-.84 1.5.12 2.63.71 3.38 1.8-3.09 1.85-2.36 5.92.48 7.06-.57 1.5-1.31 2.99-2.45 4.17ZM12.03 7.25C11.88 5.02 13.69 3.18 15.77 3c.29 2.58-2.34 4.5-3.74 4.25Z" />
    </svg>
  );
}
