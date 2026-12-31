-- 借忆之城联机服务器（Supabase / Postgres）
-- 数据放在不对外开放的 jy 结构里，网页只能调用 public 里的 jy_* 函数。
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists jy;
revoke all on schema jy from public;

create table if not exists jy.players (
  id uuid primary key default gen_random_uuid(),
  name text not null, name_key text not null unique, pw text not null,
  created timestamptz not null default now(), seen timestamptz not null default now(),
  card jsonb, rev bigint not null default 0, lvl int not null default 1, flag int not null default 0,
  save text, save_at timestamptz, card_at timestamptz not null default now()
);
create index if not exists players_rev on jy.players(rev);
create index if not exists players_seen on jy.players(seen);
create sequence if not exists jy.rev_seq;
create table if not exists jy.sessions (hash text primary key, pid uuid not null references jy.players on delete cascade, at timestamptz not null default now());
create index if not exists sessions_pid on jy.sessions(pid);
create table if not exists jy.chat (id bigint generated always as identity primary key, pid uuid not null references jy.players on delete cascade, name text not null, t text not null, at timestamptz not null default now());
create table if not exists jy.events (id bigint generated always as identity primary key, src uuid not null references jy.players on delete cascade, dst uuid not null references jy.players on delete cascade, k text not null, body jsonb not null, at timestamptz not null default clock_timestamp());
create index if not exists events_dst on jy.events(dst, at);
create index if not exists events_src on jy.events(src, at);
create table if not exists jy.claims (key text primary key, pid uuid not null references jy.players on delete cascade, at timestamptz not null default now());
create index if not exists claims_pid on jy.claims(pid);
create table if not exists jy.tries (key text not null, at timestamptz not null default now());
create index if not exists tries_key on jy.tries(key, at);
create index if not exists chat_pid on jy.chat(pid, at);
alter table jy.players enable row level security; alter table jy.sessions enable row level security; alter table jy.chat enable row level security;
alter table jy.events enable row level security; alter table jy.claims enable row level security; alter table jy.tries enable row level security;
revoke all on all tables in schema jy from public;

-- 内部函数 ---------------------------------------------------------------
create or replace function jy.who(p_token text) returns uuid language plpgsql security definer set search_path = '' as $$
declare v uuid; begin
  select pid into v from jy.sessions where hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if v is null then raise exception 'auth' using errcode = 'P0001'; end if; return v; end $$;
create or replace function jy.open(p uuid) returns text language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex'); begin
  insert into jy.sessions(hash, pid) values (encode(extensions.digest(t, 'sha256'), 'hex'), p);
  delete from jy.sessions where pid = p and hash not in (select hash from jy.sessions where pid = p order by at desc limit 5); return t; end $$;
create or replace function jy.hit(p_key text, p_max int, p_win interval) returns boolean language plpgsql security definer set search_path = '' as $$
declare n int; begin
  perform pg_advisory_xact_lock(hashtext(p_key));
  delete from jy.tries where key = p_key and at < now() - p_win;
  select count(*) into n from jy.tries where key = p_key; if n >= p_max then return false; end if;
  insert into jy.tries(key) values (p_key); return true; end $$;
create or replace function jy.ip() returns text language sql stable set search_path = '' as $$
  select coalesce(nullif(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1), ''), 'none') $$;
create or replace function jy.nk(p text) returns text language sql immutable set search_path = '' as $$ select lower(btrim(normalize(p, NFKC))) $$;

