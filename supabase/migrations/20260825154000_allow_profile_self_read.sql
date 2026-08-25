-- LESSON 07: authenticated users may read only their own application profile.
-- This supports OAuth callback membership checks without exposing other profiles.

create policy profiles_select_own
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);
