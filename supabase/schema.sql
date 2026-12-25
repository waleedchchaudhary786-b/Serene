-- Serene database. Safe to run more than once in the Supabase SQL editor.

create extension if not exists pgcrypto;

-- Profiles and roles --------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  pseudonym text not null default 'Quiet Visitor',
  role text not null default 'member' check (role in ('member','moderator','owner')),
  created_at timestamptz default now()
);
alter table profiles enable row level security;
drop policy if exists "read own profile" on profiles;
create policy "read own profile" on profiles for select using (auth.uid() = id);

create or replace function is_staff() returns boolean language sql stable security definer as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('moderator','owner'))
$$;

-- Helplines -----------------------------------------------------------------
create table if not exists helplines (
  id text primary key,
  name text not null, country text not null, kind text not null,
  phone text, tel text, url text, hours text not null, is_free boolean,
  who text not null, note text, verified text not null, source text not null,
  sort int default 0, active boolean default true
);
alter table helplines enable row level security;
drop policy if exists "anyone reads helplines" on helplines;
create policy "anyone reads helplines" on helplines for select using (active);
drop policy if exists "owners edit helplines" on helplines;
create policy "owners edit helplines" on helplines for all using (is_staff()) with check (is_staff());

-- Community -----------------------------------------------------------------
create table if not exists banned_terms (term text primary key);
insert into banned_terms(term) values ('how to kill'),('how to die'),('dosage'),('kys') on conflict do nothing;

create table if not exists crisis_terms (term text primary key);
insert into crisis_terms(term) values ('kill myself'),('end my life'),('suicide'),('suicidal'),('want to die'),('self harm'),
  ('hurt myself'),('khudkushi'),('khud kushi'),('marna chahta'),('marna chahti'),('خودکشی'),('khudkhushi'),('khudkashi'),('mrna chahta'),('mrna chahti'),('mar jana chah'),('marne ka dil'),('jeena nahi'),('nahi jeena'),('zindagi khatam') on conflict do nothing;
-- the word lists are read only by the moderation functions below (which run as the owner), never by visitors
alter table banned_terms enable row level security;
alter table crisis_terms enable row level security;

create table if not exists community_posts (
  id uuid primary key default gen_random_uuid(),
  layer text not null check (layer in ('helped','checkin')),
  prompt_id int,
  pseudonym text not null check (char_length(pseudonym) between 2 and 40),
  body text not null check (char_length(body) between 3 and 400),
  hearts int not null default 0,
  status text not null default 'published' check (status in ('published','held','removed')),
  author_id uuid default auth.uid(),
  created_at timestamptz default now(),
  edited_at timestamptz
);
alter table community_posts enable row level security;
drop policy if exists "read published" on community_posts;
create policy "read published" on community_posts for select using (status = 'published' or is_staff());
drop policy if exists "anyone posts" on community_posts;
create policy "anyone posts" on community_posts for insert with check (status = 'published' and hearts = 0);
drop policy if exists "staff moderate" on community_posts;
create policy "staff moderate" on community_posts for update using (is_staff());

-- Second line of moderation: crisis notes are held (never published), banned terms are rejected.
create or replace function moderate_post() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from banned_terms where lower(new.body) like '%' || term || '%') then
    raise exception 'post_blocked';
  end if;
  if exists (select 1 from crisis_terms where lower(new.body) like '%' || term || '%') then
    new.status := 'held';
  end if;
  return new;
end $$;
drop trigger if exists moderate_post on community_posts;
create trigger moderate_post before insert on community_posts for each row execute function moderate_post();

create or replace function heart_post(post_id uuid) returns void language sql security definer as $$
  update community_posts set hearts = hearts + 1 where id = post_id and status = 'published';
$$;

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references community_posts on delete cascade,
  created_at timestamptz default now()
);
alter table reports enable row level security;
drop policy if exists "anyone reports" on reports;
create policy "anyone reports" on reports for insert with check (true);
drop policy if exists "staff read reports" on reports;
create policy "staff read reports" on reports for select using (is_staff());

-- Live updates for the community wall
do $$ begin
  alter publication supabase_realtime add table community_posts;
exception when others then null; end $$;

-- Owners and moderators: see "Staff" at the end of this file.


-- ═══ Forum ═════════════════════════════════════════════════════════════════
-- Needs: Authentication → Sign In / Providers → "Allow anonymous sign-ins" turned on.

create table if not exists forum_threads (
  id uuid primary key default gen_random_uuid(),
  space text not null check (space in ('helped','checkin','sleep','pressure','home','vent')),
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 3 and 1500),
  pseudonym text not null check (char_length(pseudonym) between 2 and 40),
  author uuid not null default auth.uid(),
  hearts int not null default 0, alones int not null default 0, calms int not null default 0,
  reply_count int not null default 0,
  status text not null default 'published' check (status in ('published','held','removed')),
  created_at timestamptz default now(), edited_at timestamptz
);
create table if not exists forum_replies (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references forum_threads on delete cascade,
  parent_id uuid references forum_replies on delete cascade,
  body text not null check (char_length(body) between 2 and 800),
  pseudonym text not null check (char_length(pseudonym) between 2 and 40),
  author uuid not null default auth.uid(),
  hearts int not null default 0, helpful boolean not null default false,
  status text not null default 'published' check (status in ('published','held','removed')),
  created_at timestamptz default now(), edited_at timestamptz
);
create table if not exists forum_reactions (target uuid not null, kind text not null, user_id uuid not null default auth.uid(), primary key (target, kind, user_id));
create table if not exists forum_reports (id uuid primary key default gen_random_uuid(), target_id uuid not null, reporter uuid default auth.uid(), created_at timestamptz default now());

