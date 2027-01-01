"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import styles from "./pwa-install-prompt.module.css";

/**
 * 첫 진입 홈 화면 앱 설치 안내 — 귀엽고 앙증맞은 미니 카드(2026-12-17 대표님 지시 #103351).
 *
 * - 처음 들어오면 화면 아래에서 살짝 올라온다. 본문·검색창·입점 버튼을 가리지 않게
 *   납작한 미니 카드로 띄우고, 입력칸을 누르는 순간 조용히 내려간다.
 * - Android Chrome: `beforeinstallprompt` 이벤트를 잡아 두었다가 버튼 한 번으로 설치 창을 띄운다.
 * - iPhone Safari: 공유(⬆) → 홈 화면에 추가 순서를 카드 안에 바로 보여 준다.
 * - 인앱 브라우저·설치 창이 없는 브라우저: 버튼을 누르면 `⋮ → 홈 화면에 추가` 안내를 보여 준다.
 * - 닫기(✕)는 이번 방문 동안, `오늘 그만 보기`는 오늘 하루 숨긴다.
 * - 이미 홈 화면에서 앱처럼 열고 있거나(standalone) 설치했으면 다시 뜨지 않는다.
 * - `/cloudtem` 은 클라우드템 전용 매니페스트를 쓰는 화면이라 비자이토 설치 안내를 띄우지 않는다.
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const HIDE_DATE_KEY = "bizaito-install-hide-date";
const CLOSED_KEY = "bizaito-install-closed";
const INSTALLED_KEY = "bizaito-install-installed";

function todayStamp() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}

export function PwaInstallPrompt() {
  const [visible, setVisible] = useState(false);
  const [isIOS] = useState(() => {
    if (typeof navigator === "undefined") return false;
    const ua = navigator.userAgent || "";
    return (
      /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  });
  const [showGuide, setShowGuide] = useState(false);
  const promptRef = useRef<InstallPromptEvent | null>(null);

  useEffect(() => {
    try {
      // 클라우드템 전환 퍼널은 클라우드템 전용 매니페스트(/cloudtem-manifest.webmanifest)를 쓴다.
      if (window.location.pathname.startsWith("/cloudtem")) return;
      // 「최고예요 총무님」(/chongmunim)은 자기 머리말·안내를 쓰는 화면이라 비자이토 설치 안내를 띄우지 않는다.
      if (window.location.pathname.startsWith("/chongmunim")) return;
      const standalone =
        window.matchMedia?.("(display-mode: standalone)").matches ||
        window.matchMedia?.("(display-mode: fullscreen)").matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (standalone) return;
      if (window.localStorage.getItem(INSTALLED_KEY) === "1") return;
      if (window.localStorage.getItem(HIDE_DATE_KEY) === todayStamp()) return;
      if (window.sessionStorage.getItem(CLOSED_KEY) === "1") return;
    } catch {
      // 저장소를 막은 브라우저에서도 안내는 그대로 보여 준다.
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      promptRef.current = event as InstallPromptEvent;
    };
    const onInstalled = () => {
      try {
        window.localStorage.setItem(INSTALLED_KEY, "1");
      } catch {
        // 무시
      }
      setVisible(false);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    // 첫 화면이 그려진 직후 살짝 올라온다.
    const timer = window.setTimeout(() => setVisible(true), 450);

    // 검색창·입력칸을 누르면 카드를 내려 글쓰기를 방해하지 않는다.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        try {
          window.sessionStorage.setItem(CLOSED_KEY, "1");
        } catch {
          // 무시
        }
        setVisible(false);
      }
    };
    document.addEventListener("focusin", onFocusIn);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  const hideToday = useCallback(() => {
    try {
      window.localStorage.setItem(HIDE_DATE_KEY, todayStamp());
    } catch {
      // 무시
    }
    setVisible(false);
  }, []);

  const close = useCallback(() => {
    try {
      window.sessionStorage.setItem(CLOSED_KEY, "1");
    } catch {
      // 무시
    }
    setVisible(false);
  }, []);

  const install = useCallback(async () => {
    const event = promptRef.current;
    if (!event) {
      setShowGuide(true);
      return;
    }
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") {
        try {
          window.localStorage.setItem(INSTALLED_KEY, "1");
        } catch {
          // 무시
        }
        setVisible(false);
      }
    } catch {
      setShowGuide(true);
    }
    promptRef.current = null;
  }, []);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[95] flex justify-center px-3"
      style={{ paddingBottom: "calc(10px + env(safe-area-inset-bottom, 0px))" }}
    >
      <aside
        aria-label="홈 화면에 앱 설치 안내"
        className={`${styles.card} pointer-events-auto relative w-full max-w-[360px] overflow-hidden rounded-[24px] border border-[#dbe4f7] bg-[linear-gradient(160deg,#ffffff_0%,#f7f9ff_56%,#fdf5ff_100%)] px-3.5 pb-2.5 pt-2.5 shadow-[0_16px_40px_rgba(18,36,90,0.22)]`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-8 size-24 rounded-full bg-[radial-gradient(circle,rgba(219,39,119,0.16)_0%,rgba(255,255,255,0)_70%)]"
        />
        <button
          aria-label="설치 안내 닫기"
          className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full text-[13px] font-bold text-[#8290a8] transition hover:bg-[#eef3ff] hover:text-[#123a8c]"
          onClick={close}
          type="button"
        >
          ✕
        </button>

        <div className="flex items-center gap-2.5 pr-6">
          <span className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              className={`${styles.icon} size-[44px] rounded-[14px] shadow-[0_7px_16px_rgba(49,93,255,0.28)]`}
              height={44}
              src="/brand/bizaito-mark-192.png"
              width={44}
            />
            <span aria-hidden="true" className="absolute -right-1 -top-1 text-[12px]">
              ✨
            </span>
          </span>
          <div className="min-w-0">
            <p className="break-keep text-[15px] font-black leading-[1.3] tracking-tight text-[#121a2e]">
              <span className="mr-1 inline-block align-[1px] rounded-full bg-[#eef3ff] px-1.5 py-[1px] text-[10px] font-black text-[#315dff]">
                앱처럼 1초
              </span>
              홈 화면에 추가할까요?
            </p>
            {isIOS ? null : showGuide ? (
              <p className="mt-0.5 break-keep text-[11.5px] font-bold leading-[1.45] text-[#123a8c]">
                브라우저 오른쪽 위 메뉴(⋮) → 홈 화면에 추가
              </p>
            ) : (
              <p className="mt-0.5 break-keep text-[12px] font-semibold leading-[1.45] text-[#4b5b7a]">
                주소 없이 아이콘만 눌러 바로 열려요. 무료예요!
              </p>
            )}
          </div>
        </div>

        {isIOS ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1 text-[11.5px] font-bold leading-none text-[#123a8c]">
            <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#f4f7ff] px-1.5 py-1 ring-1 ring-[#dbe4f7]">
              ⬆ 공유
            </span>
            <span aria-hidden="true" className="text-[#7a8bb0]">
              →
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#f4f7ff] px-1.5 py-1 ring-1 ring-[#dbe4f7]">
              ➕ 홈 화면에 추가
            </span>
            <span className="basis-full text-[10.5px] font-semibold text-[#5b6b8c]">
              Safari 아래 공유 버튼을 누르고 골라 주세요.
            </span>
          </div>
        ) : null}

        <div className="mt-2 flex items-center gap-2">
          {isIOS ? (
            <button
              className="flex min-h-[40px] flex-1 items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_60%,#db2777_100%)] px-4 py-2 text-[14px] font-black text-white shadow-[0_8px_18px_rgba(49,93,255,0.3)] active:translate-y-px"
              onClick={hideToday}
              type="button"
            >
              알겠어요
            </button>
          ) : (
            <button
              className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_60%,#db2777_100%)] px-4 py-2 text-[14px] font-black text-white shadow-[0_8px_18px_rgba(49,93,255,0.3)] active:translate-y-px"
              onClick={install}
              type="button"
            >
              <span aria-hidden="true" className="text-[15px] font-black leading-none">
                ＋
              </span>
              홈 화면에 추가
            </button>
          )}
          <button
            className="min-h-[40px] shrink-0 rounded-2xl px-2 py-1.5 text-[11.5px] font-bold text-[#6b7684] underline underline-offset-2 hover:text-[#123a8c]"
            onClick={hideToday}
            type="button"
          >
            오늘 그만 보기
          </button>
        </div>
      </aside>
    </div>
  );
}
