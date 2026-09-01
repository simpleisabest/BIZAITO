-- target-project-ref: gzmaxvukpgxkarenrdjy
-- Rollback is invariant restoration only. Do not recreate the removed synthetic payload.

begin;

create or replace function public.reject_data_event_mutation()
returns trigger
language plpgsql
set search_path=''
as $$
begin
  raise exception 'APPEND_ONLY_DATA';
end
$$;

revoke all on function public.reject_data_event_mutation() from public;

commit;
