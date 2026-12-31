import {baseCheckoutConfig,bootstrapAllowed,isAuthorized} from '../../../../lib/shop/config.mjs';
import {encryptSecret} from '../../../../lib/shop/settings.mjs';
import {stripeRequest} from '../../../../lib/shop/stripe.mjs';
import {rpc} from '../../../../lib/shop/db.mjs';
export const runtime='nodejs';export const dynamic='force-dynamic';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request){
 if(!bootstrapAllowed())return reply({error:'Test setup disabled.'},404);
 let cfg;try{cfg=baseCheckoutConfig();}catch{return reply({error:'Test environment not configured.'},503);}
 if(request.headers.get('origin')!==cfg.origin||!isAuthorized(request.headers.get('authorization'),cfg.accessToken))return reply({error:'Test access required.'},403);
 try{
  const existing=await rpc(cfg,'gb_shop_get_test_settings',{});
  if(existing)return reply({ok:true,alreadyConfigured:true});
  const rate=await stripeRequest(cfg,'/shipping_rates','POST',new URLSearchParams({'display_name':'TEST ONLY — synthetic US shipping','type':'fixed_amount','fixed_amount[currency]':'usd','fixed_amount[amount]':'999','metadata[gb_shop]':'test-v1'}),'gb-shop-test-shipping-v1');
  if(!/^shr_[A-Za-z0-9]+$/.test(rate.id)||rate.fixed_amount?.amount!==999)return reply({error:'Synthetic rate not confirmed.'},503);
  const hook=await stripeRequest(cfg,'/webhook_endpoints','POST',new URLSearchParams({'url':cfg.origin+'/api/shop/stripe-webhook','description':'Groovy Builds isolated test only','enabled_events[0]':'checkout.session.completed','enabled_events[1]':'checkout.session.expired','metadata[gb_shop]':'test-v1'}),'gb-shop-test-hook-v1');
  if(!/^we_[A-Za-z0-9]+$/.test(hook.id)||!/^whsec_[A-Za-z0-9]+$/.test(hook.secret))return reply({error:'Signing secret not returned; test setup needs reconciliation.'},503);
  if(!await rpc(cfg,'gb_shop_put_test_settings',{p_origin:cfg.origin,p_shipping:rate.id,p_webhook:hook.id,p_encrypted:encryptSecret(hook.secret,cfg.accessToken)}))return reply({error:'Test configuration conflict.'},409);
  return reply({ok:true});
 }catch{return reply({error:'Test provisioning could not be confirmed; no live resources were created.'},503);}
}