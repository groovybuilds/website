import { SetupError,isAuthorized } from '../../../../lib/shop/config.mjs';
import { loadCheckoutConfig } from '../../../../lib/shop/settings.mjs';
import { normalizeCart,subtotal,CartError,isUuid } from '../../../../lib/shop/catalog.mjs';
import { rpc,DatabaseError } from '../../../../lib/shop/db.mjs';
import { stripeRequest,checkoutForm,validSessionUrl,StripeError,findTestSession,classifyTestUrl } from '../../../../lib/shop/stripe.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
function verifyReservation(order,id,lines) {
  if(order.id!==id||order.state!=='reserved'||order.subtotal!==subtotal(lines)||!Array.isArray(order.lines)||order.lines.length!==lines.length||!Number.isSafeInteger(order.expires_at)||!Number.isSafeInteger(order.production_units)||order.production_units<0)throw new Error('Inventory mismatch');
  const lookup=new Map(order.lines.map(line=>[line.sku,line]));
  for(const line of lines){const db=lookup.get(line.sku);if(!db||db.name!==line.name||db.quantity!==line.quantity||db.cents!==line.cents)throw new Error('Catalog mismatch');}
  if(order.production_units>0&&(!Number.isSafeInteger(order.lead_business_days)||order.lead_business_days<1))throw new Error('Production capacity not confirmed');
}
export async function POST(request) {
  let config;try{config=await loadCheckoutConfig();}catch(e){if(e instanceof SetupError)return reply({error:'Test checkout is not configured. No order was created.'},503);return reply({error:'Test checkout unavailable.'},503);}
  if(request.headers.get('origin')!==config.origin || !isAuthorized(request.headers.get('authorization'),config.accessToken))return reply({error:'Test access required.'},403);
  if(!(request.headers.get('content-type')||'').startsWith('application/json'))return reply({error:'Expected a JSON cart.'},415);
  let id;let lines;
  try{const raw=await request.text();if(raw.length>8192)throw new CartError('Cart too large.');const body=JSON.parse(raw);if(!body||Object.keys(body).sort().join(',')!=='cart,id'||!isUuid(body.id))throw new CartError('Invalid cart request.');id=body.id;lines=normalizeCart(body.cart);}catch{return reply({error:'Invalid cart or quantities.'},400);}
  let stage='shipping-rate';
  try{
    // The rate is an explicit owner-configured TEST shipping rate, not a hard-coded quote.
    const rate=await stripeRequest(config,`/shipping_rates/${config.shippingRate}`);
    if(!rate.active||rate.type!=='fixed_amount'||rate.fixed_amount?.currency!=='usd'||!Number.isSafeInteger(rate.fixed_amount?.amount)||rate.fixed_amount.amount<0) return reply({error:'Test shipping rate is not configured.'},503);
    stage='reservation';
    const order=await rpc(config,'gb_shop_reserve',{p_id:id,p_cart:lines.map(({sku,quantity})=>({sku,quantity}))});
    stage='verify-reservation';verifyReservation(order,id,lines);
    stage='stripe-session';
    let session;
    if(order.stripe_session_id){session=await stripeRequest(config,`/checkout/sessions/${order.stripe_session_id}`);}
    else {
      // Preserve a potentially ambiguous reservation. Do not silently release on a network timeout.
      // Stripe requires >=30 minutes before expiry; an orphan beyond this retry window is operator-reconciled.
      if(order.expires_at-Math.floor(Date.now()/1000)<1800)return reply({error:'Previous test reservation needs reconciliation. Contact the test operator.'},409);
      try{session=await stripeRequest(config,'/checkout/sessions','POST',checkoutForm(config,order,lines),`gb-shop-test-${id}`);}
      catch(e){if(!(e instanceof StripeError)||e.type!=='idempotency_error')throw e;
        stage='idempotency-reconcile';session=await findTestSession(config,order);
        if(!session)return reply({error:'Stripe rejected a changed idempotency request; the complete test-session list confirms no matching session. Operator must release this synthetic reservation before creating a new checkout.'},409);
      }
    }
    const checks={open:session.status==='open',reference:session.client_reference_id===id,orderMetadata:session.metadata?.gb_order_id===id,shopMetadata:session.metadata?.gb_shop==='test-v1',usd:session.currency==='usd',subtotal:session.amount_subtotal===order.subtotal,testId:/^cs_test_[A-Za-z0-9]+$/.test(session.id||''),url:validSessionUrl(session.url,session.id)};
    if(Object.values(checks).some(v=>!v))return reply({error:`Test Checkout Session requires reconciliation (${Object.entries(checks).filter(([,v])=>!v).map(([k])=>k).join(', ')}${checks.url?'':'; '+classifyTestUrl(session.url)}); no payment confirmation.`},409);
    stage='attach-session';await rpc(config,'gb_shop_attach_session',{p_id:id,p_session:session.id});
    return reply({url:session.url,mode:'test',productionLeadBusinessDays:order.lead_business_days??null});
  }catch(error){
    if(error instanceof DatabaseError&&error.code==='STOCK')return reply({error:'Confirmed test inventory or made-to-order capacity is not available for this cart.'},409);
    if(error instanceof DatabaseError&&error.code==='CONFLICT')return reply({error:'This test cart cannot reuse a different or completed reservation.'},409);
    // Only allow-listed safe fields, never raw Stripe/Postgres messages or credentials; authenticated test environment only.
    const detail=error instanceof StripeError?` Stripe HTTP ${error.status}${error.code?' '+error.code:''}${error.param?' '+error.param:''}${error.type?' '+error.type:''}${error.category?' ('+error.category+')':''}.`:'';
    return reply({error:`Test checkout could not be confirmed (${stage}).${detail} Retry the same cart; an operator must reconcile any uncertain reservation.`},503);
  }
}
