"use client";

import { useEffect, useRef, useState } from "react";

type GoogleCredentialResponse = { credential?: string };
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        auto_select: boolean;
        cancel_on_tap_outside: boolean;
        ux_mode: "popup";
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: { theme: string; size: string; text: string; shape: string; width: number; locale: string },
      ) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

const SCRIPT_ID = "command-center-google-identity";

function loadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("gis-load-failed")), { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("gis-load-failed")), { once: true });
    document.head.appendChild(script);
  });
}

const messages: Record<string, string> = {
  COMMAND_CENTER_ACCESS_DENIED: "허용된 Google 계정이 아닙니다. 대표님 계정으로 다시 시도해 주세요.",
  COMMAND_CENTER_TOO_MANY_ATTEMPTS: "시도가 너무 많습니다. 10분 뒤에 다시 시도해 주세요.",
  COMMAND_CENTER_LOCKED: "서버 인증 설정이 없어 잠겨 있습니다.",
  COMMAND_CENTER_ORIGIN_DENIED: "허용되지 않은 경로의 요청입니다.",
  COMMAND_CENTER_INVALID_REQUEST: "로그인 응답을 확인할 수 없습니다. 다시 시도해 주세요.",
  "gis-load-failed": "Google 로그인 스크립트를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
};

function messageFor(key: string | undefined, fallback: string): string {
  return (key ? messages[key] : undefined) ?? fallback;
}

export function CommandCenterLogin({ clientId, nextPath }: { clientId: string; nextPath: string }) {
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    async function submit(credential: string) {
      setPending(true);
      setError("");
      try {
        const response = await fetch("/command-center/session", {
          method: "POST",
          headers: { "content-type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ credential }),
        });
        const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (response.ok && body.ok) {
          window.location.assign(nextPath);
          return;
        }
        setError(messageFor(body.error, "로그인에 실패했습니다. 다시 시도해 주세요."));
      } catch {
        setError("네트워크 오류로 로그인하지 못했습니다. 다시 시도해 주세요.");
      } finally {
        setPending(false);
      }
    }

    loadGoogleIdentity()
      .then(() => {
        if (cancelled || !window.google || !buttonRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          ux_mode: "popup",
          callback: (response) => {
            if (response.credential) void submit(response.credential);
            else setError("Google 계정을 선택하지 못했습니다.");
          },
        });
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: "filled_black",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 320,
          locale: "ko",
        });
      })
      .catch(() => setError(messageFor("gis-load-failed", "Google 로그인 스크립트를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.")));

    return () => {
      cancelled = true;
    };
  }, [clientId, nextPath]);

  return (
    <div>
      <div ref={buttonRef} style={{ display: "flex", justifyContent: "center", minHeight: 44 }} />
      {pending ? <p style={{ marginTop: 12, fontSize: 12, color: "#93a3bd" }}>확인 중…</p> : null}
      {error ? (
        <p role="alert" style={{ marginTop: 12, fontSize: 12.5, lineHeight: 1.6, color: "#fca5a5" }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
