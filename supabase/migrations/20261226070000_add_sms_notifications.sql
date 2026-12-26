create table if not exists public.sms_notification_preferences (
  player_id uuid primary key references auth.users(id) on delete cascade,
  phone_number text,
  sms_enabled boolean not null default false,
  sms_consent boolean not null default false,
  morning_enabled boolean not null default false,
  test_enabled boolean not null default false,
  rank_drop_enabled boolean not null default false,
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sms_phone_e164 check (
    phone_number is null or phone_number ~ '^\+[1-9][0-9]{7,14}$'
  )
);

alter table public.sms_notification_preferences enable row level security;

grant select, insert, update on public.sms_notification_preferences to authenticated;
grant select, insert, update on public.sms_notification_preferences to service_role;

create policy "Players can read their own SMS preferences"
  on public.sms_notification_preferences for select
  to authenticated
  using (player_id = (select auth.uid()));

create policy "Players can create their own SMS preferences"
  on public.sms_notification_preferences for insert
  to authenticated
  with check (player_id = (select auth.uid()));

create policy "Players can update their own SMS preferences"
  on public.sms_notification_preferences for update
  to authenticated
  using (player_id = (select auth.uid()))
  with check (player_id = (select auth.uid()));

create or replace function public.record_sms_visit()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to record a visit.';
  end if;

  insert into public.sms_notification_preferences (player_id, last_seen_at)
  values (auth.uid(), now())
  on conflict (player_id)
  do update set last_seen_at = excluded.last_seen_at;
end;
$$;

revoke all on function public.record_sms_visit() from public, anon;
grant execute on function public.record_sms_visit() to authenticated;

create table if not exists public.sms_notification_state (
  player_id uuid primary key references auth.users(id) on delete cascade,
  observed_last_seen_at timestamptz,
  last_test_reminder_day integer not null default 0,
  last_morning_sent_date date,
  last_rank integer,
  updated_at timestamptz not null default now(),
  constraint sms_test_reminder_day_valid check (
    last_test_reminder_day in (0, 1, 2, 3, 7, 10)
  ),
  constraint sms_rank_positive check (last_rank is null or last_rank > 0)
);

revoke all on public.sms_notification_state from anon, authenticated;
grant select, insert, update on public.sms_notification_state to service_role;
alter table public.sms_notification_state enable row level security;
