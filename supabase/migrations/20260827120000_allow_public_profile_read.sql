-- Public profiles expose only explicitly safe profile fields through the public route.
create policy profiles_public_read
on public.profiles for select
to anon, authenticated
using (account_status = 'active' and username is not null);
