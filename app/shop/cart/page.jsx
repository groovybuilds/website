import { notFound } from 'next/navigation';
import Link from 'next/link';
import { testUiAllowed } from '../../../lib/shop/config.mjs';
import { loadCheckoutConfig } from '../../../lib/shop/settings.mjs';
import { CATALOG } from '../../../lib/shop/catalog.mjs';
import {productionUiAllowed} from '../../../lib/shop/production-config.mjs';
import {publicShopStatus} from '../../../lib/shop/production-public-status.mjs';
import CartLive from './CartLive.jsx';
import CartPreview from './CartPreview.jsx';
export const dynamic='force-dynamic';
export const metadata={title:'Shopping cart',robots:{index:false,follow:false}};
export default async function CartPage({searchParams}) {
  const test=testUiAllowed();if(!test&&!productionUiAllowed()) notFound();
  const params=await searchParams;const sku=typeof params?.sku==='string'&&CATALOG.some(p=>p.sku===params.sku)?params.sku:undefined;
  if(!test){
   const status=await publicShopStatus();
   return <main className="min-h-screen bg-[#0a0a0a] text-white"><div className="mx-auto max-w-4xl px-5 py-10"><Link href="/shop" className="text-sm text-white/70 underline underline-offset-4">← Back to catalog</Link><p className="mt-8 text-xs uppercase tracking-[.2em] text-[#ded4bf]">Groovy Builds · Shop</p><h1 className="mt-2 text-4xl font-semibold">Your cart</h1><p className="mt-3 text-sm text-white/70">Tools are made to order. Merchandise and production availability are confirmed before checkout. Shipping and applicable taxes are separate.</p>{params?.cancelled==='1'&&<p className="mt-4 rounded-xl border border-white/15 p-3 text-sm text-white/70">You returned to your cart. If you began checkout, retry the same cart or check with Groovy Builds before placing another order.</p>}<CartLive initialSku={sku} status={status}/></div></main>;
  }
  let ready=false;try{await loadCheckoutConfig();ready=true;}catch{}
  return <main className="min-h-screen bg-[#0a0a0a] text-white"><div className="mx-auto max-w-4xl px-5 py-10"><Link href="/shop" className="text-sm text-white/70 underline underline-offset-4">← Back to catalog</Link><p className="mt-8 text-xs uppercase tracking-[.2em] text-[#ded4bf]">Private test preview · no real orders</p><h1 className="mt-2 text-4xl font-semibold">Your test cart</h1><p className="mt-3 text-sm text-white/70">Tools are made to order. Merch stock and production capacity must be confirmed in the test database before a Checkout Session is created. Shipping and tax are separate.</p>{params?.cancelled==='1'&&<p className="mt-4 rounded-xl border border-white/15 p-3 text-sm text-white/70">You returned from Checkout. A prior test reservation may remain held until Stripe expires the session. No order has been confirmed here.</p>}<CartPreview initialSku={sku} configured={ready}/></div></main>;
}
