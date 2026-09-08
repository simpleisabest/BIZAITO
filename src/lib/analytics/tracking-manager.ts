"use client";

import { resolveJourneyPage } from "@/lib/analytics/journey";

export type ConsentSnapshot=Readonly<{essential:true;analytics:boolean;marketing:boolean}>;
export type MeasurementEvent=Readonly<{event_name:string;timestamp:string;session_id:string;route:string;locale:string;device_category:"mobile"|"tablet"|"desktop";journey_stage:string;page_type:string;utm_source?:string;utm_medium?:string;utm_campaign?:string;cta_id?:string;cta_position?:string;content_id?:string;metadata:Readonly<Record<string,string|number|boolean>>}>;
type Adapter=Readonly<{id:string;requires:"analytics"|"marketing";enabled:false;send:(event:MeasurementEvent)=>Readonly<{sent:false;reason:"DISABLED"}>}>;

const sensitiveKey=/(email|phone|name|password|otp|token|secret|api.?key|service.?role|card|address|cookie|session_value)/i;
const allowedContext=new Set(["cta_id","cta_position","content_id","article_id","qna_id","community_post_id","organization_id","center_id","role","plan","referrer","utm_source","utm_medium","utm_campaign","source","medium","campaign","content","actor_type","landing_page","feature","category","help_category","query_length","result_count","audience","context"]);
const adapters:readonly Adapter[]=["google_analytics","google_ads","meta","naver","tiktok"].map(id=>({id,requires:id==="google_analytics"?"analytics":"marketing",enabled:false as const,send:()=>({sent:false as const,reason:"DISABLED" as const})}));

function consent():ConsentSnapshot{return {essential:true,analytics:false,marketing:false};}
function sessionId(){const key="bizaito:measurement-session";let value=sessionStorage.getItem(key);if(!value){value=crypto.randomUUID();sessionStorage.setItem(key,value);}return value;}
function safeDetail(detail:Record<string,string|number|boolean>){return Object.fromEntries(Object.entries(detail).filter(([key])=>allowedContext.has(key)&&!sensitiveKey.test(key)));}
function device():MeasurementEvent["device_category"]{return innerWidth<640?"mobile":innerWidth<1024?"tablet":"desktop";}
function locale(pathname:string){const candidate=pathname.split("/").filter(Boolean)[0];return candidate&&/^[a-z]{2}(?:-[A-Z]{2})?$/.test(candidate)?candidate:"ko";}

export function trackMeasurement(eventName:string,detail:Record<string,string|number|boolean>={}){
  const route=location.pathname;const page=resolveJourneyPage(route);const url=new URL(location.href);const cleaned=safeDetail(detail);const event:MeasurementEvent={event_name:eventName,timestamp:new Date().toISOString(),session_id:sessionId(),route,locale:locale(route),device_category:device(),journey_stage:page.stage,page_type:page.pageType,utm_source:url.searchParams.get("source")??url.searchParams.get("utm_source")??undefined,utm_medium:url.searchParams.get("medium")??url.searchParams.get("utm_medium")??undefined,utm_campaign:url.searchParams.get("campaign")??url.searchParams.get("utm_campaign")??undefined,cta_id:typeof cleaned.cta_id==="string"?cleaned.cta_id:undefined,cta_position:typeof cleaned.cta_position==="string"?cleaned.cta_position:undefined,content_id:typeof cleaned.content_id==="string"?cleaned.content_id:undefined,metadata:cleaned};
  window.dispatchEvent(new CustomEvent("bizaito:measurement",{detail:event}));
  const state=consent();for(const adapter of adapters){if(adapter.enabled&&state[adapter.requires])adapter.send(event);}
  return event;
}

export function trackingSafetySnapshot(){return {consent:consent(),adapters:adapters.map(({id,enabled,requires})=>({id,enabled,requires})),sensitiveKeyFilter:true};}
