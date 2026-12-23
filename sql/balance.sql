-- Abisto: бонусный баланс продавца и оплата продвижения с баланса (решение владельца 12.12.2026).
-- Пока реальных пополнений нет: каждому пользователю один раз начисляется бонус, продвижение оплачивается с него.
-- Позже пополнение через ЕРИП (E-POS 4ek.by) будет просто добавлять строки kind='topup' в эту же таблицу.
-- Выполнять в Supabase SQL Editor одной транзакцией. Повторный запуск безопасен.
-- Тарифы здесь должны совпадать с PROMO_TARIFFS в index.html: top3=3, top7=6, hl7=4, vip7=9.

create table if not exists public.user_balance_ops(
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12,2) not null,
  kind text not null default 'bonus',     -- bonus | topup | promo | correction
  ref text,
  ad_id text,
  created_at timestamptz not null default now());
create index if not exists user_balance_ops_user_idx on public.user_balance_ops(user_id, created_at desc);
alter table public.user_balance_ops enable row level security;
drop policy if exists ubo_read on public.user_balance_ops;
create policy ubo_read on public.user_balance_ops for select
  using (user_id = auth.uid() or exists (select 1 from public.admins a where a.user_id = auth.uid()));
-- Записи создают только функции ниже (security definer); прямой записи у клиента нет.
revoke all on public.user_balance_ops from anon, authenticated;
grant select on public.user_balance_ops to authenticated;

create or replace function public.ds_bonus_amount() returns numeric
language sql immutable as $$ select 50.00::numeric $$;

create or replace function public.my_balance() returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::numeric from public.user_balance_ops where user_id = auth.uid()
$$;
grant execute on function public.my_balance() to authenticated;

-- Сериализуем установку триггера и начисление в одной транзакции.
lock table public.profiles in share row exclusive mode;
-- Бонус всем существующим пользователям (демо-аккаунт пропускается).
insert into public.user_balance_ops(user_id, amount, kind, ref)
select p.id, public.ds_bonus_amount(), 'bonus', 'Бонусный баланс'
  from public.profiles p
  join auth.users u on u.id = p.id
 where coalesce(u.email, '') <> 'demo@abisto.by'
   and not exists (select 1 from public.user_balance_ops o where o.user_id = p.id and o.kind = 'bonus');

-- Новым пользователям — бонус при создании профиля.
create or replace function public.grant_bonus_new() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from auth.users where id = new.id and coalesce(email, '') <> 'demo@abisto.by')
     and not exists (select 1 from public.user_balance_ops o where o.user_id = new.id and o.kind = 'bonus') then
    insert into public.user_balance_ops(user_id, amount, kind, ref)
    values (new.id, public.ds_bonus_amount(), 'bonus', 'Бонусный баланс');
  end if;
  return new;
end $$;
drop trigger if exists profiles_grant_bonus on public.profiles;
create trigger profiles_grant_bonus after insert on public.profiles
  for each row execute function public.grant_bonus_new();

-- Покупка продвижения с баланса: проверка владельца и суммы на сервере, списание, заказ «paid», включение продвижения.
-- Всё в одной транзакции: при любой ошибке деньги не списываются.
create or replace function public.promo_buy(p_ad text, p_kind text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  a public.ads;
  o public.promo_orders;
  cur public.ad_promos;
  price numeric; days int; v_top boolean; v_hl boolean; bal numeric; now_ timestamptz := now();
begin
  if uid is null then raise exception 'Войдите на сайт'; end if;
  price := case p_kind when 'top3' then 3 when 'top7' then 6 when 'hl7' then 4 when 'vip7' then 9 end;
  if price is null then raise exception 'Неизвестный тариф'; end if;
  days  := case when p_kind = 'top3' then 3 else 7 end;
  v_top := p_kind in ('top3', 'top7', 'vip7');
  v_hl  := p_kind in ('hl7', 'vip7');
  select * into a from public.ads where id::text = p_ad and user_id = uid for update;
  if not found then raise exception 'Объявление не найдено'; end if;

  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));
  select coalesce(sum(amount), 0) into bal from public.user_balance_ops where user_id = uid;
  if bal < price then raise exception 'Недостаточно средств на балансе'; end if;

  insert into public.user_balance_ops(user_id, amount, kind, ref, ad_id)
  values (uid, -price, 'promo', 'Продвижение: ' || p_kind, p_ad);

  insert into public.promo_orders(ad_id, kind) values (a.id, p_kind) returning * into o;
  update public.promo_orders set status = 'paid', paid_at = now_ where id = o.id;

  select * into cur from public.ad_promos where ad_id = a.id;
  insert into public.ad_promos(ad_id, top_until, hl_until)
  values (a.id,
          case when v_top then greatest(now_, coalesce(cur.top_until, now_)) + days * interval '1 day' else cur.top_until end,
          case when v_hl  then greatest(now_, coalesce(cur.hl_until,  now_)) + days * interval '1 day' else cur.hl_until  end)
  on conflict (ad_id) do update set top_until = excluded.top_until, hl_until = excluded.hl_until;

  return jsonb_build_object('ok', true, 'balance', bal - price);
end $$;
grant execute on function public.promo_buy(text, text) to authenticated;
