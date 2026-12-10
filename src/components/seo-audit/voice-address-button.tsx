"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { VOICE_LANGUAGE, looksLikeAddress, spokenAddress } from "@/lib/seo/voice";

/**
 * 진단 입력칸 우측의 마이크(음성 입력) 버튼.
 *
 * 2026-12-10 대표님 지시
 *  - 비밀번호 눈 토글처럼 입력칸 **안쪽 우측**에 조용히 놓는다.
 *  - 누르면 브라우저 음성 인식(ko-KR)으로 주소를 받아 "닷컴"·"점"·"케이알"을 도메인으로 바꿔 채운다.
 *  - 녹음 중에는 빨간 불이 콩콩 뛰고, 끝나면 입력칸에 바로 들어간다.
 *  - 음성 인식을 지원하지 않는 브라우저에서는 안내 문구만 남기고 화면이 깨지지 않게 한다.
 */

type SpeechAlternative = { transcript: string };
type SpeechResult = { length: number; [index: number]: SpeechAlternative };
type SpeechResultList = { length: number; [index: number]: SpeechResult };
type SpeechEvent = { results: SpeechResultList };

type SpeechRecognizer = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognizerCtor = new () => SpeechRecognizer;

function getRecognizerCtor(): SpeechRecognizerCtor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as {
    SpeechRecognition?: SpeechRecognizerCtor;
    webkitSpeechRecognition?: SpeechRecognizerCtor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

type Props = {
  onText: (text: string) => void;
  /** 입력칸 아래에 한 줄로 보여 줄 안내. 빈 문자열이면 지운다. */
  onNotice: (message: string) => void;
  disabled?: boolean;
};

export function VoiceAddressButton({ onText, onNotice, disabled = false }: Props) {
  const [listening, setListening] = useState(false);
  const recognizerRef = useRef<SpeechRecognizer | null>(null);

  const stop = useCallback(() => {
    recognizerRef.current?.stop();
  }, []);

  useEffect(() => {
    return () => {
      recognizerRef.current?.abort();
      recognizerRef.current = null;
    };
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognizerCtor();
    if (!Ctor) {
      onNotice("지금 쓰시는 브라우저에서는 음성 입력이 안 됩니다. 주소를 직접 입력해 주세요.");
      return;
    }

    const recognizer = new Ctor();
    recognizer.lang = VOICE_LANGUAGE;
    recognizer.continuous = false;
    recognizer.interimResults = false;
    recognizer.maxAlternatives = 3;
    recognizer.onstart = () => {
      setListening(true);
      onNotice("듣고 있습니다. 홈페이지 주소를 말씀해 주세요.");
    };
    recognizer.onresult = (event) => {
      const alternatives: string[] = [];
      const result = event.results?.[0];
      if (result) {
        for (let index = 0; index < result.length; index += 1) {
          const transcript = result[index]?.transcript?.trim();
          if (transcript) alternatives.push(transcript);
        }
      }
      if (alternatives.length === 0) {
        onNotice("잘 듣지 못했습니다. 다시 한 번 말씀해 주세요.");
        return;
      }
      const candidates = alternatives.map((transcript) => spokenAddress(transcript)).filter(Boolean);
      const picked = candidates.find((candidate) => looksLikeAddress(candidate)) ?? candidates[0] ?? "";
      if (!picked) {
        onNotice("잘 듣지 못했습니다. 다시 한 번 말씀해 주세요.");
        return;
      }
      onText(picked);
      onNotice(
        looksLikeAddress(picked)
          ? `‘${picked}’로 알아들었습니다. 다르면 직접 고쳐 주세요.`
          : `‘${picked}’로 들었습니다. 주소가 맞는지 한 번 봐 주세요.`,
      );
    };
    recognizer.onerror = (event) => {
      const code = event.error ?? "";
      if (code === "aborted") return;
      if (code === "not-allowed" || code === "service-not-allowed") {
        onNotice("마이크 사용이 막혀 있습니다. 브라우저 주소창의 자물쇠·마이크 설정에서 허용해 주세요.");
      } else if (code === "no-speech") {
        onNotice("목소리가 잘 안 들렸습니다. 다시 한 번 말씀해 주세요.");
      } else if (code === "network") {
        onNotice("음성 인식 서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
      } else if (code === "audio-capture") {
        onNotice("마이크를 찾지 못했습니다. 마이크가 연결돼 있는지 확인해 주세요.");
      } else {
        onNotice("음성 입력이 잘 안 됩니다. 주소를 직접 입력해 주세요.");
      }
    };
    recognizer.onend = () => {
      setListening(false);
      recognizerRef.current = null;
    };

    recognizerRef.current = recognizer;
    try {
      recognizer.start();
    } catch {
      setListening(false);
      recognizerRef.current = null;
      onNotice("음성 입력을 시작하지 못했습니다. 주소를 직접 입력해 주세요.");
    }
  }, [onNotice, onText]);

  function toggle() {
    if (disabled) return;
    if (listening) {
      stop();
      return;
    }
    start();
  }

  return (
    <button
      aria-label={listening ? "음성 입력 멈추기" : "음성으로 홈페이지 주소 입력"}
      aria-pressed={listening}
      className={`absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-xl border transition ${
        listening
          ? "border-[#fca5a5] bg-[#fef2f2] text-[#dc2626]"
          : "border-[#e3e8f2] bg-[#f4f7ff] text-[#123a8c] hover:bg-[#eef3ff]"
      } disabled:opacity-50`}
      disabled={disabled}
      onClick={toggle}
      title={listening ? "음성 입력 멈추기" : "말로 주소 입력"}
      type="button"
    >
      {listening ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-ping rounded-xl bg-[#ef4444]/40" />
      ) : null}
      <svg
        aria-hidden="true"
        className="relative size-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
        <path d="M12 17.5V21" />
        <path d="M9 21h6" />
      </svg>
    </button>
  );
}
