"use client";
import { useEffect } from "react";
import { trackMeasurement } from "@/lib/analytics/tracking-manager";
export function CommunityViewTracker(){useEffect(()=>{trackMeasurement("community_view");},[]);return null;}
