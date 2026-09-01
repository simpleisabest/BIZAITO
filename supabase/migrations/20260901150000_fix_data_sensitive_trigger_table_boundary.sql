-- target-project-ref: gzmaxvukpgxkarenrdjy
-- DATA Engine P1 runtime correction: trigger table boundary only.

begin;

create or replace function public.reject_sensitive_data_value()
returns trigger
language plpgsql
set search_path=''
as $$
declare payload_text text;
begin
  if TG_TABLE_NAME = 'data_events' then
    payload_text := coalesce(NEW.metadata,'{}'::jsonb)::text;
  elsif TG_TABLE_NAME = 'data_attribution_touchpoints' then
    payload_text := concat_ws(' ',NEW.source,NEW.medium,NEW.campaign,NEW.content);
  else
    raise exception 'UNEXPECTED_SENSITIVE_VALUE_TRIGGER_TABLE';
  end if;
  if payload_text ~* '[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}'
     or payload_text ~* '(^|[^0-9])(?:\+?82[- .]?)?0?1[016789][- .]?[0-9]{3,4}[- .]?[0-9]{4}([^0-9]|$)'
     or payload_text ~* '\b(Authorization|Cookie)\s*:'
     or payload_text ~* '\b(access[_ -]?token|refresh[_ -]?token|oauth[_ -]?code|session[_ -]?(id|value))\b'
     or payload_text ~* '\bBearer\s+[A-Za-z0-9._~+/-]+=*'
     or payload_text ~* '\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b'
     or payload_text ~* '\b4/[A-Za-z0-9_-]{10,}\b'
     or payload_text ~* '\bsb-[a-z0-9_-]+-auth-token\b' then
    raise exception 'SENSITIVE_VALUE_DETECTED';
  end if;
  return NEW;
end $$;

revoke all on function public.reject_sensitive_data_value() from public,anon,authenticated;

commit;
