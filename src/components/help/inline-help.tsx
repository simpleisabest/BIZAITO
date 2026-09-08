"use client";
import Link from "next/link";
import { useState } from "react";

export function InlineHelp({slug,label,children}:{slug:string;label:string;children:string}) { const [open,setOpen]=useState(false);return <span className="relative inline-flex align-middle"><button type="button" aria-label={`${label} 도움말`} aria-expanded={open} onClick={()=>setOpen(value=>!value)} className="ml-2 grid size-11 place-items-center rounded-full text-blue-700 hover:bg-blue-50"><span aria-hidden="true" className="grid size-6 place-items-center rounded-full border-2 border-current text-xs font-black">?</span></button>{open&&<span role="dialog" aria-label={`${label} 간단 도움말`} className="absolute right-0 top-12 z-40 w-64 rounded-2xl border border-slate-200 bg-white p-4 text-left text-xs font-normal leading-5 text-slate-600 shadow-xl">{children}<Link href={`/ko/help/${slug}`} className="mt-3 flex min-h-11 items-center font-black text-blue-700">자세히 보기 →</Link></span>}</span>; }
