import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceProject, projectHref, projectTitle, SERVICE_PORTFOLIOS, type PortfolioPhoto } from "@/lib/service-portfolio";

const SITE = "https://groovybuilds.com";

type ProjectPageProps = { params: Promise<{ slug: string; project: string }> };

export function generateStaticParams() {
  return SERVICE_PORTFOLIOS.flatMap((service) => (service.projects ?? []).map((project) => ({
    slug: service.slug,
    project: project.slug,
  })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug, project: projectSlug } = await params;
  const match = getServiceProject(slug, projectSlug);
  if (!match) return {};
  const { project, service } = match;
  const title = `${projectTitle(project)} — ${service.label}`;
  const path = projectHref(slug, projectSlug);
  const cover = project.photos[0];
  const images = [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }];
  return {
    title,
    description: project.description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Groovy Builds`, description: project.description, type: "website", locale: "en_US", siteName: "Groovy Builds", url: path, images },
    twitter: { card: "summary_large_image", title: `${title} | Groovy Builds`, description: project.description, images },
  };
}

function phaseLabel(photo: PortfolioPhoto) {
  if (photo.kind === "render" || photo.phase === "design-render") return "Design render";
  if (photo.phase === "pre-demo") return "Pre-demo";
  if (photo.phase === "during-construction") return "During construction";
  return "Post-construction";
}

function Photo({ photo, label, preload = false, wide = false }: { photo: PortfolioPhoto; label?: string; preload?: boolean; wide?: boolean }) {
  return <figure className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] ${wide ? "mx-auto w-full max-w-4xl" : ""}`}>
    <div className="relative">
      <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={wide ? "(min-width: 1024px) 896px, 100vw" : "(min-width: 1024px) 48vw, (min-width: 640px) 47vw, 100vw"} preload={preload} className="h-auto w-full" />
    </div>
    <figcaption className="px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">{label ?? phaseLabel(photo)}</p>
      {photo.caption ? <p className="mt-1 text-sm leading-6 text-white/75">{photo.caption}</p> : null}
    </figcaption>
  </figure>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug, project: projectSlug } = await params;
  const match = getServiceProject(slug, projectSlug);
  if (!match) notFound();
  const { project, service } = match;
  const title = projectTitle(project);
  const servicePath = `/services/${service.slug}`;
  const path = projectHref(slug, projectSlug);
  const contact = `/contact?service=${encodeURIComponent(service.key)}`;
  const pairs = project.comparisons ?? [];
  const paired = new Set(pairs.flatMap(({ render, finished }) => [render.src, finished.src]));
  const photos = project.photos.filter((photo) => !paired.has(photo.src));
  const breadcrumbsJsonLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: service.label, item: `${SITE}${servicePath}` },
      { "@type": "ListItem", position: 3, name: title, item: `${SITE}${path}` },
    ],
  };
  const galleryJsonLd = {
    "@context": "https://schema.org", "@type": "ImageGallery", name: title,
    url: `${SITE}${path}`, description: project.description,
    image: [...new Set([...project.photos, ...(project.beforePhotos ?? []), ...pairs.flatMap(({ render, finished }) => [render, finished])].map((photo) => `${SITE}${photo.src}`))],
  };

  return (
    <main className="min-h-dvh bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(galleryJsonLd).replace(/</g, "\\u003c") }} />
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-5 py-5 sm:px-6">
          <Link href="/" className="group inline-flex flex-col items-center text-center" aria-label="Groovy Builds home">
            <span className="text-[9px] tracking-[0.2em] text-white/75 uppercase">Design + Build</span>
            <Image src="/brand/watermark.png" width={1304} height={639} alt="Groovy Builds" className="mt-1 h-auto w-[155px] opacity-90 transition group-hover:opacity-100 sm:w-[210px]" unoptimized />
          </Link>
          <Link href={contact} className="shrink-0 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:px-5 sm:text-sm">Start a project →</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 pt-7 text-xs text-white/55">
          <Link href="/" className="transition hover:text-white">Home</Link><span aria-hidden="true">/</span>
          <Link href={servicePath} className="transition hover:text-white">{service.label}</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white/85">{title}</span>
        </nav>
        <section className="py-8 sm:py-12">
          <Link href={`${servicePath}#portfolio`} className="inline-flex text-sm font-medium text-white/70 transition hover:text-white">← Back to {service.label.toLowerCase()}</Link>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.24em] text-white/50">{service.label}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{project.title}{project.location ? <><span className="text-white/45"> | </span><span>{project.location}</span></> : null}</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">{project.description}</p>
        </section>

        {pairs.length ? <section aria-label="Render and completed project comparisons" className="space-y-9 border-t border-white/10 py-9 sm:py-12">
          {pairs.map(({render, finished}, i) => <div key={render.src}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">Design to reality {pairs.length > 1 ? String(i + 1).padStart(2, "0") : ""}</h2>
            <div className="mt-4 grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <Photo photo={render} label="Design render" preload={i === 0} />
              <Photo photo={finished} label="Post-construction" />
            </div>
          </div>)}
        </section> : null}

        {photos.length ? <section aria-label="Project photo gallery" className="pb-12 sm:pb-16">
          {pairs.length ? <h2 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">More from this project.</h2> : null}
          {!pairs.length ? <div className="mb-5"><Photo photo={photos[0]} preload wide /></div> : null}
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
            {(pairs.length ? photos : photos.slice(1)).map((photo) => <Photo key={photo.src} photo={photo} />)}
          </div>
        </section> : null}

        {(project.beforePhotos?.length ?? 0) > 0 ? <section aria-label="Before and during construction" className="border-t border-white/10 py-9 sm:py-12">
          <p className="text-xs uppercase tracking-[0.24em] text-white/50">Where we started</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Before &amp; during construction.</h2>
          <div className="mt-6 grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
            {project.beforePhotos?.map((photo) => <Photo key={photo.src} photo={photo} label={photo.phase === "during-construction" ? "During construction" : "Pre-demo"} />)}
          </div>
        </section> : null}
        <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 sm:p-12">
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">Your project</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Let&apos;s talk about your space.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">Tell us about your project, design ideas, location and timeline through our project inquiry form.</p>
          <Link href={contact} className="mt-7 inline-flex rounded-full bg-[#f4f0e8] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white">Start your inquiry →</Link>
          <Link href={`${servicePath}#portfolio`} className="mt-4 ml-4 inline-flex border-b border-white/25 pb-1 text-sm text-white/70 transition hover:text-white">See more projects</Link>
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