alter table forum_threads enable row level security;
alter table forum_replies enable row level security;
alter table forum_reactions enable row level security;
alter table forum_reports enable row level security;

drop policy if exists "read threads" on forum_threads;
create policy "read threads" on forum_threads for select using (status = 'published' or author = auth.uid() or is_staff());
drop policy if exists "post threads" on forum_threads;
create policy "post threads" on forum_threads for insert with check (author = auth.uid());
drop policy if exists "edit own threads" on forum_threads;
create policy "edit own threads" on forum_threads for update using (author = auth.uid() or is_staff());
drop policy if exists "delete own threads" on forum_threads;
create policy "delete own threads" on forum_threads for delete using (author = auth.uid() or is_staff());

drop policy if exists "read replies" on forum_replies;
create policy "read replies" on forum_replies for select using (status = 'published' or author = auth.uid() or is_staff());
drop policy if exists "post replies" on forum_replies;
create policy "post replies" on forum_replies for insert with check (author = auth.uid());
drop policy if exists "edit own replies" on forum_replies;
create policy "edit own replies" on forum_replies for update using (author = auth.uid() or is_staff());
drop policy if exists "delete own replies" on forum_replies;
create policy "delete own replies" on forum_replies for delete using (author = auth.uid() or is_staff());

drop policy if exists "own reactions" on forum_reactions;
create policy "own reactions" on forum_reactions for select using (user_id = auth.uid());
drop policy if exists "report anything" on forum_reports;
create policy "report anything" on forum_reports for insert with check (true);
drop policy if exists "staff read forum reports" on forum_reports;
create policy "staff read forum reports" on forum_reports for select using (is_staff());

-- Pre-moderation: new posts wait for a moderator before anyone else sees them (turn off in forum_config).
-- Authors always see their own posts, with a "waiting" badge. Crisis language is held privately for a moderator.
alter table forum_threads drop constraint if exists forum_threads_status_check;
alter table forum_threads add constraint forum_threads_status_check check (status in ('pending','published','held','removed'));
alter table forum_threads alter column status set default 'pending';
alter table forum_replies drop constraint if exists forum_replies_status_check;
alter table forum_replies add constraint forum_replies_status_check check (status in ('pending','published','held','removed'));
alter table forum_replies alter column status set default 'pending';
alter table forum_threads add column if not exists cw boolean not null default false;
alter table forum_replies add column if not exists cw boolean not null default false;
create table if not exists forum_config (id int primary key default 1 check (id = 1), premoderate boolean not null default true);
insert into forum_config(id) values (1) on conflict do nothing;
alter table forum_config enable row level security;
drop policy if exists "staff config" on forum_config;
create policy "staff config" on forum_config for all using (is_staff()) with check (is_staff());

-- Moderation on every insert and edit: banned terms are refused, crisis language is held (never published),
-- everything else waits for review when pre-moderation is on. An author's edit goes back into the queue.
create or replace function moderate_forum() returns trigger language plpgsql security definer set search_path = public as $$
declare
  j jsonb := to_jsonb(new);
  txt text := lower(coalesce(j->>'body', '') || ' ' || coalesce(j->>'title', ''));
  premod boolean := coalesce((select premoderate from forum_config where id = 1), true);
  staff boolean := is_staff() or auth.uid() is null; -- moderators, or the dashboard and service role (RLS stops anyone else without a session)
  rpc boolean := coalesce(current_setting('sukoon.rpc', true), '') = '1';
begin
  if exists (select 1 from banned_terms where txt like '%' || term || '%') then raise exception 'post_blocked'; end if;
  if tg_op = 'INSERT' then
    new.author := auth.uid();
    new.status := case when exists (select 1 from crisis_terms where txt like '%' || term || '%') then 'held' when premod then 'pending' else 'published' end;
  elsif not rpc then
    -- counts and helpful marks only change through the functions below
    if tg_table_name = 'forum_threads' then new.hearts := old.hearts; new.alones := old.alones; new.calms := old.calms; new.reply_count := old.reply_count;
    else new.hearts := old.hearts; new.helpful := old.helpful; end if;
    new.author := old.author;
    if not staff then
      new.status := old.status; -- only moderators change status
      if (to_jsonb(new)->>'body') is distinct from (to_jsonb(old)->>'body') or (to_jsonb(new)->>'title') is distinct from (to_jsonb(old)->>'title') then
        new.status := case when exists (select 1 from crisis_terms where txt like '%' || term || '%') then 'held'
                           when premod and old.status <> 'removed' then 'pending' else old.status end;
      end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists moderate_forum_t on forum_threads;
create trigger moderate_forum_t before insert or update on forum_threads for each row execute function moderate_forum();
drop trigger if exists moderate_forum_r on forum_replies;
create trigger moderate_forum_r before insert or update on forum_replies for each row execute function moderate_forum();

create or replace function bump_reply_count() returns trigger language plpgsql security definer as $$
declare t uuid := coalesce(new.thread_id, old.thread_id);
begin
  -- counts only replies everyone can read, so a reply waiting for review never shows as "1 reply" to others
  perform set_config('sukoon.rpc', '1', true);
  update forum_threads set reply_count = (select count(*) from forum_replies where thread_id = t and status = 'published') where id = t;
  return null;
