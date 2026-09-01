-- target-project-ref: gzmaxvukpgxkarenrdjy
-- DATA Engine P1 sensitive-value defense in depth. Clean TEST only.

begin;

create function public.reject_sensitive_data_value()
returns trigger
language plpgsql
set search_path=''
as $$
declare payload_text text;
begin
  payload_text := case
    when tg_table_name='data_events' then coalesce(new.metadata,'{}'::jsonb)::text
    else concat_ws(' ',new.source,new.medium,new.campaign,new.content)
  end;
  if payload_text ~* '[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}'
     or payload_text ~* '(^|[^0-9])(?:\+?82[- .]?)?0?1[016789][- .]?[0-9]{3,4}[- .]?[0-9]{4}([^0-9]|$)'
     or payload_text ~* '\bBearer\s+[A-Za-z0-9._~+/-]+=*'
     or payload_text ~* '\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b'
     or payload_text ~* '\b4/[A-Za-z0-9_-]{10,}\b'
     or payload_text ~* '\bsb-[a-z0-9_-]+-auth-token\b' then
    raise exception 'SENSITIVE_VALUE_DETECTED';
  end if;
  return new;
end $$;

create trigger data_events_sensitive_value_guard
before insert on public.data_events
for each row execute function public.reject_sensitive_data_value();

create trigger data_attribution_sensitive_value_guard
before insert on public.data_attribution_touchpoints
for each row execute function public.reject_sensitive_data_value();

revoke all on function public.reject_sensitive_data_value() from public;

commit;
