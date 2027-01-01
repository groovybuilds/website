import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ResourcesHeader from "@/components/ResourcesHeader";

const site = "https://groovybuilds.com";
export const guideLink = "text-[#f4f0e8] underline decoration-white/40 underline-offset-4 hover:decoration-white";
export const guideSection = "space-y-4 border-t border-white/10 pt-8";
export const guideHeading = "text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl";
export const guideCta = "inline-flex rounded-full bg-[#f4f0e8] px-6 py-3 text-sm font-semibold text-black transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
export const guideSecondary = "inline-flex rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10";

export type GuideInfo = { path: string; title: string; seoTitle: string; description: string; breadcrumb: string; intro: string; image: string; alt: string; width: number; height: number };
export function guideMetadata(info: GuideInfo): Metadata {
  const image = { url: info.image, width: info.width, height: info.height, alt: info.alt };
  return {
    title: info.seoTitle, description: info.description,
    alternates: { canonical: info.path },
    openGraph: { title: info.title + " | Groovy Builds", description: info.description, url: info.path, type: "article", images: [image] },
    twitter: { card: "summary_large_image", title: info.title + " | Groovy Builds", description: info.description, images: [image] },
  };
}
export default function ResourceGuide({ info, caption, sections, related, children }: {
  info: GuideInfo; caption: ReactNode; sections: {id: string; label: string}[];
  related: {href: string; label: string}[]; children: ReactNode;
}) {
  const jsonLd = [
    {"@context":"https://schema.org","@type":"Article",headline:info.title,description:info.description,image:[site+info.image],author:{"@type":"Organization",name:"Groovy Builds",url:site},publisher:{"@type":"Organization",name:"Groovy Builds",logo:{"@type":"ImageObject",url:site+"/brand/watermark.png"}},mainEntityOfPage:{"@type":"WebPage","@id":site+info.path}},
    {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:site},{"@type":"ListItem",position:2,name:"Resources",item:site+"/resources"},{"@type":"ListItem",position:3,name:info.breadcrumb,item:site+info.path}]},
  ];
  return (
    <main className="min-h-dvh bg-black text-white">
      <ResourcesHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,"\\u003c")}} />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 pt-7 text-xs text-white/65"><Link href="/" className="hover:text-white">Home</Link><span aria-hidden="true">/</span><Link href="/resources" className="hover:text-white">Resources</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white/90">{info.breadcrumb}</span></nav>
        <article>
          <header className="grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Project planning · Nashville, TN</p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">{info.title}</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">{info.intro}</p>
              <p className="mt-5 text-xs text-white/55">By Groovy Builds · Design + Build</p>
            </div>
            <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
              <div className="relative aspect-[4/3]"><Image src={info.image} alt={info.alt} fill preload sizes="(min-width:1024px) 42vw, 100vw" className="object-cover" /></div>
              <figcaption className="px-4 py-3 text-xs leading-5 text-white/65">{caption}</figcaption>
            </figure>
          </header>
          <div className="grid gap-8 pb-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12">
            <div className="min-w-0 space-y-9 text-base leading-7 text-white/75">{children}</div>
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">In this guide</p>
                <ul className="mt-4 space-y-3 text-sm text-white/75">{sections.map(({id,label}) => <li key={id}><a href={"#"+id} className={guideLink}>{label}</a></li>)}</ul>
                <div className="mt-6 space-y-4 border-t border-white/10 pt-5">{related.map(({href,label}) => <div key={href}><Link href={href} className={guideLink}>{label} →</Link></div>)}</div>
              </div>
            </aside>
          </div>
        </article>
      </div>
      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs leading-6 text-white/50">Groovy Builds LLC · Nashville, Tennessee · <Link href="/resources" className="text-white/75 hover:text-white">All resources</Link></footer>
    </main>
  );
}
