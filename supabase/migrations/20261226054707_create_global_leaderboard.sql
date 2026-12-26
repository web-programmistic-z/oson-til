create table if not exists public.leaderboard (
  player_id text primary key,
  name text not null,
  score integer not null default 0 check (score >= 0),
  streak integer not null default 0 check (streak >= 0),
  active_languages text[] not null default '{}',
  avatar text,
  updated_at timestamptz not null default now(),
  constraint leaderboard_name_length check (char_length(name) between 1 and 40)
);

alter table public.leaderboard enable row level security;

grant select on public.leaderboard to anon, authenticated;
grant insert, update on public.leaderboard to authenticated;

create policy "Leaderboard visible to everyone"
  on public.leaderboard for select
  to anon, authenticated
  using (true);

create policy "Players can create their own leaderboard entry"
  on public.leaderboard for insert
  to authenticated
  with check (player_id = (select auth.uid())::text);

create policy "Players can update their own leaderboard entry"
  on public.leaderboard for update
  to authenticated
  using (player_id = (select auth.uid())::text)
  with check (player_id = (select auth.uid())::text);

create index if not exists leaderboard_score_idx
  on public.leaderboard (score desc, updated_at asc);
