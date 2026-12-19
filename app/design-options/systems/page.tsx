import Image from "next/image";
import { OptionBar, Ctas, PROFILE, highlights } from "@/components/design-options/shared";

// Nodes of the background diagram: things already listed in the site's stack.
const NODES = [
  { x: 120, y: 110, label: "Kafka" },
  { x: 880, y: 120, label: "FastAPI" },
  { x: 90, y: 430, label: "PostgreSQL" },
  { x: 910, y: 420, label: "Kubernetes" },
  { x: 500, y: 560, label: "LLM" },
];
const HUB = { x: 500, y: 300 };

/** Option C: the centered avatar-first hero, over a quiet animated system diagram. */
export default function SystemsOption() {
  return (
    <>
      <OptionBar current="systems" />
      <div className="relative overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 640"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full text-zinc-300 dark:text-zinc-800 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_45%,black_40%,transparent_85%)]"
        >
          {NODES.map((n) => (
            <g key={n.label}>
              <line x1={HUB.x} y1={HUB.y} x2={n.x} y2={n.y} stroke="currentColor" strokeWidth="1" />
              <line
                x1={HUB.x}
                y1={HUB.y}
                x2={n.x}
                y2={n.y}
                stroke="#a855f7"
                strokeWidth="1.5"
                strokeDasharray="6 22"
                className="motion-safe:animate-[dash_3s_linear_infinite]"
                opacity="0.7"
              />
              <rect x={n.x - 52} y={n.y - 16} width="104" height="32" rx="8" className="fill-white dark:fill-zinc-950" stroke="currentColor" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-zinc-500 font-mono" fontSize="12">
                {n.label}
              </text>
            </g>
          ))}
        </svg>
        <style>{`@keyframes dash { to { stroke-dashoffset: -28; } }`}</style>

        <section className="relative mx-auto flex max-w-3xl flex-col items-center px-4 pt-24 md:pt-32 pb-20 text-center">
          <div className="rounded-full p-1 ring-1 ring-zinc-200 dark:ring-zinc-800 bg-white dark:bg-zinc-950">
            <Image src="/images/avatar.jpg" alt={`Portrait of ${PROFILE.name}`} width={240} height={240} priority className="h-28 w-28 md:h-32 md:w-32 rounded-full object-cover" />
          </div>
          <h1 className="mt-8 text-4xl md:text-6xl font-bold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">{PROFILE.name}</h1>
          <p className="mt-4 text-base md:text-lg text-zinc-700 dark:text-zinc-300 text-balance">
            {PROFILE.role} <span aria-hidden="true" className="text-zinc-400">·</span>{" "}
            <span className="text-purple-700 dark:text-purple-300">{PROFILE.focus}</span>
          </p>
          <p className="mt-3 font-mono text-xs uppercase tracking-widest text-zinc-500">{PROFILE.location}</p>
          <p className="mt-8 max-w-xl text-zinc-600 dark:text-zinc-400 leading-relaxed text-pretty">
            I build products that keep working when it matters, and I&apos;m the one you call for the &quot;impossible&quot; bugs.
          </p>
          <Ctas className="mt-10 justify-center" />
        </section>

        <section className="relative mx-auto max-w-5xl px-4 pb-24">
          <ul className="grid grid-cols-2 md:grid-cols-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm md:divide-x divide-zinc-200 dark:divide-zinc-800">
            {highlights.map((h) => (
              <li key={h.label} className="p-5 text-center">
                <p className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">{h.value}</p>
                <p className="mt-1 text-xs text-zinc-500">{h.label}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
