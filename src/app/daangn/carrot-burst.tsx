"use client";

import { useEffect, useRef } from "react";

/**
 * 당근 모임 브리지의 연출 — 선명한 당근 심볼 하나만 보여 주고 가루로 흩날린 뒤 이동한다.
 *
 * 대표님 지시(2026-12-06):
 * - "당근 로고가 깨지면 흩어지면서... 로고가 깨져" → 작은 SVG를 확대해 흐려지던 방식을 버리고,
 *   devicePixelRatio를 반영한 Canvas에 직접 또렷하게 그린다(최대 3배 해상도).
 * - 심볼이 먼저 뚜렷하게 보였다가, 그 심볼의 실제 픽셀을 그대로 입자로 삼아 오른쪽 위로 흩날린다.
 *   (번지는 blur → 입자 순서라 심볼과 가루가 끊기지 않는다.)
 * - 텍스트 없이 심볼과 흩날림만 보이게 하고, 끝나면 당근 모임 초대 링크로 이동한다.
 *
 * 이동이 막힌 환경(자동 이동 차단, 아주 느린 기기)을 위해 페이지에는 직접 누르는 링크를 따로 둔다.
 */

const HOLD_MS = 720; // 심볼을 또렷하게 보여 주는 시간
const BURST_MS = 950; // 가루로 흩날리는 시간
const ENTER_MS = 240; // 심볼이 나타나는 시간
const REDIRECT_MS = HOLD_MS + BURST_MS + 110;

/** 심볼 원본 좌표계(잎 끝 ~ 몸통 끝). */
const VIEW = { minX: -90, maxX: 90, minY: -162, maxY: 116 };

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  /** 흩날리기 시작하는 시점(0~0.3). 한꺼번에 터지지 않고 바람에 밀리듯 순차로 날린다. */
  delay: number;
};

type Glyph = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
};

function carrotPaths() {
  const body = new Path2D();
  body.moveTo(0, 112);
  body.bezierCurveTo(-15, 84, -50, 28, -54, -20);
  body.bezierCurveTo(-56, -48, -33, -64, 0, -64);
  body.bezierCurveTo(33, -64, 56, -48, 54, -20);
  body.bezierCurveTo(50, 28, 15, 84, 0, 112);
  body.closePath();

  const mid = new Path2D();
  mid.moveTo(-9, -46);
  mid.bezierCurveTo(-19, -84, -18, -124, -3, -158);
  mid.bezierCurveTo(15, -124, 13, -82, 9, -46);
  mid.closePath();

  const left = new Path2D();
  left.moveTo(-8, -40);
  left.bezierCurveTo(-30, -58, -56, -82, -84, -92);
  left.bezierCurveTo(-74, -66, -48, -44, -12, -30);
  left.closePath();

  const right = new Path2D();
  right.moveTo(8, -40);
  right.bezierCurveTo(30, -58, 56, -82, 84, -92);
  right.bezierCurveTo(74, -66, 48, -44, 12, -30);
  right.closePath();

  return { body, mid, left, right };
}

