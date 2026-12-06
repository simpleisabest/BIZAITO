"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

/**
 * 바탕화면(PWA) 설치 + 목적지 이동 버튼.
 *
 * 대표님 지시(2026-12-06): "설치가 즉시 안 되고 또 다른 창이 뜨더라고. 그거 뜨면 이탈률이 굉장히 높아져.
 * 즉시 클릭하면 설치를 해버리라고."
 * - 미지원 환경 안내 모달은 없앴다. 어떤 경우에도 중간 창을 띄우지 않는다.
 * - `beforeinstallprompt`가 있으면(안드로이드 크롬·엣지·삼성 인터넷 등):
 *   클릭 즉시 설치 창을 띄우고, 선택이 끝난 뒤 목적지로 이동한다.
 * - 없으면(iOS 사파리, 카카오톡·인스타 인앱, 아직 미발화): 클릭 즉시 목적지로 바로 이동한다.
 *   (설치는 그 브라우저 메뉴의 '홈 화면에 추가' 몫이고, 우리 페이지는 이탈 없이 넘겨 준다.)
 * - 이미 앱으로 열려 있으면(standalone) 설치 대신 바로 이동한다.
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Props = Readonly<{
  /** 이동할 주소(추천·제휴 링크). */
  targetUrl: string;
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

/**
 * `beforeinstallprompt`는 페이지 로드 뒤 조금 늦게 올 수 있다.
 * 그래서 버튼 컴포넌트가 아니라 모듈 범위에서 한 번 잡아 두고 계속 보관한다.
 * (컴포넌트가 늦게 마운트돼도 이미 온 이벤트를 놓치지 않는다.)
 */
let capturedPrompt: InstallPromptEvent | null = null;
const promptListeners = new Set<(event: InstallPromptEvent | null) => void>();

function setCapturedPrompt(next: InstallPromptEvent | null) {
  capturedPrompt = next;
  promptListeners.forEach((listener) => listener(next));
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setCapturedPrompt(event as InstallPromptEvent);
  });
  window.addEventListener("appinstalled", () => {
    setCapturedPrompt(null);
  });
}

export function InstallAppButton({ targetUrl }: Props) {
  const [promptReady, setPromptReady] = useState(() => capturedPrompt !== null);
  const [busy, setBusy] = useState(false);
  const standalone = useSyncExternalStore(subscribeDisplayMode, readStandalone, () => false);

  useEffect(() => {
    const listener = (event: InstallPromptEvent | null) => setPromptReady(event !== null);
    promptListeners.add(listener);
    listener(capturedPrompt);
    return () => {
      promptListeners.delete(listener);
    };
  }, []);

  const goTarget = useCallback(() => {
    window.location.href = targetUrl;
  }, [targetUrl]);

  const installThenGo = useCallback(() => {
    if (busy) return;
    const deferred = capturedPrompt;

    // 설치 창을 띄울 수 없는 환경: 중간 안내 없이 즉시 이동한다.
    if (!deferred) {
      goTarget();
      return;
    }

    setBusy(true);
    // 설치 창을 띄우고 사용자의 선택이 끝난 뒤 이동한다(창이 떠 있는 동안 이동하면 설치가 취소된다).
    // 창이 끝내 닫히지 않는 환경(정책 차단 등)에서 멈추지 않도록 전체 단계에 10초 상한을 둔다.
    const move = () => {
      setCapturedPrompt(null);
      setBusy(false);
      goTarget();
    };

    void Promise.race([
      (async () => {
        try {
          await deferred.prompt();
          await (deferred.userChoice ?? Promise.resolve());
        } catch {
          // 이미 소비된 프롬프트 등. 그래도 이동은 한다.
        }
      })(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 10000)),
    ]).then(move, move);
  }, [busy, goTarget]);

  const buttonClass =
    "interactive-button mt-8 flex w-full max-w-xl items-center justify-center gap-3 rounded-[1.35rem] bg-[#D9FF3F] px-5 py-4 text-center text-[16px] font-black leading-tight text-[#0B0C10] shadow-[0_0_60px_rgba(217,255,63,0.35)] transition hover:brightness-95 sm:px-6 sm:py-5 sm:text-[18px]";

  return (
    <button className={buttonClass} disabled={busy} onClick={installThenGo} type="button">
      <Image
        alt=""
        aria-hidden="true"
        className="size-7 shrink-0 rounded-md"
        height={56}
        src="/brand/bizaito-open-256.png"
        width={56}
      />
      {busy ? (
        <span className="break-keep">설치하는 중…</span>
      ) : (
        <span className="break-keep text-left">
          고래를 잡으세요!
          <span className="mt-0.5 block text-[12px] font-bold opacity-70 sm:text-[13px]">
            {standalone || promptReady
              ? "바탕화면에 설치하고 바로 시작하기"
              : "클릭하면 바로 시작합니다"}
          </span>
        </span>
      )}
    </button>
  );
}
