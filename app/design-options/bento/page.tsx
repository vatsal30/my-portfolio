import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, MapPin } from "lucide-react";
import { LiveTimeIST } from "@/components/LiveTimeIST";
import { featuredProjects } from "@/content/projects";
import { OptionBar, Ctas, PROFILE, highlights } from "@/components/design-options/shared";

const tile = "rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/50 p-5 md:p-6";

/** Option B: everything at a glance in a grid of tiles. */
export default function BentoOption() {
  const project = featuredProjects[0];
  return (
    <>
      <OptionBar current="bento" />
      <div className="mx-auto max-w-5xl px-4 pt-12 md:pt-20 pb-24">
        <section className="grid auto-rows-[minmax(0,auto)] grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <div className={`${tile} col-span-2 md:row-span-2 flex flex-col justify-between gap-8`}>
            <div className="flex items-center gap-4">
              <Image src="/images/avatar.jpg" alt={`Portrait of ${PROFILE.name}`} width={160} height={160} priority className="h-16 w-16 md:h-20 md:w-20 rounded-2xl object-cover" />
              <div>
                <p className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-zinc-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" /> Open to roles
                </p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                  <MapPin size={12} aria-hidden="true" /> {PROFILE.location}
                </p>
              </div>
            </div>
            <div>
              <h1 className="text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">{PROFILE.name}</h1>
              <p className="mt-3 text-lg text-zinc-700 dark:text-zinc-300">
                {PROFILE.role}. <span className="text-purple-700 dark:text-purple-300">{PROFILE.focus}.</span>
              </p>
            </div>
            <Ctas />
          </div>

          {highlights.slice(0, 2).map((h) => (
            <div key={h.label} className={tile}>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">{h.value}</p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{h.label}</p>
            </div>
          ))}

          <div className={`${tile} flex flex-col justify-between`}>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">Pune time</p>
            <div className="mt-4 font-mono text-lg text-zinc-900 dark:text-zinc-100">
              <LiveTimeIST />
            </div>
          </div>

          <div className={`${tile} flex flex-col justify-between`}>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">Elsewhere</p>
            <div className="mt-4 flex gap-3 text-zinc-600 dark:text-zinc-400">
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="hover:text-zinc-900 dark:hover:text-zinc-100"><Github size={22} aria-hidden="true" /></a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="hover:text-zinc-900 dark:hover:text-zinc-100"><Linkedin size={22} aria-hidden="true" /></a>
            </div>
          </div>

          {project?.href && (
            <Link href={project.href} className={`${tile} group col-span-2 flex flex-col justify-between transition-colors hover:border-purple-300 dark:hover:border-purple-500/40`}>
              <p className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-zinc-500">
                Latest build <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </p>
              <div className="mt-6">
                <p className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{project.title}</p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">{project.description}</p>
              </div>
            </Link>
          )}

          {highlights.slice(2).map((h) => (
            <div key={h.label} className={tile}>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">{h.value}</p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{h.label}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
