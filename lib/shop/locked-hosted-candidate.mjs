// Research prototype only. This module is NOT imported by any live or sandbox checkout route.
// Hosted Stripe Checkout candidate: per-order Customer with trusted, fixed shipping address;
// omit shipping_address_collection; saved shipping takes tax priority over billing.
// https://docs.stripe.com/tax/checkout/page
// Actual provider support for shipping_options with no collection AND no editable address
// must be verified in Stripe sandbox before opening. No HTTP requests in this module.
import {createHmac,timingSafeEqual} from 'node:crypto';
import {isContiguousState,SHIPPING_CENTS,approvedShippingReadiness} from './production-shipping-policy.mjs';
import {liveForm} from './production-stripe.mjs';
import {isUuid,normalizeCart,subtotal} from './catalog.mjs';

const fail=()=>{throw new Error('Shipping address could not be safely verified.');};
const clean=(value,max,optional=false)=>{
 if(optional&&(value===undefined||value===null||value===''))return '';
 if(typeof value!=='string'||value.length>max||/[\u0000-\u001f\u007f]/u.test(value))fail();
 const v=value.trim().replace(/\s+/g,' ');if(!v&&!optional)fail();return v;
};
function normalizeAddress(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))fail();
 const address={country:clean(raw.country,2).toUpperCase(),state:clean(raw.state,2).toUpperCase(),postal_code:clean(raw.postal_code,10),city:clean(raw.city,100),line1:clean(raw.line1,200),line2:clean(raw.line2,100,true)};
 if(!isContiguousState(address))fail();return Object.freeze(address);
}
const stableAddress=(a)=>JSON.stringify([a.country,a.state,a.postal_code,a.city.toUpperCase(),a.line1.toUpperCase(),a.line2.toUpperCase()]);
const keyed=(secret,scope,field)=>{if(typeof secret!=='string'||secret.length<43||!isUuid(scope))fail();return createHmac('sha256',secret).update('GB_LOCKED_SHIPPING_V1\0'+scope+'\0'+field).digest('hex');};
function equalHash(a,b){return /^[a-f0-9]{64}$/.test(a||'')&&/^[a-f0-9]{64}$/.test(b||'')&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));}

