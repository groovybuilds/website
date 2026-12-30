import type { Metadata } from "next";
import Link from "next/link";
import JobTreadForm from "@/components/JobTreadForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a project with Groovy Builds. Share your bathroom remodel, shower remodel, custom tiled shower, kitchen, addition, or custom remodeling details.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Groovy Builds",
    description:
      "Tell Groovy Builds about your bathroom remodel, custom tiled shower, construction, tile, or remodeling project.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="relative min-h-dvh overflow-x-hidden overflow-y-auto bg-black text-white">
      {/* Background layers MUST NOT block clicks */}
      <div className="pointer-events-none absolute inset-0">
        {/* soft vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-black/95" />
        {/* subtle texture */}
        <div className="absolute inset-0 opacity-30 [background:radial-gradient(1200px_600px_at_20%_10%,rgba(255,255,255,0.08),transparent_60%),radial-gradient(900px_500px_at_80%_30%,rgba(255,255,255,0.05),transparent_55%)]" />
      </div>

      {/* Content layer ABOVE everything */}
      <div className="relative z-20 mx-auto w-full max-w-2xl px-5 pb-10 pt-16 sm:pb-16 sm:pt-24">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
          <p className="mt-2 text-sm text-white/70">
            Tell us a bit about your project. We’ll get back to you within{" "}
            <span className="text-white">1–2 business days</span>.
          </p>
          <p className="mt-3 text-sm text-white/70">
            Serving Nashville, Franklin, Mt. Juliet, and Hendersonville.
          </p>
          <div className="mt-4 text-sm text-white/70">
            <p className="font-medium text-white">Typical project investment</p>
            <ul className="mt-2 space-y-1">
              <li>Hall bathroom remodels: $30,000–$45,000</li>
              <li>Primary bathroom remodels: $35,000+</li>
              <li>Kitchen remodels: $45,000+</li>
            </ul>
            <p className="mt-2">These are planning ranges, not fixed quotes. Your project may fall outside these ranges depending on scope, selections, and existing conditions.</p>
            <Link href="/remodel-calculator" className="mt-4 inline-flex rounded-full border border-white/25 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Plan your remodel budget →</Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md sm:p-5">
          <JobTreadForm />
        </div>
      </div>
    </main>
  );
}
