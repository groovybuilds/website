import Image from "next/image";
import Link from "next/link";

export default function ResourcesHeader() {
  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-6">
        <Link href="/" className="group inline-flex flex-col items-center text-center" aria-label="Groovy Builds home">
          <span className="text-[9px] uppercase tracking-[0.2em] text-white/75">Design + Build</span>
          <Image src="/brand/watermark.png" width={1304} height={639} alt="Groovy Builds" className="mt-1 h-auto w-[148px] opacity-90 transition group-hover:opacity-100 sm:w-[210px]" unoptimized />
        </Link>
        <Link href="/contact" className="shrink-0 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:px-5 sm:text-sm">Start a project →</Link>
      </div>
    </header>
  );
}
