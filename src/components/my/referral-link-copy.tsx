"use client";

import { useState } from "react";

export function ReferralLinkCopy({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const path = `/r/${code}`;
  async function copy() {
    await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
    setCopied(true);
  }
  return <div className="flex flex-col gap-2 sm:flex-row"><code className="min-h-11 flex-1 overflow-x-auto rounded-xl bg-surface-subtle px-4 py-3 text-sm">{path}</code><button className="min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-white" onClick={copy} type="button">{copied ? "복사됨" : "링크 복사"}</button></div>;
}