end $$;
drop trigger if exists reply_count on forum_replies;
create trigger reply_count after insert or delete or update of status on forum_replies for each row execute function bump_reply_count();
-- bring existing counts in line once
update forum_threads t set reply_count = (select count(*) from forum_replies r where r.thread_id = t.id and r.status = 'published');

create or replace function forum_react(target uuid, kind text) returns void language plpgsql security definer as $$
begin
  insert into forum_reactions(target, kind, user_id) values (target, kind, auth.uid()) on conflict do nothing;
  if not found then return; end if;
  perform set_config('sukoon.rpc', '1', true);
  if kind = 'heart' then update forum_threads set hearts = hearts + 1 where id = target;
  elsif kind = 'alone' then update forum_threads set alones = alones + 1 where id = target;
  elsif kind = 'calm' then update forum_threads set calms = calms + 1 where id = target;
  elsif kind = 'reply-heart' then update forum_replies set hearts = hearts + 1 where id = target; end if;
end $$;

create or replace function mark_helpful(reply_id uuid, value boolean) returns void language plpgsql security definer as $$
begin
  perform set_config('sukoon.rpc', '1', true);
  update forum_replies r set helpful = value from forum_threads t
   where r.id = reply_id and t.id = r.thread_id and t.author = auth.uid();
end $$;

-- Companion usage limits. Only the companion edge function (service role) can touch this.
create table if not exists companion_usage (
  user_id uuid not null, day date not null default current_date,
  n int not null default 0, minute timestamptz, m int not null default 0,
  primary key (user_id, day)
);
alter table companion_usage enable row level security;

create or replace function companion_allow(uid uuid, per_min int, per_day int, site_day int) returns text
language plpgsql security definer set search_path = public as $$
declare _n int; _m int; _site int;
begin
  select coalesce(sum(n), 0) into _site from companion_usage where day = current_date;
  if _site >= site_day then return 'site_day'; end if;
  insert into companion_usage(user_id, day, n, minute, m) values (uid, current_date, 1, date_trunc('minute', now()), 1)
  on conflict (user_id, day) do update set
    n = companion_usage.n + 1,
    m = case when companion_usage.minute = date_trunc('minute', now()) then companion_usage.m + 1 else 1 end,
    minute = date_trunc('minute', now())
  returning n, m into _n, _m;
  if _m > per_min then return 'per_minute'; end if;
  if _n > per_day then return 'per_day'; end if;
  return 'ok';
end $$;
revoke all on function companion_allow(uuid, int, int, int) from public, anon, authenticated;
grant execute on function companion_allow(uuid, int, int, int) to service_role;
-- Old usage rows are only needed for today; clear them now and then.
delete from companion_usage where day < current_date - 7;

do $$ begin alter publication supabase_realtime add table forum_threads; exception when others then null; end $$;
do $$ begin alter publication supabase_realtime add table forum_replies; exception when others then null; end $$;

-- ═══ Staff: one owner, and moderators ═════════════════════════════════════
-- Owner: everything, including who is staff, the helplines list and forum settings.
-- Moderator: reads the queue, publishes or removes posts and replies, clears reports.
-- Who is staff lives only in the staff_emails table. Add people from the SQL editor or the site's /staff page,
-- never in this file, so no address is ever published with the code. Staff sign in on /staff with an email link.
create table if not exists staff_emails (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('moderator','owner')),
  added_at timestamptz default now()
);
alter table staff_emails enable row level security;

create or replace function is_owner() returns boolean language sql stable security definer as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'owner')
$$;
drop policy if exists "owners manage staff" on staff_emails;
create policy "owners manage staff" on staff_emails for all using (is_owner()) with check (is_owner());

-- An account's role always follows the list: on first sign-in, on an email change, and whenever the list changes.
create or replace function sync_staff_role(uid uuid, mail text) returns void language plpgsql security definer set search_path = public as $$
declare r text := coalesce((select role from staff_emails where email = lower(mail)), 'member');
begin
  if uid is null then return; end if;
  insert into profiles (id, role) values (uid, r) on conflict (id) do update set role = excluded.role;
end $$;

create or replace function staff_on_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  begin perform sync_staff_role(new.id, new.email); exception when others then null; end; -- never block a sign-in
  return new;
end $$;
drop trigger if exists staff_on_user on auth.users;
create trigger staff_on_user after insert or update of email on auth.users for each row execute function staff_on_user();

create or replace function staff_on_list() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform sync_staff_role(u.id, u.email) from auth.users u
   where lower(u.email) in (lower(coalesce(new.email, '')), lower(coalesce(old.email, '')));
  return null;
end $$;
drop trigger if exists staff_on_list on staff_emails;
create trigger staff_on_list after insert or update or delete on staff_emails for each row execute function staff_on_list();

-- Only the owner changes the helplines list and forum settings
drop policy if exists "owners edit helplines" on helplines;
create policy "owners edit helplines" on helplines for all using (is_owner()) with check (is_owner());
drop policy if exists "staff config" on forum_config;
drop policy if exists "staff read config" on forum_config;
create policy "staff read config" on forum_config for select using (is_staff());
drop policy if exists "owner config" on forum_config;
create policy "owner config" on forum_config for update using (is_owner()) with check (is_owner());

-- Moderators clear reports once they have dealt with them
drop policy if exists "staff clear forum reports" on forum_reports;
create policy "staff clear forum reports" on forum_reports for delete using (is_staff());
drop policy if exists "staff clear reports" on reports;
create policy "staff clear reports" on reports for delete using (is_staff());

