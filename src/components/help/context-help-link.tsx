"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { contextHelpHref } from "@/lib/help/catalog";
import { dispatchProductEvent } from "@/lib/analytics/client-events";

export function ContextHelpLink({ compact=false,className="" }:{compact?:boolean;className?:string}) { const pathname=usePathname(); return <Link href={contextHelpHref(pathname)} aria-label="도움말" onClick={()=>dispatchProductEvent("help_open",{route:pathname})} className={`inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-700 ${compact?"size-[48px]":"px-3"} ${className}`}><span aria-hidden="true" className="grid size-6 place-items-center rounded-full border-2 border-current font-black">?</span>{compact?null:<span>도움말</span>}</Link>; }
