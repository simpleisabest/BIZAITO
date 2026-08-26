-- Apply post-foundation delivery/timeline and member notification bridges locally.

create function public.notify_communication_schedule()
returns trigger language plpgsql security definer set search_path='' as $$
declare eligible_count integer; skipped_count integer;
begin
  if new.calendar_activity_id is not null and old.calendar_activity_id is null then
    select count(*) filter(where status='scheduled'),count(*) filter(where status like 'skipped_%')
      into eligible_count,skipped_count from public.communication_recipients where campaign_id=new.id;
    insert into public.member_notifications(user_id,activity_id,notification_type,title,body,deep_link)
    values(new.user_id,new.calendar_activity_id,'communication_scheduled',new.name||' 예약',eligible_count||'건 예약, '||skipped_count||'건 제외','/my/communication');
  end if;
  return new;
end $$;
create trigger communication_campaign_schedule_notification
after update of calendar_activity_id on public.communication_campaigns
for each row execute function public.notify_communication_schedule();

create or replace function public.record_communication_delivery(recipient_id_value uuid,status_value text,failure_code_value text default null)
returns void language plpgsql security definer set search_path='' as $$
declare recipient_record record; event_type_id_value uuid; activity_id_value uuid;
begin
  if status_value not in ('sent','delivered','failed') then raise exception 'INVALID_DELIVERY_STATUS'; end if;
  select r.*,c.name as campaign_name into recipient_record
    from public.communication_recipients r join public.communication_campaigns c on c.id=r.campaign_id
    where r.id=recipient_id_value for update;
  if recipient_record.id is null then raise exception 'RECIPIENT_NOT_FOUND'; end if;
  if recipient_record.status in ('sent','delivered') and status_value in ('sent','delivered') then return; end if;
  update public.communication_recipients set status=status_value,attempted_at=now(),
    delivered_at=case when status_value='delivered' then now() else delivered_at end,
    failure_code=nullif(btrim(failure_code_value),'') where id=recipient_id_value;
  if status_value in ('sent','delivered') and recipient_record.activity_id is null then
    select id into event_type_id_value from public.sales_event_types where code=case when recipient_record.channel='SMS' then 'SMS' else 'EMAIL' end;
    insert into public.sales_activities(user_id,customer_id,event_type_id,title,description,start_at,status,source,result)
    values(recipient_record.user_id,recipient_record.customer_id,event_type_id_value,recipient_record.campaign_name,'Communication delivery record',now(),'completed','system',status_value)
    returning id into activity_id_value;
    update public.communication_recipients set activity_id=activity_id_value where id=recipient_id_value;
  end if;
end $$;

revoke all on function public.record_communication_delivery(uuid,text,text) from public;
grant execute on function public.record_communication_delivery(uuid,text,text) to service_role;

comment on function public.record_communication_delivery(uuid,text,text) is 'Provider worker boundary. Successful delivery creates exactly one Unified Activity for Customer Timeline.';