-- ═══ Main admin ═══════════════════════════════════════════════════════════
-- Every owner can do everything, but one owner is the main admin: the only one who can add, demote or remove
-- other owners, and nobody can demote or remove the main admin. Set the main admin from the SQL editor.
alter table staff_emails add column if not exists main boolean not null default false;
create unique index if not exists one_main_admin on staff_emails (main) where main;

create or replace function is_main_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff_emails s join auth.users u on lower(u.email) = s.email where u.id = auth.uid() and s.main)
$$;

create or replace function guard_staff() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return coalesce(new, old); end if; -- the SQL editor and service role may do anything
  if tg_op in ('UPDATE','DELETE') and old.main then raise exception 'The main admin can only be changed from the database.'; end if;
  if tg_op in ('INSERT','UPDATE') and new.main then raise exception 'The main admin can only be set from the database.'; end if;
  if not is_main_admin() and ((tg_op <> 'INSERT' and old.role = 'owner') or (tg_op <> 'DELETE' and new.role = 'owner')) then
    raise exception 'Only the main admin can add, change or remove owners.';
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists guard_staff on staff_emails;
create trigger guard_staff before insert or update or delete on staff_emails for each row execute function guard_staff();

-- ═══ Site updates ═════════════════════════════════════════════════════════
-- Short announcements the owners post from /staff. Everyone can read published ones; only owners write.
create table if not exists site_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 90),
  body text not null default '' check (char_length(body) <= 600),
  link text check (link is null or link ~ '^/'),
  published boolean not null default true,
  author_email text,
  created_at timestamptz not null default now()
);
alter table site_updates enable row level security;
drop policy if exists "read updates" on site_updates;
create policy "read updates" on site_updates for select using (published or is_owner());
drop policy if exists "owners write updates" on site_updates;
create policy "owners write updates" on site_updates for all using (is_owner()) with check (is_owner());

-- ═══ Practice board: a weekly, opt-in leaderboard ══════════════════════════════
-- Only people who join appear. A player has a generated nickname (from fixed word lists, never typed, so nothing
-- offensive can be posted) and one row per day with that day's points. Nothing about what they did is stored.
-- Days are Pakistan days. The server only accepts today's points, capped at 50, and never lowers them.
create table if not exists practice_players (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  nickname text not null,
  joined_at timestamptz default now()
);
create table if not exists practice_days (
  player uuid not null references practice_players(id) on delete cascade,
  day date not null,
  points int not null check (points between 0 and 50),
  primary key (player, day)
);
alter table practice_players enable row level security;
alter table practice_days enable row level security;
-- No direct reads or writes: everything goes through the functions below.
revoke all on practice_players, practice_days from anon, authenticated;

create or replace function board_today() returns date language sql stable as $$ select (now() at time zone 'Asia/Karachi')::date $$;

create or replace function join_board(p_nick text) returns void language plpgsql security definer set search_path = public as $$
declare a text; n text;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  a := split_part(p_nick, ' ', 1); n := split_part(p_nick, ' ', 2);
  if p_nick <> a || ' ' || n
     or a <> all (array['Quiet','Gentle','Steady','Soft','Brave','Calm','Slow','Warm','Kind','Patient','Bright','Still','Golden','Hopeful','Clear','Easy'])
     or n <> all (array['River','Lantern','Willow','Harbour','Sparrow','Meadow','Pebble','Cedar','Tide','Ember','Kite','Moon','Orchard','Heron','Comet','Breeze'])
  then raise exception 'Pick one of the offered nicknames.'; end if;
  insert into practice_players (id, nickname) values (auth.uid(), p_nick)
  on conflict (id) do update set nickname = excluded.nickname;
end $$;

create or replace function record_practice(p_points int) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from practice_players where id = auth.uid()) then return; end if;
  insert into practice_days (player, day, points) values (auth.uid(), board_today(), least(greatest(p_points, 0), 50))
  on conflict (player, day) do update set points = greatest(practice_days.points, excluded.points);
end $$;

create or replace function leave_board() returns void language sql security definer set search_path = public as $$
  delete from practice_players where id = auth.uid()
$$;

