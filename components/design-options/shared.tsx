import Link from "next/link";
import { ArrowLeft, Download, Linkedin, Mail } from "lucide-react";
import { highlights } from "@/content/highlights";

/** Facts every option shows. All of them already appear on the live site. */
export const PROFILE = {
  name: "Vatsal Vora",
  role: "Senior Software Engineer",
  focus: "Backend, distributed systems & applied AI",
  location: "Pune, India",
  linkedin: "https://www.linkedin.com/in/vatsal30/",
  github: "https://github.com/vatsal30",
  email: "mailto:vatsalds30@gmail.com",
};

export { highlights };

export const OPTIONS = [
  { slug: "terminal", label: "A · Terminal", blurb: "An engineer's console: a typed whoami, a commit-log career, monospace accents." },
  { slug: "bento", label: "B · Bento", blurb: "A grid of tiles: portrait, role, live time, numbers and links at a glance." },
  { slug: "systems", label: "C · Systems", blurb: "Your centered avatar hero over a quiet animated system diagram." },
] as const;

/** Banner at the top of each option page, with links between the options. */
export function OptionBar({ current }: { current: (typeof OPTIONS)[number]["slug"] }) {
  return (
    <div className="relative z-40 border-b border-zinc-200 dark:border-zinc-800 bg-white/85 dark:bg-zinc-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 py-4 pl-4 pr-20 text-xs font-mono">
        <Link href="/design-options" className="flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
          <ArrowLeft size={12} aria-hidden="true" /> Design options
        </Link>
        <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">|</span>
        {OPTIONS.map((o) => (
          <Link
            key={o.slug}
            href={`/design-options/${o.slug}`}
            aria-current={o.slug === current ? "page" : undefined}
            className={o.slug === current ? "text-purple-700 dark:text-purple-300" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"}
          >
            {o.label}
          </Link>
        ))}
        <span className="ml-auto text-zinc-400">Preview only, not live</span>
      </div>
    </div>
  );
}

export function Ctas({ className = "" }: { className?: string }) {
  const ghost =
    "flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100";
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <a
        href={PROFILE.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 transition-colors hover:bg-zinc-700 dark:hover:bg-zinc-200"
      >
        <Linkedin size={14} aria-hidden="true" /> Available for hire
        <span className="sr-only"> (LinkedIn, opens in a new tab)</span>
      </a>
      <a href={PROFILE.email} className={ghost}>
        <Mail size={14} aria-hidden="true" /> Email
      </a>
      <a href="/resume.pdf" download="Vatsal_Vora_Resume.pdf" className={ghost}>
        <Download size={14} aria-hidden="true" /> Resume
      </a>
    </div>
  );
}
