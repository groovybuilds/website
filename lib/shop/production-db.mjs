export class LiveDatabaseError extends Error{constructor(code){super('Shop database unavailable');this.code=code;}}
const allowed=new Set(['gb_shop_read_live_readiness','gb_shop_live_rate','gb_shop_reserve_live','gb_shop_attach_session','gb_shop_record_live_event','gb_shop_record_live_webhook_proof']);
export async function liveRpc(config,name,args,fetcher=fetch){
 if(!allowed.has(name))throw new LiveDatabaseError('DENIED');
 const r=await fetcher(config.dbUrl+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:config.dbKey,...(config.dbKey.startsWith('eyJ')?{Authorization:'Bearer '+config.dbKey}:{}),'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(15000),cache:'no-store'});
 if(!r.ok){let e;try{e=(await r.json()).message;}catch{}throw new LiveDatabaseError(e==='GB_STOCK_UNAVAILABLE'?'STOCK':e==='GB_ORDER_CONFLICT'?'CONFLICT':e==='GB_LAUNCH_DISABLED'?'DISABLED':'DATABASE');}
 return r.json();
}