-- This week (Monday to Sunday, Pakistan time): the top 20, plus you if you are further down.
-- Ranked by days practised first, then points, so steady beats a lot at once.
create or replace function weekly_board() returns table (rank int, nickname text, days int, points int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with wk as (select date_trunc('week', board_today())::date as start),
  tally as (
    select p.id, p.nickname, count(d.day)::int as days, coalesce(sum(d.points), 0)::int as points
    from practice_players p join practice_days d on d.player = p.id, wk
    where d.day >= wk.start and d.day < wk.start + 7 and d.points > 0
    group by p.id, p.nickname
  ),
  ranked as (select rank() over (order by days desc, points desc)::int as rank, id, nickname, days, points from tally)
  select rank, nickname, days, points, id = auth.uid() from ranked
  where rank <= 20 or id = auth.uid()
  order by rank, nickname
$$;
grant execute on function join_board(text), record_practice(int), leave_board(), weekly_board() to authenticated;


-- ═══ Notifications ═════════════════════════════════════════════════════════
-- Opt-in pushes, sent by the "push" edge function (see SETUP.md, Notifications). What is kept: the browser's push
-- address and keys, the chosen check-in time, time zone, language and which alerts are on. Never anything anyone wrote.
-- Lock-screen words are always neutral ("Someone replied to you"). Community pushes wait out quiet hours (23:00 to 08:00
-- in the person's own time zone), at most one an hour per person, and at most one "helped" per post per day.

create table if not exists push_subscriptions (
  endpoint text primary key check (endpoint like 'https://%' and char_length(endpoint) < 1000),
  p256dh text not null check (char_length(p256dh) < 200),
  auth text not null check (char_length(auth) < 100),
  user_id uuid not null default auth.uid(),
  checkin_time time,
  tz text not null default 'Asia/Karachi',
  lang text not null default 'en' check (lang in ('en', 'ur')),
  want_replies boolean not null default false,
  want_helped boolean not null default false,
  last_checkin date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user on push_subscriptions (user_id);

create table if not exists push_queue (
  id bigserial primary key,
  user_id uuid not null,
  kind text not null check (kind in ('reply', 'helped')),
  target uuid not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists push_queue_waiting on push_queue (user_id) where sent_at is null;

alter table push_subscriptions enable row level security;
alter table push_queue enable row level security;
-- people can see and remove their own subscription; saving goes through save_push(). The queue has no policies:
-- nobody but the service role can read it.
drop policy if exists "own push read" on push_subscriptions;
create policy "own push read" on push_subscriptions for select using (user_id = auth.uid());
drop policy if exists "own push delete" on push_subscriptions;
create policy "own push delete" on push_subscriptions for delete using (user_id = auth.uid());
revoke all on push_queue from anon, authenticated;
revoke insert, update on push_subscriptions from anon, authenticated;

-- Save (or move to this session) one browser's subscription with its settings.
create or replace function save_push(p_endpoint text, p_p256dh text, p_auth text, p_checkin time, p_tz text, p_lang text, p_replies boolean, p_helped boolean)
returns void language plpgsql security definer set search_path = public as $$
declare tz text := case when exists (select 1 from pg_timezone_names where name = p_tz) then p_tz else 'Asia/Karachi' end;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  insert into push_subscriptions (endpoint, p256dh, auth, user_id, checkin_time, tz, lang, want_replies, want_helped)
  values (p_endpoint, p_p256dh, p_auth, auth.uid(), p_checkin, tz, case when p_lang = 'ur' then 'ur' else 'en' end, coalesce(p_replies, false), coalesce(p_helped, false))
  on conflict (endpoint) do update set
    p256dh = excluded.p256dh, auth = excluded.auth, user_id = excluded.user_id, tz = excluded.tz, lang = excluded.lang,
    want_replies = excluded.want_replies, want_helped = excluded.want_helped, updated_at = now(),
    -- a new time means today's check-in can still come; the same time keeps today's "already sent"
    last_checkin = case when push_subscriptions.checkin_time is not distinct from excluded.checkin_time then push_subscriptions.last_checkin end,
    checkin_time = excluded.checkin_time;
end $$;

create or replace function drop_push(p_endpoint text) returns void language sql security definer set search_path = public as $$
  delete from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid()
$$;
revoke execute on function save_push(text, text, text, time, text, text, boolean, boolean), drop_push(text) from public, anon;
grant execute on function save_push(text, text, text, time, text, text, boolean, boolean), drop_push(text) to authenticated;

-- A reply became visible: tell the thread's author and, for a reply to a reply, that reply's author. Never yourself.
create or replace function queue_reply_push() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status <> 'published' or (tg_op = 'UPDATE' and old.status = 'published') then return null; end if;
  insert into push_queue (user_id, kind, target)
  select distinct who, 'reply', new.thread_id from (
    select author as who from forum_threads where id = new.thread_id
    union select author from forum_replies where id = new.parent_id
  ) w
  where who is distinct from new.author
    and exists (select 1 from push_subscriptions s where s.user_id = who and s.want_replies)
    -- one waiting reply alert per thread is enough
    and not exists (select 1 from push_queue q where q.user_id = who and q.kind = 'reply' and q.target = new.thread_id and q.sent_at is null);
  return null;
end $$;
drop trigger if exists queue_reply_push on forum_replies;
create trigger queue_reply_push after insert or update of status on forum_replies for each row execute function queue_reply_push();

-- "This helped" on a thread, or a heart on a reply: at most one helped alert per post per day.
create or replace function queue_helped_push() returns trigger language plpgsql security definer set search_path = public as $$
declare who uuid;
begin
  if new.kind = 'heart' then select author into who from forum_threads where id = new.target and status = 'published';
  elsif new.kind = 'reply-heart' then select author into who from forum_replies where id = new.target and status = 'published';
  else return null; end if;
  if who is null or who = new.user_id then return null; end if;
  if not exists (select 1 from push_subscriptions s where s.user_id = who and s.want_helped) then return null; end if;
  if exists (select 1 from push_queue q where q.user_id = who and q.kind = 'helped' and q.target = new.target and q.created_at > now() - interval '1 day') then return null; end if;
  insert into push_queue (user_id, kind, target) values (who, 'helped', new.target);
  return null;
end $$;
drop trigger if exists queue_helped_push on forum_reactions;
create trigger queue_helped_push after insert on forum_reactions for each row execute function queue_helped_push();

-- For the push edge function only (service role). Claims what is due now and returns one row per message to send:
--  · check-ins whose time passed in the last 10 minutes in the subscriber's time zone, once per day
--  · waiting community alerts, outside quiet hours and no more than one an hour per person, a reply alert winning over helped
-- Claiming marks them sent straight away, so two runs at once never send the same message twice.
create or replace function due_pushes(p_now timestamptz default now())
returns table (endpoint text, p256dh text, auth text, kind text, lang text)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then raise exception 'service_role_only'; end if;

  return query
  with c as (
    select s.endpoint, (p_now at time zone s.tz) as local_now, s.checkin_time
    from push_subscriptions s where s.checkin_time is not null
  ), d as (
    select c.endpoint, (c.local_now - make_interval(mins => m.mins))::date as occurs
    from c, lateral (select (mod(((extract(epoch from (c.local_now::time - c.checkin_time)) / 60)::int + 1440), 1440)) as mins) m
    where m.mins < 10
  ), upd as (
    update push_subscriptions s set last_checkin = d.occurs from d
    where s.endpoint = d.endpoint and s.last_checkin is distinct from d.occurs
    returning s.endpoint, s.p256dh, s.auth, s.lang
  )
  select upd.endpoint, upd.p256dh, upd.auth, 'checkin'::text, upd.lang from upd;

  return query
  with people as (
    select q.user_id,
           bool_or(q.kind = 'reply' and s.want_replies) as reply,
           bool_or(q.kind = 'helped' and s.want_helped) as helped
    from push_queue q join push_subscriptions s on s.user_id = q.user_id
    where q.sent_at is null
      and extract(hour from (p_now at time zone s.tz)) between 8 and 22
      and not exists (select 1 from push_queue p where p.user_id = q.user_id and p.sent_at > p_now - interval '1 hour')
    group by q.user_id
    having bool_or(q.kind = 'reply' and s.want_replies) or bool_or(q.kind = 'helped' and s.want_helped)
  ), claimed as (
    update push_queue q set sent_at = p_now from people
    where q.user_id = people.user_id and q.sent_at is null
    returning q.user_id
  ), go as (
    select distinct p.user_id, case when p.reply then 'reply' else 'helped' end as kind
    from people p where exists (select 1 from claimed where claimed.user_id = p.user_id)
  )
  select s.endpoint, s.p256dh, s.auth, go.kind, s.lang
  from go join push_subscriptions s on s.user_id = go.user_id
  where (go.kind = 'reply' and s.want_replies) or (go.kind = 'helped' and s.want_helped);

  -- old alerts are only needed for the hourly and daily limits; ones nobody wants any more just expire
  delete from push_queue where coalesce(sent_at, created_at) < p_now - interval '3 days';
end $$;
revoke execute on function due_pushes(timestamptz) from public, anon, authenticated;
grant execute on function due_pushes(timestamptz) to service_role;


-- ═══ Main admin: full control ═════════════════════════════════════════════
-- The main admin can lock the owner tools: while locked, only she changes staff, settings, updates and helplines.
-- Other owners keep moderating like moderators do. Only the main admin can turn the lock on or off.
alter table forum_config add column if not exists owners_locked boolean not null default false;

create or replace function can_run_site() returns boolean language sql stable security definer set search_path = public as $$
  select is_main_admin() or (is_owner() and not coalesce((select owners_locked from forum_config where id = 1), false))
$$;

create or replace function guard_config() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and new.owners_locked is distinct from old.owners_locked and not is_main_admin() then
    raise exception 'Only the main admin can lock or unlock the owner tools.';
  end if;
  return new;
end $$;
drop trigger if exists guard_config on forum_config;
create trigger guard_config before update on forum_config for each row execute function guard_config();

drop policy if exists "owner config" on forum_config;
create policy "owner config" on forum_config for update using (can_run_site()) with check (can_run_site());
drop policy if exists "owners edit helplines" on helplines;
create policy "owners edit helplines" on helplines for all using (can_run_site()) with check (can_run_site());
drop policy if exists "owners write updates" on site_updates;
create policy "owners write updates" on site_updates for all using (can_run_site()) with check (can_run_site());
drop policy if exists "owners manage staff" on staff_emails;
drop policy if exists "owners see staff" on staff_emails;
create policy "owners see staff" on staff_emails for select using (is_owner());
drop policy if exists "owners add staff" on staff_emails;
create policy "owners add staff" on staff_emails for insert with check (can_run_site());
drop policy if exists "owners change staff" on staff_emails;
create policy "owners change staff" on staff_emails for update using (can_run_site()) with check (can_run_site());
drop policy if exists "owners remove staff" on staff_emails;
create policy "owners remove staff" on staff_emails for delete using (can_run_site());

-- ═══ Staff activity ═══════════════════════════════════════════════════════
-- What staff did, for the main admin's eyes only: staff changes, settings, updates, helplines, and every publish,
-- remove or cleared report. Rows are written by the database itself; nobody can add, change or delete them.
-- Kept for 180 days.
create table if not exists staff_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  detail text not null default ''
);
create index if not exists staff_log_at on staff_log (at desc);
alter table staff_log enable row level security;
revoke all on staff_log from anon, authenticated;
grant select on staff_log to authenticated;
drop policy if exists "main admin reads log" on staff_log;
create policy "main admin reads log" on staff_log for select using (is_main_admin());

create or replace function log_staff(p_action text, p_detail text) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into staff_log (actor, action, detail)
  values (coalesce((select lower(email) from auth.users where id = auth.uid()), 'the database'), p_action, left(coalesce(p_detail, ''), 120));
  if random() < 0.02 then delete from staff_log where at < now() - interval '180 days'; end if;
end $$;
revoke execute on function log_staff(text, text) from public, anon, authenticated;

create or replace function log_staff_list() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then perform log_staff('added ' || new.role, new.email);
  elsif tg_op = 'DELETE' then perform log_staff('removed ' || old.role, old.email);
  elsif new.role is distinct from old.role then perform log_staff('made ' || new.role, new.email);
  end if;
  return null;
end $$;
drop trigger if exists log_staff_list on staff_emails;
create trigger log_staff_list after insert or update or delete on staff_emails for each row execute function log_staff_list();

create or replace function log_config() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.premoderate is distinct from old.premoderate then
    perform log_staff(case when new.premoderate then 'turned on review before posting' else 'turned off review before posting' end, '');
  end if;
  if new.owners_locked is distinct from old.owners_locked then
    perform log_staff(case when new.owners_locked then 'locked the owner tools' else 'unlocked the owner tools' end, '');
  end if;
  return null;
end $$;
drop trigger if exists log_config on forum_config;
create trigger log_config after update on forum_config for each row execute function log_config();

create or replace function log_updates() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then perform log_staff('posted an update', new.title);
  elsif tg_op = 'DELETE' then perform log_staff('deleted an update', old.title);
  elsif new.published is distinct from old.published then
    perform log_staff(case when new.published then 'showed an update' else 'hid an update' end, new.title);
  elsif new.title is distinct from old.title or new.body is distinct from old.body then perform log_staff('edited an update', new.title);
  end if;
  return null;
end $$;
drop trigger if exists log_updates on site_updates;
create trigger log_updates after insert or update or delete on site_updates for each row execute function log_updates();

create or replace function log_helplines() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform log_staff(case tg_op when 'INSERT' then 'added a helpline' when 'DELETE' then 'removed a helpline' else 'edited a helpline' end,
                    case when tg_op = 'DELETE' then old.name else new.name end);
  return null;
end $$;
drop trigger if exists log_helplines on helplines;
create trigger log_helplines after insert or update or delete on helplines for each row execute function log_helplines();

-- publishing or removing a post, reply or wall note (only when staff do it, never an author's own edits)
create or replace function log_status() returns trigger language plpgsql security definer set search_path = public as $$
declare what text := case tg_table_name when 'forum_threads' then 'post' when 'forum_replies' then 'reply' else 'wall note' end;
begin
  if new.status is not distinct from old.status or auth.uid() is null or not is_staff() then return null; end if;
  if new.status not in ('published', 'removed') then return null; end if;
  perform log_staff(case when new.status = 'published' then 'published a ' else 'removed a ' end || what,
                    coalesce(to_jsonb(new)->>'title', left(new.body, 80)));
  return null;
end $$;
drop trigger if exists log_status_t on forum_threads;
create trigger log_status_t after update of status on forum_threads for each row execute function log_status();
drop trigger if exists log_status_r on forum_replies;
create trigger log_status_r after update of status on forum_replies for each row execute function log_status();
drop trigger if exists log_status_w on community_posts;
create trigger log_status_w after update of status on community_posts for each row execute function log_status();

create or replace function log_report() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and is_staff() then perform log_staff('cleared a report', ''); end if;
  return null;
end $$;
drop trigger if exists log_report_f on forum_reports;
create trigger log_report_f after delete on forum_reports for each row execute function log_report();
drop trigger if exists log_report_w on reports;
create trigger log_report_w after delete on reports for each row execute function log_report();

-- ═══ Traffic ══════════════════════════════════════════════════════════════
-- Anonymous counts for the main admin. What is kept is only a tally per Pakistan day: how many page views each page
-- had, how many visits came from a phone, tablet or computer, in English or Urdu, from search, social media, a link
-- or typed in, at what hour, and how many people came back on a later day. No IP address, no cookie, no account,
-- no ID: one person's visits can never be picked out or followed. Browsers that ask not to be tracked send nothing.
-- The staff room is never counted. Kept for two years.
create table if not exists site_traffic (
  day date not null,
  hour smallint not null default -1 check (hour between -1 and 23),
  kind text not null check (kind in ('view', 'visit', 'visitor')),
  path text not null default '',
  device text not null default '' check (device in ('', 'phone', 'tablet', 'computer')),
  lang text not null default '' check (lang in ('', 'en', 'ur')),
  source text not null default '' check (source in ('', 'direct', 'search', 'social', 'link')),
  who text not null default '' check (who in ('', 'new', 'back')),
  app boolean not null default false,
  n int not null default 0,
  primary key (day, kind, hour, path, device, lang, source, who, app)
);
alter table site_traffic enable row level security;
revoke all on site_traffic from anon, authenticated;

-- kinds: 'view' a page was opened (path), 'visit' a new browsing session began, 'visitor' the first visit of the
-- day on this device (who: new or back). Anything unexpected is quietly ignored.
create or replace function log_traffic(p_kind text, p_path text default '', p_device text default '', p_lang text default '',
  p_source text default '', p_who text default '', p_app boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare
  k text := p_kind;
  pth text := lower(left(coalesce(p_path, ''), 80));
  d text := case when p_device in ('phone', 'tablet', 'computer') then p_device else '' end;
  lg text := case when p_lang in ('en', 'ur') then p_lang else '' end;
  src text := case when p_source in ('direct', 'search', 'social', 'link') then p_source else '' end;
  w text := case when p_who in ('new', 'back') then p_who else '' end;
  h smallint := -1;
begin
  if k not in ('view', 'visit', 'visitor') then return; end if;
  if k = 'view' then
    if pth like '/staff%' then return; end if;
    if pth !~ '^/[a-z0-9/_:-]{0,60}$' then pth := '/other'; end if;
    d := ''; lg := ''; src := ''; w := '';
  else
    pth := '';
    if k = 'visit' then h := extract(hour from now() at time zone 'Asia/Karachi')::smallint; w := '';
    else lg := ''; src := ''; end if;
  end if;
  insert into site_traffic as t (day, hour, kind, path, device, lang, source, who, app, n)
  values (board_today(), h, k, pth, d, lg, src, w, coalesce(p_app, false) and k <> 'view', 1)
  on conflict (day, kind, hour, path, device, lang, source, who, app) do update set n = t.n + 1;
end $$;
revoke execute on function log_traffic(text, text, text, text, text, text, boolean) from public;
grant execute on function log_traffic(text, text, text, text, text, text, boolean) to anon, authenticated;

-- The main admin's overview for the last p_days days (7 to 365), with the same length before it to compare against.
create or replace function traffic_overview(p_days int default 30) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  nd int := least(greatest(coalesce(p_days, 30), 7), 365);
  t date := board_today();
  a date := t - nd + 1;   -- this period: a .. t
  pa date := a - nd;      -- the one before: pa .. a - 1
  since timestamptz := (a::timestamp at time zone 'Asia/Karachi');
  out jsonb;
begin
  if not is_main_admin() then raise exception 'main_admin_only'; end if;
  delete from site_traffic where day < t - 730;

  select jsonb_build_object(
    'days', nd, 'from', a, 'to', t,
    'now', jsonb_build_object(
      'visitors', coalesce(sum(s.n) filter (where kind = 'visitor' and day >= a), 0),
      'visits',   coalesce(sum(s.n) filter (where kind = 'visit' and day >= a), 0),
      'views',    coalesce(sum(s.n) filter (where kind = 'view' and day >= a), 0),
      'new',      coalesce(sum(s.n) filter (where kind = 'visitor' and who = 'new' and day >= a), 0),
      'back',     coalesce(sum(s.n) filter (where kind = 'visitor' and who = 'back' and day >= a), 0),
      'app',      coalesce(sum(s.n) filter (where kind = 'visit' and app and day >= a), 0)),
    'before', jsonb_build_object(
      'visitors', coalesce(sum(s.n) filter (where kind = 'visitor' and day < a), 0),
      'visits',   coalesce(sum(s.n) filter (where kind = 'visit' and day < a), 0),
      'views',    coalesce(sum(s.n) filter (where kind = 'view' and day < a), 0)),
    'today', jsonb_build_object(
      'visitors', coalesce(sum(s.n) filter (where kind = 'visitor' and day = t), 0),
      'visits',   coalesce(sum(s.n) filter (where kind = 'visit' and day = t), 0),
      'views',    coalesce(sum(s.n) filter (where kind = 'view' and day = t), 0)))
  into out from site_traffic s where day >= pa and day <= t;

  out := out || jsonb_build_object(
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', g.d, 'visitors', coalesce(x.v, 0), 'visits', coalesce(x.s, 0), 'views', coalesce(x.p, 0)) order by g.d), '[]')
              from generate_series(a, t, interval '1 day') g(d)
              left join (select day, sum(n) filter (where kind = 'visitor') v, sum(n) filter (where kind = 'visit') s, sum(n) filter (where kind = 'view') p
                         from site_traffic where day >= a group by day) x on x.day = g.d::date),
    'pages', (select coalesce(jsonb_agg(jsonb_build_object('k', path, 'n', v) order by v desc, path), '[]') from
              (select path, sum(n) v from site_traffic where kind = 'view' and day >= a group by path order by v desc, path limit 12) p),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', device, 'n', v) order by v desc), '[]') from
              (select device, sum(n) v from site_traffic where kind = 'visit' and day >= a and device <> '' group by device) p),
    'langs', (select coalesce(jsonb_agg(jsonb_build_object('k', lang, 'n', v) order by v desc), '[]') from
              (select lang, sum(n) v from site_traffic where kind = 'visit' and day >= a and lang <> '' group by lang) p),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('k', source, 'n', v) order by v desc), '[]') from
              (select source, sum(n) v from site_traffic where kind = 'visit' and day >= a and source <> '' group by source) p),
    'hours', (select jsonb_agg(coalesce(x.v, 0) order by g.h) from generate_series(0, 23) g(h)
              left join (select hour, sum(n) v from site_traffic where kind = 'visit' and day >= a group by hour) x on x.hour = g.h),
    'community', jsonb_build_object(
      'posts',   (select count(*) from forum_threads where created_at >= since),
      'replies', (select count(*) from forum_replies where created_at >= since),
      'wall',    (select count(*) from community_posts where created_at >= since),
      'held',    (select count(*) from forum_threads where created_at >= since and status = 'held')
                 + (select count(*) from forum_replies where created_at >= since and status = 'held')
                 + (select count(*) from community_posts where created_at >= since and status = 'held'),
      'reports', (select count(*) from forum_reports where created_at >= since) + (select count(*) from reports where created_at >= since),
      'pushes',  (select count(*) from push_subscriptions),
      'board',   (select count(*) from practice_players)));
  return out;
end $$;
revoke execute on function traffic_overview(int) from public, anon;
grant execute on function traffic_overview(int) to authenticated;
grant execute on function is_main_admin() to authenticated;
