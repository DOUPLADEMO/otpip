-- OTP Ingatlanpont Utcanévjáték – Supabase séma
-- Projekt: otpip-utcanevjatek (wqvnqeylkozokznuqvjx, eu-central-1)
-- A böngésző csak RPC-ket hív (security definer). A táblákat az anon szerep nem olvassa és nem írja közvetlenül.

create extension if not exists pgcrypto;

-- Játékosok: a böngésző egy véletlen UUID-t tart a localStorage-ben, ez az azonosító.
create table if not exists public.players (
  id uuid primary key,
  nickname text check (char_length(nickname) <= 30),
  first_source text,
  ref_player uuid,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create table if not exists public.preregs (
  id bigint generated always as identity primary key,
  player_id uuid references public.players(id) on delete set null,
  first_name text not null check (char_length(first_name) between 1 and 30),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 120),
  consent_terms boolean not null,
  consent_marketing boolean not null default false,
  source text,
  created_at timestamptz not null default now()
);
create unique index if not exists preregs_email_uq on public.preregs (lower(email));

create table if not exists public.stamps (
  player_id uuid not null references public.players(id) on delete cascade,
  stop_key text not null check (char_length(stop_key) <= 20),
  sim_day date,
  created_at timestamptz not null default now(),
  primary key (player_id, stop_key)
);

create table if not exists public.donto_results (
  id bigint generated always as identity primary key,
  player_id uuid references public.players(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 30),
  seconds numeric(6,2) not null check (seconds > 3 and seconds < 600),
  errors int not null default 0 check (errors between 0 and 10),
  created_at timestamptz not null default now()
);
create index if not exists donto_results_rank on public.donto_results (seconds) where errors = 0;

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  player_id uuid references public.players(id) on delete set null,
  page text check (char_length(page) <= 200),
  section text check (char_length(section) <= 80),
  kind text not null default 'oldal' check (kind in ('oldal','mikro','hiba','otlet')),
  rating int check (rating between 1 and 5),
  comment text check (char_length(comment) <= 2000),
  viewport text check (char_length(viewport) <= 40),
  created_at timestamptz not null default now()
);

