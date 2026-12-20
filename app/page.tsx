import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Download, Briefcase, Mail, Github, Linkedin, MapPin } from "lucide-react";
import { FaXTwitter, FaInstagram } from "react-icons/fa6";

import LLMWrapper from "@/components/LLMWrapper";
import { HeroInteractive } from "@/components/HeroInteractive";
import { LiveTimeIST } from "@/components/LiveTimeIST";
import { SectionHeader } from "@/components/ui/Liner";
import { FadeIn, HeroFadeIn } from "@/components/ui/FadeIn";
import { SITE_URL } from "@/lib/seo";

const CareerTabs = dynamic(() => import('@/components/CareerTabs').then(mod => mod.CareerTabs));
const InfiniteMovingCards = dynamic(() => import('@/components/ui/InfiniteMovingCards').then(mod => mod.InfiniteMovingCards));
const TechStack = dynamic(() => import('@/components/TechStack').then(mod => mod.TechStack));
const FeaturedProjects = dynamic(() => import('@/components/FeaturedProjects'));
const LofiWidget = dynamic(() => import('@/components/LofiWidget').then(mod => mod.LofiWidget));
const GitHubCommitsWidget = dynamic(() => import('@/components/GitHubCommitsWidget').then(mod => mod.GitHubCommitsWidget));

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
      <div className="container mx-auto px-4 max-w-5xl pt-24 pb-24 space-y-24 md:space-y-28 relative z-10">
        {/* 1. Hero Section V2 (Minimalist) */}
        <section className="min-h-[70vh] flex flex-col justify-center items-center relative w-full overflow-visible py-20 pb-10">
          <HeroFadeIn className="relative z-10 w-full flex flex-col items-center text-center mt-12 md:mt-0">
            {/* Minimal Portrait with Aura State */}
            <HeroInteractive />

            {/* Phonetic Name & Noun */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-white mb-4">
              Vatsal Vora
            </h1>
            <p className="text-base md:text-lg font-medium text-zinc-800 dark:text-zinc-200 mb-4 text-balance">
              Senior Software Engineer <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">·</span>{" "}
              <span className="text-purple-700 dark:text-purple-300">Backend, distributed systems &amp; applied AI</span>
            </p>
            <p className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
              <MapPin size={12} aria-hidden="true" /> Pune, India
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 text-xs md:text-sm font-mono text-zinc-600 dark:text-zinc-400 mb-8 px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-full bg-zinc-50 dark:bg-zinc-900/50">
                <span>/væt.səl/</span>
                <span className="opacity-50">•</span>
                <span>noun</span>
                <span className="opacity-50">•</span>
                <LiveTimeIST />
                <span className="opacity-50">•</span>
                <LofiWidget />
            </div>

            {/* Bio Paragraphs */}
            <div className="max-w-xl mx-auto space-y-5 text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-pretty text-center">
              <p>
                I build products that don&apos;t just look good, but <span className="underline decoration-purple-500 decoration-wavy underline-offset-4 text-zinc-900 dark:text-zinc-200 font-medium hover:text-purple-600 dark:hover:text-purple-400 transition-colors">actually work</span> when it matters. Full-stack by trade, architect by mindset.
              </p>
              <p>
                I&apos;m the one you call for the <span className="underline decoration-purple-500 decoration-wavy underline-offset-4 text-zinc-900 dark:text-zinc-200 font-medium hover:text-purple-600 dark:hover:text-purple-400 transition-colors">&quot;impossible&quot; bugs</span>. I genuinely enjoy the detective work of untangling complex messes into clean code.
              </p>
            </div>

            {/* Call to Actions - Terminal Style */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-12">
              <a
                href="https://www.linkedin.com/in/vatsal30/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-semibold transition-all hover:scale-105 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <Briefcase size={14} aria-hidden="true" />
                <span>Available for Hire</span>
                <span className="sr-only"> (LinkedIn, opens in a new tab)</span>
              </a>
              <a
                href="mailto:vatsalds30@gmail.com"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-semibold transition-all hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <Mail size={14} aria-hidden="true" />
                <span>Email Me</span>
              </a>
              <a
                href="/resume.pdf"
                download="Vatsal_Vora_Resume.pdf"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-semibold transition-all hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <Download size={14} aria-hidden="true" />
                <span>Resume</span>
              </a>
            </div>
            
            {/* Mobile-Only Social Links (Moved from Dock) */}
            <div className="flex items-center justify-center gap-6 mt-10 md:hidden text-zinc-600 dark:text-zinc-400">
                <a href="https://github.com/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="GitHub Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><Github size={20} aria-hidden="true" /></a>
                <a href="https://linkedin.com/in/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><Linkedin size={20} aria-hidden="true" /></a>
                <a href="https://x.com/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="Twitter/X Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><FaXTwitter size={20} aria-hidden="true" /></a>
                <a href="https://www.instagram.com/vatsal._.30/" target="_blank" rel="noopener noreferrer" aria-label="Instagram Profile" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><FaInstagram size={20} aria-hidden="true" /></a>
                <a href="mailto:vatsalds30@gmail.com" aria-label="Send an Email" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"><Mail size={20} aria-hidden="true" /></a>
            </div>

          </HeroFadeIn>
        </section>

        {/* Impact: facts from content/career.ts */}
        <section aria-labelledby="impact-heading">
          <FadeIn>
            <SectionHeader index="01" label="Impact" />
            <h2 id="impact-heading" className="sr-only">Impact</h2>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-y-8">
              {highlights.map((h, i) => (
                <li key={h.label} className={i % 4 === 0 ? "pr-4" : "pr-4 md:border-l md:border-zinc-200 md:dark:border-zinc-800 md:pl-6"}>
                  <p className="text-3xl md:text-4xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">{h.value}</p>
                  <p className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">{h.label}</p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{h.context}</p>
                </li>
              ))}
            </ul>
          </FadeIn>
        </section>

        <section aria-labelledby="experience-heading">
          <FadeIn>
            <SectionHeader
              index="02"
              label="Experience"
              id="experience-heading"
              title="What I've shipped, role by role"
              action={
                <a href="/resume.pdf" download="Vatsal_Vora_Resume.pdf" className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-purple-700 dark:hover:text-purple-300">
                  <Download size={13} aria-hidden="true" /> Resume
                </a>
              }
            />
            <CareerTabs />
          </FadeIn>
        </section>

        <section aria-labelledby="work-heading">
          <FadeIn>
            <SectionHeader
              index="03"
              label="Selected work"
              id="work-heading"
              title="Things I've built"
              action={
                <Link href="/projects" className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-purple-700 dark:hover:text-purple-300">
                  All projects <ArrowRight size={13} aria-hidden="true" />
                </Link>
              }
            />
            <FeaturedProjects />
          </FadeIn>
        </section>

        <section aria-labelledby="testimonials-heading">
          <FadeIn>
            <SectionHeader index="04" label="References" id="testimonials-heading" title="What people I've worked with say" />
            <div className="w-full relative overflow-hidden rounded-2xl">
              <InfiniteMovingCards items={testimonialsData} speed="slow" />
            </div>
          </FadeIn>
        </section>

        <section aria-labelledby="stack-heading">
          <FadeIn>
            <SectionHeader index="05" label="Stack" id="stack-heading" title="Tools I reach for most" />
            <TechStack />
          </FadeIn>
        </section>

        <section aria-labelledby="activity-heading">
          <FadeIn>
            <SectionHeader index="06" label="Activity" id="activity-heading" title="Recent commits on GitHub" />
            <div className="h-[220px]">
              <GitHubCommitsWidget username="vatsal30" />
            </div>
          </FadeIn>
        </section>

        {/* Closing call to action: the page used to end on a commit feed */}
        <section aria-labelledby="contact-heading" className="relative overflow-hidden rounded-[2rem] border border-zinc-200 dark:border-zinc-800 px-6 py-14 md:px-14 md:py-20">
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
          <FadeIn>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-purple-700 dark:text-purple-300">07 · Next</p>
            <h2 id="contact-heading" className="mt-4 max-w-2xl text-3xl md:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Building something with backend, data or AI? Let&apos;s talk.
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="https://www.linkedin.com/in/vatsal30/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] dark:bg-zinc-100 dark:text-zinc-950">
                <Linkedin size={16} aria-hidden="true" /> Message on LinkedIn
              </a>
              <a href="mailto:vatsalds30@gmail.com" className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200">
                <Mail size={16} aria-hidden="true" /> Email
              </a>
              <a href="/resume.pdf" download="Vatsal_Vora_Resume.pdf" className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200">
                <Download size={16} aria-hidden="true" /> Resume
              </a>
            </div>
            <p className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
              Off the clock: a <Link href="/notes" className="underline decoration-purple-400 underline-offset-4 hover:text-zinc-900 dark:hover:text-zinc-100">map of my study notes</Link> and{" "}
              <Link href="/interests" className="underline decoration-purple-400 underline-offset-4 hover:text-zinc-900 dark:hover:text-zinc-100">what I&apos;m playing and watching</Link>.
            </p>
          </FadeIn>
        </section>

      </div>
    </LLMWrapper>
  );
}
