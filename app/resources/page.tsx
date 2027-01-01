import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ResourcesHeader from "@/components/ResourcesHeader";

const path = "/resources";
export const metadata: Metadata = {
  title: "Remodeling Resources | Nashville, TN",
  description: "Straightforward planning advice from Groovy Builds: learn how to budget for bathroom and kitchen remodels and plan a detached accessory dwelling conversion in Nashville.",
  alternates: { canonical: path },
  openGraph: { title: "Remodeling Resources | Groovy Builds", description: "Real-project insights to help plan your renovation.", url: path, type: "website", images: [{ url: "/portfolio/service/electric-avenue-bathroom-overview.webp", width: 1440, height: 1440, alt: "Finished Nashville hall bathroom by Groovy Builds" }] },
};
export default function ResourcesPage() {
  return (
    <main className="min-h-dvh bg-black text-white">
      <ResourcesHeader />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 pt-7 text-xs text-white/65"><Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white/90">Resources</span></nav>
        <section className="border-b border-white/10 py-10 sm:py-16">
          <p className="text-xs uppercase tracking-[0.24em] text-white/50">The Groovy Builds field guide</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Plan with confidence.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">Practical advice from the design and construction side of remodeling. Start with realistic budgets, understand the decisions ahead, and see how those choices look in real homes.</p>
        </section>
        <section aria-labelledby="guides" className="py-10 sm:py-14">
          <h2 id="guides" className="text-2xl font-semibold tracking-tight sm:text-3xl">Project planning guides</h2>
          <Link href="/resources/nashville-bathroom-remodel-cost" className="group mt-6 grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:grid-cols-[0.8fr_1fr]">
            <div className="relative min-h-64 overflow-hidden bg-neutral-900"><Image src="/portfolio/service/electric-avenue-bathroom-overview.webp" alt="Finished Electric Avenue bathroom with deep blue tile and brass fixtures" fill sizes="(min-width: 768px) 44vw, 100vw" className="object-cover" /></div>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">Bathroom remodeling · Budgeting</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">What does a bathroom remodel cost in Nashville?</h3>
              <p className="mt-4 text-sm leading-7 text-white/70">Explore our typical investment ranges, the impact of layout changes and finish selections, and how to plan for a complete remodel.</p>
              <span className="mt-6 text-sm font-semibold text-[#f4f0e8]">Read the guide →</span>
            </div>
          </Link>
          <Link href="/resources/nashville-kitchen-remodel-cost" className="group mt-6 grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:grid-cols-[0.8fr_1fr]">
            <div className="relative min-h-64 overflow-hidden bg-neutral-900"><Image src="/portfolio/service/cooper-kitchen-overview.jpg" alt="Completed Groovy Builds kitchen with wood and green cabinetry" fill sizes="(min-width: 768px) 44vw, 100vw" className="object-cover" /></div>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">Kitchen remodeling · Budgeting</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">What does a kitchen remodel cost in Nashville?</h3>
              <p className="mt-4 text-sm leading-7 text-white/70">Understand typical starting points, cabinetry and countertop choices, and the cost of changing your layout.</p>
              <span className="mt-6 text-sm font-semibold text-[#f4f0e8]">Read the guide →</span>
            </div>
          </Link>
          <Link href="/resources/nashville-dadu-conversion-guide" className="group mt-6 grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:grid-cols-[0.8fr_1fr]">
            <div className="relative min-h-64 overflow-hidden bg-neutral-900"><Image src="/portfolio/service/basement-bath-vanity-render.webp" alt="Groovy Builds design rendering of a compact bathroom, an illustration of space planning" fill sizes="(min-width: 768px) 44vw, 100vw" className="object-cover" /></div>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">DADUs · Feasibility and planning</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Planning a DADU conversion in Nashville</h3>
              <p className="mt-4 text-sm leading-7 text-white/70">Learn what to check about an existing detached building, local approval requirements, utilities, measured design and construction scope.</p>
              <span className="mt-6 text-sm font-semibold text-[#f4f0e8]">Read the guide →</span>
            </div>
          </Link>
        </section>
        <section className="border-t border-white/10 py-10 sm:py-14">
          <h2 className="text-2xl font-semibold tracking-tight">Ready to explore your own budget?</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">Use our interactive estimator to see how your project choices affect the preliminary range.</p>
          <Link href="/remodel-calculator" className="mt-6 inline-flex rounded-full bg-[#f4f0e8] px-6 py-3 text-sm font-semibold text-black hover:bg-white">Open Project Estimator →</Link>
        </section>
      </div>
      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs text-white/50">Groovy Builds LLC · Nashville, Tennessee · <Link href="/contact" className="text-white/75 hover:text-white">Contact us</Link></footer>
    </main>
  );
}
