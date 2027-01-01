// app/shop/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { testUiAllowed } from "../../lib/shop/config.mjs";
import { productionUiAllowed } from "../../lib/shop/production-config.mjs";
import { publicShopStatus } from "../../lib/shop/production-public-status.mjs";
export const dynamic = "force-dynamic";
import { PRODUCT_SELECT } from "../../lib/shop/catalog.mjs";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "A preview of the Groovy Builds fluted plaster tool collection and branded merchandise.",
  alternates: { canonical: "/shop" },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Groovy Builds Shop",
    description: "Tools for the craft. Merch for life off the clock.",
    url: "/shop",
  },
};

type CatalogItem = {
  id: string;
  name: string;
  type: string;
  description: string;
  note?: string;
  price?: string;
  priceDetail?: string;
  image?: { src: string; alt: string; label: string; background?: string };
  views?: { src: string; alt: string; label: string }[];
};

const tools: CatalogItem[] = [
  {
    id: "main-knife",
    image: {
      src: "/shop/tools/fluting-knife.jpg",
      alt: "CAD render of the 9-flute plaster knife with integrated handle and scalloped working edge",
      label: "Design render",
      background: "#e5e5e1",
    },
    price: "$49",
    name: "Fluting Knife",
    type: "Shape",
    description: "The main plaster knife for laying out a repeating decorative flute profile.",
  },
  {
    id: "starter-knife",
    image: {
      src: "/shop/tools/starter-knife.jpg",
      alt: "CAD render of the starter fluting knife with handle, scalloped edge and attached rail guide",
      label: "Design render",
      background: "#e5e5e1",
    },
    price: "$39",
    name: "Starter Knife",
    type: "Start",
    description: "A rail-guided version for establishing the first straight pass.",
    note: "Guide compatibility to be confirmed.",
  },
  {
    id: "full-sander",
    image: {
      src: "/shop/tools/full-sander.jpg",
      alt: "CAD render of the full-length flute sander with two-opening handle and profile-matched base",
      label: "Design render",
      background: "#e5e5e1",
    },
    price: "$39",
    name: "Full-Length Flute Sander",
    type: "Refine",
    description: "A long profile-matched sanding tool for refining the surface inside each flute.",
  },
  {
    id: "half-sander",
    image: {
      src: "/shop/tools/half-sander.jpg",
      alt: "CAD render of the half-length flute sander with single-opening handle and profile-matched base",
      label: "Design render",
      background: "#e5e5e1",
    },
    price: "$29",
    name: "Half-Length Flute Sander",
    type: "Refine",
    description: "A compact profile-matched sander for detail work and tighter areas.",
  },
  {
    id: "flute-cutter",
    image: {
      src: "/shop/tools/hollow-cutter.jpg",
      alt: "CAD render of the hollow flute cutter showing its D-shaped handle and open cutting end",
      label: "Design render",
      background: "#e5e5e1",
    },
    price: "$35",
    name: "Hollow Flute Cutter",
    type: "Refine",
    description: "A shaping tool for recutting the plaster flute profile where needed.",
  },
];

