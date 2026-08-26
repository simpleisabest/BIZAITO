"use client";

import { useEffect, useRef, useState } from "react";

import { searchPromptQuestions } from "@/lib/search/search-prompt-questions";

const promptIntervalMs = 4_000;
const promptTransitionMs = 220;

export function AnimatedSearchPlaceholder() {
  const [promptIndex, setPromptIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const interval = window.setInterval(() => {
      setTransitioning(true);
      transitionTimer.current = setTimeout(() => {
        setPromptIndex((current) => (current + 1) % searchPromptQuestions.length);
        setTransitioning(false);
      }, promptTransitionMs);
    }, promptIntervalMs);

    return () => {
      window.clearInterval(interval);
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, []);

  return (
    <span
      aria-hidden="true"
      className="animated-search-placeholder pointer-events-none absolute inset-0 flex min-w-0 items-center px-3 text-base text-text-muted"
      data-transitioning={transitioning}
    >
      <span className="block truncate">{searchPromptQuestions[promptIndex]}</span>
    </span>
  );
}
