"use server";
import { requireMemberSession } from "@/lib/member/member-center";

export type CustomerTimelineItem={id:string;title:string;summary:string|null;occurred_at:string};
export type CustomerTimelinePage={items:CustomerTimelineItem[];nextCursor:{occurredAt:string;id:string}|null;error?:string};

export async function loadCustomerTimelinePage(customerId:string,cursor:{occurredAt:string;id:string}|null):Promise<CustomerTimelinePage>{
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(customerId))return{items:[],nextCursor:null,error:"잘못된 고객 식별자입니다."};
  const{supabase}=await requireMemberSession(`/my/customers/${customerId}`);
  const result=await supabase.rpc("customer_365_timeline",{customer_id_value:customerId,limit_value:20,cursor_occurred_at_value:cursor?.occurredAt??null,cursor_id_value:cursor?.id??null});
  if(result.error)return{items:[],nextCursor:cursor,error:"활동 기록을 불러오지 못했습니다."};
  const items=(result.data??[]) as CustomerTimelineItem[];const last=items.at(-1);
  return{items,nextCursor:items.length===20&&last?{occurredAt:last.occurred_at,id:last.id}:null};
}
