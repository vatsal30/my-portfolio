import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download, Mail } from "lucide-react";
import { featuredProjects } from "@/content/projects";
import { careerSpans, EXPERIENCE, HERO } from "@/components/lab/heroData";

// Lengths read years:months, like track times. The legend says so.
const len = (months: number) => `${Math.floor(months / 12)}:${String(months % 12).padStart(2, "0")}`;

export default function LinerNotesHero() {
  const sideA = careerSpans().map((s) => ({ title: s.company, sub: s.role, len: len(s.months), href: undefined as string | undefined }));
  const sideB = featuredProjects.slice(0, 4).map((p) => ({ title: p.title, sub: p.date, len: "", href: p.href ?? p.link }));

  return (
    // The sleeve is an object: it keeps its own colours in light and dark mode.
    <div className="bg-[#1638b8] text-[#f3f1ea] selection:bg-[#f3f1ea] selection:text-[#1638b8]">
      <section aria-labelledby="hero-name" className="container mx-auto max-w-6xl px-4 pt-32 pb-20 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        {/* Cover */}
        <div className="relative aspect-square w-full max-w-[34rem] overflow-hidden bg-[#0f2a8f] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)]">
          <Image src="/images/avatar.jpg" alt="" fill priority sizes="(min-width: 1024px) 34rem, 100vw" className="object-cover grayscale contrast-125 mix-blend-luminosity opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f2a8f] via-transparent to-transparent" aria-hidden="true" />
          <p className="absolute left-5 top-5 font-mono text-xs tracking-[0.2em] uppercase text-[#f3f1ea]/80">VV-{EXPERIENCE.since}</p>
          <h1 id="hero-name" className="absolute bottom-5 left-5 right-5 text-[clamp(3rem,9vw,6rem)] font-bold leading-[0.85] tracking-[-0.045em]">
            Vatsal
            <br />
            Vora
          </h1>
        </div>

        {/* Back of the sleeve: tracklist + credits */}
        <div className="lg:pt-6">
          <p className="text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-balance">
            {HERO.role}. {HERO.focus}.
          </p>
          <p className="mt-3 text-[#f3f1ea]/75">{HERO.bio[0]} {HERO.bio[1]}</p>

          <Tracklist side="A" label="Career" tracks={sideA} />
          <Tracklist side="B" label="Projects" tracks={sideB} />

          <p className="mt-6 text-xs text-[#f3f1ea]/60">Side A lengths are years:months. Recorded in {HERO.place}, since {EXPERIENCE.since}.</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={HERO.links.hire} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#f3f1ea] px-5 py-3 text-sm font-semibold text-[#1638b8] hover:bg-white transition-colors">
              Available for hire <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (LinkedIn, opens in a new tab)</span>
            </a>
            <a href={HERO.links.email} className="inline-flex items-center gap-2 border border-[#f3f1ea]/40 px-5 py-3 text-sm font-semibold hover:border-[#f3f1ea] transition-colors">
              <Mail size={15} aria-hidden="true" /> Email
            </a>
            <a href={HERO.links.resume} download="Vatsal_Vora_Resume.pdf" className="inline-flex items-center gap-2 border border-[#f3f1ea]/40 px-5 py-3 text-sm font-semibold hover:border-[#f3f1ea] transition-colors">
              <Download size={15} aria-hidden="true" /> Resume
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function Tracklist({ side, label, tracks }: { side: string; label: string; tracks: { title: string; sub: string; len: string; href?: string }[] }) {
  return (
    <div className="mt-8">
      <h2 className="flex items-baseline gap-3 border-b border-[#f3f1ea]/30 pb-2 text-xs font-semibold uppercase tracking-[0.2em]">
        <span>Side {side}</span>
        <span className="text-[#f3f1ea]/60">{label}</span>
      </h2>
      <ol>
        {tracks.map((t, i) => {
          const inner = (
            <>
              <span className="w-8 shrink-0 font-mono text-xs text-[#f3f1ea]/60 tabular-nums">{side}{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium truncate">{t.title}</span>
                <span className="block text-xs text-[#f3f1ea]/65 truncate">{t.sub}</span>
              </span>
              {t.len && <span className="font-mono text-sm tabular-nums">{t.len}</span>}
            </>
          );
          return (
            <li key={t.title} className="border-b border-[#f3f1ea]/15">
              {t.href ? (
                t.href.startsWith("/") ? (
                  <Link href={t.href} className="flex items-center gap-3 py-3 hover:bg-[#f3f1ea]/10 transition-colors">{inner}</Link>
                ) : (
                  <a href={t.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-3 hover:bg-[#f3f1ea]/10 transition-colors">
                    {inner}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )
              ) : (
                <div className="flex items-center gap-3 py-3">{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
