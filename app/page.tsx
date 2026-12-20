import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Download } from "lucide-react";

import LLMWrapper from "@/components/LLMWrapper";
import { LinerNotesHero } from "@/components/home/LinerNotesHero";
import { SectionHeader } from "@/components/ui/Liner";
import { FadeIn } from "@/components/ui/FadeIn";
import { SITE_URL } from "@/lib/seo";

const CareerTabs = dynamic(() => import('@/components/CareerTabs').then(mod => mod.CareerTabs));
const InfiniteMovingCards = dynamic(() => import('@/components/ui/InfiniteMovingCards').then(mod => mod.InfiniteMovingCards));
const TechStack = dynamic(() => import('@/components/TechStack').then(mod => mod.TechStack));
const FeaturedProjects = dynamic(() => import('@/components/FeaturedProjects'));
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
      <LinerNotesHero />
      <div className="container mx-auto px-4 max-w-5xl pt-20 pb-24 space-y-24 md:space-y-28 relative z-10">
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

        <section aria-labelledby="stack-heading">
          <FadeIn>
            <SectionHeader index="04" label="Stack" id="stack-heading" title="Tools I reach for most" />
            <TechStack />
          </FadeIn>
        </section>

        <section aria-labelledby="testimonials-heading">
          <FadeIn>
            <SectionHeader index="05" label="References" id="testimonials-heading" title="What people I've worked with say" />
            <div className="w-full relative overflow-hidden rounded-2xl">
              <InfiniteMovingCards items={testimonialsData} speed="slow" />
            </div>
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

      </div>
    </LLMWrapper>
  );
}
