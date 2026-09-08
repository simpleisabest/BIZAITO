"use client";

import { usePathname } from "next/navigation";
import { dispatchProductEvent } from "@/lib/analytics/client-events";

export function HelpAssistantButton({ category, className = "" }: { category: string; className?: string }) {
  const pathname = usePathname();
  return <button type="button" onClick={() => { dispatchProductEvent("help_escalation", { route: pathname, help_category: category }); window.dispatchEvent(new CustomEvent("bizaito:open-chatbot", { detail: { route: pathname, helpCategory: category } })); }} className={`min-h-11 rounded-xl bg-violet-700 px-4 text-sm font-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 ${className}`}>AI에게 물어보기</button>;
}
