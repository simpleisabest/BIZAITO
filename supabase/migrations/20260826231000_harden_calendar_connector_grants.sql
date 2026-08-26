-- Remove Supabase default table privileges; Connector mutations stay behind owned RPCs.
revoke all on public.calendar_connector_registry,public.calendar_connections,public.external_calendars,public.external_event_mappings,public.calendar_connector_audit from anon,authenticated;
grant select on public.calendar_connector_registry,public.external_calendars,public.external_event_mappings,public.calendar_connector_audit to authenticated;
