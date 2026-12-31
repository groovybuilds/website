// Public, canonical catalog only. No prices, stock, or shipping numbers from a client are trusted.
const shirtSizes = ['S', 'M', 'L', 'XL', '2XL'];
const products = [
  { sku: 'tool-fluting', name: 'Fluting Knife', cents: 4900 },
  { sku: 'tool-starter', name: 'Starter Knife', cents: 3900 },
  { sku: 'tool-sander-full', name: 'Full-Length Flute Sander', cents: 3900 },
  { sku: 'tool-sander-half', name: 'Half-Length Flute Sander', cents: 2900 },
  { sku: 'tool-cutter', name: 'Hollow Flute Cutter', cents: 3500 },
  { sku: 'kit-fluted', name: 'Fluted Plaster Toolkit (6 pieces)', cents: 19900 },
  ...shirtSizes.map(size => ({ sku: `shirt-tri-black-${size.toLowerCase()}`, name: `Groovy Builds Shirt — Tri-Black / ${size}`, cents: size==='2XL' ? 4900 : 4500 })),
  { sku: 'mug-groovy', name: 'Groovy Builds Mug', cents: 3600 },
  { sku: 'hat-biscuit', name: 'Groovy Biscuit Hat', cents: 4500 },
];
export const CATALOG = Object.freeze(products.map(Object.freeze));
const bySku = new Map(CATALOG.map(p => [p.sku,p]));
export const KIT_COMPONENTS = Object.freeze({'tool-fluting':2,'tool-starter':1,'tool-sander-full':1,'tool-sander-half':1,'tool-cutter':1});
export const MAX_CART_UNITS = 12;
export const MAX_PER_SKU = 4;
export class CartError extends Error {}
export function normalizeCart(input) {
  if (!Array.isArray(input) || input.length<1 || input.length>MAX_CART_UNITS) throw new CartError('Select one or more products.');
  const tally=new Map(); let total=0;
  for (const row of input) {
    if (!row || typeof row !== 'object' || Array.isArray(row) || Object.keys(row).sort().join(',') !== 'quantity,sku' || typeof row.sku !== 'string' || !bySku.has(row.sku) || !Number.isSafeInteger(row.quantity) || row.quantity<1 || row.quantity>MAX_PER_SKU) throw new CartError('Invalid cart line.');
    const quantity=(tally.get(row.sku)||0)+row.quantity;
    total+=row.quantity;
    if(quantity>MAX_PER_SKU || total>MAX_CART_UNITS) throw new CartError('Cart quantity limit exceeded.');
    tally.set(row.sku,quantity);
  }
  return [...tally].sort(([a],[b])=>a.localeCompare(b)).map(([sku,quantity])=>({ ...bySku.get(sku), quantity }));
}
export function subtotal(lines) { return lines.reduce((sum,line)=>sum+line.cents*line.quantity,0); }
export function components(lines) {
  const result={};
  for (const line of lines) for(const [sku,count] of Object.entries(line.sku==='kit-fluted'?KIT_COMPONENTS:{[line.sku]:1})) result[sku]=(result[sku]||0)+count*line.quantity;
  return Object.fromEntries(Object.entries(result).sort(([a],[b])=>a.localeCompare(b)));
}
export function usd(cents) { return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100); }
export function isUuid(value) { return typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
export const PRODUCT_SELECT = Object.freeze({ 'main-knife':'tool-fluting', 'starter-knife':'tool-starter', 'full-sander':'tool-sander-full', 'half-sander':'tool-sander-half', 'flute-cutter':'tool-cutter', shirt:'shirt-tri-black-m', mug:'mug-groovy',hat:'hat-biscuit' });
