import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BudgetCalculator from "@/components/BudgetCalculator";
import { projectFromQuery } from "@/lib/remodel-budget";

export const metadata: Metadata = {
  title: "Remodel Budget Calculator | Nashville, TN",
  description: "Explore planning ranges for a hall bathroom, primary bathroom or kitchen remodel with Groovy Builds. Start with your room size, layout, scope and finish selections.",
  alternates: { canonical: "/remodel-calculator" },
  openGraph: {
    title: "Remodel Budget Calculator | Groovy Builds",
    description: "Give your Nashville remodel a realistic starting point. Explore project scope, layout and finish choices, then start a conversation.",
    url: "/remodel-calculator",
    type: "website",
    images: [{ url: "/portfolio/service/cooper-kitchen-overview.jpg", width: 1600, height: 1200, alt: "Groovy Builds finished kitchen remodel" }],
  },
};

export default async function RemodelCalculatorPage({ searchParams }: { searchParams: Promise<{ project?: string | string[] }> }) {
  const query = await searchParams;
  const initialProject = projectFromQuery(query.project);

  return (
    <main className="min-h-dvh bg-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <Link href="/" className="group inline-flex flex-col items-center text-center" aria-label="Groovy Builds home">
            <span className="text-[9px] tracking-[0.2em] text-white/75 uppercase">Design + Build</span>
            <Image src="/brand/watermark.png" width={1304} height={639} alt="Groovy Builds" className="mt-1 h-auto w-[148px] opacity-90 transition group-hover:opacity-100 sm:w-[210px]" unoptimized />
          </Link>
          <Link href="/contact" className="shrink-0 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:px-5 sm:text-sm">Start a project →</Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 pt-7 text-xs text-white/65"><Link href="/" className="transition hover:text-white">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white/90">Remodel budget calculator</span></nav>
        <section className="relative border-b border-white/10 py-10 sm:py-14">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/50">Project planning</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Make room for the right budget.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">Get a starting point for your bathroom or kitchen remodel. Choose the features that best describe your project and see the planning guidance for the scope you have in mind.</p>
          <p className="mt-5 text-xs leading-5 tracking-wide text-white/50">Nashville • Franklin • Brentwood • Middle Tennessee</p>
        </section>

        <BudgetCalculator initialProject={initialProject} />

        <section className="border-t border-white/10 py-10 sm:py-14">
          <div className="grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">Beyond this calculator</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">Planning something bigger?</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-white/75">Additions, DADUs, major structural alterations and extensive whole-home renovations aren’t a price-per-square-foot exercise. We’ll review the existing structure, design, permits and scope with you first.</p>
              <Link href="/services/home-additions" className="mt-6 inline-flex text-sm font-semibold text-[#f4f0e8] underline-offset-4 hover:underline">Explore additions →</Link>
              <Link href="/contact" className="mt-6 ml-5 inline-flex text-sm font-semibold text-[#f4f0e8] underline-offset-4 hover:underline">Discuss your project →</Link>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">A better estimate</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">Good design starts with the details.</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-white/75">Your actual scope, site conditions, material selections, labor and permitting needs determine the price. A measured site visit and the right design decisions help us build a detailed estimate for your home.</p>
              <Link href="/services/3d-renders-and-design" className="mt-6 inline-flex text-sm font-semibold text-[#f4f0e8] underline-offset-4 hover:underline">See design to reality →</Link>
            </article>
          </div>
        </section>
      </div>
      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs leading-6 text-white/50">Groovy Builds LLC · Nashville, Tennessee · <Link href="/contact" className="text-white/75 hover:text-white">Contact us</Link></footer>
    </main>
  );
}
