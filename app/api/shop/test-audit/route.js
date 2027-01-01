import {createHash,createHmac} from 'node:crypto';
import {bootstrapAllowed,isAuthorized} from '../../../../lib/shop/config.mjs';
import {loadCheckoutConfig} from '../../../../lib/shop/settings.mjs';
import {isUuid} from '../../../../lib/shop/catalog.mjs';
import {findTestSession,findCompletedTestEvent,stripeRequest} from '../../../../lib/shop/stripe.mjs';
import {POST as webhookPost} from '../stripe-webhook/route.js';
export const runtime='nodejs';export const dynamic='force-dynamic';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request){
 if(!bootstrapAllowed())return reply({error:'Test audit disabled.'},404);
 let cfg;try{cfg=await loadCheckoutConfig();}catch{return reply({error:'Test configuration unavailable.'},503);}
 if(request.headers.get('origin')!==cfg.origin||!isAuthorized(request.headers.get('authorization'),cfg.accessToken))return reply({error:'Test access required.'},403);
 let input;try{input=await request.json();if(!isUuid(input.id)||!Number.isSafeInteger(input.expires_at)||Math.abs(input.expires_at-Math.floor(Date.now()/1000))>86400)throw new Error();}catch{return reply({error:'Exact synthetic reservation required.'},400);}
 let stage='find-test-session';
 try{
  const found=await findTestSession(cfg,input);if(!found)return reply({error:'No matching sandbox session.'},409);
  const session=await stripeRequest(cfg,'/checkout/sessions/'+found.id);
  if(session.id!==found.id||session.metadata?.gb_shop!=='test-v1'||session.metadata?.gb_order_id!==input.id||session.client_reference_id!==input.id||session.currency!=='usd'||session.status!=='complete'||session.payment_status!=='paid'||!Number.isSafeInteger(session.amount_subtotal)||!Number.isSafeInteger(session.amount_total))return reply({error:'Stripe test payment not authoritatively confirmed.'},409);
  stage='find-stripe-completed-event';
  const event=await findCompletedTestEvent(cfg,input,session);
  // LOCAL SIGNATURE TEST, not a network delivery or authentic Stripe signature. Use an unmistakably synthetic deterministic ID, not the real Stripe event ID.
  stage='locally-signed-replay';
  const localId='evt_localReplay'+createHash('sha256').update(event.id).digest('hex');
  const payload=JSON.stringify({id:localId,type:event.type,livemode:false,data:{object:{id:session.id,metadata:{gb_shop:'test-v1',gb_order_id:input.id}}}});
  const ts=Math.floor(Date.now()/1000),sig=createHmac('sha256',cfg.webhookSecret).update(ts+'.'+payload).digest('hex');
  const signed=()=>new Request(cfg.origin+'/api/shop/stripe-webhook',{method:'POST',headers:{'Stripe-Signature':`t=${ts},v1=${sig}`},body:payload});
  const invalid=await webhookPost(new Request(cfg.origin+'/api/shop/stripe-webhook',{method:'POST',headers:{'Stripe-Signature':`t=${ts},v1=${'0'.repeat(64)}`},body:payload}));
  if(invalid.status!==400)return reply({error:'Invalid signature acceptance; stop.'},409);
  const first=await webhookPost(signed());if(first.status!==200)return reply({error:'Local signed replay rejected.',status:first.status},409);
  const duplicate=await webhookPost(signed());if(duplicate.status!==200)return reply({error:'Local signed replay duplicate rejected.',status:duplicate.status},409);
  return reply({ok:true,stripeTestPaymentVerified:true,stripeCompletedEventRetrieved:true,networkWebhookDeliveryVerified:false,localInvalidSignatureRejected:true,localSignedReplayPassed:true,localDuplicateReplayPassed:true,subtotal:session.amount_subtotal,total:session.amount_total});
 }catch{return reply({error:'Test audit not confirmed ('+stage+').'},503);}
}