const merch: CatalogItem[] = [
  {
    id: "shirt",
    name: "Groovy Builds Shirt",
    type: "Apparel",
    description: "American Apparel Tri-Blend Crewneck Track T-shirt in Tri-Black, with the signature mosaic front, printed back and mint Groovy Glasses mark on the right sleeve.",
    note: "Product mockups shown. Size availability to be confirmed.",
    price: "$45",
    priceDetail: "S–XL · $49 for 2XL",
    image: {
      src: "/shop/groovy-tri-blend-front.png",
      alt: "Tri-Black Groovy Builds crewneck shirt front with the mosaic logo",
      label: "Product mockup",
      background: "#ececec",
    },
    views: [
      { src: "/shop/groovy-tri-blend-back.png", alt: "Back of the Tri-Black shirt with the Groovy Builds service and contact print", label: "Back" },
      { src: "/shop/groovy-tri-blend-right-sleeve.png", alt: "Right sleeve of the Tri-Black shirt with the mint Groovy Glasses mark", label: "Right sleeve" },
      { src: "/shop/groovy-tri-blend-sleeve-detail.png", alt: "Close-up of the actual printed Groovy Glasses sleeve artwork", label: "Sleeve detail" },
    ],
  },
  {
    id: "mug",
    name: "Groovy Builds Mug",
    type: "Drinkware",
    description: "A little Groovy Builds for the morning coffee.",
    note: "Product mockup shown; final product photography to follow.",
    price: "$36",
    image: {
      src: "/shop/groovy-builds-mug-mockup.png",
      alt: "Groovy Builds stoneware mug mockup with blue and moss glaze and tan oval branded medallion",
      label: "Product mockup",
    },
  },
  {
    id: "hat",
    name: "Groovy Biscuit Hat",
    type: "Headwear",
    description: "Richardson Umpqua UPF 50+ Rope Performance Baseball Hat in Biscuit/Black, with an embroidered mosaic Groovy Builds front, black rope and Groovy Glasses mark on the back.",
    note: "Custom Ink product mockups shown. Availability to be confirmed.",
    price: "$45",
    image: {
      src: "/shop/groovy-biscuit-hat-front.jpg",
      alt: "Biscuit and black Richardson Umpqua rope hat with embroidered Groovy Builds mosaic lettering, front view",
      label: "Product mockup",
      background: "#d7d7d7",
    },
    views: [
      { src: "/shop/groovy-biscuit-hat-back.jpg", alt: "Back of the Groovy Biscuit Hat with Groovy Glasses embroidery and black adjustable closure", label: "Back" },
    ],
  },
];

const smallLabel = "text-[11px] font-medium uppercase tracking-[0.22em] text-white/60";

