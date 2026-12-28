alter table public.leaderboard
  add column if not exists profile_font smallint not null default 0;

alter table public.leaderboard
  drop constraint if exists leaderboard_profile_font_valid;

alter table public.leaderboard
  add constraint leaderboard_profile_font_valid
  check (profile_font >= 0 and profile_font < 30);
