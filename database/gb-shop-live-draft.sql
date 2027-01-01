-- DRAFT: Production-only migration for a NEW dedicated database. Do not apply until reviewed and authorized.
-- All stock and work capacity begin at zero/unconfirmed. Never apply the test fixtures here.
begin;
create schema gb_shop;
revoke all on schema gb_shop from public, anon, authenticated;
create table gb_shop.launch_control(
 id boolean primary key default true check(id),
 mode text not null default 'live' check(mode='live'),
 stripe_account_id text check(stripe_account_id ~ '^acct_[A-Za-z0-9]+$'),
 supabase_project_ref text check(supabase_project_ref ~ '^[a-z0-9]{20}$'),
 independent_account_verified boolean not null default false,
 merch_counts_confirmed boolean not null default false,
 production_confirmed boolean not null default false,
 shipping_confirmed boolean not null default false,
 tax_confirmed boolean not null default false,
 fulfillment_confirmed boolean not null default false,
 abuse_controls_confirmed boolean not null default false,
 shipping_rate_id text check(shipping_rate_id ~ '^shr_[A-Za-z0-9]+$'),
 shipping_cents integer check(shipping_cents>=0),
 tax_mode text check(tax_mode='stripe-live'),
 webhook_event_id text check(webhook_event_id ~ '^evt_[A-Za-z0-9]+$'),
 webhook_source text check(webhook_source='stripe-network-live'),
 webhook_verified_at timestamptz,
 checkout_enabled boolean not null default false
);
insert into gb_shop.launch_control(id) values(true);
create table gb_shop.products(sku text primary key, name text not null, unit_cents integer not null check(unit_cents>0));
create table gb_shop.merch_stock(sku text primary key references gb_shop.products(sku), on_hand integer not null default 0 check(on_hand>=0), reserved integer not null default 0 check(reserved>=0 and reserved<=on_hand), confirmed boolean not null default false);
create table gb_shop.production_weights(sku text primary key references gb_shop.products(sku), work_units integer check(work_units>0));
create table gb_shop.production_capacity(id boolean primary key default true check(id), work_limit integer not null default 0 check(work_limit>=0), reserved integer not null default 0 check(reserved>=0), committed integer not null default 0 check(committed>=0), lead_business_days integer check(lead_business_days>0 and lead_business_days<=365), confirmed boolean not null default false, check(reserved+committed<=work_limit));
create table gb_shop.components(product_sku text not null references gb_shop.products(sku), component_sku text not null references gb_shop.products(sku), kind text not null check(kind in ('merch','production')), units integer not null check(units>0), primary key(product_sku,component_sku));
create table gb_shop.orders(id uuid primary key, cart jsonb not null, lines jsonb not null, merch jsonb not null, production_units integer not null check(production_units>=0), lead_business_days integer, subtotal integer not null check(subtotal>0), expires_at bigint not null, state text not null default 'reserved' check(state in ('reserved','paid','expired')), stripe_session_id text unique check(stripe_session_id is null or stripe_session_id ~ '^cs_live_[A-Za-z0-9]+$'), amount_total integer check(amount_total>=subtotal), created_at timestamptz not null default now(), completed_production_at timestamptz, terminal_at timestamptz);
create table gb_shop.events(id text primary key, order_id uuid not null references gb_shop.orders(id), outcome text not null, created_at timestamptz not null default now());
insert into gb_shop.products values
 ('tool-fluting','Fluting Knife',4900),('tool-starter','Starter Knife',3900),('tool-sander-full','Full-Length Flute Sander',3900),('tool-sander-half','Half-Length Flute Sander',2900),('tool-cutter','Hollow Flute Cutter',3500),('kit-fluted','Fluted Plaster Toolkit (6 pieces)',19900),
 ('shirt-tri-black-s','Groovy Builds Shirt — Tri-Black / S',4500),('shirt-tri-black-m','Groovy Builds Shirt — Tri-Black / M',4500),('shirt-tri-black-l','Groovy Builds Shirt — Tri-Black / L',4500),('shirt-tri-black-xl','Groovy Builds Shirt — Tri-Black / XL',4500),('shirt-tri-black-2xl','Groovy Builds Shirt — Tri-Black / 2XL',4900),('mug-groovy','Groovy Builds Mug',3600),('hat-biscuit','Groovy Biscuit Hat',4500);
