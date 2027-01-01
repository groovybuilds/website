// Draft production server routes; never enabled without independent launch gates.
// Do not use test env variables, defaults, credentials or the sandbox database.
import { SetupError } from './config.mjs';

const required=(condition)=>{if(!condition)throw new SetupError('Production checkout not ready.');};
export const productionUiAllowed=(env=process.env)=>env.VERCEL_ENV==='production' && env.VERCEL_TARGET_ENV==='production' && env.VERCEL_GIT_COMMIT_REF==='main';
export function productionWebhookConfig(env=process.env) {
  required(productionUiAllowed(env));
  required(env.SHOP_LIVE_WEBHOOK_ENABLED==='1');
  const origin='https://groovybuilds.com';
  const stripeKey=env.SHOP_LIVE_STRIPE_SECRET_KEY||'';
  const expectedAccount=env.SHOP_LIVE_STRIPE_ACCOUNT_ID||'';
  const webhookSecret=env.SHOP_LIVE_STRIPE_WEBHOOK_SECRET||'';
  const dbUrl=env.SHOP_LIVE_SUPABASE_URL||'';
  const dbKey=env.SHOP_LIVE_SUPABASE_SECRET_KEY||'';
  const expectedProject=env.SHOP_LIVE_SUPABASE_PROJECT_REF||'';
  required(/^sk_live_[A-Za-z0-9]+$/.test(stripeKey));
  required(/^acct_[A-Za-z0-9]+$/.test(expectedAccount));
  required(/^whsec_[A-Za-z0-9]+$/.test(webhookSecret));
  required(/^[a-z0-9]{20}$/.test(expectedProject) && dbUrl===`https://${expectedProject}.supabase.co`);
  required(/^(?:eyJ[A-Za-z0-9_.-]+|sb_secret_[A-Za-z0-9_-]+)$/.test(dbKey));
  // Exact project ref must be independently checked by owner/operator. No sandbox env fallback.
  required(!env.SHOP_TEST_CHECKOUT_ENABLED&&!env.SHOP_TEST_ACCESS_TOKEN&&!env.SHOP_TEST_BOOTSTRAP_ENABLED);
  return Object.freeze({origin,stripeKey,expectedAccount,webhookSecret,dbUrl,dbKey,expectedProject});
}
export function productionCheckoutConfig(env=process.env) {
  const base=productionWebhookConfig(env);
  required(env.SHOP_LIVE_CHECKOUT_ENABLED==='1');
  required(env.SHOP_LIVE_LAUNCH_APPROVED==='1');
  const shippingRate=env.SHOP_LIVE_STRIPE_SHIPPING_RATE_ID||'';
  const taxMode=env.SHOP_LIVE_TAX_MODE||'';
  required(/^shr_[A-Za-z0-9]+$/.test(shippingRate));
  // No untaxed default. A different legally reviewed tax strategy requires a code review.
  required(taxMode==='stripe-live');
  const rateKey=env.SHOP_LIVE_RATE_LIMIT_SECRET||'';
  required(rateKey.length>=43);
  const taxCodes={shirt:env.SHOP_LIVE_SHIRT_TAX_CODE,hat:env.SHOP_LIVE_HAT_TAX_CODE,goods:env.SHOP_LIVE_GOODS_TAX_CODE};
  required(Object.values(taxCodes).every(v=>/^txcd_[0-9]{8}$/.test(v||'')));
  return Object.freeze({...base,shippingRate,taxMode,rateKey,taxCodes:Object.freeze(taxCodes)});
}
// Runtime attestation must be loaded from trusted sources, never request/host/client fields.
// A real identified live account, current signed network delivery and DB controls must all agree.
// The caller is responsible for obtaining Stripe's authoritative account and event objects and
// verifying the signature of the original network request before writing delivery evidence.
export function assertProductionReadiness(config,account,readiness,now=new Date()) {
  required(account?.object==='account'&&account.id===config.expectedAccount&&account.type==='standard');
  required(account.charges_enabled===true&&account.payouts_enabled===true&&account.details_submitted===true);
  required(readiness?.checkout_enabled===true&&readiness.mode==='live'&&readiness.stripe_account_id===config.expectedAccount&&readiness.supabase_project_ref===config.expectedProject);
  required(readiness.independent_account_verified===true&&readiness.merch_counts_confirmed===true&&readiness.production_confirmed===true&&readiness.shipping_confirmed===true&&readiness.tax_confirmed===true&&readiness.fulfillment_confirmed===true&&readiness.abuse_controls_confirmed===true);
  required(readiness.shipping_rate_id===config.shippingRate&&readiness.tax_mode===config.taxMode);
  required(Number.isSafeInteger(readiness.shipping_cents)&&readiness.shipping_cents>=0);
  required(Number.isSafeInteger(readiness.lead_business_days)&&readiness.lead_business_days>0&&readiness.lead_business_days<=365);
  required(Number.isSafeInteger(readiness.work_limit)&&readiness.work_limit>0);
  const delivery=Date.parse(readiness.webhook_verified_at||'');
  required(/^evt_[A-Za-z0-9]+$/.test(readiness.webhook_event_id||'')&&readiness.webhook_source==='stripe-network-live'&&Number.isFinite(delivery)&&delivery<=now.getTime()&&now.getTime()-delivery<=7*24*60*60*1000);
  return true;
}
