import Image from "next/image";
import { careerData } from "@/content/career";
import { OptionBar, Ctas, PROFILE, highlights } from "@/components/design-options/shared";

/** Option A: an engineer's console. Monospace accents, a typed whoami, career as a commit log. */
export default function TerminalOption() {
  const jobs = careerData.filter((c) => c.id !== "cspit");
  return (
    <>
      <OptionBar current="terminal" />
      <div className="mx-auto max-w-5xl px-4 pt-16 md:pt-24 pb-24">
        <section className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 shadow-sm overflow-hidden">
              <div className="flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="ml-3 font-mono text-[11px] text-zinc-500">vatsal@pune: ~</span>
              </div>
              <div className="p-5 md:p-6 font-mono text-sm leading-7">
                <p className="text-zinc-500">
                  <span className="text-purple-600 dark:text-purple-400">$</span> whoami
                </p>
                <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 font-sans leading-tight">
                  {PROFILE.name}
                  <span aria-hidden="true" className="ml-1 inline-block h-[0.9em] w-[0.08em] translate-y-[0.1em] bg-purple-500 motion-safe:animate-pulse" />
                </h1>
                <p className="mt-3 text-zinc-500">
                  <span className="text-purple-600 dark:text-purple-400">$</span> cat role.txt
                </p>
                <p className="text-zinc-800 dark:text-zinc-200">
                  {PROFILE.role} · {PROFILE.focus.toLowerCase()}
                </p>
                <p className="mt-3 text-zinc-500">
                  <span className="text-purple-600 dark:text-purple-400">$</span> uptime
                </p>
                <p className="text-zinc-800 dark:text-zinc-200">{highlights[0].value} building production systems · {PROFILE.location}</p>
              </div>
            </div>
            <Ctas className="mt-8" />
          </div>
          <div className="relative mx-auto w-56 md:w-72">
            <div className="absolute -inset-3 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700" aria-hidden="true" />
            <Image src="/images/avatar.jpg" alt={`Portrait of ${PROFILE.name}`} width={576} height={576} priority className="relative rounded-xl grayscale hover:grayscale-0 transition-[filter] duration-500" />
            <p className="absolute -bottom-7 left-0 font-mono text-[11px] text-zinc-500">fig. 1 · the debugger</p>
          </div>
        </section>

        <section className="mt-24" aria-labelledby="log-heading">
          <p id="log-heading" className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
            git log --oneline career
          </p>
          <ol className="mt-5 space-y-4 border-l border-zinc-200 dark:border-zinc-800 pl-6 font-mono text-sm">
            {jobs.map((job) => (
              <li key={job.id} className="relative">
                <span aria-hidden="true" className="absolute -left-[29px] top-1.5 h-2 w-2 rounded-full bg-purple-500" />
                <span className="text-zinc-400">{job.date}</span>{" "}
                <span className="text-zinc-900 dark:text-zinc-100">
                  {job.role} @ {job.company}
                </span>
                <p className="mt-1 font-sans text-zinc-600 dark:text-zinc-400">{job.description[1] ?? job.description[0]}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800 font-mono">
          {highlights.map((h) => (
            <div key={h.label} className="bg-white dark:bg-zinc-950 p-5">
              <p className="text-2xl text-zinc-900 dark:text-zinc-50 tabular-nums">{h.value}</p>
              <p className="mt-1 text-xs text-zinc-500">{h.label.toLowerCase()}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
