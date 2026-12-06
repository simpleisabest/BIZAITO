"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

/**
 * 바탕화면(PWA) 설치 + 목적지 이동 버튼.
 *
 * 대표님 요청: "설치되면서 클라우드템으로 이동하면 어떨까, 두 가지 기능을 같이 하는 거지."
 * - beforeinstallprompt 가 있는 브라우저(Android Chrome 등): 설치 창을 띄우고,
 *   사용자의 선택(설치/취소)이 끝날 때까지 기다린 뒤 목적지로 이동한다.
 *   (설치 창이 뜨기 전에 페이지가 넘어가면 설치가 취소되므로 await 순서를 지킨다.)
 * - 그 이벤트가 없는 환경(iOS 사파리, 카카오톡·인스타 인앱, 설치 아이콘 미노출 브라우저):
 *   홈 화면 추가 방법을 안내하고, 안내 창 안에서도 바로 목적지로 갈 수 있게 한다.
 * - 이미 앱으로 열려 있으면(standalone) 설치 대신 바로 이동한다.
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Guide = "kakao" | "ios" | "android" | "desktop" | null;

function detectGuide(): Exclude<Guide, null> {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("kakaotalk")) return "kakao";
  const isIOS = /iphone|ipad|ipod/.test(ua) || (ua.includes("macintosh") && "ontouchend" in document);
  if (isIOS) return "ios";
  if (ua.includes("android")) return "android";
  return "desktop";
}

const guideCopy: Record<Exclude<Guide, null>, { title: string; steps: string[] }> = {
  kakao: {
    title: "카카오톡 안에서는 설치 창이 열리지 않습니다",
    steps: [
      "오른쪽 위 ⋯(또는 아래 메뉴) → ‘다른 브라우저로 열기’를 눌러 주세요.",
      "사파리(iPhone) 또는 크롬(Android)에서 같은 주소를 연 뒤 다시 고래 버튼을 눌러 주세요.",
      "아래 ‘주소 복사’로 링크를 복사해 브라우저에 붙여 넣어도 됩니다.",
    ],
  },
  ios: {
    title: "아이폰은 사파리에서 홈 화면에 추가합니다",
    steps: [
      "사파리 하단의 공유 버튼(□↑)을 눌러 주세요.",
      "아래로 내려 ‘홈 화면에 추가’를 선택합니다.",
      "오른쪽 위 ‘추가’를 누르면 비자이토 고래 아이콘이 홈 화면에 생깁니다.",
    ],
  },
  android: {
    title: "안드로이드는 크롬 메뉴에서 설치합니다",
    steps: [
      "크롬 오른쪽 위 ⋮ 메뉴를 눌러 주세요.",
      "‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택합니다.",
      "‘설치’를 누르면 비자이토 고래 아이콘이 홈 화면·앱 서랍에 생깁니다.",
    ],
  },
  desktop: {
    title: "PC에서는 주소창의 설치 아이콘을 눌러 주세요",
    steps: [
      "크롬·엣지 주소창 오른쪽의 설치 아이콘(모니터 ↓)을 누릅니다.",
      "‘설치’를 선택하면 바탕화면과 앱 목록에 비자이토가 추가됩니다.",
      "설치 아이콘이 보이지 않으면 브라우저 메뉴 → ‘앱 설치’를 선택해 주세요.",
    ],
  },
};

type Props = Readonly<{
  /** 설치 안내를 마친 뒤 이동할 주소(추천·제휴 링크). */
  targetUrl: string;
  /** 안내 문구에 쓰는 목적지 이름. 예: 클라우드템 */
  targetLabel?: string;
}>;

