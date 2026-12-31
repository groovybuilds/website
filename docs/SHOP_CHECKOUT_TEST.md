# Groovy Builds shop — checkout & inventory (test-only draft)

This branch is intentionally **not a live checkout launch**. The production catalog has no cart buttons or payment processing. The test cart is visible only in Vercel Preview or local development; APIs separately require explicit test configuration, independent test credentials, and an access token. Production and live Stripe keys are hard-blocked in code. Do not configure these values in the Vercel Production environment, use the former Topline Stripe account, or enter a real card.

## Catalog and fulfillment model

| SKU | Price | Fulfillment |
|---|---:|---|
| tool-fluting | $49 | Made to order |
| tool-starter | $39 | Made to order |
| tool-sander-full | $39 | Made to order |
| tool-sander-half | $29 | Made to order |
| tool-cutter | $35 | Made to order |
| kit-fluted | $199 | Made to order: 2 main knives + 1 each other tool; $240 individually |
| shirt-tri-black-s/m/l/xl | $45 each | Separate stock per size |
| shirt-tri-black-2xl | $49 | Separate stock per size |
| mug-groovy | $36 | Physical merch stock |
| hat-biscuit | $45 | Physical merch stock |

No XS or 3XL selection. Owner's intended opening quantity is 10 per approved shirt size and at least 10 each of mug and hat; **not actual verified stock**. No counts are loaded. The stock table seeds zeros with `confirmed=false`; operators enter physically counted quantities once approved. Tool designs are made on demand: orders reserve configurable work units, rather than decrementing a physical tool inventory. Weights are required for all five tool components (no fabricated defaults); kit expands into two fluting knives plus the other four. A finite confirmed queue work limit and a production lead time in business days are required; open payments reserve capacity, paid orders commit capacity until the owner completes production. Mixed orders ship together after production unless the owner later adopts another policy. No shipment is created automatically. A preliminary slice of five kit pieces excluded the starter; do not promise a lead time based on it.

## Setup in a private test environment only

1. Owner creates/controls an **independent Groovy Builds Stripe account and sandbox/test mode** (not Topline) and a separate new Supabase project for testing. The database must never point at live stock. No real account or paid service was created by this change. Supabase is used as durable Postgres with explicit SQL functions over its HTTPS Data API; no extra npm dependency required.
2. Apply `database/gb-shop-test.sql` as database owner in that test project only, then run `database/gb-shop-test-fixtures.sql`. It uses synthetic positive counts and queue values *within a rollback*, not actual inventory. The assertions verify unavailable size, reserve/expiry/payment, idempotency, no oversell and RPC privileges. The code uses private tables with RLS and only three exposed, strictly service-role RPCs with pinned search paths.
3. Configure synthetic test counts/production units/lead using the SQL editor. For actual launch, independently verify on-hand merch stock per SKU, then set count and confirmed together. Set `gb_shop.production_weights.work_units` to conservative approved work units (e.g. minutes) measured per component; set `gb_shop.production_capacity.work_limit` to an approved finite capacity for the open production queue and `lead_business_days` to a verified lead. Never reduce capacity below reserved + committed or stock below reserved. No real counts or lead times are assumed here.
4. In Stripe **test** mode create a US fixed-amount shipping rate approved for the test. This code validates the test rate exists, active, fixed and USD; no shipping amount is hard-coded. Determine actual packed dimensions/weights, destination rate policy, handling and delivery windows later. One US-wide rate is suitable only if validated/approved as an actual shipping policy; otherwise upgrade to weight/zone rules before launch. US-only collection is enforced. For tax choose explicitly `disabled-test` (synthetic checkout without tax) or `stripe-test` (enable Stripe Tax test config; exclusive prices); no tax registration assumed. Do not enable live tax until CPA/TN registration and any nexus obligations are verified. Test totals do not represent real shipping/tax quotes.
5. Use Vercel **Preview environment only**, ideally with deployment protection for testers. Configure these server-only environment variables in Preview; no `NEXT_PUBLIC_` prefix, no secrets in GitHub or chat. Bind `SHOP_TEST_ORIGIN` to a single exact preview URL, e.g. `https://<preview>.vercel.app` (local dev only permits `http://localhost:<port>`). Use the test database legacy service-role JWT key only (not anon/public key); it exists only server side. Set a unique random access token of at least 32 characters, share securely with test operator. The app verifies exact Origin and bearer access token on checkout POSTs; webhook uses raw signature instead.

```
SHOP_TEST_CHECKOUT_ENABLED=1
SHOP_TEST_ORIGIN=https://<exact-preview>.vercel.app
SHOP_TEST_STRIPE_SECRET_KEY=<independent sk_test_...>
SHOP_TEST_STRIPE_WEBHOOK_SECRET=<whsec_... for preview endpoint>
SHOP_TEST_STRIPE_SHIPPING_RATE_ID=<active USD test shr_...>
SHOP_TEST_TAX_MODE=<disabled-test or stripe-test>
SHOP_TEST_SUPABASE_URL=https://<separate-test-project>.supabase.co
SHOP_TEST_SUPABASE_SERVICE_ROLE_KEY=<test project's legacy service-role JWT>
SHOP_TEST_ACCESS_TOKEN=<random secret, at least 32 chars>
```

6. Register Stripe test webhook endpoint `<preview>/api/shop/stripe-webhook` with `checkout.session.completed`, `checkout.session.expired`, and optionally `checkout.session.async_payment_succeeded` (card-only checkout; delayed methods not enabled). If Preview protection blocks Stripe, use a narrowly scoped, authenticated webhook ingress/protection bypass configured by the owner per Vercel docs; do not disable protection globally just to test. Test with Stripe test card `4242 4242 4242 4242` and synthetic contact/address only, no real card or customer data. Verify the exact events in Stripe dashboard and the test ledger. No site success page claims payment; only signed events re-fetch the authoritative session and atomically commit/release.

