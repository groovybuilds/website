import { loadCheckoutConfig } from '../../../../lib/shop/settings.mjs';
import { isUuid } from '../../../../lib/shop/catalog.mjs';
import { rpc } from '../../../../lib/shop/db.mjs';
import { verifyStripeSignature,stripeRequest,eventOutcome } from '../../../../lib/shop/stripe.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request){
  let config;try{config=await loadCheckoutConfig();}catch{return reply({error:'Test webhook disabled.'},503);}
  const raw=await request.text();if(raw.length>1_000_000||!verifyStripeSignature(raw,request.headers.get('stripe-signature'),config.webhookSecret))return reply({error:'Invalid Stripe signature.'},400);
  let event;try{event=JSON.parse(raw);}catch{return reply({error:'Invalid event.'},400);}
  if(event.livemode!==false||!/^evt_[A-Za-z0-9]+$/.test(event.id||''))return reply({error:'Test event required.'},400);
  if(!['checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded'].includes(event.type))return reply({received:true,ignored:true});
  const fromEvent=event.data?.object;
  // Ignore unrelated account activity; this endpoint only handles its own canonical test sessions.
  if(fromEvent?.metadata?.gb_shop!=='test-v1')return reply({received:true,ignored:true});
  if(!/^cs_test_[A-Za-z0-9]+$/.test(fromEvent?.id||'')||!isUuid(fromEvent?.metadata?.gb_order_id))return reply({error:'Invalid session.'},400);
  try{
    // Fetch authoritative current Stripe state. Delivery order and duplicates are irrelevant.
    const session=await stripeRequest(config,`/checkout/sessions/${fromEvent.id}`);
    const id=session.metadata?.gb_order_id;
    if(session.id!==fromEvent.id||session.metadata?.gb_shop!=='test-v1'||id!==fromEvent.metadata.gb_order_id||!isUuid(id)||session.client_reference_id!==id||session.currency!=='usd'||!Number.isSafeInteger(session.amount_subtotal))return reply({error:'Session mismatch.'},409);
    const outcome=eventOutcome(event.type,session);
    if(!outcome)return reply({received:true,ignored:true});
    if(outcome==='paid'&&(!Number.isSafeInteger(session.amount_total)||session.amount_total<session.amount_subtotal))return reply({error:'Amount mismatch.'},409);
    await rpc(config,'gb_shop_record_event',{p_event:event.id,p_id:id,p_session:session.id,p_outcome:outcome,p_subtotal:session.amount_subtotal,p_total:session.amount_total??null,p_currency:session.currency});
    return reply({received:true});
  }catch{return reply({error:'Test fulfillment ledger unavailable; retry webhook.'},503);}
}
