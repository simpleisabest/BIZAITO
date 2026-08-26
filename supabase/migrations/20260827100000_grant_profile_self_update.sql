-- Allow authenticated members to update only editable profile fields.
-- Row ownership remains enforced by profiles_update_own RLS.
grant update (display_name, username, avatar_path, bio)
on public.profiles
to authenticated;
