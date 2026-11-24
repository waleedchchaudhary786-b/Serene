-- Sukoon database. Safe to run more than once in the Supabase SQL editor.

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
  ('hurt myself'),('khudkushi'),('khud kushi'),('marna chahta'),('marna chahti'),('خودکشی') on conflict do nothing;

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
create or replace function moderate_post() returns trigger language plpgsql as $$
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

-- Owners: replace the emails and run once they have signed up.
-- update profiles set role = 'owner' where id in (select id from auth.users where email in ('owner1@example.com','owner2@example.com','owner3@example.com'));
