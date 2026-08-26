"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getGoogleAccessToken } from "@/lib/calendar/connection";
import { googleCalendarConnector } from "@/lib/calendar/google";
import { decryptCalendarToken } from "@/lib/calendar/token-vault";
import { createClient } from "@/lib/supabase/server";

async function memberClient() { const supabase=await createClient(); const {data}=await supabase.auth.getUser(); if(!data.user)redirect("/login?next=%2Fmy"); return supabase; }

export async function updateCalendarSelectionAction(formData: FormData) {
  const supabase=await memberClient(); const allIds=formData.getAll("allCalendarIds").filter((v):v is string=>typeof v==="string"); const selected=new Set(formData.getAll("calendarIds").filter((v):v is string=>typeof v==="string"));
  for(const id of allIds){const{error}=await supabase.rpc("set_external_calendar_selected",{calendar_record_id_value:id,selected_value:selected.has(id)});if(error)throw new Error("캘린더 선택을 저장하지 못했습니다.");}
  revalidatePath("/my");
}

export async function syncGoogleCalendarAction(formData: FormData) {
  const supabase=await memberClient(); const accessToken=await getGoogleAccessToken(); const days=Math.min(90,Math.max(1,Number(formData.get("rangeDays"))||90)); const from=new Date();from.setDate(from.getDate()-Math.min(days,30)); const to=new Date();to.setDate(to.getDate()+days);
  const {data:calendars,error}=await supabase.from("external_calendars").select("id,external_calendar_id").eq("selected_for_sync",true);if(error)throw new Error("선택된 캘린더를 조회하지 못했습니다.");
  for(const calendar of calendars??[]){const events=await googleCalendarConnector.listEvents(accessToken,calendar.external_calendar_id,{from:from.toISOString(),to:to.toISOString()});for(const event of events){if(event.status==="cancelled"||!event.id)continue;const start=parseEventDate(event.start);const end=parseEventDate(event.end);if(!start)continue;const attendeeSummary=(event.attendees??[]).map(item=>({responseStatus:item.responseStatus??null,self:item.self===true}));const{error:importError}=await supabase.rpc("import_google_calendar_event",{calendar_record_id_value:calendar.id,external_event_id_value:event.id,title_value:event.summary??"Google Calendar event",description_value:event.description??null,start_at_value:start,end_at_value:end,external_updated_at_value:event.updated??null,etag_value:event.etag??null,location_value:event.location??null,attendee_summary_value:attendeeSummary,provider_reminders_value:event.reminders??null,html_link_value:event.htmlLink?.startsWith("https://")?event.htmlLink:null});if(importError)throw new Error("Google 일정을 가져오지 못했습니다.");}}
  revalidatePath("/my");revalidatePath("/my/customers");
}

export async function disconnectGoogleCalendarAction() {
  const supabase=await memberClient(); const {data}=await supabase.rpc("get_google_calendar_token_ciphertext"); const connection=data?.[0];
  if(connection?.encrypted_access_token){try{const token=decryptCalendarToken(connection.encrypted_access_token);await fetch("https://oauth2.googleapis.com/revoke",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({token}),cache:"no-store",signal:AbortSignal.timeout(10000)});}catch{/* Local token removal still proceeds; no external revoke success is claimed. */}}
  const{error}=await supabase.rpc("disconnect_calendar_connection",{provider_value:"google"});if(error)throw new Error("Google Calendar 연결을 해제하지 못했습니다.");revalidatePath("/my");
}

export async function linkExternalEventCustomerAction(formData: FormData){const supabase=await memberClient();const{error}=await supabase.rpc("link_external_event_customer",{activity_id_value:required(formData,"activityId"),customer_id_value:optional(formData,"customerId")});if(error)throw new Error("고객 연결을 저장하지 못했습니다.");revalidatePath("/my");revalidatePath("/my/customers");}
export async function enableExternalReminderAction(formData: FormData){const supabase=await memberClient();const offset=Number(required(formData,"offsetMinutes"));const{error}=await supabase.rpc("enable_external_event_reminder",{activity_id_value:required(formData,"activityId"),offset_minutes_value:offset});if(error)throw new Error("BIZAITO 알림을 설정하지 못했습니다.");revalidatePath("/my");}
function parseEventDate(value: {date?:string;dateTime?:string}|undefined){const raw=value?.dateTime??(value?.date?`${value.date}T00:00:00Z`:null);if(!raw)return null;const date=new Date(raw);return Number.isNaN(date.getTime())?null:date.toISOString();}
function required(formData:FormData,key:string){const value=optional(formData,key);if(!value)throw new Error(`${key} 값이 필요합니다.`);return value;}function optional(formData:FormData,key:string){const value=formData.get(key);return typeof value==="string"&&value.trim()?value.trim():null;}
