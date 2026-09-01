-- REVIEWED ROLLBACK PROPOSAL. Clean TEST only. Never run automatically.
begin;

revoke execute on function public.ingest_data_event(uuid,text,uuid,uuid,timestamptz,text,text,text,text,jsonb,text,text,text,text,text) from anon,authenticated;

do $$
begin
  if (select count(*) from public.data_events) <> 0
     or (select count(*) from public.data_attribution_touchpoints) <> 0
     or (select count(*) from public.data_analytics_sessions) <> 0
     or (select count(*) from public.data_identity_links) <> 0 then
    raise exception 'ROLLBACK_BLOCKED_DATA_EXPORT_OR_RETENTION_DECISION_REQUIRED';
  end if;
  if exists(select customer_id from public.crm_leads group by customer_id having count(*)>1) then
    raise exception 'ROLLBACK_BLOCKED_CUSTOMER_HAS_MULTIPLE_LEADS';
  end if;
end $$;

drop function if exists public.ingest_data_event(uuid,text,uuid,uuid,timestamptz,text,text,text,text,jsonb,text,text,text,text,text);
drop trigger if exists data_attribution_touchpoints_append_only on public.data_attribution_touchpoints;
drop trigger if exists data_events_append_only on public.data_events;
drop function if exists public.reject_data_event_mutation();
drop table public.data_identity_links;
drop table public.data_attribution_touchpoints;
drop table public.data_events;
drop table public.data_analytics_sessions;
drop table public.data_event_definitions;

drop index if exists public.crm_leads_user_customer_updated_idx;
alter table public.crm_leads add constraint crm_leads_customer_id_key unique(customer_id);

-- Restoring the former activity-link functions requires the original migration bodies.
-- This is safe only after the duplicate precheck above and must be reviewed before execution.

commit;
