"use client";

import { useEffect } from "react";

type Props = {
  /** 기본 프레임 (브랜드 심볼) */
  open: string;
  /** 눈을 감은 프레임이 있으면 그 프레임을, 없으면 살짝 꺼지는 '윙크' 모션을 쓴다. */
  blink?: string;
  size?: number;
  period?: number;
};

/**
 * 브랜드 심볼 파비콘을 살아 움직이게 만든다.
 * 4초 주기로 숨쉬듯 커졌다 작아지고, 중간에 한 번 짧게 꺼지는 동작(블링크)을 넣는다.
 */
export function DynamicFavicon({ open, blink, size = 48, period = 4000 }: Props) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const setIcon = (href: string) => {
      const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]'));
      if (links.length === 0) {
        const created = document.createElement("link");
        created.rel = "icon";
        document.head.appendChild(created);
        links.push(created);
      }
      for (const link of links) {
        link.type = "image/png";
        link.href = href;
        link.removeAttribute("sizes");
      }
    };

    // /neora 는 공식 보라빛 N 아이콘(페이지 metadata)을 그대로 탭 아이콘으로 쓴다.
    // 브라우저가 먼저 잡은 기본 favicon.ico 까지 확실히 덮어쓴다.
    // Next metadata 가 hydrate 뒤에 icon link 를 다시 넣는 경우가 있어 두 번 더 맞춘다.
    if (window.location.pathname === "/neora" || window.location.pathname.startsWith("/neora/")) {
      const neoraIcon = "/brand/neora/neora-icon-192.png?v=20261209b";
      setIcon(neoraIcon);
      const timers = [300, 1200].map((ms) => window.setTimeout(() => setIcon(neoraIcon), ms));
      return () => timers.forEach((timer) => window.clearTimeout(timer));
    }

    const frames: (HTMLImageElement | null)[] = [null, null];
    const load = (src: string, index: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          frames[index] = img;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    const paint = (image: HTMLImageElement, scale: number, alpha = 1) => {
      const drawSize = size * scale;
      ctx.clearRect(0, 0, size, size);
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, (size - drawSize) / 2, (size - drawSize) / 2, drawSize, drawSize);
      ctx.globalAlpha = 1;
      setIcon(canvas.toDataURL("image/png"));
    };

    let timer: number | undefined;
    let stopped = false;
    const start = () => {
      const startedAt = performance.now();
      const tick = () => {
        if (stopped || !frames[0]) return;
        const phase = ((performance.now() - startedAt) % period) / period;
        const scale = 1 + 0.05 * Math.sin(phase * Math.PI * 2);
        const blinking = phase > 0.86 && phase < 0.93;
        if (blinking) {
          if (frames[1]) paint(frames[1], scale * 0.96);
          else paint(frames[0], scale * 0.92, 0.45);
        } else {
          paint(frames[0], scale);
        }
        timer = window.setTimeout(tick, 180);
      };
      tick();
    };

    Promise.all([load(open, 0), blink ? load(blink, 1) : Promise.resolve()]).then(() => {
      if (!frames[0]) return;
      if (reduced) {
        paint(frames[0], 1);
        return;
      }
      start();
    });

    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [open, blink, size, period]);

  return null;
}
