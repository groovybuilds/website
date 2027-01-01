// Server-only coarse public state. Never return provider objects, credentials, account or inventory IDs.
import {productionCheckoutConfig,assertProductionReadiness} from './production-config.mjs';
import {liveStripe} from './production-stripe.mjs';
import {liveRpc} from './production-db.mjs';
import {LOWER48_PREPAYMENT_ENFORCED,approvedShippingReadiness} from './production-shipping-policy.mjs';
export const CLOSED=Object.freeze({open:false});
export async function loadPublicShopStatus(env=process.env,overrides={}){
 const d={config:productionCheckoutConfig,stripe:liveStripe,rpc:liveRpc,now:()=>new Date(),shippingPrepaymentEnforced:LOWER48_PREPAYMENT_ENFORCED,...overrides};
 try{
  const c=d.config(env); // no external requests if configuration or approval is absent
  if(d.shippingPrepaymentEnforced!==true)return CLOSED;
  const [account,readiness,rate]=await Promise.all([d.stripe(c,'/account'),d.rpc(c,'gb_shop_read_live_readiness',{}),d.stripe(c,'/shipping_rates/'+c.shippingRate)]);
  assertProductionReadiness(c,account,readiness,d.now());
  if(!approvedShippingReadiness(readiness))return CLOSED;
  const n=readiness.max_cart_units;
  if(!Number.isSafeInteger(n)||n<1||n>12||rate.id!==c.shippingRate||rate.livemode!==true||rate.active!==true||rate.type!=='fixed_amount'||rate.fixed_amount?.currency!=='usd'||rate.fixed_amount.amount!==readiness.shipping_cents)return CLOSED;
  return Object.freeze({open:true,maxCartUnits:n,shippingCents:readiness.shipping_cents,leadBusinessDays:readiness.lead_business_days});
 }catch{return CLOSED;}
}
// The status is not authorization. Each POST independently rechecks all requirements.
// Keep public GET requests from immediately generating duplicate provider checks in a warm process.
let cached=null;let pending=null;
export async function publicShopStatus(){
 const t=Date.now();if(cached&&t<cached.expires)return cached.value;
 if(!pending){pending=loadPublicShopStatus().then(value=>{cached={value,expires:Date.now()+15000};return value;}).finally(()=>pending=null);}
 return pending;
}
