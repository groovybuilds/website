import {createHash,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {baseCheckoutConfig,checkoutConfig,SetupError} from './config.mjs';
import {rpc} from './db.mjs';
const key=token=>createHash('sha256').update('GB SHOP TEST CONFIG v1\0'+token).digest();
export function encryptSecret(secret,token){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(token),iv),payload=Buffer.concat([c.update(secret,'utf8'),c.final()]);return [iv,c.getAuthTag(),payload].map(x=>x.toString('base64url')).join('.');}
export function decryptSecret(blob,token){const [iv,tag,data]=blob.split('.').map(x=>Buffer.from(x,'base64url'));const d=createDecipheriv('aes-256-gcm',key(token),iv);d.setAuthTag(tag);return Buffer.concat([d.update(data),d.final()]).toString('utf8');}
export async function loadCheckoutConfig(env=process.env) {
  try{return checkoutConfig(env);}catch{}
  const base=baseCheckoutConfig(env);
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_TARGET_ENV!=='shop-test'||env.VERCEL_GIT_COMMIT_REF!=='codex/shop-checkout-test')throw new SetupError('Test Stripe configuration incomplete.');
  const data=await rpc(base,'gb_shop_get_test_settings',{});
  let webhookSecret;try{webhookSecret=decryptSecret(data?.webhook_encrypted,base.accessToken);}catch{throw new SetupError('Test Stripe configuration incomplete.');}
  if(!/^whsec_[A-Za-z0-9]+$/.test(webhookSecret)||!/^shr_[A-Za-z0-9]+$/.test(data.shipping_rate)||data.origin!==base.origin)throw new SetupError('Test Stripe configuration incomplete.');
  return Object.freeze({...base,webhookSecret,shippingRate:data.shipping_rate});
}