import { verifyStripeSignature } from './stripe.mjs';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
const API='https://api.stripe.com/v1';
export async function liveStripe(config,path,method='GET',body,key,fetcher=fetch) {
  if(!/^sk_live_[A-Za-z0-9]+$/.test(config.stripeKey))throw new Error('Wrong Stripe mode');
  if(!(method==='GET'&&/^\/(?:account|shipping_rates\/shr_[A-Za-z0-9]+|checkout\/sessions\/cs_live_[A-Za-z0-9]+|events\/evt_[A-Za-z0-9]+)$/.test(path))&&!(method==='POST'&&path==='/checkout/sessions'&&body&&key))throw new Error('Unsupported live operation');
  const headers={Authorization:'Bearer '+config.stripeKey,'Stripe-Version':'2026-12-16.endive'};
  if(body)headers['Content-Type']='application/x-www-form-urlencoded';
  if(key)headers['Idempotency-Key']=key;
  const r=await fetcher(API+path,{method,headers,body,signal:AbortSignal.timeout(15000),cache:'no-store'});
  if(!r.ok)throw new Error('Stripe request uncertain');
  const v=await r.json();
  if(path==='/account'){if(v.object!=='account'||v.id!==config.expectedAccount)throw new Error('Stripe account mismatch');}
  else if(v.livemode!==true)throw new Error('Wrong Stripe object mode');
  return v;
}
export function clientHash(config,request){
  // Vercel's server-injected header, no client-supplied alternatives or forwarded chains.
  // https://vercel.com/docs/headers/request-headers
  const ip=request.headers.get('x-vercel-forwarded-for')||'';
  if(!isIP(ip))throw new Error('Trusted client address unavailable');
  return createHmac('sha256',config.rateKey).update(ip.toLowerCase()).digest('hex');
}
export function liveForm(config,order,lines){
 const p=new URLSearchParams(),set=(k,v)=>p.set(k,String(v));
 set('mode','payment');set('allowed_payment_method_types[0]','card');set('adaptive_pricing[enabled]','false');
 set('client_reference_id',order.id);set('metadata[gb_shop]','live-v1');set('metadata[gb_order_id]',order.id);
 set('expires_at',order.expires_at);set('success_url',config.origin+'/shop/checkout-return');set('cancel_url',config.origin+'/shop/cart?cancelled=1');
 set('shipping_address_collection[allowed_countries][0]','US');set('shipping_options[0][shipping_rate]',config.shippingRate);set('automatic_tax[enabled]','true');
 if(order.production_units>0)set('custom_text[shipping_address][message]',`Made-to-order tools: allow ${order.lead_business_days} business days for production before shipment. Mixed orders ship when tools are ready.`);
 lines.forEach((l,i)=>{const base=`line_items[${i}]`;set(base+'[quantity]',l.quantity);set(base+'[price_data][currency]','usd');set(base+'[price_data][unit_amount]',l.cents);set(base+'[price_data][tax_behavior]','exclusive');set(base+'[price_data][product_data][name]',l.name);set(base+'[price_data][product_data][metadata][sku]',l.sku);set(base+'[price_data][product_data][tax_code]',l.sku.startsWith('shirt-')?config.taxCodes.shirt:l.sku==='hat-biscuit'?config.taxCodes.hat:config.taxCodes.goods);});
 return p;
}
export function liveUrl(value,id){
 try{const u=new URL(value),matches=u.pathname.split('/').filter(s=>/^cs_live_[A-Za-z0-9]+$/.test(s));return u.protocol==='https:'&&u.hostname==='checkout.stripe.com'&&!u.port&&!u.username&&!u.password&&matches.length===1&&matches[0]===id;}catch{return false;}
}
export {verifyStripeSignature};
