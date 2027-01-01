import {productionWebhookConfig,productionCheckoutConfig,assertProductionReadiness} from './production-config.mjs';
import {liveRpc,LiveDatabaseError} from './production-db.mjs';
import {liveStripe,liveForm,liveUrl,verifyStripeSignature,clientHash} from './production-stripe.mjs';
import {normalizeCart,subtotal,isUuid} from './catalog.mjs';
import {eventOutcome} from './stripe.mjs';
import {LOWER48_PREPAYMENT_ENFORCED,approvedShippingReadiness} from './production-shipping-policy.mjs';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const defaults={webhookConfig:productionWebhookConfig,checkoutConfig:productionCheckoutConfig,stripe:liveStripe,rpc:liveRpc,hash:clientHash,now:()=>new Date(),shippingPrepaymentEnforced:LOWER48_PREPAYMENT_ENFORCED};
const isInt=x=>Number.isSafeInteger(x);
function validateReservation(order,id,lines,readiness){
 if(order?.id!==id||order.state!=='reserved'||order.subtotal!==subtotal(lines)||order.shipping_cents!==readiness.shipping_cents||!isInt(order.expires_at)||!isInt(order.production_units)||order.production_units<0||!Array.isArray(order.lines)||order.lines.length!==lines.length)throw new Error('Reservation mismatch');
 const lookup=new Map(order.lines.map(x=>[x.sku,x]));
 for(const l of lines){const d=lookup.get(l.sku);if(!d||d.name!==l.name||d.quantity!==l.quantity||d.cents!==l.cents)throw new Error('Reservation catalog mismatch');}
 if(order.production_units>0&&(!isInt(order.lead_business_days)||order.lead_business_days<1))throw new Error('Invalid lead time');
}
export async function handleLiveCheckout(request,env=process.env,overrides={}){
 const d={...defaults,...overrides};let c;
 try{c=d.checkoutConfig(env);}catch{return reply({error:'Shop ordering is not open yet.'},503);}
 if(d.shippingPrepaymentEnforced!==true)return reply({error:'Shop ordering is not open yet.'},503);
 if(request.headers.get('origin')!==c.origin||request.headers.get('host')!=='groovybuilds.com'||!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Invalid checkout request.'},403);
 let id,lines,hash;
 try{const raw=await request.text();if(raw.length>8192)throw new Error();const data=JSON.parse(raw);if(!data||Object.keys(data).sort().join(',')!=='cart,id'||!isUuid(data.id))throw new Error();id=data.id;lines=normalizeCart(data.cart);hash=d.hash(c,request);}catch{return reply({error:'Invalid cart request.'},400);}
 try{
  if(await d.rpc(c,'gb_shop_live_rate',{p_client_hash:hash})!==true)return reply({error:'Checkout temporarily unavailable. Please wait and retry.'},429);
  const account=await d.stripe(c,'/account');
  const ready=await d.rpc(c,'gb_shop_read_live_readiness',{});
  assertProductionReadiness(c,account,ready,d.now());
  if(!approvedShippingReadiness(ready))return reply({error:'Shipping policy is not yet configured.'},503);
  if(!isInt(ready.max_cart_units)||ready.max_cart_units<1||ready.max_cart_units>12||lines.reduce((n,l)=>n+l.quantity,0)>ready.max_cart_units)return reply({error:'Cart exceeds the approved shipping limit.'},409);
  const rate=await d.stripe(c,'/shipping_rates/'+c.shippingRate);
  if(rate.id!==c.shippingRate||rate.active!==true||rate.type!=='fixed_amount'||rate.fixed_amount?.currency!=='usd'||rate.fixed_amount?.amount!==ready.shipping_cents)return reply({error:'Shipping configuration unavailable.'},503);
  const order=await d.rpc(c,'gb_shop_reserve_live',{p_id:id,p_cart:lines.map(({sku,quantity})=>({sku,quantity})),p_client_hash:hash});
  validateReservation(order,id,lines,ready);
  let session;
  if(order.stripe_session_id)session=await d.stripe(c,'/checkout/sessions/'+order.stripe_session_id);
  else {
   if(order.expires_at-Math.floor(d.now().getTime()/1000)<1800)return reply({error:'Prior reservation needs reconciliation. Contact Groovy Builds before creating another order.'},409);
   // Same UUID/key for uncertain retries. Never release held inventory on transport/idempotency failures.
   session=await d.stripe(c,'/checkout/sessions','POST',liveForm(c,order,lines),'gb-shop-live-v1-'+id);
  }
  if(session.status!=='open'||session.client_reference_id!==id||session.metadata?.gb_order_id!==id||session.metadata?.gb_shop!=='live-v1'||session.currency!=='usd'||session.amount_subtotal!==order.subtotal||!/^cs_live_[A-Za-z0-9]+$/.test(session.id||'')||!liveUrl(session.url,session.id)||session.automatic_tax?.enabled!==true)return reply({error:'Checkout requires reconciliation. No payment confirmed.'},409);
  await d.rpc(c,'gb_shop_attach_session',{p_id:id,p_session:session.id});
  return reply({url:session.url,mode:'live',productionLeadBusinessDays:order.lead_business_days??null});
 }catch(error){
  if(error instanceof LiveDatabaseError&&error.code==='STOCK')return reply({error:'Requested inventory or production capacity is unavailable.'},409);
  if(error instanceof LiveDatabaseError&&error.code==='CONFLICT')return reply({error:'Cart reservation conflicts with an earlier request.'},409);
  return reply({error:'Unable to confirm checkout. Retry the same cart or contact Groovy Builds.'},503);
 }
}
// HTTPS endpoint intentionally independent of new-order toggle; existing paid sessions must reconcile
// during a checkout pause. Verify Stripe delivery and authoritative provider data, never redirect claims.
export async function handleLiveWebhook(request,env=process.env,overrides={}){
 const d={...defaults,...overrides};let c;
 try{c=d.webhookConfig(env);}catch{return reply({error:'Webhook disabled.'},503);}
 let event;try{const raw=await request.text();if(raw.length>1_000_000||!verifyStripeSignature(raw,request.headers.get('stripe-signature'),c.webhookSecret,Math.floor(d.now().getTime()/1000)))return reply({error:'Invalid signature.'},400);event=JSON.parse(raw);}catch{return reply({error:'Invalid event.'},400);}
 if(event.livemode!==true||!/^evt_[A-Za-z0-9]+$/.test(event.id||'')||(event.account&&event.account!==c.expectedAccount))return reply({error:'Wrong Stripe account or mode.'},400);
 const types=['account.updated','checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded'];
 if(!types.includes(event.type))return reply({received:true,ignored:true});
 try{
  const account=await d.stripe(c,'/account');
  if(account.id!==c.expectedAccount)return reply({error:'Account mismatch.'},409);
  const truth=await d.stripe(c,'/events/'+event.id);
  if(truth.id!==event.id||truth.type!==event.type||truth.livemode!==true||(truth.account&&truth.account!==c.expectedAccount)||!truth.data?.object?.id||truth.data.object.id!==event.data?.object?.id)return reply({error:'Event mismatch.'},409);
  if(event.type==='account.updated'){
   if(truth.data.object.id!==c.expectedAccount)return reply({error:'Account mismatch.'},409);
   if(await d.rpc(c,'gb_shop_record_live_webhook_proof',{p_event:event.id,p_account:c.expectedAccount})!==true)return reply({error:'Webhook evidence unavailable.'},503);
   return reply({received:true});
  }
  const from=truth.data.object;
  if(from.metadata?.gb_shop!=='live-v1')return reply({received:true,ignored:true});
  if(!/^cs_live_[A-Za-z0-9]+$/.test(from.id)||!isUuid(from.metadata?.gb_order_id))return reply({error:'Invalid session.'},400);
  const s=await d.stripe(c,'/checkout/sessions/'+from.id);
  if(s.id!==from.id||s.metadata?.gb_shop!=='live-v1'||s.metadata?.gb_order_id!==from.metadata.gb_order_id||s.client_reference_id!==from.metadata.gb_order_id||s.currency!=='usd'||!isInt(s.amount_subtotal))return reply({error:'Session mismatch.'},409);
  const outcome=eventOutcome(event.type,s);
  if(!outcome)return reply({received:true,ignored:true});
  if(outcome==='paid'){
   const t=s.total_details||{};
   if(!isInt(s.amount_total)||!isInt(t.amount_shipping)||!isInt(t.amount_tax)||t.amount_discount!==0||t.amount_shipping<0||t.amount_tax<0||s.amount_total!==s.amount_subtotal+t.amount_shipping+t.amount_tax||s.automatic_tax?.enabled!==true||s.automatic_tax?.status!=='complete')return reply({error:'Payment totals or tax require reconciliation.'},409);
  }
  await d.rpc(c,'gb_shop_record_live_event',{p_event:event.id,p_id:s.client_reference_id,p_session:s.id,p_outcome:outcome,p_subtotal:s.amount_subtotal,p_total:s.amount_total??null,p_currency:s.currency,p_shipping:outcome==='paid'?s.total_details.amount_shipping:null,p_tax:outcome==='paid'?s.total_details.amount_tax:null});
  // Evidence refresh is separate from immutable order transition. Retries remain idempotent.
  if(await d.rpc(c,'gb_shop_record_live_webhook_proof',{p_event:event.id,p_account:c.expectedAccount})!==true)return reply({error:'Webhook evidence unavailable; retry.'},503);
  return reply({received:true});
 }catch{return reply({error:'Webhook could not be reconciled; retry delivery.'},503);}
}
