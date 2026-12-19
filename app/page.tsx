import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Download, Briefcase, Mail, Github, Linkedin, MapPin } from "lucide-react";
import { FaXTwitter, FaInstagram } from "react-icons/fa6";

import LLMWrapper from "@/components/LLMWrapper";
import { HeroInteractive } from "@/components/HeroInteractive";
import { FadeIn, HeroFadeIn } from "@/components/ui/FadeIn";
import { LiveTimeIST } from "@/components/LiveTimeIST";
import { SITE_URL } from "@/lib/seo";
import { SectionHeading } from "@/components/SectionHeading";

const CareerTabs = dynamic(() => import('@/components/CareerTabs').then(mod => mod.CareerTabs));
const InfiniteMovingCards = dynamic(() => import('@/components/ui/InfiniteMovingCards').then(mod => mod.InfiniteMovingCards));
const TechStack = dynamic(() => import('@/components/TechStack').then(mod => mod.TechStack));
const FeaturedProjects = dynamic(() => import('@/components/FeaturedProjects'));
const LocationWidget = dynamic(() => import('@/components/LocationWidget').then(mod => mod.LocationWidget));
const GitHubCommitsWidget = dynamic(() => import('@/components/GitHubCommitsWidget').then(mod => mod.GitHubCommitsWidget));
const AbacusClickerWidget = dynamic(() => import('@/components/AbacusClickerWidget').then(mod => mod.AbacusClickerWidget));
const LofiWidget = dynamic(() => import('@/components/LofiWidget').then(mod => mod.LofiWidget));

import { testimonialsData } from "@/content/testimonials";
import { highlights } from "@/content/highlights";

const llmMarkdown = `
# Vatsal Vora - Senior Software Engineer | Backend, Distributed Systems & Applied AI

I'm a software engineer with 5 years of experience building scalable products that work under pressure, based in Pune, India.
My engineering background is rooted in backend, distributed systems and performance optimization, with ML and LLM work on the side of the stack that ships.

## Highlights
${highlights.map((h) => `- **${h.value} ${h.label}**: ${h.context}`).join("\n")}

## Professional Profile
- **Superpower**: Debugging. The one you call for "impossible" bugs.
- **Philosophy**: Product-first mindset. Building for users, not just specs.
- **Experience**: 5 years of building & scaling enterprise-grade applications.

## Technical Skills
- **Back-end**: Python (Expert), Go, Node.js, FastAPI, Django, SQL, K8s, Docker, AWS.
- **Front-end**: TypeScript, React.js, Redux, Vue.js, D3.js, Tailwind CSS.
- **AI/ML**: Scikit-learn, Pandas, OpenAI API, Generative AI integrations.

## Interests
- Gaming, Anime, Raspberry Pi tinkering, Hardware projects.
`;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Structured data for search engines. Only facts already shown on this page.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vatsal Vora",
  url: SITE_URL,
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressCountry: "IN" },
  knowsAbout: ["Backend engineering", "Distributed systems", "Python", "Applied AI"],
  sameAs: ["https://github.com/vatsal30", "https://linkedin.com/in/vatsal30", "https://x.com/vatsal30"],
};