-- 对外接口 ---------------------------------------------------------------
create or replace function public.jy_register(p_name text, p_pw text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid; n text := btrim(coalesce(p_name, '')); begin
  if char_length(n) not between 2 and 12 or n ~ '[[:cntrl:]<>]' then return jsonb_build_object('err', 'name'); end if;
  if char_length(coalesce(p_pw, '')) not between 8 and 72 then return jsonb_build_object('err', 'pw'); end if;
  if not jy.hit('reg:' || jy.ip(), 5, '1 hour') or not jy.hit('reg:*', 200, '1 hour') then return jsonb_build_object('err', 'slow'); end if;
  insert into jy.players(name, name_key, pw) values (n, jy.nk(n), extensions.crypt(p_pw, extensions.gen_salt('bf', 9))) on conflict (name_key) do nothing returning id into v;
  if v is null then return jsonb_build_object('err', 'taken'); end if;
  return jsonb_build_object('id', v, 'token', jy.open(v), 'name', n); end $$;

create or replace function public.jy_login(p_name text, p_pw text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jy.players; k text := jy.nk(coalesce(p_name, '')); begin
  if not jy.hit('in:' || left(k, 40) || ':' || jy.ip(), 8, '10 minutes') or not jy.hit('in:' || left(k, 40), 40, '10 minutes') then return jsonb_build_object('err', 'slow'); end if;
  select * into r from jy.players where name_key = k;
  if r.id is null then perform extensions.crypt(left(coalesce(p_pw, ''), 72), extensions.gen_salt('bf', 9)); return jsonb_build_object('err', 'bad'); end if;
  if r.pw <> extensions.crypt(left(coalesce(p_pw, ''), 72), r.pw) then return jsonb_build_object('err', 'bad'); end if;
  return jsonb_build_object('id', r.id, 'token', jy.open(r.id), 'name', r.name); end $$;

create or replace function public.jy_logout(p_token text) returns void language sql security definer set search_path = '' as $$
  delete from jy.sessions where hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') $$;

create or replace function public.jy_load(p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := jy.who(p_token); r jsonb; begin select jsonb_build_object('s', save, 'at', save_at) into r from jy.players where id = v; return r; end $$;

create or replace function public.jy_save(p_token text, p_save text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := jy.who(p_token); begin
  if octet_length(coalesce(p_save, '')) not between 50 and 400000 then return jsonb_build_object('err', 'size'); end if;
  if not jy.hit('sv:' || v, 20, '1 minute') then return jsonb_build_object('err', 'slow'); end if;
  perform p_save::jsonb; update jy.players set save = p_save, save_at = now() where id = v; return jsonb_build_object('ok', 1); end $$;

-- 上报自己的名片，拿回：变化过的名片、在线名单、别人对我做的事、新聊天
create or replace function public.jy_sync(p_token text, p_card jsonb, p_rev bigint default 0, p_chat bigint default 0, p_ev bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := jy.who(p_token); r jy.players; l int; mx int; out jsonb; begin
  if not jy.hit('sy:' || v, 60, '1 minute') then return jsonb_build_object('err', 'slow'); end if;
  select * into r from jy.players where id = v for update;
  if p_card is not null and jsonb_typeof(p_card) = 'object' and octet_length(p_card::text) < 16000 then
    l := case when jsonb_typeof(p_card -> 'l') = 'number' then least(999, greatest(1, (p_card ->> 'l')::numeric))::int else 1 end;
    -- 第一次上报接受旧存档的等级；之后按时间限制涨幅，超出的先不收
    mx := r.lvl + 5 + (extract(epoch from now() - r.card_at) / 3600 * 3)::int;
    if r.card is not null and l > mx then update jy.players set flag = flag + 1, seen = now() where id = v;
    else
      p_card := (p_card - 'a') || jsonb_build_object('n', r.name);
      if r.card is distinct from p_card and (r.card is null or (r.card - 't') is distinct from (p_card - 't') or r.seen < now() - interval '1 minute') then
        perform pg_advisory_xact_lock(7131);   -- 版本号按提交顺序递增，别人才不会漏看
        update jy.players set card = p_card, lvl = l, rev = nextval('jy.rev_seq'), card_at = now(), seen = now() where id = v;
      else update jy.players set seen = now() where id = v; end if;
    end if;
  else update jy.players set seen = now() where id = v; end if;
  select jsonb_build_object('id', v,
    'rev', coalesce((select max(q.rev) from jy.players q), 0),
    'cards', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'c', q.card)) from (select id, card from jy.players where rev > p_rev and id <> v and card is not null order by seen desc limit 300) q), '[]'),
    'on', coalesce((select jsonb_agg(q.id) from (select id from jy.players where seen > now() - interval '45 seconds' and id <> v limit 300) q), '[]'),
    'ev', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'src', e.src, 'at', floor(extract(epoch from e.at) * 1000), 'b', e.body) order by e.id) from (select * from jy.events where dst = v and id > p_ev and at > now() - interval '3 days' order by id limit 60) e), '[]'),
    'chat', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'src', c.pid, 'n', c.name, 't', c.t, 'at', floor(extract(epoch from c.at) * 1000)) order by c.id) from (select * from jy.chat where id > p_chat order by id desc limit 40) c), '[]')
  ) into out;
  if random() < .01 then delete from jy.events where at < now() - interval '4 days'; delete from jy.chat where at < now() - interval '3 days'; delete from jy.claims where at < now() - interval '30 days'; delete from jy.tries where at < now() - interval '1 day'; delete from jy.sessions where at < now() - interval '180 days'; end if;
  return out; end $$;

