import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Download } from "lucide-react";

import LLMWrapper from "@/components/LLMWrapper";
import { LinerNotesHero } from "@/components/home/LinerNotesHero";
import { FadeIn } from "@/components/ui/FadeIn";
import { SITE_URL } from "@/lib/seo";

const CareerTabs = dynamic(() => import('@/components/CareerTabs').then(mod => mod.CareerTabs));
const InfiniteMovingCards = dynamic(() => import('@/components/ui/InfiniteMovingCards').then(mod => mod.InfiniteMovingCards));
const TechStack = dynamic(() => import('@/components/TechStack').then(mod => mod.TechStack));
const FeaturedProjects = dynamic(() => import('@/components/FeaturedProjects'));
const LocationWidget = dynamic(() => import('@/components/LocationWidget').then(mod => mod.LocationWidget));
const GitHubCommitsWidget = dynamic(() => import('@/components/GitHubCommitsWidget').then(mod => mod.GitHubCommitsWidget));
const AbacusClickerWidget = dynamic(() => import('@/components/AbacusClickerWidget').then(mod => mod.AbacusClickerWidget));

import { testimonialsData } from "@/content/testimonials";
import { highlights } from "@/content/highlights";
import { yearsOfExperience } from "@/content/career";

const llmMarkdown = `
# Vatsal Vora - Senior Software Engineer | Backend, Distributed Systems & Applied AI

I'm a software engineer with ${yearsOfExperience()} years of experience building scalable products that work under pressure, based in Pune, India.
My engineering background is rooted in backend, distributed systems and performance optimization, with ML and LLM work on the side of the stack that ships.

## Highlights
${highlights.map((h) => `- **${h.value} ${h.label}**: ${h.context}`).join("\n")}

## Professional Profile
- **Superpower**: Debugging. The one you call for "impossible" bugs.
- **Philosophy**: Product-first mindset. Building for users, not just specs.
- **Experience**: ${yearsOfExperience()} years of building & scaling enterprise-grade applications.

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
      <LinerNotesHero />
      <div className="container mx-auto px-4 max-w-5xl pt-24 pb-16 space-y-32 relative z-10">
        {/* 2. Impact highlights (facts from content/career.ts) */}
        <section aria-labelledby="highlights-heading">
          <FadeIn>
            <h2 id="highlights-heading" className="sr-only">Highlights</h2>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {highlights.map((h) => (
                <li
                  key={h.label}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 md:p-5"
                >
                  <p className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 dark:text-white tabular-nums">{h.value}</p>
                  <p className="mt-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">{h.label}</p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{h.context}</p>
                </li>
              ))}
            </ul>
          </FadeIn>
        </section>

        {/* 3. Career */}
        <section>
          <FadeIn>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <span className="text-zinc-600 dark:text-zinc-400 font-mono tracking-widest uppercase text-sm">So Far</span>
                <h2 className="text-4xl md:text-5xl font-bold mt-1 flex items-center gap-4">
                  Career
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-zinc-600 dark:text-zinc-400 font-medium hidden md:block">Need a copy?</span>
                <a
                  href="/resume.pdf"
                  download="Vatsal_Vora_Resume.pdf"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors shadow-sm"
                >
                  <Download size={16} aria-hidden="true" /> Resume
                </a>
              </div>
            </div>

            <CareerTabs />
          </FadeIn>
        </section>

        {/* 4. Projects preview */}
        <section>
          <FadeIn>
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-3xl font-bold">Featured Projects</h2>
              <Link
                href="/projects"
                className="hidden md:flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium hover:gap-3 transition-all"
              >
                View all projects <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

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
            <div className="mb-10 lg:mb-14">
              <h2 className="text-3xl lg:text-5xl font-bold tracking-tight mb-4">Core Stack</h2>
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
            <div className="flex flex-col mb-4">
              <span className="text-zinc-600 dark:text-zinc-400 font-mono tracking-widest uppercase text-sm">What people say about me</span>
              <h2 className="text-4xl md:text-5xl font-bold mt-1">
                Testimonials
              </h2>
            </div>

            <div className="w-full relative overflow-hidden mt-8 rounded-2xl">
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
