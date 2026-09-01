-- target-project-ref: gzmaxvukpgxkarenrdjy
-- One-time Clean TEST maintenance: removes only the approved P1 synthetic security-test event.

begin;

do $$
declare
  approved_id constant uuid := '4e5cd8de-7ae3-413c-9eb1-bfa287623335';
  matching_rows integer;
  deleted_rows integer;
begin
  select count(*)
    into matching_rows
  from public.data_events event_row
  join public.data_analytics_sessions session_row on session_row.id = event_row.session_id
  where event_row.id = approved_id
    and event_row.event_name = 'signup_started'
    and event_row.route_path = '/__test__/data-engine-p1'
    and event_row.user_id is null
    and event_row.entity_type is null
    and event_row.entity_id is null
    and session_row.user_id is null
    and not exists (
      select 1
      from public.data_attribution_touchpoints touchpoint
      where touchpoint.event_id = event_row.event_id
    );

  if matching_rows <> 1 then
    raise exception 'P1_SYNTHETIC_EVENT_PRECONDITION_FAILED';
  end if;

  create or replace function public.reject_data_event_mutation()
  returns trigger
  language plpgsql
  set search_path=''
  as $maintenance$
  begin
    if tg_table_name = 'data_events'
       and tg_op = 'DELETE'
       and current_setting('app.data_engine_p1_maintenance_id', true) = '4e5cd8de-7ae3-413c-9eb1-bfa287623335'
       and old.id = '4e5cd8de-7ae3-413c-9eb1-bfa287623335'::uuid
       and old.event_name = 'signup_started'
       and old.route_path = '/__test__/data-engine-p1'
       and old.user_id is null
       and old.entity_type is null
       and old.entity_id is null then
      return old;
    end if;
    raise exception 'APPEND_ONLY_DATA';
  end
  $maintenance$;

  perform set_config('app.data_engine_p1_maintenance_id', approved_id::text, true);
  delete from public.data_events where id = approved_id;
  get diagnostics deleted_rows = row_count;

  if deleted_rows <> 1 then
    raise exception 'P1_SYNTHETIC_EVENT_DELETE_COUNT_INVALID';
  end if;

  create or replace function public.reject_data_event_mutation()
  returns trigger
  language plpgsql
  set search_path=''
  as $append_only$
  begin
    raise exception 'APPEND_ONLY_DATA';
  end
  $append_only$;

  raise notice 'P1 synthetic security-test cleanup completed: approved record removed, rows=1';
end
$$;

revoke all on function public.reject_data_event_mutation() from public;

commit;