export default function Home() {
  return (
    <LLMWrapper llmContent={llmMarkdown}>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped so it can't close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="container mx-auto px-4 max-w-5xl pt-24 pb-16 space-y-32 relative z-10">
        {/* 1. Hero: editorial, left-aligned; the name is the display moment */}
        <section className="relative w-full pt-10 md:pt-20">
          <HeroFadeIn className="relative z-10 grid gap-10 md:grid-cols-[1fr_auto] md:items-start md:gap-16">
            {/* Portrait with aura toggle (first on mobile, right column on desktop) */}
            <div className="md:order-2 md:pt-4">
              <HeroInteractive />
            </div>

            <div className="md:order-1 min-w-0">
              <h1 className="text-[clamp(3.25rem,10vw,6rem)] font-black tracking-[-0.04em] leading-[0.88] text-zinc-900 dark:text-white">
                Vatsal Vora
              </h1>
              <p className="mt-6 text-xl md:text-3xl font-semibold tracking-[-0.02em] leading-tight text-zinc-900 dark:text-zinc-100 text-balance">
                {/* TODO(vatsal): confirm the public title; content/career.ts lists "Senior Developer" at HCLTech. */}
                Senior Software Engineer.{" "}
                <span className="text-purple-700 dark:text-purple-300">Backend, distributed systems &amp; applied&nbsp;AI.</span>
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs md:text-sm font-mono text-zinc-600 dark:text-zinc-400">
                <span>/væt.səl/</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <span>noun</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden="true" /> Pune, India</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <LiveTimeIST />
                <span aria-hidden="true" className="opacity-50">·</span>
                <LofiWidget />
              </div>

              {/* Bio */}
              <div className="mt-8 max-w-xl space-y-4 text-base md:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed text-pretty">
                <p>
                  I build products that don&apos;t just look good, but <span className="underline decoration-purple-500 decoration-wavy underline-offset-4 text-zinc-900 dark:text-zinc-200 font-medium">actually work</span> when it matters. Full-stack by trade, architect by mindset.
                </p>
                <p>
                  I&apos;m the one you call for the <span className="underline decoration-purple-500 decoration-wavy underline-offset-4 text-zinc-900 dark:text-zinc-200 font-medium">&quot;impossible&quot; bugs</span>. I genuinely enjoy the detective work of untangling complex messes into clean code.
                </p>
              </div>

              {/* Calls to action */}
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <a
                  href="https://x.com/messages/compose?recipient_id=vatsal30"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-3 rounded-lg bg-purple-700 hover:bg-purple-800 dark:bg-purple-400 dark:hover:bg-purple-300 text-white dark:text-zinc-950 text-sm font-semibold transition-colors shadow-[0_6px_20px_-8px_rgb(126_34_206/0.6)]"
                >
                  <Briefcase size={14} aria-hidden="true" />
                  <span>Available for Hire</span>
                </a>
                <a
                  href="mailto:vatsalds30@gmail.com"
                  className="flex items-center gap-2 px-5 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-sm font-semibold transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600"
                >
                  <Mail size={14} aria-hidden="true" />
                  <span>Email Me</span>
                </a>
                <a
                  href="/resume.pdf"
                  download="Vatsal_Vora_Resume.pdf"
                  className="flex items-center gap-2 px-5 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-sm font-semibold transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600"
                >
                  <Download size={14} aria-hidden="true" />
                  <span>Resume</span>
                </a>
              </div>

              {/* Mobile-only social links (the dock carries them on desktop) */}
              <div className="flex items-center gap-6 mt-8 md:hidden text-zinc-600 dark:text-zinc-400">
                <a href="https://github.com/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="GitHub Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><Github size={20} aria-hidden="true" /></a>
                <a href="https://linkedin.com/in/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><Linkedin size={20} aria-hidden="true" /></a>
                <a href="https://x.com/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="Twitter/X Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><FaXTwitter size={20} aria-hidden="true" /></a>
                <a href="https://www.instagram.com/vatsal._.30/" target="_blank" rel="noopener noreferrer" aria-label="Instagram Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><FaInstagram size={20} aria-hidden="true" /></a>
                <a href="mailto:vatsalds30@gmail.com" aria-label="Send an Email" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><Mail size={20} aria-hidden="true" /></a>
              </div>
            </div>
          </HeroFadeIn>
        </section>

        {/* 2. Impact ledger (facts from content/career.ts): one ruled row, no cards */}
        <section aria-labelledby="highlights-heading" className="-mt-12 md:-mt-8">
          <FadeIn>
            <h2 id="highlights-heading" className="sr-only">Highlights</h2>
            <dl className="grid grid-cols-2 md:grid-cols-4 border-y border-zinc-300 dark:border-zinc-800">
              {highlights.map((h, i) => {
                const [, num, suffix] = h.value.match(/^([\d.,]+)\s*(.*)$/) ?? [null, h.value, ""];
                return (
                  <div
                    key={h.label}
                    className={[
                      "py-6 md:py-8 pr-4",
                      i % 2 === 1 ? "pl-4 md:pl-6 border-l border-zinc-300 dark:border-zinc-800" : "",
                      i >= 2 ? "border-t md:border-t-0 border-zinc-300 dark:border-zinc-800" : "",
                      i === 2 ? "md:pl-6 md:border-l" : "",
                    ].join(" ")}
                  >
                    <dt className="sr-only">{h.label}</dt>
                    <dd className="flex items-baseline gap-1 text-5xl md:text-6xl font-black tracking-[-0.04em] leading-none text-zinc-900 dark:text-white tabular-nums">
                      {num}
                      {suffix && <span className="text-2xl md:text-3xl tracking-[-0.02em] text-purple-700 dark:text-purple-300">{suffix}</span>}
                    </dd>
                    <dd className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{h.label}</dd>
                    <dd className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{h.context}</dd>
                  </div>
                );
              })}
            </dl>
          </FadeIn>
        </section>

        {/* 3. Career */}
        <section>
          <FadeIn>
            <SectionHeading
              title="Career"
              action={
                <a
                  href="/resume.pdf"
                  download="Vatsal_Vora_Resume.pdf"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  <Download size={16} aria-hidden="true" /> Resume
                </a>
              }
            />

            <CareerTabs />
          </FadeIn>
        </section>

        {/* 4. Projects preview */}
        <section>
          <FadeIn>
            <SectionHeading
              title="Featured Projects"
              action={
                <Link
                  href="/projects"
                  className="hidden md:flex items-center gap-2 text-purple-700 dark:text-purple-300 font-semibold hover:gap-3 transition-all"
                >
                  View all projects <ArrowRight size={16} aria-hidden="true" />
                </Link>
              }
            />

            <FeaturedProjects />

            <Link
              href="/projects"
              className="md:hidden flex items-center justify-center gap-2 w-full py-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-purple-600 dark:text-purple-400 font-medium"
            >
              View all projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </FadeIn>
        </section>

        {/* 5. Core stack */}
        <section>
          <FadeIn>
            <SectionHeading title="Core Stack" className="mb-4 md:mb-5" />
            <div className="mb-8">
              <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                I&apos;m a generalist at heart who can build with anything, but here&apos;s the core stack I&apos;ve spent the most time with:
              </p>
            </div>
            <TechStack />
          </FadeIn>
        </section>

        {/* 6. Testimonials */}
        <section>
          <FadeIn>
            <SectionHeading title="Testimonials" className="mb-4 md:mb-6" />

            <div className="w-full relative overflow-hidden rounded-2xl">
              <InfiniteMovingCards items={testimonialsData} speed="slow" />
            </div>
          </FadeIn>
        </section>

        {/* 7. Widgets row */}
        <section>
          <FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-auto md:h-[220px]">
                <div className="h-full w-full relative md:col-span-1">
                    <LocationWidget />
                </div>
                <div className="h-full w-full md:col-span-2">
                    <GitHubCommitsWidget username="vatsal30" />
                </div>
                <div className="h-full w-full md:col-span-1">
                    <AbacusClickerWidget />
                </div>
            </div>
          </FadeIn>
        </section>

      </div>
    </LLMWrapper>
  );
}
