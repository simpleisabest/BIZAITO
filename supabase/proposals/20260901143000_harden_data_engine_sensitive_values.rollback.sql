-- REVIEWED ROLLBACK PROPOSAL. Clean TEST only.
begin;
drop trigger if exists data_attribution_sensitive_value_guard on public.data_attribution_touchpoints;
drop trigger if exists data_events_sensitive_value_guard on public.data_events;
drop function if exists public.reject_sensitive_data_value();
commit;
