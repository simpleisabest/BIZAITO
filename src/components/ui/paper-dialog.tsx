"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

export type PaperDialogSize = "small" | "medium" | "large";
export type PaperDialogMotion = "standard" | "urgent";

type PaperDialogProps = {
  "aria-describedby"?: string;
  "aria-labelledby": string;
  children: ReactNode;
  className?: string;
  mobileSheet?: boolean;
  motion?: PaperDialogMotion;
  onRequestClose: () => void;
  open: boolean;
  size?: PaperDialogSize;
};

const sizeClassNames: Record<PaperDialogSize, string> = {
  small: "max-w-sm",
  medium: "max-w-lg",
  large: "max-w-4xl",
};

export function PaperDialog({
  "aria-describedby": ariaDescribedBy,
  "aria-labelledby": ariaLabelledBy,
  children,
  className = "",
  mobileSheet = false,
  motion = "standard",
  onRequestClose,
  open,
  size = "medium",
}: PaperDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const frameRef = useRef<number>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    if (open) {
      if (!dialog.open) {
        dialog.dataset.state = "opening";
        dialog.showModal();
      }
      frameRef.current = requestAnimationFrame(() => {
        dialog.dataset.state = "open";
      });
      return;
    }

    if (dialog.open) {
      dialog.dataset.state = "closing";
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      closeTimerRef.current = setTimeout(
        () => dialog.open && dialog.close(),
        reducedMotion ? 90 : motion === "urgent" ? 130 : 210,
      );
    }

    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [motion, open]);

  return (
    <dialog
      aria-describedby={ariaDescribedBy}
      aria-labelledby={ariaLabelledBy}
      aria-modal="true"
      className={`paper-dialog m-auto w-[calc(100%_-_2rem)] border p-0 text-foreground ${sizeClassNames[size]} ${className}`}
      data-mobile-sheet={mobileSheet ? "true" : "false"}
      data-motion={motion}
      data-state="closed"
      onCancel={(event) => {
        event.preventDefault();
        onRequestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onRequestClose();
      }}
      ref={dialogRef}
    >
      {children}
    </dialog>
  );
}
