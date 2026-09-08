"use client";

import { useEffect, useRef, useState } from "react";

type SpeechRecognitionEventLike = {
  results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }>;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export function VoiceInputButton({ onTranscript }: { onTranscript: (transcript: string) => void }) {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function startListening() {
    const speechWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setMessage("이 브라우저에서는 음성 입력을 지원하지 않습니다. 텍스트로 입력해 주세요.");
      return;
    }

    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = "ko-KR";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join(" ").trim();
      if (transcript) {
        onTranscript(transcript);
        setMessage("음성을 텍스트로 바꿨습니다. 확인하거나 수정할 수 있습니다.");
      }
    };
    recognition.onerror = () => setMessage("음성 입력을 시작하지 못했습니다. 마이크 권한을 확인해 주세요.");
    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
    };

    setMessage("듣고 있습니다…");
    setListening(true);
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setMessage("음성 입력을 다시 시도해 주세요.");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={listening ? "음성 입력 중지" : "음성으로 입력"}
        aria-pressed={listening}
        onClick={() => listening ? recognitionRef.current?.abort() : startListening()}
        className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg bg-neutral-950 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 sm:right-2.5 sm:size-12"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
        </svg>
      </button>
      <p className="sr-only" role="status" aria-live="polite">{message}</p>
    </>
  );
}
