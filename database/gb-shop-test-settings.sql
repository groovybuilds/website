-- Dedicated isolated test DB only; no live data or plaintext secrets.
begin;
create table gb_shop.test_settings(id boolean primary key default true check(id),origin text not null,shipping_rate text not null check(shipping_rate like 'shr_%'),webhook_id text not null check(webhook_id like 'we_%'),webhook_encrypted text not null);
revoke all on gb_shop.test_settings from public,anon,authenticated,service_role;
alter table gb_shop.test_settings enable row level security;
create function public.gb_shop_get_test_settings() returns jsonb language sql stable security definer set search_path='' as $$ select to_jsonb(t) from gb_shop.test_settings t where id=true $$;
create function public.gb_shop_put_test_settings(p_origin text,p_shipping text,p_webhook text,p_encrypted text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 insert into gb_shop.test_settings(id,origin,shipping_rate,webhook_id,webhook_encrypted) values(true,p_origin,p_shipping,p_webhook,p_encrypted) on conflict(id) do nothing;
 return exists(select 1 from gb_shop.test_settings where origin=p_origin and shipping_rate=p_shipping and webhook_id=p_webhook);
end $$;
revoke all on function public.gb_shop_get_test_settings(),public.gb_shop_put_test_settings(text,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.gb_shop_get_test_settings(),public.gb_shop_put_test_settings(text,text,text,text) to service_role;
commit;