function subscribeDisplayMode(onChange: () => void) {
  const query = window.matchMedia("(display-mode: standalone)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallAppButton({ targetLabel = "클라우드템", targetUrl }: Props) {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [guide, setGuide] = useState<Guide>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const standalone = useSyncExternalStore(subscribeDisplayMode, readStandalone, () => false);

  const goTarget = useCallback(() => {
    window.location.href = targetUrl;
  }, [targetUrl]);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!guide) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGuide(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guide]);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("아래 주소를 복사해 브라우저에 붙여 넣어 주세요.", window.location.href);
    }
  }, []);

  async function installThenGo() {
    if (busy) return;
    setBusy(true);
    if (deferred) {
      try {
        // 설치 창을 띄우고 사용자의 선택이 끝날 때까지 기다린 뒤 이동한다(설치가 취소되지 않게).
        // 다만 창을 띄울 수 없는 환경(헤드리스·정책 차단 등)에서 prompt() 자체가 멈추기도 해서
        // 전체 단계에 8초 상한을 두고, 그 이후에는 무조건 목적지로 간다.
        await Promise.race([
          (async () => {
            await deferred.prompt();
            await (deferred.userChoice ?? Promise.resolve());
          })(),
          new Promise<void>((resolve) => window.setTimeout(resolve, 8000)),
        ]);
      } catch {
        // 프롬프트가 이미 소비된 경우 등. 그래도 이동은 한다.
      }
      setDeferred(null);
      goTarget();
      return;
    }
    setBusy(false);
    setGuide(detectGuide());
  }

  const buttonClass =
    "interactive-button mt-8 flex w-full max-w-xl items-center justify-center gap-3 rounded-[1.35rem] bg-[#D9FF3F] px-5 py-4 text-center text-[16px] font-black leading-tight text-[#0B0C10] shadow-[0_0_60px_rgba(217,255,63,0.35)] transition hover:brightness-95 sm:px-6 sm:py-5 sm:text-[18px]";

  // 이미 앱으로 열려 있으면 설치 대신 바로 이동한다.
  if (standalone || installed) {
    return (
      <button className={buttonClass} onClick={goTarget} type="button">
        <Image alt="" aria-hidden="true" className="size-7 shrink-0 rounded-md" height={56} src="/brand/bizaito-open-256.png" width={56} />
        <span className="break-keep text-left">
          고래를 잡으세요!
          <span className="mt-0.5 block text-[12px] font-bold opacity-70 sm:text-[13px]">
            바탕화면에 설치하고 바로 시작하기
          </span>
        </span>
      </button>
    );
  }

  return (
    <>
      <button className={buttonClass} disabled={busy} onClick={installThenGo} type="button">
        <Image alt="" aria-hidden="true" className="size-7 shrink-0 rounded-md" height={56} src="/brand/bizaito-open-256.png" width={56} />
        {busy ? (
          <span className="break-keep">설치 창을 확인하는 중…</span>
        ) : (
          <span className="break-keep text-left">
            고래를 잡으세요!
            <span className="mt-0.5 block text-[12px] font-bold opacity-70 sm:text-[13px]">
              바탕화면에 설치하고 바로 시작하기
            </span>
          </span>
        )}
      </button>

      {guide ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center"
          onClick={() => setGuide(null)}
          role="dialog"
        >
          <div
            className="w-full max-w-md rounded-[1.25rem] border border-white/12 bg-[#12141B] p-5 text-left shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-base font-bold text-white">{guideCopy[guide].title}</p>
              <button
                aria-label="닫기"
                className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-xs text-white/60 hover:text-white"
                onClick={() => setGuide(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm leading-6 text-white/70">
              {guideCopy[guide].steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <a
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#D9FF3F] px-4 py-3 text-sm font-black text-[#0B0C10] hover:brightness-95"
              href={targetUrl}
              rel="sponsored noopener"
            >
              {targetLabel} 바로 이동하기
              <span aria-hidden="true">→</span>
            </a>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/70 hover:text-white"
                onClick={copyLink}
                type="button"
              >
                {copied ? "주소 복사됨" : "주소 복사"}
              </button>
              <button
                className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/70 hover:text-white"
                onClick={() => setGuide(null)}
                type="button"
              >
                닫기
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-white/40">
              홈 화면에 추가하면 비자이토 고래 아이콘으로 열립니다. 설치 파일 다운로드나 결제는 없습니다.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
