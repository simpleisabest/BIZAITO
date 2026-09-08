"use client";
import { useEffect,useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMeasurement } from "@/lib/analytics/tracking-manager";
export function JourneyPageTracker(){const pathname=usePathname();const last=useRef("");useEffect(()=>{if(last.current===pathname)return;last.current=pathname;trackMeasurement("page_view");},[pathname]);return null;}
