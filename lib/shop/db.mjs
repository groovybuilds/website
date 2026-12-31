export class DatabaseError extends Error { constructor(code){super('Test inventory service rejected the request.');this.code=code;} }
export async function rpc(config,name,args,fetcher=fetch) {
  if(!['gb_shop_reserve','gb_shop_attach_session','gb_shop_record_event','gb_shop_get_test_settings','gb_shop_put_test_settings'].includes(name))throw new Error('Invalid inventory RPC.');
  const r=await fetcher(`${config.dbUrl}/rest/v1/rpc/${name}`,{method:'POST',headers:{apikey:config.dbKey,...(config.dbKey.startsWith('eyJ')?{Authorization:`Bearer ${config.dbKey}`}:{ }),'Content-Type':'application/json'},body:JSON.stringify(args),cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok){let err;try{err=await r.json();}catch{};throw new DatabaseError(err?.message==='GB_STOCK_UNAVAILABLE'?'STOCK':err?.message==='GB_ORDER_CONFLICT'?'CONFLICT':'DATABASE');}
  return r.json();
}
