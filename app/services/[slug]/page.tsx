import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceBySlug, getUngroupedPhotos, projectHref, projectTitle, SERVICE_PORTFOLIOS } from "@/lib/service-portfolio";

const SITE = "https://groovybuilds.com";
const AREA = "Nashville • Franklin • Brentwood • Middle Tennessee";

type ServicePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SERVICE_PORTFOLIOS.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};
  const path = `/services/${service.slug}`;
  const main = service.projects?.[0]?.photos[0] ?? service.gallery[0];
  const images = main ? [{ url: main.src, width: main.width, height: main.height, alt: main.alt }] : [{ url: "/gb-card?gb-card-v3=1", width: 1200, height: 630, alt: "Groovy Builds design-build portfolio" }];
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: path },
    openGraph: { title: `${service.title} | Groovy Builds`, description: service.description, type: "website", locale: "en_US", siteName: "Groovy Builds", url: path, images },
    twitter: { card: "summary_large_image", title: `${service.title} | Groovy Builds`, description: service.description, images },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();
  const href = `/contact?service=${encodeURIComponent(service.key)}`;
  const projects = service.projects ?? [];
  const hasProjects = projects.length > 0;
  const leadImage = service.gallery[0];
  const featureImage = projects[0]?.photos[0] ?? leadImage;
  const remainingPhotos = hasProjects ? getUngroupedPhotos(service) : service.gallery.slice(1);
  const path = `/services/${service.slug}`;
  const serviceJsonLd = {
    "@context": "https://schema.org", "@type": "Service", name: service.title,
    description: service.description, url: `${SITE}${path}`,
    provider: { "@type": "HomeAndConstructionBusiness", name: "Groovy Builds", url: SITE },
    areaServed: { "@type": "AdministrativeArea", name: "Middle Tennessee" },
    ...(featureImage ? { image: `${SITE}${featureImage.src}` } : {}),
  };
  const breadcrumbsJsonLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: service.label, item: `${SITE}${path}` },
    ],
  };
  return (
    <main className="min-h-dvh bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, "\\u003c") }} />
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-5 py-5 sm:px-6">
          <Link href="/" className="group inline-flex flex-col items-center text-center" aria-label="Groovy Builds home">
            <span className="text-[9px] tracking-[0.2em] text-white/75 uppercase">Design + Build</span>
            <Image src="/brand/watermark.png" width={1304} height={639} alt="Groovy Builds" className="mt-1 h-auto w-[155px] opacity-90 transition group-hover:opacity-100 sm:w-[210px]" unoptimized />
          </Link>
          <Link href={href} className="shrink-0 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:px-5 sm:text-sm">Start a project →</Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 pt-7 text-xs text-white/55"><Link href="/" className="transition hover:text-white">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white/85">{service.label}</span></nav>
        <section className={`grid items-center gap-9 py-9 sm:py-16 ${hasProjects ? "" : leadImage ? "lg:grid-cols-[1fr_0.85fr]" : "lg:grid-cols-[1.1fr_0.65fr]"}`}>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.24em] text-white/50 uppercase" style={{ fontFamily: "'Monoton', cursive" }}>{service.label}</p>
            <h1 className="mt-5 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-6xl">{service.headline}</h1>
            <p className="mt-5 text-sm font-medium text-white/65 sm:text-base">{service.title}</p>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">{service.intro}</p>
            {service.key === "ground-up" && leadImage ? <p className="mt-5 max-w-xl rounded-xl border border-white/15 bg-white/[0.04] p-4 text-sm leading-6 text-white/75"><strong className="text-white/95">Trade craftsmanship example:</strong> These photos feature our primary-shower tile installation within a custom timber-frame home in Mt. Juliet, not a whole-home build by Groovy Builds.</p> : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href} className="rounded-full bg-[#f4f0e8] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white">Tell us about your project →</Link>
              {(service.key === "bathrooms" || service.key === "kitchens") ? <Link href={`/remodel-calculator?project=${service.key === "kitchens" ? "kitchen" : "hall-bath"}`} className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white/85 transition hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Plan your remodel budget →</Link> : null}
              {(leadImage || hasProjects) ? <a href="#portfolio" className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white/85 transition hover:border-white/35">{service.key === "ground-up" ? "View trade detail ↓" : "View the work ↓"}</a> : null}
            </div>
            {service.key === "bathrooms" ? <p className="mt-5 text-sm text-white/75">Planning your investment? <Link href="/resources/nashville-bathroom-remodel-cost" className="font-medium text-[#f4f0e8] underline decoration-white/40 underline-offset-4 hover:decoration-white">Read our Nashville bathroom remodel cost guide.</Link></p> : null}
            {service.key === "kitchens" ? <p className="mt-5 text-sm text-white/75">Planning your investment? <Link href="/resources/nashville-kitchen-remodel-cost" className="font-medium text-[#f4f0e8] underline decoration-white/40 underline-offset-4 hover:decoration-white">Read our Nashville kitchen remodel cost guide.</Link></p> : null}
            {(service.key === "additions" || service.key === "ground-up" || service.key === "renders") ? <p className="mt-5 text-sm text-white/75">Considering a detached living space? <Link href="/resources/nashville-dadu-conversion-guide" className="font-medium text-[#f4f0e8] underline decoration-white/40 underline-offset-4 hover:decoration-white">Read our Nashville DADU conversion planning guide.</Link></p> : null}
            <p className="mt-8 text-xs leading-5 tracking-wide text-white/45">{AREA}</p>
          </div>
          {hasProjects ? null : leadImage ? <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
            <div className="relative aspect-[5/6] w-full overflow-hidden bg-neutral-900">
              <Image src={leadImage.src} alt={leadImage.alt} fill preload sizes="(min-width: 1024px) 39vw, 100vw" className="object-cover object-center" />
              {leadImage.kind === "render" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">3D rendering</span> : service.key === "renders" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">Completed photo</span> : service.key === "ground-up" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">Trade craftsmanship</span> : null}
            </div>
            {leadImage.caption ? <figcaption className="p-4 text-xs leading-relaxed text-white/65">{leadImage.caption}</figcaption> : null}
          </figure> : <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 sm:p-10">
            <p className="text-xs uppercase tracking-[0.25em] text-white/50">Our approach</p>
            <p className="mt-4 text-2xl leading-snug font-medium text-white/95 sm:text-3xl">Thoughtful spaces.<br/>Designed with intention.<br/>Crafted with precision.</p>
            <p className="mt-5 text-sm leading-6 text-white/60">Follow our ongoing work and recent project updates on Instagram.</p>
            <a href="https://instagram.com/groovybuilds" className="mt-6 inline-flex border-b border-white/35 pb-1 text-sm text-white/85 hover:text-white" target="_blank" rel="noreferrer">@groovybuilds ↗</a>
          </div>}
        </section>

        {hasProjects ? <section id="portfolio" className="scroll-mt-7 border-t border-white/10 py-9 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs uppercase tracking-[0.24em] text-white/50">Project galleries</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{service.key === "renders" ? "From concept to finished space." : "Explore the projects."}</h2></div>
            <a href="https://instagram.com/groovybuilds" target="_blank" rel="noreferrer" className="text-sm text-white/70 transition hover:text-white">More on Instagram ↗</a>
          </div>
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const cover = project.photos[0];
              return <Link key={project.slug} href={projectHref(service.slug, project.slug)} className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition hover:border-white/35 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
                  <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 47vw, 100vw" className="object-cover object-center transition duration-300 motion-safe:group-hover:scale-[1.03]" />
                  {cover.kind === "render" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">3D rendering</span> : null}
                </div>
                <div className="flex items-start justify-between gap-4 px-5 py-4">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight sm:text-lg">{projectTitle(project)}</h3>
                    <p className="mt-2 text-xs text-white/60">{project.scopeNote ? `${project.scopeNote} · ` : ""}View {project.comparisons?.length ? "render & completed photos" : "project gallery"}</p>
                  </div>
                  <span className="mt-0.5 text-xl leading-none text-white/60 transition group-hover:text-white" aria-hidden="true">↗</span>
                </div>
              </Link>;
            })}
          </div>
        </section> : null}

        {remainingPhotos.length > 0 ? <section id={hasProjects ? "more-details" : "portfolio"} className="scroll-mt-7 border-t border-white/10 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs uppercase tracking-[0.24em] text-white/50">{service.key === "ground-up" ? "Trade craftsmanship example" : hasProjects ? "More craftsmanship" : "Selected work"}</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{hasProjects ? "More details from our work." : service.key === "renders" ? "From concept to finished space." : service.key === "ground-up" ? "A closer look at our tile installation." : "Look closer."}</h2></div><a href="https://instagram.com/groovybuilds" target="_blank" rel="noreferrer" className="text-sm text-white/70 transition hover:text-white">More on Instagram ↗</a>
          </div>
          <div className="mt-7 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {remainingPhotos.map((item) => <figure key={item.src} className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
              <div className="relative"><Image src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 47vw, 100vw" className="h-auto w-full" />{item.kind === "render" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">3D rendering</span> : service.key === "renders" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">Completed photo</span> : service.key === "ground-up" ? <span className="absolute left-3 top-3 rounded-full bg-black/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">Trade craftsmanship</span> : null}</div>
              {item.caption ? <figcaption className="px-4 py-3 text-xs leading-5 text-white/65">{item.caption}</figcaption> : null}
            </figure>)}
          </div>
        </section> : null}
        <section className="border-t border-white/10 py-12 sm:py-16">
          <p className="text-xs uppercase tracking-[0.24em] text-white/50">What goes into it</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Details make the difference.</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {service.scope.map(({title, body}, i) => <article key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"><p className="text-xs tracking-[0.22em] text-white/45">{String(i + 1).padStart(2, "0")}</p><h3 className="mt-4 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-white/70">{body}</p></article>)}
          </div>
        </section>
        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 sm:p-12">
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">Project inquiries</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Let&apos;s talk about your space.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">Tell us about your project, location, design ideas and timeline through our project form. We&apos;ll review the details and discuss the next step.</p>
          <Link href={href} className="mt-7 inline-flex rounded-full bg-[#f4f0e8] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white">Start your inquiry →</Link>
          <Link href="/faq" className="ml-4 inline-flex border-b border-white/25 pb-1 text-sm text-white/70 transition hover:text-white">Read our FAQ</Link>
        </section>
        <nav aria-label="Explore our services" className="py-12 sm:py-16">
          <p className="text-xs uppercase tracking-[0.24em] text-white/50">Explore more</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_PORTFOLIOS.filter((item) => item.slug !== service.slug).map((item) => <Link key={item.slug} href={`/services/${item.slug}`} className="rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-4 text-sm font-semibold transition hover:bg-white/10">{item.label} <span className="float-right text-white/50" aria-hidden="true">→</span></Link>)}
          </div>
        </nav>
      </div>
      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs leading-6 text-white/50">Groovy Builds LLC · Nashville, Tennessee · <a href="https://instagram.com/groovybuilds" target="_blank" rel="noreferrer" className="text-white/75 hover:text-white">@groovybuilds</a></footer>
    </main>
  );
}
