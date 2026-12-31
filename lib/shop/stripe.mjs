import { createHmac,timingSafeEqual } from 'node:crypto';
const API='https://api.stripe.com/v1';
export class StripeError extends Error { constructor(status,code,param){super('Stripe test request failed.');this.status=status;this.code=code;this.param=param;} }
export async function stripeRequest(config,path,method='GET',body,idempotencyKey,fetcher=fetch) {
  if(!/^\/(checkout\/sessions(?:\/[A-Za-z0-9_]+)?|shipping_rates(?:\/[A-Za-z0-9_]+)?|webhook_endpoints)$/.test(path)) throw new Error('Invalid Stripe endpoint.');
  const headers={Authorization:`Bearer ${config.stripeKey}`,'Stripe-Version':'2026-12-16.endive'};
  if(body)headers['Content-Type']='application/x-www-form-urlencoded';
  if(idempotencyKey)headers['Idempotency-Key']=idempotencyKey;
  const r=await fetcher(API+path,{method,headers,body,cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok){let e;try{e=(await r.json())?.error;}catch{};const safe=(v)=>typeof v==='string'&&/^[a-zA-Z0-9_\[\].-]{1,100}$/.test(v)?v:undefined;throw new StripeError(r.status,safe(e?.code),safe(e?.param));}
  const result=await r.json();
  if(result.livemode!==false)throw new Error('Not a Stripe test-mode object.');
  return result;
}
export function checkoutForm(config,order,lines) {
  const p=new URLSearchParams(); const set=(k,v)=>p.set(k,String(v));
  set('mode','payment');set('allowed_payment_method_types[0]','card');set('adaptive_pricing[enabled]','false');
  set('client_reference_id',order.id);set('metadata[gb_shop]','test-v1');set('metadata[gb_order_id]',order.id);
  set('expires_at',order.expires_at);set('success_url',`${config.origin}/shop/checkout-return`);set('cancel_url',`${config.origin}/shop/cart?cancelled=1`);
  set('shipping_address_collection[allowed_countries][0]','US');set('shipping_options[0][shipping_rate]',config.shippingRate);
  set('automatic_tax[enabled]',config.taxMode==='stripe-test'?'true':'false');
  if(order.production_units>0) set('custom_text[shipping_address][message]',`Made-to-order tools: allow ${order.lead_business_days} business days for production before shipment. Mixed orders ship when the tools are ready.`);
  lines.forEach((line,i)=>{let base=`line_items[${i}]`;set(`${base}[quantity]`,line.quantity);set(`${base}[price_data][currency]`,'usd');set(`${base}[price_data][unit_amount]`,line.cents);set(`${base}[price_data][product_data][name]`,line.name);set(`${base}[price_data][product_data][metadata][sku]`,line.sku);if(config.taxMode==='stripe-test')set(`${base}[price_data][tax_behavior]`,'exclusive');});
  return p;
}
export function verifyStripeSignature(raw,signature,secret,nowSeconds=Math.floor(Date.now()/1000)) {
  if(typeof signature!=='string'||typeof raw!=='string'||!secret)return false;
  const parts=signature.split(',').map(part=>part.trim().split('='));const timestamps=parts.filter(([k])=>k==='t').map(([,v])=>v);
  if(timestamps.length!==1||!/^\d+$/.test(timestamps[0]))return false;
  const ts=Number(timestamps[0]);if(!Number.isSafeInteger(ts)||Math.abs(nowSeconds-ts)>300)return false;
  const expected=createHmac('sha256',secret).update(`${ts}.${raw}`,'utf8').digest();
  return parts.filter(([k,v])=>k==='v1'&&/^[a-fA-F0-9]{64}$/.test(v||'')).some(([,v])=>timingSafeEqual(expected,Buffer.from(v,'hex')));
}
export function validSessionUrl(value) { try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='checkout.stripe.com'&&!u.port&&!u.username&&!u.password&&u.pathname.startsWith('/c/');}catch{return false;} }
export function eventOutcome(type,session) {
  if(type==='checkout.session.expired'&&session.status==='expired'&&session.payment_status==='unpaid') return 'expired';
  if(['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(type)&&session.status==='complete'&&session.payment_status==='paid') return 'paid';
  // Card-only Checkout should not produce delayed payments. Never fulfill merely on redirect or unpaid completion.
  return null;
}
