"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

async function authenticatedClient() {
  const supabase=await createClient(); const {data,error}=await supabase.auth.getUser();
  if(error||!data.user) redirect("/login?next=%2Fmy");
  return supabase;
}

export async function createCustomerAction(formData: FormData) {
  const supabase=await authenticatedClient();
  const {data,error}=await supabase.rpc("create_crm_customer",{display_name_value:stringValue(formData,"displayName"),email_value:optionalValue(formData,"email"),phone_value:optionalValue(formData,"phone"),company_value:optionalValue(formData,"company"),source_value:optionalValue(formData,"source")});
  if(error||!data) throw new Error("고객을 생성하지 못했습니다.");
  revalidatePath("/my"); revalidatePath("/my/customers"); redirect(`/my/customers/${data}`);
}

export async function createActivityAction(formData: FormData) {
  const supabase=await authenticatedClient();
  const startAt=parseDate(formData,"startAt"); const endAt=optionalDate(formData,"endAt");
  const {error}=await supabase.rpc("create_sales_activity",{customer_id_value:optionalValue(formData,"customerId"),event_type_code_value:stringValue(formData,"eventType"),title_value:stringValue(formData,"title"),description_value:optionalValue(formData,"description"),start_at_value:startAt,end_at_value:endAt,priority_value:stringValue(formData,"priority")||"normal",source_value:"manual",next_action_value:optionalValue(formData,"nextAction"),next_action_at_value:optionalDate(formData,"nextActionAt")});
  if(error) throw new Error("일정을 생성하지 못했습니다.");
  revalidatePath("/my"); revalidatePath("/my/customers"); revalidatePath("/my/notifications");
}

export async function updateActivityAction(formData: FormData) {
  const supabase=await authenticatedClient();
  const {error}=await supabase.rpc("update_sales_activity",{activity_id_value:stringValue(formData,"activityId"),title_value:stringValue(formData,"title"),start_at_value:parseDate(formData,"startAt"),end_at_value:optionalDate(formData,"endAt"),status_value:stringValue(formData,"status"),priority_value:stringValue(formData,"priority"),result_value:optionalValue(formData,"result"),next_action_value:optionalValue(formData,"nextAction"),next_action_at_value:optionalDate(formData,"nextActionAt")});
  if(error) throw new Error("일정을 수정하지 못했습니다.");
  revalidatePath("/my"); revalidatePath("/my/customers");
}

function stringValue(formData:FormData,key:string){const value=formData.get(key); return typeof value==="string"?value.trim():"";}
function optionalValue(formData:FormData,key:string){return stringValue(formData,key)||null;}
function parseDate(formData:FormData,key:string){const value=stringValue(formData,key); const date=new Date(value); if(!value||Number.isNaN(date.getTime())) throw new Error("올바른 날짜가 필요합니다."); return date.toISOString();}
function optionalDate(formData:FormData,key:string){const value=stringValue(formData,key); if(!value)return null; const date=new Date(value); if(Number.isNaN(date.getTime()))throw new Error("올바른 날짜가 필요합니다."); return date.toISOString();}
