"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 당근 모임 브리지의 연출.
 *
 * 대표님 요청: "당근 로고를 크게 띄우고, 그게 가루가 되면서 촤악 날리는 느낌."
 * - 화면 가운데 큰 당근 심볼을 띄우고, 0.2초 뒤 Canvas 2D로 수백 개의 입자로 부서뜨린다.
 * - 입자는 오른쪽 위로 흩날리며 약 0.75초에 걸쳐 사라진다.
 * - 총 1초 시점에 당근 모임 초대 링크로 이동한다. (직접 누를 수 있는 버튼은 페이지에 따로 둔다.)
 * - 모션 줄이기(prefers-reduced-motion) 설정이면 연출 없이 짧게 이동한다.
 */

type Props = Readonly<{
  targetUrl: string;
  /** 화면이 뜬 뒤 이동하기까지의 시간(ms). 연출이 끝나는 시점과 맞춘다. */
  redirectDelayMs?: number;
}>;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
};

const COLORS = ["#FF6F0F", "#FF8A3D", "#FFB067", "#FFFFFF", "#FFD36E", "#7BC043"];

/** 당근 모양 안의 점을 무작위로 고른다(몸통 + 잎 3장). */
function sampleCarrot(cx: number, cy: number, scale: number, count: number): Particle[] {
  const out: Particle[] = [];
  const bodyTop = -70;
  const bodyBottom = 92;
  const maxHalfWidth = 40;

  let guard = 0;
  while (out.length < count && guard < count * 80) {
    guard += 1;
    const angleUp = Math.random() < 0.24;
    let lx: number;
    let ly: number;
    if (angleUp) {
      // 잎: 위쪽으로 뻗은 세 갈래
      const blade = Math.floor(Math.random() * 3) - 1;
      const t = Math.random();
      const spread = blade * 26 * t;
      const bend = Math.sin(t * Math.PI) * blade * 12;
      lx = spread + bend + (Math.random() - 0.5) * 10 * (1 - t);
      ly = bodyTop - 6 - t * 62;
    } else {
      // 몸통: 아래로 갈수록 좁아지는 쐐기
      const t = Math.random();
      const y = bodyTop + t * (bodyBottom - bodyTop);
      const halfWidth = maxHalfWidth * Math.pow(1 - t, 0.82);
      lx = (Math.random() * 2 - 1) * halfWidth;
      ly = y;
    }
    out.push({
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 1,
      size: (0.8 + Math.random() * 2.4) * scale,
      vx: 0,
      vy: 0,
      x: cx + lx * scale,
      y: cy + ly * scale,
    });
  }
  return out;
}

function runParticles(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.scale(dpr, dpr);

  const cx = width / 2;
  const cy = height / 2 - 30;
  const scale = Math.min(1.5, Math.max(0.85, Math.min(width, height) / 620));
  const particles = sampleCarrot(cx, cy, scale, width < 480 ? 340 : 520);

  for (const particle of particles) {
    // 오른쪽 위로 촤악: 위쪽(-95°~-18°)으로 속도를 준다.
    const angle = (-95 + Math.random() * 77) * (Math.PI / 180);
    const speed = 260 + Math.random() * 620;
    particle.vx = Math.cos(angle) * speed;
    particle.vy = Math.sin(angle) * speed;
  }

  const duration = 760;
  const started = performance.now();
  let previous = started;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    const elapsed = now - started;
    const progress = Math.min(1, elapsed / duration);

    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      particle.vx *= 0.985;
      particle.vy = particle.vy * 0.985 + 300 * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life = 1 - progress;

      context.globalAlpha = Math.max(0, particle.life * 0.95);
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * (1 - progress * 0.35), 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    if (progress < 1) window.requestAnimationFrame(frame);
    else context.clearRect(0, 0, width, height);
  };

  window.requestAnimationFrame(frame);
}

export function CarrotBurst({ targetUrl, redirectDelayMs = 1000 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];

    if (!reduced) {
      timers.push(
        window.setTimeout(() => {
          setBurst(true);
          if (canvasRef.current) runParticles(canvasRef.current);
        }, 200),
      );
    }

    timers.push(window.setTimeout(() => window.location.replace(targetUrl), reduced ? 400 : redirectDelayMs));

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [redirectDelayMs, targetUrl]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 200, height: 240 }}>
      <svg
        aria-hidden="true"
        className={`transition-[transform,opacity,filter] duration-500 ease-out ${
          burst
            ? "translate-x-4 -translate-y-4 scale-[1.32] opacity-0 blur-[7px]"
            : "translate-x-0 translate-y-0 scale-100 opacity-100 blur-0"
        }`}
        viewBox="-90 -150 180 260"
        width={200}
        height={240}
      >
        {/* 잎 */}
        <g fill="#5FA83A">
          <path d="M-2 -62 C-14 -96 -30 -112 -44 -120 C-30 -86 -20 -70 -6 -60 Z" />
          <path d="M2 -64 C4 -104 2 -124 -2 -140 C-8 -112 -8 -86 0 -62 Z" fill="#6FBF45" />
          <path d="M4 -62 C18 -96 32 -110 48 -118 C34 -84 22 -70 8 -60 Z" />
        </g>
        {/* 몸통 */}
        <path
          d="M0 96 C-18 74 -40 22 -40 -18 C-40 -50 -20 -66 0 -66 C20 -66 40 -50 40 -18 C40 22 18 74 0 96 Z"
          fill="#FF6F0F"
        />
        {/* 결 */}
        <g stroke="#E85F05" strokeLinecap="round" strokeWidth="5" opacity="0.55">
          <path d="M-22 -28 L-6 -22" />
          <path d="M10 -6 L26 -12" />
          <path d="M-16 20 L2 26" />
          <path d="M8 48 L20 42" />
        </g>
      </svg>
      <canvas className="pointer-events-none fixed inset-0 z-20" ref={canvasRef} />
    </div>
  );
}
