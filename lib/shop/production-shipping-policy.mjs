// Owner-approved target policy: contiguous 48 + DC, $14.95, 7–10 business days for printed tools.
// This is NOT an implemented provider shipping constraint. Hosted Checkout country=US admits
// AK/HI/territories and an editable shipping address; never allow a charge under this policy yet.
// The code gate remains false until an independently tested pre-payment enforcement path replaces it.
export const LOWER48_PREPAYMENT_ENFORCED=false;
export const SHIPPING_CENTS=1495;
export const PROVISIONAL_MAX_CART_UNITS=1; // operator must validate packed dimensions/weight per SKU/kit
export const TOOL_PRODUCTION_MAX_BUSINESS_DAYS=10;
export const TOOL_PRODUCTION_MIN_BUSINESS_DAYS=7;
const STATES=new Set('AL AZ AR CA CO CT DE DC FL GA ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));
// Format/state gate only; full postal address and state/ZIP matching must be validated by a trusted
// address/carrier provider, then irrevocably bound to the payment session before authorization.
export function isContiguousState(address){return address?.country==='US'&&typeof address.state==='string'&&STATES.has(address.state.toUpperCase())&&/^\d{5}(?:-\d{4})?$/.test(address.postal_code||'');}
export function approvedShippingReadiness(readiness){return readiness?.shipping_cents===SHIPPING_CENTS&&readiness?.max_cart_units===PROVISIONAL_MAX_CART_UNITS&&readiness?.lead_business_days===TOOL_PRODUCTION_MAX_BUSINESS_DAYS;}