/** 심볼을 (0,0) 중심, 높이 height로 그린다. 호출한 쪽이 translate/scale을 미리 잡아 둔다. */
function paintCarrot(ctx: CanvasRenderingContext2D, height: number, paths: ReturnType<typeof carrotPaths>) {
  const scale = height / (VIEW.maxY - VIEW.minY);
  ctx.save();
  ctx.translate(0, -((VIEW.minY + VIEW.maxY) / 2));
  ctx.scale(scale, scale);

  // 잎
  ctx.fillStyle = "#4E9B33";
  ctx.fill(paths.left);
  ctx.fillStyle = "#57A93A";
  ctx.fill(paths.right);
  ctx.fillStyle = "#66B94A";
  ctx.fill(paths.mid);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-5, -52);
  ctx.bezierCurveTo(-14, -88, -14, -124, -3, -150);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12, -42);
  ctx.bezierCurveTo(-32, -62, -56, -84, -78, -90);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -42);
  ctx.bezierCurveTo(32, -62, 56, -84, 78, -90);
  ctx.stroke();

  // 몸통
  const bodyGradient = ctx.createLinearGradient(-54, -64, 54, 112);
  bodyGradient.addColorStop(0, "#FF8A3D");
  bodyGradient.addColorStop(0.45, "#FF6F0F");
  bodyGradient.addColorStop(1, "#F0610A");
  ctx.fillStyle = bodyGradient;
  ctx.fill(paths.body);

  ctx.save();
  ctx.clip(paths.body);
  const highlight = ctx.createLinearGradient(-54, 0, 10, 0);
  highlight.addColorStop(0, "rgba(255,255,255,0.22)");
  highlight.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = highlight;
  ctx.fillRect(-64, -70, 74, 200);
  const shade = ctx.createLinearGradient(20, 0, 56, 0);
  shade.addColorStop(0, "rgba(198,72,0,0)");
  shade.addColorStop(1, "rgba(198,72,0,0.18)");
  ctx.fillStyle = shade;
  ctx.fillRect(18, -70, 46, 200);
  ctx.restore();

  // 결
  ctx.strokeStyle = "rgba(214,84,3,0.34)";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  const ridges: Array<[number, number, number, number, number, number]> = [
    [-32, -34, -18, -37, -8, -31],
    [14, -18, 26, -23, 34, -17],
    [-28, 14, -14, 10, -2, 17],
    [10, 44, 22, 39, 28, 45],
    [-14, 70, -4, 66, 2, 71],
  ];
  for (const [x0, y0, x1, y1, x2, y2] of ridges) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
    ctx.stroke();
  }

  ctx.restore();
}

/** 심볼을 devicePixelRatio(최대 3배)로 그린 오프스크린 캔버스. 화면 표시와 입자 채취에 함께 쓴다. */
function buildGlyph(height: number, dpr: number, paths: ReturnType<typeof carrotPaths>): Glyph {
  const width = height * ((VIEW.maxX - VIEW.minX) / (VIEW.maxY - VIEW.minY));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const ctx = canvas.getContext("2d");
  if (!ctx) return { canvas, width, height };
  ctx.scale(dpr, dpr);
  ctx.translate(width / 2, height / 2);
  paintCarrot(ctx, height, paths);
  return { canvas, width, height };
}

