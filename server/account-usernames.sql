-- Apply once in the Supabase SQL editor before enabling username sign-in.
-- The immutable mapping contains only the lowercase login name and Auth ID.
begin;
create schema if not exists phishingshield_private;
revoke all on schema phishingshield_private from public, anon, authenticated;

create table phishingshield_private.usernames (
  username text primary key check (username ~ '^[a-z0-9_]{3,32}$'),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
alter table phishingshield_private.usernames enable row level security;
revoke all on phishingshield_private.usernames from public, anon, authenticated;

-- Reserve the handle in the same transaction as sign-up. Later display-name
-- or metadata edits must never change who owns a login identifier.
create function phishingshield_private.reserve_username()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.raw_app_meta_data ->> 'provider' = 'email'
      and new.raw_user_meta_data ->> 'login_username' is not null then
    insert into phishingshield_private.usernames (username, user_id)
    values (lower(new.raw_user_meta_data ->> 'login_username'), new.id);
  end if;
  return new;
end;
$$;
revoke all on function phishingshield_private.reserve_username() from public, anon, authenticated;
create trigger phishingshield_reserve_username after insert on auth.users
  for each row execute function phishingshield_private.reserve_username();

-- Only the server may resolve a username. Use the current Auth email, never
-- an email copied from user-editable profile data.
create function public.resolve_login_username(login_name text)
returns text language sql stable security definer set search_path = ''
as $$
  select u.email::text from phishingshield_private.usernames n
  join auth.users u on u.id = n.user_id
  where n.username = lower(login_name);
$$;
revoke all on function public.resolve_login_username(text) from public, anon, authenticated;
grant execute on function public.resolve_login_username(text) to service_role;
-- For consumer Gmail only, compare the inbox behind dot and plus aliases.
-- Keep the original address for sign-in, mail delivery and recovery.
create function phishingshield_private.mailbox(address text)
returns text language sql immutable strict set search_path = ''
as $$
  select case when split_part(lower(address), '@', 2) in ('gmail.com', 'googlemail.com')
    then replace(split_part(split_part(lower(address), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else lower(address) end;
$$;

-- Serialize competing claims even when Google and email sign-up race.
-- Leave pre-existing rows and existing owners signing in untouched.
create function phishingshield_private.check_mailbox()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  inbox text := phishingshield_private.mailbox(new.email);
begin
  if coalesce(inbox, '') = '' then return new; end if;
  if tg_op = 'UPDATE' and inbox = phishingshield_private.mailbox(old.email) then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended(inbox, 0));
  if exists (select 1 from auth.users u where u.id <> new.id
             and phishingshield_private.mailbox(u.email) = inbox) then
    raise unique_violation using message = 'Email already in use';
  end if;
  return new;
end;
$$;
revoke all on function phishingshield_private.check_mailbox() from public, anon, authenticated;
create trigger phishingshield_check_mailbox after insert or update of email on auth.users
  for each row execute function phishingshield_private.check_mailbox();

-- Recovery is only available for the exact address of a password account.
create function public.account_email_status(address text)
returns text language sql stable security definer set search_path = ''
as $$
  select case when exists (select 1 from auth.users u where lower(u.email) = lower(address)
                     and coalesce(u.encrypted_password, '') <> '') then 'password'
    when exists (select 1 from auth.users u where
      phishingshield_private.mailbox(u.email) = phishingshield_private.mailbox(address)) then 'taken'
    else 'available' end;
$$;
revoke all on function public.account_email_status(text) from public, anon, authenticated;
grant execute on function public.account_email_status(text) to service_role;
commit;
