"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { TIMER_FAQ, TIMER_HOWTO, TIMER_RELATED, TIMER_TABLE } from "./timer-content";

export type InstructorTimerBrand = "bizaito" | "momoslide";

type Phase = "calm" | "warn" | "final" | "done";
type RunState = "idle" | "running" | "paused" | "done";

type Preset = { id: string; label: string; short: string; minutes: number };

/**
 * 강의 타이머 (/timer/) — 2027-01-01 대표님 확정 (#265833 · #265842 · #265861).
 *
 *  · 무설치 · 오프라인 단독 구동 · 서버비 $0 — 시간은 이 브라우저 안에서만 센다.
 *    (인터넷이 끊겨도 이미 열어 둔 화면은 멈추지 않고, /timer/sw.js 가 오프라인 재접속까지 받쳐 준다.)
 *  · 초대형 숫자(tabular-nums) + SVG 원형 진행 링. 화면이 좁아도 2/3 지점 아래에 시선이 모이게 배치.
 *  · 상태 색 전환: 기본 브랜드 색 → 5분 전 앰버 → 1분 전 로즈 → 00:00 펄스 + 차임(Web Audio) + 진동.
 *  · 원터치 프리셋(강의 50분 · 휴식 10분 · Q&A 15분 · 스피치 3분) + 직접 입력(분/초).
 *  · 강당 뒷줄용 한 줄 안내문(직접 입력 · localStorage 기억).
 *  · 전체 화면 + WakeLock 화면 꺼짐 방지(지원 기기).
 *  · 일시정지 · 이어서 · 초기화 — 48px 이상 큰 터치 버튼.
 */
const PRESETS: readonly Preset[] = [
  { id: "lecture", label: "강의 50분", short: "강의", minutes: 50 },
  { id: "break", label: "휴식 10분", short: "휴식", minutes: 10 },
  { id: "qa", label: "Q&A 15분", short: "Q&A", minutes: 15 },
  { id: "speech", label: "스피치 3분", short: "스피치", minutes: 3 },
];

const DEFAULT_PRESET = PRESETS[0];
const STORE_KEY = "instructor-timer:v1";
const RING_R = 92;
const RING_C = 2 * Math.PI * RING_R;
const WARN_MS = 5 * 60 * 1000;
const FINAL_MS = 60 * 1000;
const MAX_CUSTOM_SECONDS = 99 * 60 + 59;
const QUIET_DELAY_MS = 4200;

type WakeSentinel = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: "release", listener: () => void) => void;
};
type WakeNavigator = Navigator & {
  wakeLock?: { request: (type: "screen") => Promise<WakeSentinel> };
};
type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

function fmtClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function phaseAt(remainingMs: number, state: RunState): Phase {
  if (state === "done" || remainingMs <= 0) return "done";
  if (state === "idle") return "calm";
  if (remainingMs <= FINAL_MS) return "final";
  if (remainingMs <= WARN_MS) return "warn";
  return "calm";
}

type Saved = { durationMs?: number; modeId?: string; notice?: string; muted?: boolean };

function readSaved(): Saved {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Saved = {};
    if (typeof parsed.durationMs === "number" && Number.isFinite(parsed.durationMs)) {
      out.durationMs = parsed.durationMs;
    }
    if (typeof parsed.modeId === "string") out.modeId = parsed.modeId;
    if (typeof parsed.notice === "string") out.notice = parsed.notice;
    if (typeof parsed.muted === "boolean") out.muted = parsed.muted;
    return out;
  } catch {
    return {};
  }
}

function saveSaved(part: Record<string, unknown>) {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    const base = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    window.localStorage.setItem(STORE_KEY, JSON.stringify({ ...base, ...part }));
  } catch {
    /* 저장을 막은 브라우저에서도 이번 화면은 그대로 동작한다 */
  }
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d="M8 5.4c0-.8.9-1.3 1.6-.9l9.2 6.6c.6.4.6 1.4 0 1.8l-9.2 6.6c-.7.4-1.6-.1-1.6-.9V5.4Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <rect x="6.4" y="5" width="4" height="14" rx="1.1" />
      <rect x="13.6" y="5" width="4" height="14" rx="1.1" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.8 12a7.2 7.2 0 1 0 2.2-5.2" />
      <path d="M4.4 4.6v4.2h4.2" />
    </svg>
  );
}

