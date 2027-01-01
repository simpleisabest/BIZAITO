"use client";

/**
 * 글을 클립보드에 담는다 — https·localhost가 아닌 곳(구형 웹뷰)에서도 되도록 두 길을 쓴다.
 * 1) navigator.clipboard.writeText
 * 2) textarea + execCommand("copy") 예비 길
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 아래 예비 길로 이어 간다.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
