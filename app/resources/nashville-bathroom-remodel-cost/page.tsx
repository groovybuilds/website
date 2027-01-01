import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ResourcesHeader from "@/components/ResourcesHeader";
import { defaultSelection, estimateBudget, formatPlanningRange, PRICING_MODEL } from "@/lib/remodel-budget";

const site = "https://groovybuilds.com";
const path = "/resources/nashville-bathroom-remodel-cost";
const title = "What does a bathroom remodel cost in Nashville?";
const description = "A Nashville design-build contractor explains realistic bathroom remodeling budgets, layout and finish costs, and the decisions that matter before construction.";
const hero = "/portfolio/service/electric-avenue-bathroom-overview.webp";
const heroAlt = "Completed Electric Avenue hall bathroom with deep blue tile, brass fixtures and a custom vanity";
export const metadata: Metadata = {
  title: "Bathroom Remodel Cost in Nashville, TN",
  description,
  alternates: { canonical: path },
  openGraph: { title: title + " | Groovy Builds", description, url: path, type: "article", images: [{url:hero,width:1440,height:1440,alt:heroAlt}] },
  twitter: { card: "summary_large_image", title: title + " | Groovy Builds", description, images: [{url:hero,alt:heroAlt}] },
};

const ctaClass = "inline-flex rounded-full bg-[#f4f0e8] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const linkClass = "text-[#f4f0e8] underline decoration-white/40 underline-offset-4 hover:decoration-white";
const sectionClass = "space-y-4 border-t border-white/10 pt-8";
const h2Class = "text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl";

export default function BathroomCostGuide() {
  const hall = formatPlanningRange(PRICING_MODEL["hall-bath"].reference);
  const primary = formatPlanningRange(PRICING_MODEL["primary-bath"].reference);
  const premiumHall = estimateBudget({ ...defaultSelection("hall-bath"), finish: "premium" }).estimate!;
  const movedHall = estimateBudget({ ...defaultSelection("hall-bath"), finish: "premium", layout: "moderate" }).estimate!;
  const jsonLd = [
    {"@context":"https://schema.org","@type":"Article",headline:title,description,image:[site+hero],author:{"@type":"Organization",name:"Groovy Builds",url:site},publisher:{"@type":"Organization",name:"Groovy Builds",logo:{"@type":"ImageObject",url:site+"/brand/watermark.png"}},mainEntityOfPage:{"@type":"WebPage","@id":site+path}},
    {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:site},{"@type":"ListItem",position:2,name:"Resources",item:site+"/resources"},{"@type":"ListItem",position:3,name:"Bathroom remodel costs",item:site+path}]}
  ];
  return (
    <main className="min-h-dvh bg-black text-white">
      <ResourcesHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,"\\u003c")}} />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 pt-7 text-xs text-white/65"><Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">/</span><Link href="/resources" className="hover:text-white">Resources</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white/90">Bathroom remodel costs</span></nav>
        <article>
          <header className="grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Project planning · Nashville, TN</p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">{title}</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">A beautiful bathroom starts with a realistic budget. Here is how we think about the investment for a complete remodel, and why two rooms that look similar can cost very different amounts.</p>
              <p className="mt-5 text-xs text-white/55">By Groovy Builds · Design + Build</p>
            </div>
            <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
              <div className="relative aspect-[4/3]"><Image src={hero} alt={heroAlt} fill preload sizes="(min-width:1024px) 42vw, 100vw" className="object-cover" /></div>
              <figcaption className="px-4 py-3 text-xs leading-5 text-white/65"><Link href="/services/bathroom-renovation/electric-avenue" className={linkClass}>Electric Avenue hall bathroom, Nashville.</Link> Finished project photograph.</figcaption>
            </figure>
          </header>
          <div className="grid gap-8 pb-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12">
            <div className="space-y-9 text-base leading-7 text-white/75">
              <section className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 sm:p-7" id="budget">
                <h2 className={h2Class}>A realistic starting point</h2>
                <p className="mt-3">For a full renovation with quality materials and skilled installation, these are our typical Groovy Builds planning benchmarks, not a Nashville-wide average or a fixed quote.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-black/35 p-4"><h3 className="text-sm font-medium text-white/70">Hall bathroom</h3><p className="mt-2 text-2xl font-semibold tracking-tight text-white">{hall}</p><p className="mt-2 text-sm leading-6">A typical shared or guest bath, often 45–50 sq ft with a toilet, vanity and tub/shower.</p></div>
                  <div className="rounded-xl border border-white/10 bg-black/35 p-4"><h3 className="text-sm font-medium text-white/70">Primary bathroom</h3><p className="mt-2 text-2xl font-semibold tracking-tight text-white">{primary}</p><p className="mt-2 text-sm leading-6">Larger showers, double vanities, custom storage and premium finishes can increase the budget appreciably.</p></div>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/60">A selective refresh or tile-only project is a different scope. We price it separately rather than pretending a full-remodel range applies to every bathroom.</p>
              </section>
              <section className={sectionClass} id="included">
                <h2 className={h2Class}>What goes into a complete bathroom remodel?</h2>
                <p>The attractive parts are only part of the work. A complete remodel generally involves protection of the home, demolition and disposal, preparation of walls and floors, plumbing and electrical work as needed, waterproofing, tile, fixtures, cabinetry, lighting, ventilation, drywall, paint, trim and finishing. Design, coordination, required permits and inspections, and project management also belong in the conversation.</p>
                <p>Not every bathroom needs every item. We develop a scope based on the actual room and agreed selections, and make sure the proposal explains what is included, what is an allowance, and what is outside the scope.</p>
              </section>
              <section className={sectionClass} id="cost-drivers">
                <h2 className={h2Class}>Five decisions that change the cost</h2>
                <ol className="space-y-6">
                  <li><h3 className="font-semibold text-white">1. Keep the plumbing layout or rework it?</h3><p>Leaving the toilet, vanity and shower in their existing locations usually simplifies the work. Moving fixtures can mean changing drainage, supply lines, framing and electrical runs. Significant changes need on-site review.</p></li>
                  <li><h3 className="font-semibold text-white">2. How big is the room?</h3><p>More area may mean more tile, waterproofing, lighting and cabinetry. But a 50-square-foot hall bath still needs a functioning toilet, sink and bathing area, so price per square foot alone can be misleading.</p></li>
                  <li><h3 className="font-semibold text-white">3. What finish level feels right?</h3><p>A reliable fixture, well-made vanity and carefully installed porcelain tile can create a terrific room. Natural stone, specialty tile, custom vanities and designer fixtures may require additional material and installation time.</p></li>
                  <li><h3 className="font-semibold text-white">4. What is hidden behind the walls?</h3><p>Older homes around Nashville can have uneven framing, outdated plumbing, damaged subfloors or previous alterations. We evaluate observable conditions first and discuss concealed issues if they arise during demolition.</p></li>
                  <li><h3 className="font-semibold text-white">5. Which details make the space yours?</h3><p>A curbless shower, heated floor, built-in bench, detailed niche, glass enclosure or custom storage can make a room work and feel better. Each one changes the scope, not just the look.</p></li>
                </ol>
                <figure className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
                  <Image src="/portfolio/service/east-nashville-bath-tile-niche.webp" alt="Custom tile niche with precisely aligned veined hexagonal tiles" width={1440} height={1440} sizes="(min-width:1024px) 620px, 100vw" className="h-auto max-h-[32rem] w-full object-cover" />
                  <figcaption className="px-4 py-3 text-xs leading-5 text-white/65">The preparation, layout and finish work behind a custom niche are just as important as the tile itself. <Link href="/services/bathroom-renovation/east-nashville-primary-bath" className={linkClass}>View the East Nashville project.</Link></figcaption>
                </figure>
              </section>
              <section className={sectionClass} id="examples">
                <h2 className={h2Class}>How those choices affect a planning budget</h2>
                <p>For a typical full hall bath, our <Link href="/remodel-calculator?project=hall-bath" className={linkClass}>Project Estimator</Link> starts at {hall} with quality finishes and the existing layout. Select premium finishes and it moves to {formatPlanningRange(premiumHall)}. Add moderate nonstructural layout changes and it moves to {formatPlanningRange(movedHall)}.</p>
                <p>Those are illustrative combinations from the estimator, not the cost of the photographed projects. The final investment depends on measured conditions, selections, construction scope and an agreed proposal.</p>
              </section>
              <section className={sectionClass} id="next">
                <h2 className={h2Class}>Where to start if you are planning a bathroom renovation</h2>
                <p>Take a few photos of your current bathroom, measure the room if you can, and make a short list: what works, what doesn't, what must change, and what you hope to keep. Gather a few finish ideas and think about your timing and comfortable investment range.</p>
                <p>Our design-build process can include space planning and measured, to-scale 3D renderings. A drawing grounded in the actual room helps us evaluate fit, layout and material choices before work begins.</p>
                <p>When you have a starting point, use the estimator or tell us about your project through our website. We can work through the details together.</p>
                <div className="flex flex-wrap gap-3 pt-2"><Link href="/remodel-calculator?project=hall-bath" className={ctaClass}>Open Project Estimator →</Link><Link href="/contact?service=bathrooms" className="inline-flex rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">Tell us about your bathroom →</Link></div>
              </section>
            </div>
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">In this guide</p>
                <ul className="mt-4 space-y-3 text-sm text-white/75">
                  <li><a href="#budget" className={linkClass}>Typical investment</a></li><li><a href="#included" className={linkClass}>What is included</a></li><li><a href="#cost-drivers" className={linkClass}>Five cost drivers</a></li><li><a href="#examples" className={linkClass}>Budget examples</a></li><li><a href="#next" className={linkClass}>How to get started</a></li>
                </ul>
                <div className="mt-6 border-t border-white/10 pt-5"><Link href="/services/bathroom-renovation" className={linkClass}>Explore our bathroom portfolio →</Link></div>
                <div className="mt-4"><Link href="/services/3d-renders-and-design" className={linkClass}>See our design-to-build process →</Link></div>
              </div>
            </aside>
          </div>
        </article>
      </div>
      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs leading-6 text-white/50">Groovy Builds LLC · Nashville, Tennessee · <Link href="/resources" className="text-white/75 hover:text-white">All resources</Link></footer>
    </main>
  );
}
