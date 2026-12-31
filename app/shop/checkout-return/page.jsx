import { notFound } from 'next/navigation';
import Link from 'next/link';
import {testUiAllowed} from '../../../lib/shop/config.mjs';
export const dynamic='force-dynamic';
export const metadata={title:'Test checkout return',robots:{index:false,follow:false}};
export default function CheckoutReturn(){if(!testUiAllowed())notFound();return <main className="min-h-screen bg-[#0a0a0a] p-8 text-white"><div className="mx-auto max-w-xl"><h1 className="text-3xl font-semibold">Returned from test Checkout</h1><p className="mt-4 text-white/70">This return page does not confirm a payment, reservation, or order. The operator checks signed Stripe test webhook events and the inventory ledger. No real purchase has been made.</p><Link href="/shop/cart" className="mt-5 inline-block underline">Back to test cart</Link></div></main>;}
