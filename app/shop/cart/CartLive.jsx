'use client';
import {useEffect,useState} from 'react';
import {CATALOG,normalizeCart,subtotal,usd,MAX_PER_SKU,MAX_CART_UNITS,isUuid} from '../../../lib/shop/catalog.mjs';
const CART_KEY='gb-shop-live-cart-v1',REQUEST_KEY='gb-shop-live-request-v1';
const strip=lines=>lines.map(({sku,quantity})=>({sku,quantity}));
function restoreCart(){try{const value=JSON.parse(localStorage.getItem(CART_KEY)||'[]');return value.length?strip(normalizeCart(value)):[];}catch{return [];}}
function restorePending(){try{const p=JSON.parse(localStorage.getItem(REQUEST_KEY)||'null');return p&&isUuid(p.id)&&typeof p.fingerprint==='string'?p:null;}catch{return null;}}
function save(key,value){localStorage.setItem(key,JSON.stringify(value));}
export default function CartLive({initialSku,status}){
 const [cart,setCart]=useState([]),[selected,setSelected]=useState(initialSku||CATALOG[0].sku),[qty,setQty]=useState(1),[pending,setPending]=useState(null),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[loaded,setLoaded]=useState(false),[startNew,setStartNew]=useState(false);
 useEffect(()=>{setCart(restoreCart());setPending(restorePending());setLoaded(true);},[]);
 const lines=cart.length?normalizeCart(cart):[],fingerprint=JSON.stringify(strip(lines)),units=lines.reduce((n,l)=>n+l.quantity,0);
 const conflicted=!!pending&&pending.fingerprint!==fingerprint;
 const maxUnits=status.open?status.maxCartUnits:MAX_CART_UNITS;
 function replace(next){try{const normalized=next.length?normalizeCart(next):[];if(normalized.reduce((n,l)=>n+l.quantity,0)>maxUnits)throw new Error('This order exceeds our current shipping limit.');const valid=strip(normalized);save(CART_KEY,valid);setCart(valid);setMessage('');}catch(e){setMessage(e.message||'Unable to update the cart.');}}
 function add(){const item=cart.find(x=>x.sku===selected);replace(item?cart.map(x=>x.sku===selected?{...x,quantity:x.quantity+qty}:x):[...cart,{sku:selected,quantity:qty}]);}
 async function checkout(){
 if(busy||!loaded||!status.open||!lines.length||conflicted||units>maxUnits)return;
 setBusy(true);setMessage('');
 try{
  // Persist the same checkout identity before sending. Never create a different reservation on failure.
  const previous=restorePending();if(previous&&previous.fingerprint!==fingerprint){setPending(previous);return;}
  const id=previous?.id||crypto.randomUUID();const reservation={fingerprint,id};
  save(REQUEST_KEY,reservation);setPending(reservation);
  const r=await fetch('/api/shop/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,cart:strip(lines)}),credentials:'same-origin',cache:'no-store'});
  const result=await r.json();if(!r.ok){setMessage(typeof result.error==='string'?result.error:'Ordering is unavailable. Retry the same cart or contact Groovy Builds.');return;}
  const url=new URL(result.url),segments=url.pathname.split('/').filter(s=>/^cs_live_[A-Za-z0-9]+$/.test(s));
  if(result.mode!=='live'||url.protocol!=='https:'||url.hostname!=='checkout.stripe.com'||url.port||url.username||url.password||segments.length!==1)throw new Error('Invalid checkout destination');
  window.location.assign(url.href);
 }catch{setMessage('Checkout could not be confirmed. Retry the same cart or contact Groovy Builds before trying another order.');}finally{setBusy(false);}
 }
 function restoreOriginal(){try{const value=JSON.parse(pending.fingerprint);replace(value);}catch{setMessage('Contact Groovy Builds for help with your earlier checkout.');}}
 function newOrder(){if(!startNew)return;try{localStorage.removeItem(REQUEST_KEY);setPending(null);setStartNew(false);setMessage('');}catch{setMessage('Cannot safely reset this checkout. Contact Groovy Builds.');}}
 return <div className="mt-7 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
  <section className="rounded-2xl border border-white/15 bg-white/[.04] p-5"><h2 className="text-xl font-semibold">Choose products</h2>
   <div className="mt-4 grid gap-3"><label className="text-sm text-white/75" htmlFor="live-sku">Product / size</label><select id="live-sku" value={selected} onChange={e=>setSelected(e.target.value)} disabled={busy} className="w-full rounded-lg border border-white/20 bg-[#181818] p-3 text-sm">{CATALOG.map(p=><option key={p.sku} value={p.sku}>{p.name} · {usd(p.cents)}</option>)}</select><label className="text-sm text-white/75" htmlFor="live-qty">Quantity</label><select id="live-qty" value={qty} onChange={e=>setQty(Number(e.target.value))} disabled={busy} className="w-full rounded-lg border border-white/20 bg-[#181818] p-3 text-sm">{Array.from({length:Math.min(MAX_PER_SKU,maxUnits)},(_,i)=><option key={i+1}>{i+1}</option>)}</select><button type="button" disabled={!loaded||busy} onClick={add} className="rounded-full bg-[#e7ddca] px-5 py-3 text-sm font-semibold text-black disabled:opacity-40">Add to cart</button></div>
   <p className="mt-4 text-xs leading-relaxed text-white/60">Shirt sizes S, M, L, XL and 2XL. Tools are made to order. Availability is confirmed during checkout, not by adding a product to the cart.{status.open?' Allow '+status.leadBusinessDays+' business days for tool production before shipment. Mixed orders ship when the tools are ready.':''}</p>
  </section>
  <section className="rounded-2xl border border-white/15 bg-white/[.04] p-5" aria-labelledby="live-summary"><h2 id="live-summary" className="text-xl font-semibold">Cart summary</h2>
   <ul className="mt-4 divide-y divide-white/10">{lines.length?lines.map(line=><li className="py-3" key={line.sku}><div className="flex justify-between gap-3"><span className="text-sm text-white/90">{line.name}</span><span className="shrink-0 text-sm font-semibold">{usd(line.cents*line.quantity)}</span></div><div className="mt-2 flex items-center gap-3 text-xs"><label htmlFor={'live-q-'+line.sku}>Qty</label><select id={'live-q-'+line.sku} value={line.quantity} disabled={busy} onChange={e=>replace(cart.map(x=>x.sku===line.sku?{...x,quantity:Number(e.target.value)}:x))} className="rounded border border-white/20 bg-[#181818] p-1">{Array.from({length:MAX_PER_SKU},(_,i)=><option key={i+1}>{i+1}</option>)}</select><button type="button" disabled={busy} onClick={()=>replace(cart.filter(x=>x.sku!==line.sku))} className="underline text-white/65">Remove</button></div></li>):<li className="text-sm text-white/65 py-3">Your cart is empty.</li>}</ul>
   <div className="mt-4 flex justify-between border-t border-white/15 pt-4 font-semibold"><span>Merchandise &amp; tools subtotal</span><span aria-live="polite">{usd(subtotal(lines))}</span></div>
   <p className="mt-2 text-xs text-white/60">{status.open?'US shipping '+usd(status.shippingCents)+' per eligible order; applicable tax is calculated at checkout. Limit '+status.maxCartUnits+' items per order.':'Shipping and applicable taxes are separate and will be confirmed when ordering opens.'}</p>
   {!status.open&&<p role="status" className="mt-4 rounded-lg border border-[#ded4bf]/20 p-3 text-sm text-[#ded4bf]">Online ordering is not available right now. You can browse and save products in your cart. No payment will be taken.</p>}
   {pending&&<div className="mt-4 rounded-lg border border-white/15 p-3 text-xs leading-relaxed text-white/75">You previously attempted checkout. If you were charged, check your Stripe confirmation before placing another order. {conflicted&&<button type="button" onClick={restoreOriginal} disabled={busy} className="block mt-2 underline">Restore previous cart</button>}<label className="mt-3 flex gap-2"><input type="checkbox" checked={startNew} onChange={e=>setStartNew(e.target.checked)} disabled={busy}/>I have confirmed the previous checkout is resolved and want to start a separate order.</label><button type="button" onClick={newOrder} disabled={!startNew||busy} className="mt-2 underline disabled:opacity-40">Start a separate order</button></div>}
   <button type="button" disabled={!status.open||!loaded||!lines.length||busy||conflicted||units>maxUnits} onClick={checkout} className="mt-4 w-full rounded-full bg-[#e7ddca] py-3 text-sm font-semibold text-black disabled:opacity-35">{busy?'Preparing secure checkout…':'Continue to secure checkout'}</button>
   {message&&<p role="alert" className="mt-3 text-sm text-[#ded4bf]">{message}</p>}
  </section>
 </div>;
}