function BellIcon({ off = false }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.2 9.6a5.8 5.8 0 0 1 11.6 0c0 5 2 6.4 2 6.4H4.2s2-1.4 2-6.4Z" />
      <path d="M9.8 19a2.3 2.3 0 0 0 4.4 0" />
      {off ? <path d="M4 4l16 16" /> : null}
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 9V4.5H9" />
      <path d="M15 4.5h4.5V9" />
      <path d="M19.5 15v4.5H15" />
      <path d="M9 19.5H4.5V15" />
    </svg>
  );
}

export function InstructorTimer({ brand }: { brand: InstructorTimerBrand }) {
  const [modeId, setModeId] = useState<string>(DEFAULT_PRESET.id);
  const [runState, setRunState] = useState<RunState>("idle");
  const [phase, setPhase] = useState<Phase>("calm");
  const [display, setDisplay] = useState<string>(fmtClock(DEFAULT_PRESET.minutes * 60));
  const [notice, setNotice] = useState("");
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [wakeOn, setWakeOn] = useState(false);
  const [minInput, setMinInput] = useState("");
  const [secInput, setSecInput] = useState("");
  const [formHint, setFormHint] = useState("");

  const rootRef = useRef<HTMLElement | null>(null);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const dotRef = useRef<SVGCircleElement | null>(null);

  const durationRef = useRef<number>(DEFAULT_PRESET.minutes * 60000);
  const remainingRef = useRef<number>(DEFAULT_PRESET.minutes * 60000);
  const endAtRef = useRef<number>(0);
  const runRef = useRef<RunState>("idle");
  const phaseRef = useRef<Phase>("calm");
  const secRef = useRef<number>(DEFAULT_PRESET.minutes * 60);
  const audioRef = useRef<AudioContext | null>(null);
  const wakeRef = useRef<WakeSentinel | null>(null);
  const mutedRef = useRef(false);
  const modeRef = useRef(modeId);
  const quietTimerRef = useRef<number>(0);

  /* ── 화면 그리기: 진행 링·꼬리 점·숫자 ───────────────────────────── */
  const paint = useCallback((remMs: number) => {
    const dur = durationRef.current > 0 ? durationRef.current : 1;
    const p = Math.max(0, Math.min(1, remMs / dur));
    const totalSec = Math.max(0, Math.ceil(remMs / 1000));
    if (totalSec !== secRef.current) {
      secRef.current = totalSec;
      setDisplay(fmtClock(totalSec));
    }
    const ring = ringRef.current;
    if (ring) ring.style.strokeDashoffset = String(RING_C * (1 - p));
    const dot = dotRef.current;
    if (dot) {
      const ang = -Math.PI / 2 + Math.PI * 2 * p;
      dot.setAttribute("cx", (100 + RING_R * Math.cos(ang)).toFixed(2));
      dot.setAttribute("cy", (100 + RING_R * Math.sin(ang)).toFixed(2));
      dot.style.opacity = p > 0.0005 ? "1" : "0";
    }
  }, []);

  /* ── WakeLock: 화면 꺼짐 방지(지원 기기만) ──────────────────────── */
  const acquireWake = useCallback(async () => {
    try {
      const nav = navigator as WakeNavigator;
      if (!nav.wakeLock) return;
      if (wakeRef.current && !wakeRef.current.released) return;
      const sentinel = await nav.wakeLock.request("screen");
      wakeRef.current = sentinel;
      setWakeOn(true);
      sentinel.addEventListener("release", () => {
        if (wakeRef.current === sentinel) {
          wakeRef.current = null;
          setWakeOn(false);
        }
      });
    } catch {
      /* 미지원·거부된 기기에서는 그대로 둔다 */
    }
  }, []);

  const releaseWake = useCallback(() => {
    const sentinel = wakeRef.current;
    wakeRef.current = null;
    setWakeOn(false);
    try {
      if (sentinel && !sentinel.released) void sentinel.release().catch(() => undefined);
    } catch {
      /* 이미 풀린 잠금은 무시 */
    }
  }, []);

  /* ── 차임 벨 (Web Audio API) ─────────────────────────────────────── */
  const ensureAudio = useCallback(() => {
    try {
      if (!audioRef.current) {
        const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
        if (!Ctor) return null;
        audioRef.current = new Ctor();
      }
      if (audioRef.current.state === "suspended") {
        void audioRef.current.resume().catch(() => undefined);
      }
      return audioRef.current;
    } catch {
      return null;
    }
  }, []);

  const playChime = useCallback(() => {
    const ctx = ensureAudio();
    if (!ctx) return;
    const master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    /* C5 · E5 · G5 · C6 — 맑고 부드러운 두 번의 종소리 */
    const notes = [523.25, 659.25, 783.99, 1046.5, 523.25, 659.25, 783.99, 1046.5];
    const t0 = ctx.currentTime + 0.05;
    notes.forEach((freq, i) => {
      const start = t0 + i * 0.34;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const over = ctx.createOscillator();
      over.type = "sine";
      over.frequency.value = freq * 2.005;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.26, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);
      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.0001, start);
      overGain.gain.exponentialRampToValueAtTime(0.05, start + 0.012);
      overGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      osc.connect(gain).connect(master);
      over.connect(overGain).connect(master);
      osc.start(start);
      over.start(start);
      osc.stop(start + 1.7);
      over.stop(start + 0.85);
    });
  }, [ensureAudio]);

  /* ── 00:00 — 펄스 + 차임 + 진동 ─────────────────────────────────── */
  const finish = useCallback(() => {
    runRef.current = "done";
    remainingRef.current = 0;
    phaseRef.current = "done";
    secRef.current = 0;
    setRunState("done");
    setPhase("done");
    setDisplay(fmtClock(0));
    paint(0);
    releaseWake();
    if (!mutedRef.current) playChime();
    try {
      navigator.vibrate?.([180, 90, 180, 90, 420]);
    } catch {
      /* 진동 미지원 기기는 무시 */
    }
  }, [paint, playChime, releaseWake]);

  /*
   * 1프레임마다: Date.now() 기준이라 탭이 가려지거나 화면이 잠겨도 시간이 밀리지 않는다.
   * 「진행 중」일 때만 이 효과가 돌고, 일시정지·초기화·종료로 상태가 바뀌면 스스로 멈춘다.
   */
  useEffect(() => {
    if (runState !== "running") return;
    let frame = 0;
    const loop = () => {
      if (runRef.current !== "running") return;
      const rem = Math.max(0, endAtRef.current - Date.now());
      remainingRef.current = rem;
      paint(rem);
      if (rem <= 0) {
        finish();
        return;
      }
      const nextPhase = phaseAt(rem, "running");
      if (nextPhase !== phaseRef.current) {
        phaseRef.current = nextPhase;
        setPhase(nextPhase);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [finish, paint, runState]);

  const beginRunning = useCallback(
    (ms: number) => {
      const safe = Math.max(1000, ms);
      runRef.current = "running";
      remainingRef.current = safe;
      endAtRef.current = Date.now() + safe;
      const nextPhase = phaseAt(safe, "running");
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
      setRunState("running");
      ensureAudio();
      void acquireWake();
    },
    [acquireWake, ensureAudio]
  );

  /* ── 시간 적용(프리셋·직접 입력·초기화의 공통 길) ─────────────────── */
  const applyTime = useCallback(
    (ms: number, nextMode: string, persist: boolean) => {
      runRef.current = "idle";
      durationRef.current = ms;
      remainingRef.current = ms;
      secRef.current = Math.ceil(ms / 1000);
      modeRef.current = nextMode;
      setModeId(nextMode);
      setDisplay(fmtClock(Math.ceil(ms / 1000)));
      phaseRef.current = "calm";
      setPhase("calm");
      setRunState("idle");
      paint(ms);
      releaseWake();
      if (persist) saveSaved({ durationMs: ms, modeId: nextMode });
    },
    [paint, releaseWake]
  );

  const onPrimary = useCallback(() => {
    const state = runRef.current;
    if (state === "running") {
      const rem = Math.max(0, endAtRef.current - Date.now());
      remainingRef.current = rem;
      runRef.current = "paused";
      paint(rem);
      const nextPhase = phaseAt(rem, "paused");
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
      setRunState("paused");
      releaseWake();
      return;
    }
    if (state === "paused") {
      beginRunning(remainingRef.current);
      return;
    }
    /* idle 또는 done → 처음부터 */
    const startMs = durationRef.current;
    remainingRef.current = startMs;
    secRef.current = Math.ceil(startMs / 1000);
    setDisplay(fmtClock(Math.ceil(startMs / 1000)));
    paint(startMs);
    beginRunning(startMs);
  }, [beginRunning, paint, releaseWake]);

  const onReset = useCallback(() => {
    applyTime(durationRef.current, modeRef.current, false);
  }, [applyTime]);

  const onPreset = useCallback(
    (preset: Preset) => {
      setFormHint("");
      applyTime(preset.minutes * 60000, preset.id, true);
    },
    [applyTime]
  );

  const onCustomSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const minutes = Number.parseInt(minInput || "0", 10);
      const seconds = Number.parseInt(secInput || "0", 10);
      const m = Number.isFinite(minutes) ? Math.max(0, Math.min(99, minutes)) : 0;
      const s = Number.isFinite(seconds) ? Math.max(0, Math.min(59, seconds)) : 0;
      const total = Math.min(MAX_CUSTOM_SECONDS, m * 60 + s);
      if (total <= 0) {
        setFormHint("분이나 초를 1초 이상 넣어 주세요.");
        return;
      }
      setFormHint("");
      applyTime(total * 1000, "custom", true);
    },
    [applyTime, minInput, secInput]
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    saveSaved({ muted: next });
    if (!next) {
      ensureAudio();
    }
  }, [ensureAudio]);

  const toggleFullscreen = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else if (typeof el.requestFullscreen === "function") {
      void el.requestFullscreen().catch(() => undefined);
    }
  }, []);

  /* ── 처음 열 때: 저장해 둔 시간·안내문·음소거 복원 + 오프라인 서비스 워커 ── */
  useEffect(() => {
    /* 첫 화면을 그린 다음 프레임에 복원한다(서버 HTML과 첫 그림이 어긋나지 않게). */
    const frame = requestAnimationFrame(() => {
      const saved = readSaved();
      if (typeof saved.notice === "string") setNotice(saved.notice);
      if (typeof saved.muted === "boolean") {
        mutedRef.current = saved.muted;
        setMuted(saved.muted);
      }
      if (
        typeof saved.durationMs === "number" &&
        saved.durationMs >= 1000 &&
        saved.durationMs <= MAX_CUSTOM_SECONDS * 1000
      ) {
        const nextMode = typeof saved.modeId === "string" ? saved.modeId : "custom";
        applyTime(saved.durationMs, nextMode, false);
      } else {
        paint(remainingRef.current);
      }
    });

    let timer = 0;
    if ("serviceWorker" in navigator) {
      timer = window.setTimeout(() => {
        navigator.serviceWorker.register("/timer/sw.js", { scope: "/timer/" }).catch(() => undefined);
      }, 1400);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [applyTime, paint]);

  /* ── 전체 화면 상태 동기화 ───────────────────────────────────────── */
  useEffect(() => {
    const onFsChange = () => {
      const isFs = Boolean(document.fullscreenElement && document.fullscreenElement === rootRef.current);
      setFullscreen(isFs);
      setQuiet(false);
      window.clearTimeout(quietTimerRef.current);
      if (isFs) quietTimerRef.current = window.setTimeout(() => setQuiet(true), QUIET_DELAY_MS);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  /* ── 전체 화면일 때: 손이 멈추면 아래 조작 줄을 살며시 숨긴다 ─────── */
  useEffect(() => {
    if (!fullscreen) return;
    const bump = () => {
      setQuiet(false);
      window.clearTimeout(quietTimerRef.current);
      quietTimerRef.current = window.setTimeout(() => setQuiet(true), QUIET_DELAY_MS);
    };
    window.addEventListener("pointermove", bump);
    window.addEventListener("pointerdown", bump);
    window.addEventListener("keydown", bump);
    return () => {
      window.removeEventListener("pointermove", bump);
      window.removeEventListener("pointerdown", bump);
      window.removeEventListener("keydown", bump);
      window.clearTimeout(quietTimerRef.current);
    };
  }, [fullscreen]);

  /* ── 탭이 다시 보일 때: 시간을 맞추고 화면 꺼짐 방지를 다시 잡는다 ── */
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (runRef.current === "running") {
        const rem = Math.max(0, endAtRef.current - Date.now());
        remainingRef.current = rem;
        paint(rem);
        if (rem <= 0) finish();
        else void acquireWake();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [acquireWake, finish, paint]);

  /* ── 키보드: Space 일시정지/이어서 · R 초기화 · F 전체 화면 · M 음소거 ── */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(target?.isContentEditable);
      if (typing) return;
      if (event.code === "Space") {
        if (tag === "BUTTON" || tag === "A") return;
        event.preventDefault();
        onPrimary();
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "r") {
        onReset();
      } else if (key === "f") {
        toggleFullscreen();
      } else if (key === "m") {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPrimary, onReset, toggleFullscreen, toggleMute]);

  /* ── 떠날 때: 타이머·잠금 정리 ─────────────────────────────────── */
  useEffect(() => {
    return () => {
      window.clearTimeout(quietTimerRef.current);
      const sentinel = wakeRef.current;
      wakeRef.current = null;
      try {
        if (sentinel && !sentinel.released) void sentinel.release().catch(() => undefined);
      } catch {
        /* noop */
      }
      const ctx = audioRef.current;
      audioRef.current = null;
      if (ctx) void ctx.close().catch(() => undefined);
    };
  }, []);

  const statusText =
    runState === "running" ? "진행 중" : runState === "paused" ? "일시정지됨" : runState === "done" ? "시간 종료" : "시작 전";
  const primaryText =
    runState === "running" ? "일시정지" : runState === "paused" ? "이어서" : runState === "done" ? "다시 시작" : "시작";
  const modeText = modeId === "custom" ? "직접 설정" : (PRESETS.find((p) => p.id === modeId)?.short ?? "타이머");

  return (
    <>
      <section
        ref={rootRef}
        className={`itm-page itm-b-${brand}`}
        data-phase={phase}
        data-fs={fullscreen ? "1" : "0"}
        data-quiet={fullscreen && quiet ? "1" : "0"}
        aria-label="강의 타이머"
      >
        <div className="itm-wrap itm-hero">
          <header className="itm-top">
            <div className="itm-brand">
              <p className="itm-kicker">
                <span className="itm-kicker-dot" aria-hidden="true" />
                INSTRUCTOR TIMER
              </p>
              <h1 className="itm-h1">강의 타이머</h1>
            </div>
            <div className="itm-tools">
              <button
                type="button"
                className="itm-tool"
                onClick={toggleMute}
                aria-pressed={muted}
                aria-label={muted ? "차임 소리 켜기" : "차임 소리 끄기"}
                title={muted ? "차임 소리 켜기" : "차임 소리 끄기"}
                data-testid="itm-mute"
              >
                <BellIcon off={muted} />
              </button>
              <button
                type="button"
                className="itm-tool"
                onClick={toggleFullscreen}
                aria-label={fullscreen ? "전체 화면 닫기" : "전체 화면으로 띄우기"}
                title={fullscreen ? "전체 화면 닫기 (Esc)" : "전체 화면으로 띄우기"}
                data-testid="itm-fullscreen"
              >
                <ExpandIcon />
              </button>
            </div>
          </header>

          <div className="itm-notice">
            <label className="itm-notice-label" htmlFor="itm-notice-input">
              강당 뒷줄 안내문
            </label>
            <input
              id="itm-notice-input"
              className="itm-notice-input"
              type="text"
              value={notice}
              onChange={(event) => {
                const next = event.target.value.slice(0, 70);
                setNotice(next);
                saveSaved({ notice: next });
              }}
              placeholder="예: 잠시 후 3시 10분에 시작합니다"
              autoComplete="off"
              enterKeyHint="done"
              maxLength={70}
              data-testid="itm-notice"
            />
          </div>

          <div className="itm-stage">
            <div className="itm-dial" role="group" aria-label="남은 시간">
              <svg className="itm-ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
                <circle className="itm-ring-track" cx="100" cy="100" r={RING_R} />
                <circle
                  ref={ringRef}
                  className="itm-ring-fill"
                  cx="100"
                  cy="100"
                  r={RING_R}
                  strokeDasharray={RING_C}
                  strokeDashoffset={0}
                />
                <circle ref={dotRef} className="itm-ring-dot" cx="100" cy="8" r="3.4" />
              </svg>
              <div className="itm-face">
                <span className="itm-mode">{modeText}</span>
                <span className="itm-digits" role="timer" aria-live="off" data-testid="itm-digits">
                  {display}
                </span>
                <span className="itm-state" aria-live="polite" data-testid="itm-state">
                  {runState === "running" ? <span className="itm-live-dot" aria-hidden="true" /> : null}
                  {statusText}
                  {wakeOn ? <span className="itm-wake" title="화면 켜짐 유지 중"> · 화면 켜짐</span> : null}
                </span>
              </div>
            </div>
          </div>

          <div className="itm-controls">
            <div className="itm-primary-row">
              <button
                type="button"
                className="itm-btn itm-btn-primary"
                onClick={onPrimary}
                data-testid="itm-toggle"
              >
                {runState === "running" ? <PauseIcon /> : <PlayIcon />}
                <span>{primaryText}</span>
              </button>
              <button type="button" className="itm-btn itm-btn-ghost" onClick={onReset} data-testid="itm-reset">
                <ResetIcon />
                <span>초기화</span>
              </button>
            </div>

            <div className="itm-presets" role="group" aria-label="원터치 시간">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="itm-preset"
                  aria-pressed={modeId === preset.id}
                  onClick={() => onPreset(preset)}
                  data-testid={`itm-preset-${preset.id}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <form className="itm-custom" onSubmit={onCustomSubmit} noValidate>
              <span className="itm-custom-label">직접 설정</span>
              <label className="itm-field">
                <input
                  className="itm-num"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  value={minInput}
                  onChange={(event) => setMinInput(event.target.value.replace(/\D/g, "").slice(0, 2))}
                  placeholder="00"
                  aria-label="분"
                  data-testid="itm-min"
                />
                <span className="itm-unit">분</span>
              </label>
              <label className="itm-field">
                <input
                  className="itm-num"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  value={secInput}
                  onChange={(event) => setSecInput(event.target.value.replace(/\D/g, "").slice(0, 2))}
                  placeholder="00"
                  aria-label="초"
                  data-testid="itm-sec"
                />
                <span className="itm-unit">초</span>
              </label>
              <button type="submit" className="itm-btn itm-btn-small" data-testid="itm-apply">
                적용
              </button>
              {formHint ? (
                <p className="itm-form-hint" role="status">
                  {formHint}
                </p>
              ) : null}
            </form>

            <p className="itm-keys" aria-hidden="true">
              Space 일시정지 · R 초기화 · F 전체 화면 · M 소리
            </p>
          </div>
        </div>
      </section>

      <section className="itm-guide" aria-labelledby="itm-guide-title">
        <div className="itm-wrap">
          <div className="itm-guide-head">
            <p className="itm-kicker">HOW TO USE</p>
            <h2 id="itm-guide-title">세 번의 손길이면 충분합니다</h2>
            <p className="itm-guide-lead">
              설치도, 회원가입도 필요 없습니다. 이 화면 하나로 강당 스크린에 남은 시간과 안내문을 띄웁니다.
            </p>
          </div>

          <ol className="itm-steps">
            {TIMER_HOWTO.steps.map((step, index) => (
              <li className="itm-step" key={step.name}>
                <span className="itm-step-no">0{index + 1}</span>
                <h3>{step.name}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>

          <section className="itm-table-section" aria-labelledby="itm-table-title">
            <h2 className="itm-sub-title" id="itm-table-title">
              {TIMER_TABLE.title}
            </h2>
            <div className="itm-table-wrap">
              <table className="itm-table">
                <thead>
                  <tr>
                    {TIMER_TABLE.columns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TIMER_TABLE.rows.map((row) => (
                    <tr key={row[0]}>
                      <th scope="row">{row[0]}</th>
                      <td className="itm-td-time">{row[1]}</td>
                      <td>{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="itm-faq">
            <h2 className="itm-faq-title">자주 묻는 질문</h2>
            {TIMER_FAQ.map((item) => (
              <div className="itm-faq-item" key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </div>

          <nav className="itm-related" aria-labelledby="itm-related-title">
            <h2 className="itm-sub-title" id="itm-related-title">
              이어 보기
            </h2>
            <div className="itm-related-grid">
              {TIMER_RELATED[brand].map((link) => (
                <Link className="itm-related-link" href={link.href} key={link.href}>
                  <span className="itm-related-label">{link.label}</span>
                  <span className="itm-related-note">{link.note}</span>
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </section>
    </>
  );
}