/** 심볼의 실제 픽셀에서 색을 뽑아 입자로 만든다(오른쪽 위로 촤악). */
function sampleParticles(glyph: Glyph, centerX: number, centerY: number, dpr: number): Particle[] {
  const ctx = glyph.canvas.getContext("2d");
  if (!ctx) return [];
  const data = ctx.getImageData(0, 0, glyph.canvas.width, glyph.canvas.height).data;
  const step = Math.max(2, Math.round((glyph.height / 62) * dpr));
  const particles: Particle[] = [];

  for (let y = 0; y < glyph.canvas.height; y += step) {
    for (let x = 0; x < glyph.canvas.width; x += step) {
      const index = (y * glyph.canvas.width + x) * 4;
      const alpha = data[index + 3];
      if (alpha < 150) continue;

      // 화면 좌표로 옮긴다.
      const px = centerX + (x / dpr - glyph.width / 2);
      const py = centerY + (y / dpr - glyph.height / 2);

      // 오른쪽 위로 촤악: 위쪽(-84°~-14°)으로 속도를 준다. 위쪽 잎일수록 조금 더 멀리.
      const upwardBias = (centerY + glyph.height / 2 - py) / glyph.height; // 위쪽일수록 1에 가깝다
      const angle = ((-80 + Math.random() * 58) * Math.PI) / 180;
      const speed = 200 + Math.random() * 340 + upwardBias * 150;

      particles.push({
        alpha: 0.92 + Math.random() * 0.08,
        delay: Math.random() * 0.3 + (1 - upwardBias) * 0.16,
        color: `rgb(${data[index]},${data[index + 1]},${data[index + 2]})`,
        size: Math.max(1.1, step / dpr / 1.2) * (0.8 + Math.random() * 0.9),
        // 오른쪽 위 대각선으로 쏠리게 가로 성분을 더한다.
        vx: Math.cos(angle) * speed + 90 + Math.random() * 70,
        vy: Math.sin(angle) * speed,
        x: px,
        y: py,
      });
    }
  }

  return particles;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function CarrotBurst({ targetUrl }: { targetUrl: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      // 캔버스를 못 쓰는 환경에서도 이동은 한다.
      window.location.replace(targetUrl);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    const paths = carrotPaths();

    let width = 0;
    let height = 0;
    let logoHeight = 0;
    let glyph: Glyph | null = null;
    let particles: Particle[] = [];
    let frame = 0;
    let started = 0;
    let previous = 0;
    let redirectTimer = 0;

    const measure = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      // 모바일 390px에서도 크게, 데스크톱에서는 과하지 않게.
      logoHeight = Math.round(Math.min(460, Math.max(168, Math.min(width * 0.66, height * 0.5))));
      glyph = buildGlyph(logoHeight, dpr, paths);
    };

    const drawGlyph = (scale: number, alpha: number, blur: number) => {
      if (!glyph) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(width / 2, height / 2);
      ctx.scale(scale, scale);
      if (blur > 0.05 && "filter" in ctx) ctx.filter = `blur(${blur.toFixed(2)}px)`;
      ctx.drawImage(glyph.canvas, -glyph.width / 2, -glyph.height / 2, glyph.width, glyph.height);
      ctx.restore();
    };

    const draw = (now: number) => {
      const elapsed = now - started;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (elapsed < HOLD_MS) {
        // 1) 뚜렷한 심볼
        const enter = Math.min(1, elapsed / ENTER_MS);
        const eased = easeOutCubic(enter);
        drawGlyph(0.88 + 0.12 * eased, eased, 0);
      } else {
        // 2) blur → 가루
        const burst = Math.min(1, (elapsed - HOLD_MS) / BURST_MS);
        if (particles.length === 0) {
          particles = sampleParticles(glyph!, width / 2, height / 2, dpr);
        }
        const dt = Math.min(0.05, (now - previous) / 1000);
        previous = now;

        // 심볼은 잠깐 그대로 있다가 번지면서 빠르게 사라진다(마지막에는 화면이 비어야 한다).
        const ghostFade = burst < 0.12 ? 1 : Math.max(0, 1 - (burst - 0.12) / 0.58);
        drawGlyph(
          1 + burst * 0.12,
          Math.pow(ghostFade, 1.2),
          burst < 0.12 ? 0 : Math.min(1, (burst - 0.12) / 0.58) * 14,
        );

        for (const particle of particles) {
          if (burst < particle.delay) continue;
          particle.vx += 150 * dt;
          particle.vy += 240 * dt;
          particle.vx *= 0.99;
          particle.vy *= 0.994;
          particle.x += particle.vx * dt;
          particle.y += particle.vy * dt;

          // 마지막 12%는 비워 두어 화면이 다 비운 뒤에 넘어가게 한다.
          const life = Math.max(0, 1 - Math.pow(Math.min(1, burst / 0.88), 2));
          const alpha = particle.alpha * life;
          if (alpha <= 0.01) continue;

          // 바람에 끌리는 결: 진행 방향으로 짧은 꼬리를 남긴다.
          const tailX = particle.x - particle.vx * 0.018;
          const tailY = particle.y - particle.vy * 0.018;
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = particle.color;
          ctx.lineCap = "round";
          ctx.lineWidth = particle.size;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(particle.x, particle.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      if (elapsed < REDIRECT_MS) {
        frame = window.requestAnimationFrame(draw);
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
      }
    };

    measure();
    previous = performance.now();

    if (reduced) {
      // 모션 줄이기: 연출 없이 심볼만 또렷하게 두고 잠깐 뒤 이동한다.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGlyph(1, 1, 0);
      redirectTimer = window.setTimeout(() => window.location.replace(targetUrl), 900);
      return () => window.clearTimeout(redirectTimer);
    }

    started = performance.now();
    frame = window.requestAnimationFrame(draw);
    redirectTimer = window.setTimeout(() => window.location.replace(targetUrl), REDIRECT_MS);

    const onResize = () => {
      measure();
      particles = [];
      previous = performance.now();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(redirectTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [targetUrl]);

  return (
    <canvas
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      ref={canvasRef}
    />
  );
}
