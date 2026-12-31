// Server-side only. This implementation contains NO live-mode checkout path.
import { timingSafeEqual } from 'node:crypto';
export class SetupError extends Error {}
export function testUiAllowed(env=process.env) {
  return (env.VERCEL_ENV==='preview' && env.VERCEL_GIT_COMMIT_REF==='codex/shop-checkout-test') || (!env.VERCEL_ENV && env.NODE_ENV==='development');
}
export function baseCheckoutConfig(env=process.env) {
  if(!testUiAllowed(env) || (env.VERCEL_ENV==='preview' && env.VERCEL_TARGET_ENV!=='shop-test') || env.SHOP_TEST_CHECKOUT_ENABLED!=='1') throw new SetupError('Test checkout is disabled.');
  const origin=env.SHOP_TEST_ORIGIN;
  let u; try{u=new URL(origin);}catch{throw new SetupError('Test checkout setup incomplete.');}
  const isLocal=env.NODE_ENV==='development'&&!env.VERCEL_ENV && u.protocol==='http:' && ['localhost','127.0.0.1'].includes(u.hostname);
  const isPreview=env.VERCEL_ENV==='preview' && u.protocol==='https:' && u.hostname.endsWith('.vercel.app') && !u.port;
  if((!isLocal&&!isPreview)||u.origin!==origin||u.username||u.password) throw new SetupError('Test origin must be the exact preview or local origin.');
  const stripeKey=env.STRIPE_SECRET_KEY||env.SHOP_TEST_STRIPE_SECRET_KEY||'';
  const accessToken=env.SHOP_TEST_ACCESS_TOKEN||'';
  const dbUrl=env.SUPABASE_URL||env.SHOP_TEST_SUPABASE_URL||'';
  const dbKey=env.SUPABASE_SECRET_KEY||env.SHOP_TEST_SUPABASE_SERVICE_ROLE_KEY||'';
  const taxMode=env.SHOP_TEST_TAX_MODE;
  let db; try{db=new URL(dbUrl);}catch{throw new SetupError('Test database setup incomplete.');}
  if(!/^sk_test_[A-Za-z0-9]+$/.test(stripeKey)||accessToken.length<32||db.protocol!=='https:'||!db.hostname.endsWith('.supabase.co')||db.origin!==dbUrl||! /^(?:eyJ[A-Za-z0-9_.-]+|sb_secret_[A-Za-z0-9_-]+)$/.test(dbKey)||!['disabled-test','stripe-test'].includes(taxMode)) throw new SetupError('Test checkout setup incomplete; use independent test credentials only.');
  return Object.freeze({origin,stripeKey,accessToken,dbUrl,dbKey,taxMode});
}
export function checkoutConfig(env=process.env) {
  const base=baseCheckoutConfig(env);
  const webhookSecret=env.SHOP_TEST_STRIPE_WEBHOOK_SECRET||'',shippingRate=env.SHOP_TEST_STRIPE_SHIPPING_RATE_ID||'';
  if(!/^whsec_[A-Za-z0-9]+$/.test(webhookSecret)||!/^shr_[A-Za-z0-9]+$/.test(shippingRate))throw new SetupError('Test Stripe configuration incomplete.');
  return Object.freeze({...base,webhookSecret,shippingRate});
}
export function bootstrapAllowed(env=process.env) {
  return env.VERCEL_ENV==='preview'&&env.VERCEL_TARGET_ENV==='shop-test'&&env.VERCEL_GIT_COMMIT_REF==='codex/shop-checkout-test'&&env.SHOP_TEST_BOOTSTRAP_ENABLED==='1';
}
export function isAuthorized(header,secret) {
  const a=Buffer.from(header||'','utf8'), b=Buffer.from(`Bearer ${secret}`,'utf8');
  return a.length===b.length && timingSafeEqual(a,b);
}
