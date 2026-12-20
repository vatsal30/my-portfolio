import Link from "next/link";
import { ArrowUpRight, Download, Github, Linkedin, Mail } from "lucide-react";
import { FaXTwitter } from "react-icons/fa6";
import { featuredProjects } from "@/content/projects";
import { careerStart } from "@/content/career";
import { LiveTimeIST } from "@/components/LiveTimeIST";
import { RecordSleeve } from "./RecordSleeve";
import { careerSpans, trackLength } from "./careerSpans";

const ROLE = "Senior Software Engineer";
const FOCUS = "Backend, distributed systems & applied AI";

type Track = { title: string; sub: string; len?: string; href?: string };

/**
 * Home hero as a record: the cover on the left, the back of the sleeve on the right
 * with career as Side A (lengths read years:months) and projects as Side B.
 * The sleeve keeps its own cobalt colours in light and dark mode.
 */
export function LinerNotesHero() {
  const since = careerStart().year;
  const sideA: Track[] = careerSpans().map((s) => ({ title: s.company, sub: s.role, len: trackLength(s.months) }));
  const sideB: Track[] = featuredProjects.slice(0, 4).map((p) => ({ title: p.title, sub: p.date, href: p.href ?? p.link }));

  return (
    <div className="overflow-x-clip bg-[#1638b8] text-[#f3f1ea] selection:bg-[#f3f1ea] selection:text-[#1638b8]">
      <section
        aria-labelledby="hero-name"
        className="container mx-auto grid max-w-6xl gap-12 px-4 pt-28 pb-20 md:pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-16"
      >
        <RecordSleeve since={since} />

        <div className="lg:pt-6">
          <p className="text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-balance">
            {ROLE}. {FOCUS}.
          </p>
          <p className="mt-3 text-[#f3f1ea]/80 leading-relaxed">
            I build products that don&apos;t just look good, but actually work when it matters. I&apos;m the one you call for the
            &quot;impossible&quot; bugs.
          </p>

          <Tracklist side="A" label="Career" tracks={sideA} />
          <Tracklist side="B" label="Projects" tracks={sideB} />

          <p className="mt-6 text-xs text-[#f3f1ea]/65">
            Side A lengths are years:months. Recorded in Pune, India, since {since}. Local time <LiveTimeIST />.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="https://www.linkedin.com/in/vatsal30/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#f3f1ea] px-5 py-3 text-sm font-semibold text-[#1638b8] transition-colors hover:bg-white focus-visible:outline-[#f3f1ea]"
            >
              Available for hire <ArrowUpRight size={15} aria-hidden="true" />
              <span className="sr-only"> (LinkedIn, opens in a new tab)</span>
            </a>
            <a
              href="mailto:vatsalds30@gmail.com"
              className="inline-flex items-center gap-2 border border-[#f3f1ea]/40 px-5 py-3 text-sm font-semibold transition-colors hover:border-[#f3f1ea] focus-visible:outline-[#f3f1ea]"
            >
              <Mail size={15} aria-hidden="true" /> Email
            </a>
            <a
              href="/resume.pdf"
              download="Vatsal_Vora_Resume.pdf"
              className="inline-flex items-center gap-2 border border-[#f3f1ea]/40 px-5 py-3 text-sm font-semibold transition-colors hover:border-[#f3f1ea] focus-visible:outline-[#f3f1ea]"
            >
              <Download size={15} aria-hidden="true" /> Resume
            </a>
          </div>

          {/* The floating dock holds these on desktop. */}
          <div className="mt-8 flex items-center gap-6 text-[#f3f1ea]/80 md:hidden">
            <a href="https://github.com/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="hover:text-white"><Github size={20} aria-hidden="true" /></a>
            <a href="https://www.linkedin.com/in/vatsal30/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="hover:text-white"><Linkedin size={20} aria-hidden="true" /></a>
            <a href="https://x.com/vatsal30" target="_blank" rel="noopener noreferrer" aria-label="X profile" className="hover:text-white"><FaXTwitter size={20} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </div>
  );
}

function Tracklist({ side, label, tracks }: { side: string; label: string; tracks: Track[] }) {
  return (
    <div className="mt-8">
      <h2 className="flex items-baseline gap-3 border-b border-[#f3f1ea]/30 pb-2 text-xs font-semibold uppercase tracking-[0.2em]">
        <span>Side {side}</span>
        <span className="text-[#f3f1ea]/65">{label}</span>
      </h2>
      <ol>
        {tracks.map((t, i) => {
          const inner = (
            <>
              <span className="w-8 shrink-0 font-mono text-xs tabular-nums text-[#f3f1ea]/65">
                {side}
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{t.title}</span>
                <span className="block truncate text-xs text-[#f3f1ea]/70">{t.sub}</span>
              </span>
              {t.len && <span className="font-mono text-sm tabular-nums">{t.len}</span>}
            </>
          );
          const row = "flex items-center gap-3 py-3 px-1 -mx-1 transition-colors hover:bg-[#f3f1ea]/10 focus-visible:outline-[#f3f1ea]";
          return (
            <li key={t.title} className="border-b border-[#f3f1ea]/15">
              {t.href ? (
                t.href.startsWith("/") ? (
                  <Link href={t.href} className={row}>
                    {inner}
                  </Link>
                ) : (
                  <a href={t.href} target="_blank" rel="noopener noreferrer" className={row}>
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