create table if not exists public.consents (
  id bigint generated always as identity primary key,
  player_id uuid references public.players(id) on delete set null,
  necessary boolean not null default true,
  analytics boolean not null,
  marketing boolean not null,
  version text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  player_id uuid references public.players(id) on delete set null,
  name text not null check (char_length(name) <= 40),
  page text check (char_length(page) <= 200),
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists events_name_time on public.events (name, created_at);

create table if not exists public.street_ideas (
  id bigint generated always as identity primary key,
  player_id uuid references public.players(id) on delete set null,
  name text not null check (char_length(name) between 2 and 60),
  created_at timestamptz not null default now()
);

-- RLS mindenhol bekapcsolva, anon/authenticated policy nincs: csak az RPC-k írnak.
alter table public.players enable row level security;
alter table public.preregs enable row level security;
alter table public.stamps enable row level security;
alter table public.donto_results enable row level security;
alter table public.feedback enable row level security;
alter table public.consents enable row level security;
alter table public.events enable row level security;
alter table public.street_ideas enable row level security;
revoke all on all tables in schema public from anon, authenticated;

-- ---------- RPC-k ----------
create or replace function public.touch_player(p_player uuid, p_source text default null, p_ref uuid default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_player is null then return; end if;
  insert into players (id, first_source, ref_player)
  values (p_player, left(p_source, 120), case when p_ref is distinct from p_player then p_ref end)
  on conflict (id) do update set last_seen = now();
end $$;

create or replace function public.prereg_signup(p_player uuid, p_first_name text, p_email text, p_terms boolean, p_marketing boolean default false, p_source text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_new int;
begin
  if not coalesce(p_terms, false) then raise exception 'consent_required'; end if;
  perform touch_player(p_player, p_source, null);
  insert into preregs (player_id, first_name, email, consent_terms, consent_marketing, source)
  values (p_player, trim(p_first_name), lower(trim(p_email)), true, coalesce(p_marketing,false), left(p_source,120))
  on conflict (lower(email)) do nothing;
  get diagnostics v_new = row_count;
  return jsonb_build_object('ok', true, 'new', v_new > 0, 'total', (select count(*) from preregs));
end $$;

create or replace function public.record_stamp(p_player uuid, p_stop text, p_day date default null)
returns int language plpgsql security definer set search_path = public as $$
begin
  if p_stop !~ '^[a-z]{2,20}$' then raise exception 'bad_stop'; end if;
  perform touch_player(p_player, null, null);
  insert into stamps (player_id, stop_key, sim_day) values (p_player, p_stop, p_day) on conflict do nothing;
  return (select count(*) from stamps where player_id = p_player);
end $$;

create or replace function public.reset_stamps(p_player uuid)
returns void language sql security definer set search_path = public as $$
  delete from stamps where player_id = p_player;
$$;

create or replace function public.my_stamps(p_player uuid)
returns table (stop_key text, sim_day date) language sql stable security definer set search_path = public as $$
  select stop_key, sim_day from stamps where player_id = p_player;
$$;

create or replace function public.submit_donto(p_player uuid, p_nickname text, p_seconds numeric, p_errors int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_rank int;
begin
  perform touch_player(p_player, null, null);
  -- egy játékos óránként legfeljebb 20 eredményt küldhet
  if (select count(*) from donto_results where player_id = p_player and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'rate_limited';
  end if;
  insert into donto_results (player_id, nickname, seconds, errors)
  values (p_player, left(coalesce(nullif(trim(p_nickname),''),'Névtelen utas'),30), round(p_seconds,2), p_errors);
  select count(*) + 1 into v_rank from (
    select min(seconds) s from donto_results where errors = 0 and player_id <> p_player group by player_id
  ) b where b.s < p_seconds;
  return jsonb_build_object('rank', case when p_errors = 0 then v_rank end);
end $$;

create or replace function public.donto_top(p_player uuid, p_limit int default 10)
returns table (pos int, nickname text, seconds numeric, is_me boolean) language sql stable security definer set search_path = public as $$
  with best as (
    select distinct on (player_id) player_id, nickname, seconds
    from donto_results where errors = 0
    order by player_id, seconds
  )
  select (row_number() over (order by seconds))::int, nickname, seconds, player_id = p_player
  from best order by seconds limit least(greatest(p_limit,1),50);
$$;

create or replace function public.send_feedback(p_player uuid, p_page text, p_section text, p_kind text, p_rating int, p_comment text, p_viewport text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_rating is null and coalesce(trim(p_comment),'') = '' then raise exception 'empty'; end if;
  perform touch_player(p_player, null, null);
  if (select count(*) from feedback where player_id = p_player and created_at > now() - interval '10 minutes') >= 15 then
    raise exception 'rate_limited';
  end if;
  insert into feedback (player_id, page, section, kind, rating, comment, viewport)
  values (p_player, left(p_page,200), left(p_section,80), coalesce(p_kind,'oldal'), p_rating, left(p_comment,2000), left(p_viewport,40));
end $$;

create or replace function public.save_consent(p_player uuid, p_analytics boolean, p_marketing boolean, p_version text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform touch_player(p_player, null, null);
  insert into consents (player_id, analytics, marketing, version) values (p_player, p_analytics, p_marketing, left(p_version,20));
end $$;

create or replace function public.track(p_player uuid, p_name text, p_page text, p_props jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_name !~ '^[a-z_:.-]{2,40}$' then return; end if;
  perform touch_player(p_player, null, null);
  insert into events (player_id, name, page, props)
  values (p_player, p_name, left(p_page,200), case when pg_column_size(p_props) < 2000 then coalesce(p_props,'{}') else '{}' end);
end $$;

create or replace function public.add_street_idea(p_player uuid, p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform touch_player(p_player, null, null);
  insert into street_ideas (player_id, name) values (p_player, left(trim(p_name),60));
end $$;

-- Nyilvános, személyes adatot nem tartalmazó számok (közösségi bizonyíték + élő számláló)
create or replace function public.public_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'players', (select count(*) from players),
    'preregs', (select count(*) from preregs),
    'stamps', (select count(*) from stamps),
    'five_plus', (select count(*) from (select player_id from stamps group by player_id having count(*) >= 5) x),
    'donto', (select count(distinct player_id) from donto_results where errors = 0),
    'shares', (select count(*) from events where name = 'share'),
    'feedback', (select count(*) from feedback),
    'rating', (select round(avg(rating)::numeric, 2) from feedback where rating is not null),
    'by_stop', (select coalesce(jsonb_object_agg(stop_key, n), '{}'::jsonb) from (select stop_key, count(*) n from stamps group by stop_key) s),
    'share_by_net', (select coalesce(jsonb_object_agg(net, n), '{}'::jsonb) from (select coalesce(props->>'net','?') net, count(*) n from events where name='share' group by 1) s)
  );
$$;

revoke all on function public.touch_player(uuid, text, uuid) from public, anon, authenticated;
revoke all on function
  public.prereg_signup(uuid, text, text, boolean, boolean, text),
  public.record_stamp(uuid, text, date),
  public.reset_stamps(uuid),
  public.my_stamps(uuid),
  public.submit_donto(uuid, text, numeric, int),
  public.donto_top(uuid, int),
  public.send_feedback(uuid, text, text, text, int, text, text),
  public.save_consent(uuid, boolean, boolean, text),
  public.track(uuid, text, text, jsonb),
  public.add_street_idea(uuid, text),
  public.public_stats()
from public;
grant execute on function
  public.prereg_signup(uuid, text, text, boolean, boolean, text),
  public.record_stamp(uuid, text, date),
  public.reset_stamps(uuid),
  public.my_stamps(uuid),
  public.submit_donto(uuid, text, numeric, int),
  public.donto_top(uuid, int),
  public.send_feedback(uuid, text, text, text, int, text, text),
  public.save_consent(uuid, boolean, boolean, text),
  public.track(uuid, text, text, jsonb),
  public.add_street_idea(uuid, text),
  public.public_stats()
to anon, authenticated;

-- Admin nézetek (csak a Supabase felületről / service role-lal olvashatók)
create or replace view public.admin_daily with (security_invoker = true) as
select d::date nap,
  (select count(*) from players where created_at::date = d::date) uj_jatekos,
  (select count(*) from preregs where created_at::date = d::date) elore_reg,
  (select count(*) from stamps where created_at::date = d::date) pecset,
  (select count(*) from events where name='share' and created_at::date = d::date) megosztas,
  (select count(*) from feedback where created_at::date = d::date) visszajelzes
from generate_series((select coalesce(min(created_at), now()) from players)::date, now()::date, interval '1 day') d;
revoke all on public.admin_daily from anon, authenticated;

-- átmeneti transfer bucket lezárása
update storage.buckets set public = false where id = 'transfer';
alter policy "temp transfer insert" on storage.objects with check (false);
