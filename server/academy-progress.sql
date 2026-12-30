-- Run once as the project administrator while account sync is paused.
-- Keep existing metadata until each user successfully syncs on the new service.
begin;

create table public.academy_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  results jsonb not null check (jsonb_typeof(results) = 'array'
    and jsonb_array_length(results) <= 32 and octet_length(results::text) <= 8192),
  version integer not null check (version > 0),
  generation integer not null default 0 check (generation >= 0)
);
alter table public.academy_progress enable row level security;
revoke all on public.academy_progress from public, anon, authenticated;
grant select, insert, update (results, version, generation) on public.academy_progress to authenticated;
create policy own_progress on public.academy_progress for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

insert into public.academy_progress (user_id, results, version)
select id, raw_user_meta_data -> 'academy_v1', 1
from auth.users
where jsonb_typeof(raw_user_meta_data -> 'academy_v1') = 'array';

commit;
