-- LOGIFLASH 2026 : connexion des équipes par QR code. À coller en entier dans Supabase > SQL Editor > Run.
-- Réexécutable sans danger. Peut partager le même projet que les autres jeux (noms préfixés lf_).
--
-- Sécurité : les tables sont fermées (RLS + revoke). Le navigateur n'appelle que les fonctions lf_* ci-dessous.
-- Un joueur ne voit jamais la réponse des autres équipes ; seul l'écran animateur (jeton secret) les reçoit.

create table if not exists public.lf_games (
  code text primary key, host_hash text not null, state jsonb not null default '{}',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.lf_players (
  id bigint generated always as identity primary key, code text not null references public.lf_games on delete cascade,
  token_hash text not null unique, name text not null, team int not null check (team between 1 and 5),
  seen_at timestamptz not null default now()
);
create index if not exists lf_players_code on public.lf_players (code);
create table if not exists public.lf_answers (
  code text not null references public.lf_games on delete cascade, crisis int not null, team int not null,
  cards int[] not null, by_name text not null, at timestamptz not null default clock_timestamp(),
  primary key (code, crisis, team)
);

do $$ declare t text; begin
  foreach t in array array['lf_games','lf_players','lf_answers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop; end $$;

create or replace function public.lf_hash(t text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('logiflash:' || coalesce(t, ''), 'UTF8')), 'hex') $$;

-- ───────── Animateur ─────────
create or replace function public.lf_create() returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text; tok text := gen_random_uuid()::text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  delete from public.lf_games where updated_at < now() - interval '3 days';
  if (select count(*) from public.lf_games where created_at > now() - interval '1 minute') >= 20 then raise exception 'TOO_MANY'; end if;
  loop
    c := ''; for i in 1..4 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.lf_games where code = c);
  end loop;
  insert into public.lf_games (code, host_hash) values (c, public.lf_hash(tok));
  return jsonb_build_object('code', c, 'token', tok);
end $$;

-- Envoie l'état de l'écran (crise en cours, révélée, noms, scores, minuteur) et reçoit équipes + réponses.
create or replace function public.lf_host_sync(p_code text, p_token text, p_state jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.lf_games;
begin
  select * into g from public.lf_games where code = upper(p_code) and host_hash = public.lf_hash(p_token);
  if not found then raise exception 'HOST_DENIED'; end if;
  if p_state is not null then
    if jsonb_typeof(p_state) <> 'object' or length(p_state::text) > 6000 then raise exception 'BAD_STATE'; end if;
    if p_state is distinct from g.state then update public.lf_games set state = p_state, updated_at = now() where code = g.code; end if;
  end if;
  return jsonb_build_object(
    'players', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'team', team) order by team, id), '[]') from public.lf_players where code = g.code),
    'answers', (select coalesce(jsonb_agg(jsonb_build_object('crisis', crisis, 'team', team, 'cards', cards, 'by', by_name)), '[]') from public.lf_answers where code = g.code));
end $$;

create or replace function public.lf_reset(p_code text, p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.lf_games where code = upper(p_code) and host_hash = public.lf_hash(p_token)) then raise exception 'HOST_DENIED'; end if;
  delete from public.lf_answers where code = upper(p_code);
  return jsonb_build_object('ok', true);
end $$;

-- ───────── Téléphones ─────────
create or replace function public.lf_join(p_code text, p_name text, p_team int, p_token text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text := upper(trim(coalesce(p_code, ''))); n text := left(regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'), 20); tok text;
begin
  if not exists (select 1 from public.lf_games where code = c) then raise exception 'NO_GAME'; end if;
  if length(n) < 1 then raise exception 'NAME_REQUIRED'; end if;
  if p_team is null or p_team not between 1 and 5 then raise exception 'BAD_TEAM'; end if;
  if p_token is not null and exists (select 1 from public.lf_players where code = c and token_hash = public.lf_hash(p_token)) then
    update public.lf_players set name = n, team = p_team, seen_at = now() where code = c and token_hash = public.lf_hash(p_token);
    return jsonb_build_object('token', p_token);
  end if;
  if (select count(*) from public.lf_players where code = c) >= 120 then raise exception 'FULL'; end if;
  tok := gen_random_uuid()::text;
  insert into public.lf_players (code, token_hash, name, team) values (c, public.lf_hash(tok), n, p_team);
  return jsonb_build_object('token', tok);
end $$;

-- Écran « rejoindre » : noms des équipes et nombre de membres (aucune donnée personnelle).
create or replace function public.lf_lobby(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.lf_games;
begin
  select * into g from public.lf_games where code = upper(trim(coalesce(p_code, '')));
  if not found then raise exception 'NO_GAME'; end if;
  return jsonb_build_object('teams', g.state->'teams',
    'counts', (select coalesce(jsonb_object_agg(team, n), '{}') from (select team, count(*) n from public.lf_players where code = g.code group by team) x));
end $$;

create or replace function public.lf_state(p_code text, p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.lf_players; g public.lf_games; cr int;
begin
  select * into p from public.lf_players where code = upper(p_code) and token_hash = public.lf_hash(p_token);
  if not found then raise exception 'NOT_JOINED'; end if;
  select * into g from public.lf_games where code = p.code;
  cr := coalesce((g.state->>'crisis')::int, 1);
  return jsonb_build_object('state', g.state, 'name', p.name, 'team', p.team,
    'mates', (select coalesce(jsonb_agg(name order by id), '[]') from public.lf_players where code = p.code and team = p.team),
    'answer', (select jsonb_build_object('cards', cards, 'by', by_name) from public.lf_answers where code = p.code and crisis = cr and team = p.team));
end $$;

-- Une réponse par équipe et par crise : 2 cartes différentes ; un coéquipier peut la modifier tant que la solution n'est pas révélée.
create or replace function public.lf_answer(p_code text, p_token text, p_cards int[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.lf_players; g public.lf_games; cr int;
begin
  select * into p from public.lf_players where code = upper(p_code) and token_hash = public.lf_hash(p_token);
  if not found then raise exception 'NOT_JOINED'; end if;
  select * into g from public.lf_games where code = p.code;
  if coalesce((g.state->>'open')::boolean, false) is not true then raise exception 'CLOSED'; end if;
  cr := (g.state->>'crisis')::int;
  if cr is null or p_cards is null or cardinality(p_cards) <> 2 or p_cards[1] = p_cards[2] or not (p_cards <@ array[1,2,3,4,5,6,7,8,9,10]) then raise exception 'BAD_CARDS'; end if;
  insert into public.lf_answers (code, crisis, team, cards, by_name) values (p.code, cr, p.team, p_cards, p.name)
    on conflict (code, crisis, team) do update set cards = excluded.cards, by_name = excluded.by_name, at = clock_timestamp();
  update public.lf_players set seen_at = now() where id = p.id;
  return jsonb_build_object('ok', true, 'crisis', cr);
end $$;

-- Droits : seulement les fonctions publiques du jeu.
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'lf\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('lf_create','lf_host_sync','lf_reset','lf_join','lf_lobby','lf_state','lf_answer') then execute format('grant execute on function %s to anon, authenticated', f.sig); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