insert into gb_shop.merch_stock(sku) select sku from gb_shop.products where sku like 'shirt-%' or sku in ('mug-groovy','hat-biscuit');
insert into gb_shop.production_weights(sku) select sku from gb_shop.products where sku like 'tool-%';
insert into gb_shop.production_capacity(id) values (true);
insert into gb_shop.components select sku,sku,'merch',1 from gb_shop.merch_stock;
insert into gb_shop.components select sku,sku,'production',1 from gb_shop.production_weights;
insert into gb_shop.components values ('kit-fluted','tool-fluting','production',2),('kit-fluted','tool-starter','production',1),('kit-fluted','tool-sander-full','production',1),('kit-fluted','tool-sander-half','production',1),('kit-fluted','tool-cutter','production',1);

-- Private helpers. Store only order identifiers, line-item/capacity facts, no customer addresses or card data.
create function gb_shop.snapshot(o gb_shop.orders) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',o.id,'state',o.state,'lines',o.lines,'subtotal',o.subtotal,'production_units',o.production_units,'lead_business_days',o.lead_business_days,'expires_at',o.expires_at,'stripe_session_id',o.stripe_session_id)
$$;
create function public.gb_shop_reserve(p_id uuid,p_cart jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare cart jsonb; lines jsonb; merchandise jsonb; total integer; prod_count integer; units integer; lead integer; existing gb_shop.orders; created uuid; cap gb_shop.production_capacity; record_stock gb_shop.merch_stock; item record;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 if jsonb_typeof(p_cart) is distinct from 'array' or jsonb_array_length(p_cart) not between 1 and 12 then raise exception 'GB_INVALID_CART'; end if;
 if exists(select 1 from jsonb_array_elements(p_cart) v where jsonb_typeof(v) is distinct from 'object' or not(v ? 'sku' and v ? 'quantity') or jsonb_typeof(v->'sku') is distinct from 'string' or jsonb_typeof(v->'quantity') is distinct from 'number' or (v->>'quantity') !~ '^[1-4]$') then raise exception 'GB_INVALID_CART'; end if;
 if (select count(distinct v->>'sku') from jsonb_array_elements(p_cart) v)<>jsonb_array_length(p_cart) or (select coalesce(sum((v->>'quantity')::integer),0) from jsonb_array_elements(p_cart) v)>12 then raise exception 'GB_INVALID_CART'; end if;
 select jsonb_agg(jsonb_build_object('sku',p.sku,'quantity',(v->>'quantity')::int) order by p.sku),jsonb_agg(jsonb_build_object('sku',p.sku,'name',p.name,'cents',p.unit_cents,'quantity',(v->>'quantity')::int) order by p.sku),sum(p.unit_cents*(v->>'quantity')::int)::int into cart,lines,total
 from jsonb_array_elements(p_cart) v join gb_shop.products p on p.sku=v->>'sku';
 if cart is null or jsonb_array_length(cart)<>jsonb_array_length(p_cart) then raise exception 'GB_INVALID_CART'; end if;
 -- Idempotent retry: return the persisted immutable reservation before consulting changed stock/capacity.
 select * into existing from gb_shop.orders where id=p_id for update;
 if found then
  if existing.cart<>cart or existing.state<>'reserved' then raise exception 'GB_ORDER_CONFLICT'; end if;
  return gb_shop.snapshot(existing);
 end if;
 -- All reservation and terminal operations lock capacity first, then stock rows in SKU order.
 -- Fail closed even for a valid service request; the database gate is independent of env.
 perform 1 from gb_shop.launch_control where id=true and checkout_enabled and independent_account_verified and merch_counts_confirmed and production_confirmed and shipping_confirmed and tax_confirmed and fulfillment_confirmed and abuse_controls_confirmed and stripe_account_id is not null and supabase_project_ref is not null and shipping_rate_id is not null and shipping_cents is not null and tax_mode='stripe-live' and webhook_source='stripe-network-live' and webhook_event_id is not null and webhook_verified_at between now()-interval '7 days' and now() for share;
 if not found then raise exception 'GB_LAUNCH_DISABLED'; end if;
 select * into cap from gb_shop.production_capacity where id=true for update;
 if not found then raise exception 'GB_STOCK_UNAVAILABLE'; end if;
 select coalesce(jsonb_object_agg(component_sku,qty),'{}'::jsonb) into merchandise from (select c.component_sku,sum(c.units*(v->>'quantity')::int)::int qty from jsonb_array_elements(cart) v join gb_shop.components c on c.product_sku=v->>'sku' and c.kind='merch' group by c.component_sku) m;
 select count(*)::int,coalesce(sum(c.units*(v->>'quantity')::int*w.work_units),0)::int into prod_count,units from jsonb_array_elements(cart) v join gb_shop.components c on c.product_sku=v->>'sku' and c.kind='production' left join gb_shop.production_weights w on w.sku=c.component_sku;
 if prod_count>0 then
  if not cap.confirmed or cap.lead_business_days is null or exists(select 1 from jsonb_array_elements(cart) v join gb_shop.components c on c.product_sku=v->>'sku' and c.kind='production' left join gb_shop.production_weights w on w.sku=c.component_sku where w.work_units is null) or units<=0 or cap.reserved+cap.committed+units>cap.work_limit then raise exception 'GB_STOCK_UNAVAILABLE'; end if;
  lead:=cap.lead_business_days;
 end if;
 for item in select key as sku,value::int as qty from jsonb_each_text(merchandise) order by key loop
  select * into record_stock from gb_shop.merch_stock where sku=item.sku for update;
  if not found or not record_stock.confirmed or record_stock.on_hand-record_stock.reserved<item.qty then raise exception 'GB_STOCK_UNAVAILABLE'; end if;
 end loop;
 -- A concurrent retry could have inserted this ID while we waited. No extra stock is reserved on conflict.
 insert into gb_shop.orders(id,cart,lines,merch,production_units,lead_business_days,subtotal,expires_at)
 values(p_id,cart,lines,merchandise,units,lead,total,floor(extract(epoch from clock_timestamp()+interval '45 minutes'))::bigint)
 on conflict(id) do nothing returning id into created;
 if created is null then
  select * into existing from gb_shop.orders where id=p_id for update;
  if existing.cart<>cart or existing.state<>'reserved' then raise exception 'GB_ORDER_CONFLICT'; end if;
  return gb_shop.snapshot(existing);
 end if;
 update gb_shop.production_capacity set reserved=reserved+units where id=true;
 for item in select key as sku,value::int as qty from jsonb_each_text(merchandise) order by key loop
  update gb_shop.merch_stock set reserved=reserved+item.qty where sku=item.sku;
 end loop;
 select * into existing from gb_shop.orders where id=p_id;
 return gb_shop.snapshot(existing);
end $$;

create function public.gb_shop_attach_session(p_id uuid,p_session text) returns jsonb language plpgsql security definer set search_path='' as $$
declare o gb_shop.orders;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 if p_session is null or p_session !~ '^cs_live_[A-Za-z0-9]+$' then raise exception 'GB_INVALID_SESSION'; end if;
 select * into o from gb_shop.orders where id=p_id for update;
 if not found or o.state<>'reserved' or (o.stripe_session_id is not null and o.stripe_session_id<>p_session) then raise exception 'GB_ORDER_CONFLICT'; end if;
 update gb_shop.orders set stripe_session_id=p_session where id=p_id returning * into o;
 return gb_shop.snapshot(o);
end $$;

-- Only signed, re-retrieved Stripe live session terminal facts enter this function.
create function public.gb_shop_record_event(p_event text,p_id uuid,p_session text,p_outcome text,p_subtotal integer,p_total integer,p_currency text) returns jsonb language plpgsql security definer set search_path='' as $$
declare o gb_shop.orders; item record; event_order uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 if p_event is null or p_session is null or p_outcome is null or p_currency is null or p_subtotal is null or p_event !~ '^evt_[A-Za-z0-9]+$' or p_session !~ '^cs_live_[A-Za-z0-9]+$' or p_outcome not in ('paid','expired') or p_currency<>'usd' then raise exception 'GB_INVALID_EVENT'; end if;
 select * into o from gb_shop.orders where id=p_id for update;
 if not found or p_subtotal<>o.subtotal or (o.stripe_session_id is not null and o.stripe_session_id<>p_session) then raise exception 'GB_ORDER_CONFLICT'; end if;
 select order_id into event_order from gb_shop.events where id=p_event;
 if found then
  if event_order<>p_id then raise exception 'GB_ORDER_CONFLICT'; end if;
  return gb_shop.snapshot(o);
 end if;
 if o.state<>'reserved' and o.state<>p_outcome then raise exception 'GB_TERMINAL_CONFLICT'; end if;
 if p_outcome='paid' and (p_total is null or p_total<o.subtotal) then raise exception 'GB_INVALID_EVENT'; end if;
 insert into gb_shop.events values(p_event,p_id,p_outcome,now());
 if o.state=p_outcome then return gb_shop.snapshot(o); end if;
 perform 1 from gb_shop.production_capacity where id=true for update;
 for item in select key as sku,value::int as qty from jsonb_each_text(o.merch) order by key loop
  perform 1 from gb_shop.merch_stock where sku=item.sku for update;
  update gb_shop.merch_stock set reserved=reserved-item.qty,on_hand=on_hand-case when p_outcome='paid' then item.qty else 0 end where sku=item.sku;
 end loop;
 update gb_shop.production_capacity set reserved=reserved-o.production_units,committed=committed+case when p_outcome='paid' then o.production_units else 0 end where id=true;
 update gb_shop.orders set stripe_session_id=p_session,state=p_outcome,terminal_at=now(),amount_total=case when p_outcome='paid' then p_total else null end where id=p_id returning * into o;
 return gb_shop.snapshot(o);
end $$;

-- Operator-only, after physical production is actually complete; not exposed via any API.
create function gb_shop.complete_production(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare o gb_shop.orders;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 select * into o from gb_shop.orders where id=p_id for update;
 if not found or o.state<>'paid' or o.production_units<=0 then raise exception 'GB_ORDER_CONFLICT'; end if;
 if o.completed_production_at is not null then return; end if;
 update gb_shop.production_capacity set committed=committed-o.production_units where id=true;
 update gb_shop.orders set completed_production_at=now() where id=p_id;
end $$;

-- Read-only service-role readiness RPC; no grant to edit launch attestations.
create function public.gb_shop_read_live_readiness() returns jsonb language sql security definer stable set search_path='' as $$
 select to_jsonb(g) || jsonb_build_object('lead_business_days',c.lead_business_days,'work_limit',c.work_limit,
 'merch_counts_confirmed',g.merch_counts_confirmed and not exists(select 1 from gb_shop.merch_stock where not confirmed),
 'production_confirmed',g.production_confirmed and c.confirmed and not exists(select 1 from gb_shop.production_weights where work_units is null))
 from gb_shop.launch_control g cross join gb_shop.production_capacity c where g.id=true and c.id=true
$$;
revoke all on function public.gb_shop_read_live_readiness() from public,anon,authenticated,service_role;
grant execute on function public.gb_shop_read_live_readiness() to service_role;
alter table gb_shop.launch_control enable row level security;
-- Dedicated project only; no external role can read private data or invoke functions directly.
revoke all on all tables in schema gb_shop from public,anon,authenticated,service_role;
revoke all on all functions in schema gb_shop from public,anon,authenticated,service_role;
alter table gb_shop.products enable row level security;alter table gb_shop.merch_stock enable row level security;alter table gb_shop.production_weights enable row level security;alter table gb_shop.production_capacity enable row level security;alter table gb_shop.components enable row level security;alter table gb_shop.orders enable row level security;alter table gb_shop.events enable row level security;
revoke all on function public.gb_shop_reserve(uuid,jsonb) from public,anon,authenticated,service_role;
revoke all on function public.gb_shop_attach_session(uuid,text) from public,anon,authenticated,service_role;
revoke all on function public.gb_shop_record_event(text,uuid,text,text,integer,integer,text) from public,anon,authenticated,service_role;
-- Draft safety: do not grant reserve/attach/event execution until live-route security review and
-- operator reconciliation/fulfillment implementation pass. Grants are deliberately omitted.
commit;