## Safety and operations

- Client sends only known SKU and quantity; canonical server and database both validate immutable line names, prices, subtotal and limits (max 4 per SKU, 12 items). Test Checkout uses hosted Stripe with card-only and USD, server-supplied prices, approved test US shipping rate, and explicitly gated tax. No client card entry; no discounts or arbitrary prices. Stripe session URL is checked. Cart storage contains only SKU quantities and idempotency ID, not secret/PII. Access token is transient.
- Cart submission reserves inventory/capacity in a single transaction. Order UUID + Stripe idempotency key guard retry, signed webhook + event ID and terminal state prevent duplicate stock mutation. Per-order advisory locks and capacity + ordered merch row locks serialize concurrent reservations. Payment moves reserved merch out of on-hand and pending tool capacity into committed production queue. Expired verified Stripe session releases only its reserved resources. Merely cancelling or returning to the website does not release stock or confirm payment. Stripe Session expiry set to 45 minutes; never release stock solely on a local timer. No live or unrelated Stripe objects accepted.
- Network/API ambiguity fails closed: an order reservation without a persisted Stripe session might have a Stripe session anyway. Retry *same* cart/UUID while within the reservation retry window; never auto-create a replacement or auto-release based on timeout. An operator must reconcile orphaned holds against Stripe test dashboard using `metadata.gb_order_id`/`client_reference_id`, the known test account, and expiry; if no session exists, confirm the idempotency replay window and absence of payment before manually releasing in an audited DB transaction. If a known session expired, replay signed event or securely retrieve & reconcile; never transfer/fulfill unpaid. **Automated reconciliation/alerts, refund/return/restock workflow, admin authentication/rate limits and tested cleanup are explicit live-launch blockers**. No automatic emails or shipments. Stripe dashboard contains test shipping/customer details; database stores no addresses/card details.
- After physically completing a paid made-to-order production job, owner runs `select gb_shop.complete_production('<order-uuid>');` in the test/owner SQL editor; idempotent, releases committed work capacity. Owner can inspect `gb_shop.orders`, `gb_shop.merch_stock`, `gb_shop.production_capacity`, `gb_shop.events` using SQL editor. Use stock/capacity modifications only when actual count/capacity verified; production is not implemented in this branch.

## Verification checklist (before any live checkout work)

Run `node --test tests/shop-checkout.test.mjs` for dependency-free mocked API and security tests. Run the SQL fixture suite on dedicated test Postgres. Test Preview: shop → test cart; select all sizes; kit + standalone knife; tampered SKU/quantity/price; verify totals and no stock promise; missing credentials/unauthorized requests fail. Configure test fixtures and run synthetic Checkout with approved test rate; verify US-only, production lead time, shipping/tax. Test two parallel buyers attempting last physical merch unit/remaining production capacity, duplicate request ID and webhook delivery, expiry, cancel, unpaid/invalid signatures, delayed/mismatched events, Stripe network timeout and orphan reconciliation. Production preview must show no cart links; direct cart and return pages 404, payment APIs fail closed, no live keys permitted.

**Do not turn on live ordering from this draft.** Owner must approve an independently owned Stripe setup, confirmed merchant/tax settings, actual physical counts, verified production weights/capacity and lead, packing/shipping rate policy, returns/refunds/privacy/terms, product readiness and instructions, order notification/fulfillment operations, and full live-launch review. Add explicit reviewed production support only then; changing env alone cannot enable it.

Official references: [Stripe create Checkout Session](https://docs.stripe.com/api/checkout/sessions/create), [fulfill orders using webhooks](https://docs.stripe.com/checkout/fulfillment), [webhook signatures](https://docs.stripe.com/webhooks/signature), [idempotent requests](https://docs.stripe.com/api/idempotent_requests), [shipping rates](https://docs.stripe.com/payments/checkout/shipping), [Stripe Tax](https://docs.stripe.com/tax/checkout), [Supabase DB functions](https://supabase.com/docs/guides/database/functions), [API privileges](https://supabase.com/docs/guides/api/securing-your-api), [Vercel environment variables](https://vercel.com/docs/environment-variables).

## Isolated Vercel Marketplace setup

Deploy only in custom environment `shop-test`, tracking exactly `codex/shop-checkout-test`. Generic preview deployments can show the nonpayment cart but cannot create checkout sessions. Server checks `VERCEL_TARGET_ENV`, `VERCEL_GIT_COMMIT_REF`, and `VERCEL_ENV` before enabling checkout and only accepts `sk_test_` Stripe keys. Scope the managed `STRIPE_SECRET_KEY`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY` to this isolated environment exclusively (dedicated test resources, never production). The Supabase API accepts both managed secret and legacy JWT credentials; JWT auth headers are sent only for JWT keys. All other environment names listed above remain required unless covered by a managed equivalent. No paid purchase, production credentials, real stock, live tax or shipping setup as part of this test.

## Temporary hosted sandbox bootstrap
The additional `database/gb-shop-test-settings.sql` migration is test-only; it permits service-role-only access to an encrypted signing secret and synthetic shipping/rate metadata. The temporary `SHOP_TEST_BOOTSTRAP_ENABLED=1` flag and the existing private test access token gate the setup page and POST endpoint, only in the isolated branch/environment. Provisioning creates a $9.99 synthetic shipping rate and a test webhook with a single idempotency key each. No plaintext signing secret is persisted or returned; AES-256-GCM ciphertext is stored in private schema. Turn the bootstrap flag off and remove the bootstrap route/page after testing; the encrypted settings remain available for signed events while private test checkout is enabled. Replace test-only resources and access controls before any live design. Do not expose token or keys; no production merge.
