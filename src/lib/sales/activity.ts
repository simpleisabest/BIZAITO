import "server-only";

import { requireMemberSession } from "@/lib/member/member-center";
import { calendarTokenVaultConfigured } from "@/lib/calendar/token-vault";

export type SalesActivityItem = {
  customerId: string | null;
  customerName: string | null;
  description: string | null;
  endAt: string | null;
  eventType: string;
  id: string;
  nextAction: string | null;
  priority: string;
  relatedHref: string | null;
  sourceLabel: "BIZAITO" | "Google";
  result: string | null;
  startAt: string;
  status: string;
  title: string;
};

export async function getSalesDashboardData() {
  const { supabase, user } = await requireMemberSession();
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0,0,0,0);
  const todayEnd = new Date(now); todayEnd.setHours(23,59,59,999);
  const rangeStart = new Date(now); rangeStart.setFullYear(rangeStart.getFullYear()-1);
  const rangeEnd = new Date(now); rangeEnd.setFullYear(rangeEnd.getFullYear()+1);

  const [activitiesResult, customersResult, typesResult, notificationResult, campaignResult, externalMappingResult, connectionResult, externalCalendarsResult] = await Promise.all([
    supabase.from("sales_activities").select("id,customer_id,title,description,start_at,end_at,status,priority,result,next_action,event_type:sales_event_types(code),customer:crm_customers(display_name)").eq("user_id",user.id).gte("start_at",rangeStart.toISOString()).lte("start_at",rangeEnd.toISOString()).order("start_at").limit(500),
    supabase.from("crm_customers").select("id,display_name").eq("user_id",user.id).eq("status","active").order("display_name"),
    supabase.from("sales_event_types").select("code,name").eq("status","active").order("code"),
    supabase.from("member_notifications").select("id",{count:"exact",head:true}).eq("user_id",user.id).eq("status","unread"),
    supabase.from("communication_campaigns").select("calendar_activity_id").eq("user_id",user.id).not("calendar_activity_id","is",null),
    supabase.from("external_event_mappings").select("activity_id").eq("user_id",user.id).eq("external_provider","google"),
    supabase.rpc("get_calendar_connection_statuses"),
    supabase.from("external_calendars").select("id,name,is_primary,selected_for_sync").eq("user_id",user.id).order("is_primary",{ascending:false}).order("name"),
  ]);
  const campaignActivityIds = new Set((campaignResult.data ?? []).map((campaign) => campaign.calendar_activity_id));
  const googleActivityIds = new Set((externalMappingResult.data ?? []).map((mapping) => mapping.activity_id));
  const activities = (activitiesResult.data ?? []).map((row) => {
    const eventType = Array.isArray(row.event_type) ? row.event_type[0] : row.event_type;
    const customer = Array.isArray(row.customer) ? row.customer[0] : row.customer;
    return { customerId:row.customer_id,customerName:customer?.display_name??null,description:row.description,endAt:row.end_at,eventType:eventType?.code??"SYSTEM_EVENT",id:row.id,nextAction:row.next_action,priority:row.priority,relatedHref:googleActivityIds.has(row.id)?`/my/calendar/events/${row.id}`:campaignActivityIds.has(row.id)?"/my/communication":null,result:row.result,sourceLabel:googleActivityIds.has(row.id)?"Google":"BIZAITO",startAt:row.start_at,status:row.status,title:row.title } satisfies SalesActivityItem;
  });
  const today = activities.filter((item) => item.startAt >= todayStart.toISOString() && item.startAt <= todayEnd.toISOString());
  return {
    activities,
    customers: customersResult.data ?? [],
    eventTypes: typesResult.data ?? [],
    calendarConnectors: {
      calendars: externalCalendarsResult.data ?? [],
      googleConfigured: Boolean(process.env.GOOGLE_CALENDAR_CLIENT_ID && process.env.GOOGLE_CALENDAR_CLIENT_SECRET && calendarTokenVaultConfigured()),
      statuses: connectionResult.data ?? [],
    },
    summary: {
      contractUpcoming: activities.filter((item)=>item.eventType==="CONTRACT"&&item.status==="scheduled"&&item.startAt>=now.toISOString()).length,
      followUp: today.filter((item)=>item.eventType==="FOLLOW_UP"&&item.status!=="completed").length,
      hot: today.filter((item)=>item.priority==="hot"&&item.status!=="completed").length,
      incompleteTasks: today.filter((item)=>["TASK","REMINDER"].includes(item.eventType)&&item.status!=="completed").length,
      notifications: notificationResult.count ?? 0,
      todayCount: today.length,
    },
  };
}
