-- Run only after migration in dedicated TEST project. Synthetic counts/capacity inside a rollback transaction.
-- This is an integration assertion suite, not a stock import; no fixture counts persist.
begin;
update gb_shop.merch_stock set on_hand=2,confirmed=true where sku='mug-groovy';
update gb_shop.production_weights set work_units=1;
update gb_shop.production_capacity set work_limit=12,lead_business_days=7,confirmed=true where id=true;
do $$
declare a uuid:='10000000-0000-4000-8000-000000000001';b uuid:='10000000-0000-4000-8000-000000000002';c uuid:='10000000-0000-4000-8000-000000000003'; row jsonb; before_stock integer; reserved integer; committed integer;
begin
 row:=public.gb_shop_reserve(a,'[{"sku":"kit-fluted","quantity":1},{"sku":"tool-fluting","quantity":2},{"sku":"mug-groovy","quantity":2}]');
 if (row->>'subtotal')::int<>36900 or (row->>'production_units')::int<>8 or (row->>'lead_business_days')::int<>7 then raise exception 'incorrect mixed reservation %',row; end if;
 perform public.gb_shop_reserve(a,'[{"sku":"tool-fluting","quantity":2},{"sku":"mug-groovy","quantity":2},{"sku":"kit-fluted","quantity":1}]');
 if (select pc.reserved from gb_shop.production_capacity pc where id=true)<>8 or (select ms.reserved from gb_shop.merch_stock ms where sku='mug-groovy')<>2 then raise exception 'duplicate reservation changed inventory';end if;
 begin perform public.gb_shop_reserve(b,'[{"sku":"mug-groovy","quantity":1}]');raise exception 'oversold mug';exception when raise_exception then if sqlerrm<>'GB_STOCK_UNAVAILABLE' then raise;end if;end;
 begin perform public.gb_shop_reserve(b,'[{"sku":"kit-fluted","quantity":1}]');raise exception 'oversold print capacity';exception when raise_exception then if sqlerrm<>'GB_STOCK_UNAVAILABLE' then raise;end if;end;
 perform public.gb_shop_attach_session(a,'cs_test_fixtureA');
 perform public.gb_shop_record_event('evt_fixtureA',a,'cs_test_fixtureA','expired',36900,null,'usd');
 perform public.gb_shop_record_event('evt_fixtureA',a,'cs_test_fixtureA','expired',36900,null,'usd');
 if (select pc.reserved from gb_shop.production_capacity pc where id=true)<>0 or (select ms.reserved from gb_shop.merch_stock ms where sku='mug-groovy')<>0 then raise exception 'expiry did not release';end if;
 row:=public.gb_shop_reserve(b,'[{"sku":"kit-fluted","quantity":1},{"sku":"mug-groovy","quantity":1}]');
 if (row->>'subtotal')::int<>23500 or (row->>'production_units')::int<>6 then raise exception 'incorrect second reserve';end if;
 perform public.gb_shop_record_event('evt_fixtureB',b,'cs_test_fixtureB','paid',23500,24500,'usd');
 perform public.gb_shop_record_event('evt_fixtureB',b,'cs_test_fixtureB','paid',23500,24500,'usd');
 perform public.gb_shop_record_event('evt_fixtureB2',b,'cs_test_fixtureB','paid',23500,24500,'usd');
 if (select pc.committed from gb_shop.production_capacity pc where id=true)<>6 or (select pc.reserved from gb_shop.production_capacity pc where id=true)<>0 or (select ms.on_hand from gb_shop.merch_stock ms where sku='mug-groovy')<>1 then raise exception 'payment duplicated or lost';end if;
 perform gb_shop.complete_production(b);perform gb_shop.complete_production(b);
 if (select pc.committed from gb_shop.production_capacity pc where id=true)<>0 then raise exception 'production completion did not release';end if;
 begin perform public.gb_shop_reserve(c,'[{"sku":"shirt-tri-black-xs","quantity":1}]');raise exception 'unavailable size accepted';exception when raise_exception then if sqlerrm<>'GB_INVALID_CART' then raise;end if;end;
 if has_function_privilege('anon','public.gb_shop_reserve(uuid,jsonb)','execute') or has_function_privilege('authenticated','public.gb_shop_record_event(text,uuid,text,text,integer,integer,text)','execute') then raise exception 'unsafe RPC grants';end if;
end $$;
rollback;