// The validator is a trusted SERVER dependency, not a client assertion. Its implementation and
// permission/data-sharing/pricing require independent approval and actual verification.
// Provider must verify deliverability and consistent state/postal/address, not just syntax.
export async function validateShippingDraft({orderId,input,validateAddress,secret,acceptedBinding=null}){
 if(typeof validateAddress!=='function'||!isUuid(orderId))fail();
 const name=clean(input?.name,150), entered=normalizeAddress(input?.address);
 const checked=await validateAddress(entered);
 if(checked?.deliverable!==true||checked?.addressVerified!==true)fail();
 const address=normalizeAddress(checked.address);
 // Reject disagreement rather than silently moving the shipment. Valid ZIP+4 addition is okay.
 if(entered.country!==address.country||entered.state!==address.state||entered.postal_code.slice(0,5)!==address.postal_code.slice(0,5))fail();
 const binding=keyed(secret,orderId,stableAddress(address)+'\0'+name.toUpperCase());
 const changed=stableAddress(entered)!==stableAddress(address);
 // Checkout must display the standardized address, and obtain explicit acknowledgement before
 // creating any provider/customer object; a changed address requires a fresh bound quote.
 return Object.freeze({name,address,binding,requiresReview:changed&&!equalHash(acceptedBinding,binding)});
}
// Keep address only in this server transaction and authenticated Stripe Customer shipping record.
// Store only keyed binding and provider object ID in the private ledger; never raw address/name in
// metadata, URLs, source or logs. No client-supplied Customer ID or shipping hash trusted.
export function customerCandidateForm(orderId,verified){
 if(!isUuid(orderId)||verified?.requiresReview!==false||!isContiguousState(verified.address)||!(/^[a-f0-9]{64}$/.test(verified.binding||'')))fail();
 const p=new URLSearchParams();
 p.set('name',verified.name);p.set('shipping[name]',verified.name);
 for(const [k,v] of Object.entries(verified.address))if(v)p.set('shipping[address]['+k+']',v);
 p.set('metadata[gb_order_id]',orderId);p.set('metadata[gb_shop]','shipping-candidate-test-v1');
 p.set('metadata[gb_shipping_binding]',verified.binding);
 return p;
}
// Re-retrieve the server-created per-order Stripe Customer and verify address & immutable order
// binding before constructing a hosted Session. Reused/unrelated/deleted Customer fails closed.
export function assertStripeCustomer({customer,orderId,verified,secret,mode}){
 if(!customer||customer.object!=='customer'||customer.deleted||!/^cus_[A-Za-z0-9]+$/.test(customer.id||'')||customer.livemode!==(mode==='live')||customer.metadata?.gb_order_id!==orderId||!equalHash(customer.metadata?.gb_shipping_binding,verified.binding))fail();
 if(mode!=='test')fail();
 const actual=normalizeAddress(customer.shipping?.address),name=clean(customer.shipping?.name,150);
 const actualBinding=keyed(secret,orderId,stableAddress(actual)+'\0'+name.toUpperCase());
 if(!equalHash(actualBinding,verified.binding))fail();
 return customer.id;
}
// Construct candidate payload for controlled sandbox tests ONLY; don't use until Stripe actually
// proves shipping option is accepted without collecting editable shipping address, tax selection
// uses verified shipping address, and the checkout UI cannot change delivery or use another one.
export function candidateHostedForm({config,order,cart,readiness,customerId,verified,mode}){
 if(mode!=='test'||!/^sk_test_[A-Za-z0-9]+$/.test(config?.stripeKey||'')||!/^https:\/\/[a-z0-9.-]+\.vercel\.app$/.test(config?.origin||''))fail();
 if(!approvedShippingReadiness(readiness)||order?.shipping_cents!==SHIPPING_CENTS||!/^shr_[A-Za-z0-9]+$/.test(order.shipping_rate_id||'')||config.shippingRate!==order.shipping_rate_id||!isUuid(order.id)||verified?.requiresReview!==false||!isContiguousState(verified.address)||!/^cus_[A-Za-z0-9]+$/.test(customerId||'')||!(/^[a-f0-9]{64}$/.test(verified.binding||'')))fail();
 const lines=normalizeCart(cart);if(lines.reduce((sum,l)=>sum+l.quantity,0)!==1||subtotal(lines)!==order.subtotal)fail();
 const p=liveForm(config,order,lines);
 p.delete('shipping_address_collection[allowed_countries][0]');
 p.delete('custom_text[shipping_address][message]');
 p.set('customer',customerId);
 p.set('customer_update[shipping]','never');
 p.set('customer_update[address]','never');
 p.set('billing_address_collection','required');
 p.set('metadata[gb_shop]','shipping-candidate-test-v1');
 p.set('metadata[gb_shipping_binding]',verified.binding);
 p.set('metadata[gb_shipping_policy]','locked-hosted-candidate-v1');
 p.set('custom_text[submit][message]','Delivery is to the verified address from your cart. To change it, cancel and return to the shop.');
 // shipping_options remain in candidate only. If Stripe rejects them without collection or
 // allows an editable shipping address, STOP; do not switch off tax or accept the payment.
 return p;
}
// Pure provider contract checks before redirect. This is not proof of immutable provider UI.
// The sandbox must test address edit/Link/autofill/payment-method paths and actual tax calculation.
export function assertLockedHostedSession({session,order,customerId,verified,mode}){
 if(mode!=='test'||!/^cs_test_[A-Za-z0-9]+$/.test(session?.id||''))fail();
 if(!session||session.object!=='checkout.session'||session.livemode!==(mode==='live')||session.status!=='open'||session.customer!==customerId||session.client_reference_id!==order.id||session.metadata?.gb_order_id!==order.id||session.metadata?.gb_shop!=='shipping-candidate-test-v1'||!equalHash(session.metadata?.gb_shipping_binding,verified.binding)||session.metadata?.gb_shipping_policy!=='locked-hosted-candidate-v1'||session.shipping_address_collection!==null||session.automatic_tax?.enabled!==true||session.currency!=='usd'||session.amount_subtotal!==order.subtotal)fail();
 if(!Array.isArray(session.shipping_options)||session.shipping_options.length!==1||session.shipping_options[0]?.shipping_rate!==order.shipping_rate_id)fail();
 try{const u=new URL(session.url);if(u.protocol!=='https:'||u.hostname!=='checkout.stripe.com'||u.port||u.username||u.password||!u.pathname.split('/').includes(session.id))fail();}catch{fail();}
 return true;
}