function ProductCard({ item, number, showTestCart, showLiveCart, orderingOpen }: { item: CatalogItem; number: string; showTestCart: boolean; showLiveCart: boolean; orderingOpen: boolean }) {
  const selection = PRODUCT_SELECT[item.id as keyof typeof PRODUCT_SELECT];
  return (
    <article
      id={item.id}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/[0.035] shadow-[0_14px_40px_rgba(0,0,0,0.35)] transition-colors hover:border-white/25"
    >
      {/* Intentional placeholder: no unapproved CAD render or mock product photo. */}
      <div
        className="relative isolate flex aspect-[5/3] items-center justify-center overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#292826] via-[#1a1918] to-[#101010]"
        aria-label={item.name + " — " + (item.image?.label ?? "product photography pending")}
      >
        {item.image ? (
          <>
            <a href={item.image.src} target="_blank" rel="noopener noreferrer" aria-label={"Open full " + item.name + " " + item.image.label.toLowerCase()} className="absolute inset-0" style={{ backgroundColor: item.image.background ?? "#fff" }}>
              <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 1280px) 352px, (min-width: 640px) 50vw, 100vw" className="object-contain p-3" />
            </a>
            <span className="absolute bottom-3 left-4 rounded-full bg-black/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-white">{item.image.label}</span>
          </>
        ) : (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute -right-3 -top-8 select-none text-[128px] font-light leading-none tracking-[-0.1em] text-white/[0.04]">{number}</span>
            <Image src="/brand/watermark.png" alt="" width={220} height={100} className="h-auto w-[48%] max-w-40 opacity-25" />
            <span className="absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.18em] text-white/55">Photography pending</span>
          </>
        )}
      </div>
      {item.views && (
        <div className="grid grid-cols-3 gap-2 border-b border-white/10 p-3" aria-label={item.name + " additional views"}>
          {item.views.map((view) => (
            <a key={view.src} href={view.src} target="_blank" rel="noopener noreferrer" aria-label={"Open full " + view.label.toLowerCase() + " mockup"} className="group/view min-w-0 text-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              <div className="relative aspect-square overflow-hidden rounded-md border border-white/10 bg-[#ececec] transition group-hover/view:border-white/50">
                <Image src={view.src} alt={view.alt} fill sizes="(min-width: 1280px) 100px, (min-width: 640px) 16vw, 28vw" className="object-contain" />
              </div>
              <span className="mt-1 block text-[10px] font-medium leading-tight text-white/70 group-hover/view:text-white">{view.label}</span>
            </a>
          ))}
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <span className={smallLabel}>{item.type}</span>
        <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-white/95">{item.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-white/68">{item.description}</p>
        {item.note && <p className="mt-3 text-xs leading-relaxed text-white/55">{item.note}</p>}
        <div className="mt-auto pt-6"><div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
          {item.price ? (
            <div>
              <p className="text-2xl font-semibold tracking-tight text-white/95">{item.price}</p>
              {item.priceDetail && <p className="mt-1 text-xs text-white/65">{showTestCart && item.id === "shirt" ? "S–XL · $49 for 2XL" : item.priceDetail}</p>}
            </div>
          ) : <span className="text-xs text-white/65">Price TBD</span>}
          <span className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-white/65">{orderingOpen ? (item.type === 'Apparel' || item.type === 'Drinkware' || item.type === 'Headwear' ? 'Check availability' : 'Made to order') : 'Catalog'}</span></div>
          {(showTestCart || showLiveCart) && selection && <Link href={`/shop/cart?sku=${selection}`} className="mt-4 inline-flex w-full justify-center rounded-full border border-[#e7ddca]/45 px-4 py-2.5 text-sm font-medium text-[#e7ddca] hover:bg-white/10">{showTestCart ? 'Choose in test cart' : 'Choose in cart'}</Link>}
        </div>
      </div>
    </article>
  );
}

function SectionHeading({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className={smallLabel}>{label}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white/95 sm:text-4xl">{title}</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">{description}</p>
      </div>
    </div>
  );
}

export default async function ShopPage() {
  const showTestCart = testUiAllowed();
  const showLiveCart = productionUiAllowed();
  const orderingOpen = showLiveCart && (await publicShopStatus()).open;
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Shop-only treatment keeps the large shared logo from covering a scrolling catalog. */}
      <div className="[&>header]:relative [&>header_img]:w-[145px] sm:[&>header_img]:w-[185px] lg:[&>header_img]:w-[220px]">
        <Navbar />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8">
        <header className="relative isolate overflow-hidden rounded-[28px] border border-white/12 bg-gradient-to-br from-[#201f1d] via-[#121211] to-[#0c0c0c] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] bg-[repeating-linear-gradient(90deg,transparent_0,transparent_21px,rgba(255,255,255,0.035)_22px,transparent_23px,transparent_44px)] lg:block" aria-hidden="true" />
          <div className="relative max-w-3xl">
            <p className={smallLabel} style={{ fontFamily: "'Monoton', cursive" }}>Groovy Builds · Shop</p>
            <h1 className="mt-5 max-w-xl text-4xl font-medium leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Built for the craft.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/68 sm:text-lg">
              Purpose-built plaster tools developed by Groovy Builds, alongside branded everyday essentials.
            </p>
            <nav aria-label="Select a shop collection" className="mt-8 flex flex-wrap gap-3">
              <a href="#tools" className="rounded-full border border-[#e7ddca] bg-[#e7ddca] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Explore tools <span aria-hidden="true">↘</span></a>
              <a href="#merch" className="rounded-full border border-white/20 bg-white/[0.035] px-6 py-3 text-sm font-semibold text-white/85 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Explore merch <span aria-hidden="true">↘</span></a>
              {(showTestCart || showLiveCart) && <Link href="/shop/cart" className="rounded-full border border-[#ded4bf]/50 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-[#ded4bf] hover:bg-white/10">{showTestCart ? 'Open test cart' : 'View cart'}</Link>}
            </nav>
          </div>
        </header>
        <p role="note" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[#dfcba2]/20 bg-[#dfcba2]/[0.045] px-4 py-3 text-xs leading-relaxed text-[#ded4bf] sm:text-sm">
          <span className="shrink-0 font-semibold uppercase tracking-[0.13em]" >{orderingOpen ? 'Online ordering' : 'Catalog'}</span>
          <span>{orderingOpen ? 'Choose products to build your cart. Availability, US shipping and taxes are confirmed at checkout.' : 'Online ordering is not available yet. Browse the collection and check back for availability.'}</span>
        </p>

        <section id="tools" className="scroll-mt-6 pt-14 sm:scroll-mt-8 sm:pt-20" aria-labelledby="tools-title">
          <div className="max-w-3xl">
            <p className={smallLabel}>01 / Tools</p>
            <h2 id="tools-title" className="mt-2 text-3xl font-semibold tracking-tight text-white/95 sm:text-4xl">Fluted plaster collection</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">Designed around the process of creating and refining decorative flutes. Explore the complete kit or choose the individual pieces you need. Design renders show the actual tool geometry; render color is illustrative. Shipping and applicable taxes are separate.</p>
          </div>

          <article className="mt-8 grid min-w-0 overflow-hidden rounded-3xl border border-[#d8c7ad]/25 bg-[#171615] lg:grid-cols-[1.1fr_1fr]">
            <div className="relative min-h-52 overflow-hidden border-b border-white/10 bg-[#e5e5e1] sm:min-h-72 lg:border-b-0 lg:border-r">
              <a href="/shop/tools/fluted-plaster-toolkit.jpg" target="_blank" rel="noopener noreferrer" aria-label="Open full six-piece toolkit design render" className="absolute inset-0">
                <Image src="/shop/tools/fluted-plaster-toolkit.jpg" alt="Six-piece fluted plaster toolkit CAD render, with two fluting knives, starter knife, full-length flute sander, half-length flute sander and hollow flute cutter shown at relative scale" fill sizes="(min-width: 1024px) 53vw, 100vw" className="object-contain" />
              </a>
              <span className="absolute bottom-4 left-4 rounded-full bg-black/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-white">Design render</span>
            </div>
            <div className="flex min-w-0 flex-col justify-center p-6 sm:p-9">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#dcd0b9]">Complete kit · 6 pieces</p>
              <h3 className="mt-2 text-3xl font-semibold tracking-tight text-white/95">Fluted Plaster Toolkit</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">A set built around the same finishing workflow, from the first guided pass through the final profile refinement.</p>
              <ul className="mt-5 grid gap-2 text-sm text-white/80" aria-label="Kit contents">
                {tools.map((item) => (
                  <li key={item.id} className="flex items-start gap-2"><span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#dcd0b9]" /><span>{item.name}{item.id === "main-knife" ? " × 2" : ""}</span></li>
                ))}
              </ul>
              <div className="mt-6 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                  <span className="text-4xl font-semibold tracking-tight text-white/95">$199</span>
                  <span className="text-sm text-white/65"><span className="line-through">$240</span> individually</span>
                  <span className="rounded-full border border-[#dcd0b9]/30 bg-[#dcd0b9]/10 px-2.5 py-1 text-xs font-semibold text-[#e7ddca]">Save $41</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-white/60">{showTestCart ? "Made to order; production capacity and lead time are configured by the test operator." : "Tools are made to order. Product photography coming soon; availability confirmed at checkout."}</p>
                {(showTestCart || showLiveCart) && <Link href="/shop/cart?sku=kit-fluted" className="mt-4 inline-flex rounded-full border border-[#e7ddca]/45 px-4 py-2.5 text-sm font-medium text-[#e7ddca] hover:bg-white/10">{showTestCart ? 'Choose kit in test cart' : 'Choose kit in cart'}</Link>}
              </div>
            </div>
          </article>

          <div className="mt-10">
            <SectionHeading label="Build your own" title="Individual tools" description="Each tool has a different part to play in the finishing process. Design renders are based on the tool designs; product photography and final specifications are coming soon." />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {tools.map((item, i) => <ProductCard key={item.id} item={item} number={String(i + 1).padStart(2, "0")} showTestCart={showTestCart} showLiveCart={showLiveCart} orderingOpen={orderingOpen} />)}
            </div>
          </div>
        </section>

        <section id="merch" className="scroll-mt-6 border-t border-white/10 mt-16 pt-12 sm:scroll-mt-8 sm:mt-20 sm:pt-16" aria-labelledby="merch-title">
          <p className={smallLabel}>02 / Merch</p>
          <h2 id="merch-title" className="mt-2 text-3xl font-semibold tracking-tight text-white/95 sm:text-4xl">Wear it. Take it with you.</h2>
          <p className="mb-7 mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">The Groovy Builds collection, beyond the jobsite. Shipping and applicable taxes are separate.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {merch.map((item, i) => <ProductCard key={item.id} item={item} number={String(i + 1).padStart(2, "0")} showTestCart={showTestCart} showLiveCart={showLiveCart} orderingOpen={orderingOpen} />)}
          </div>
        </section>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/60">
          <p>Groovy Builds · East Nashville</p>
          <a href="/" className="rounded-sm underline decoration-white/25 underline-offset-4 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Return to main site</a>
        </footer>
      </div>
    </main>
  );
}