create or replace function public.jy_say(p_token text, p_t text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := jy.who(p_token); t text := left(btrim(regexp_replace(coalesce(p_t, ''), '[[:cntrl:]]', '', 'g')), 80); begin
  if t = '' then return jsonb_build_object('err', 'empty'); end if; if not jy.hit('ch:' || v, 8, '30 seconds') then return jsonb_build_object('err', 'slow'); end if;
  insert into jy.chat(pid, name, t) select v, name, t from jy.players where id = v; return jsonb_build_object('ok', 1); end $$;

-- 货架和竞拍：同一件东西只有第一个人能拿到。目标名片里必须真有这件货
create or replace function public.jy_claim(p_token text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := jy.who(p_token); a text[] := string_to_array(p_key, ':'); tgt uuid; c jsonb; w uuid; item text; ends numeric; best uuid; begin
  if array_length(a, 1) is distinct from 3 or a[1] not in ('li', 'au') or a[2] !~ '^[0-9a-f-]{36}$' or a[3] !~ '^[0-9]{10,16}$' then return jsonb_build_object('ok', false); end if;
  if not jy.hit('cl:' || v, 30, '1 minute') then return jsonb_build_object('err', 'slow'); end if;
  tgt := a[2]::uuid; if tgt = v then return jsonb_build_object('ok', false); end if;
  select pid into w from jy.claims where key = p_key; if w is not null then return jsonb_build_object('ok', w = v and a[1] = 'au'); end if;
  select card into c from jy.players where id = tgt; item := case a[1] when 'li' then 'li' else 'au' end;
  if jsonb_typeof(c -> item) is distinct from 'array' or not exists (select 1 from jsonb_array_elements(c -> item) x where x ->> 'i' = a[3]) then return jsonb_build_object('ok', false); end if;
  if a[1] = 'au' then
    select (x ->> 't')::numeric into ends from jsonb_array_elements(c -> 'au') x where x ->> 'i' = a[3] limit 1;
    if ends > extract(epoch from now()) * 1000 then return jsonb_build_object('err', 'early'); end if;
    select p.id into best from jy.players p, jsonb_array_elements(case when jsonb_typeof(p.card -> 'bd') = 'array' then p.card -> 'bd' else '[]'::jsonb end) b
      where p.id <> tgt and b ->> 0 = a[2] and b ->> 1 = a[3] and jsonb_typeof(b -> 2) = 'number' order by (b ->> 2)::numeric desc, p.id limit 1;
    if best is distinct from v then return jsonb_build_object('ok', false); end if;
  end if;
  insert into jy.claims(key, pid) values (p_key, v) on conflict do nothing; return jsonb_build_object('ok', found); end $$;

-- 对别人做的事：袭击、劫狱、救治、购买通知、赠送、转账、写信、领悬赏
create or replace function public.jy_act(p_token text, p_to uuid, p_k text, p_b jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := jy.who(p_token); t jy.players; me jy.players; ms numeric := extract(epoch from now()) * 1000; val numeric; b jsonb; begin
  if p_to = v or p_k not in ('hit', 'bust', 'heal', 'buy', 'gift', 'pay', 'mail', 'claim') then return jsonb_build_object('err', 'bad'); end if;
  select * into t from jy.players where id = p_to; select * into me from jy.players where id = v;
  if t.id is null or t.card is null or me.card is null then return jsonb_build_object('err', 'gone'); end if;
  if not jy.hit('ac:' || v, 40, '10 minutes') then return jsonb_build_object('err', 'slow'); end if;
  val := case when jsonb_typeof(p_b -> 'v') = 'number' then greatest(0, least(1e13, (p_b ->> 'v')::numeric)) else 0 end;
  if p_k = 'hit' then
    if t.lvl < 3 or coalesce((t.card ->> 'h')::numeric, 0) > ms then return jsonb_build_object('err', 'safe'); end if;
    if not jy.hit('hit:' || v || p_to, 1, '30 minutes') or not jy.hit('hurt:' || p_to, 6, '1 hour') then return jsonb_build_object('err', 'safe'); end if;
    val := least(val, coalesce((t.card ->> 'c$')::numeric, 0) * .05, 2000 * me.lvl);
  elsif p_k = 'buy' then
    if not exists (select 1 from jy.claims where key = 'li:' || p_to || ':' || trunc(val)::text and pid = v) then return jsonb_build_object('err', 'bad'); end if;
  elsif p_k = 'pay' then
    if val < 100 or val > 1e7 or not jy.hit('pay:' || v, 10, '1 hour') then return jsonb_build_object('err', 'slow'); end if;
  elsif p_k = 'gift' then if not jy.hit('gift:' || v, 20, '1 hour') then return jsonb_build_object('err', 'slow'); end if;
  elsif p_k = 'mail' then if not jy.hit('mail:' || v, 15, '10 minutes') then return jsonb_build_object('err', 'slow'); end if;
  end if;
  b := jsonb_build_object('k', p_k, 'v', val, 'it', left(p_b ->> 'it', 24), 'n', case when jsonb_typeof(p_b -> 'n') = 'number' then least(10, greatest(0, (p_b ->> 'n')::numeric)) else 0 end, 'w', left(p_b ->> 'w', 5), 'tx', left(p_b ->> 'tx', 80));
  insert into jy.events(src, dst, k, body) values (v, p_to, p_k, b); return jsonb_build_object('ok', 1); end $$;

-- 权限：只有 jy_* 可以被网页调用
revoke all on all functions in schema jy from public;
do $$ declare f record; begin
  for f in select p.oid::regprocedure s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'jy\_%' loop
    execute format('revoke all on function %s from public', f.s); execute format('grant execute on function %s to anon', f.s); end loop; end $$;
