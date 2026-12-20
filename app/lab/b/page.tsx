import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Mail } from "lucide-react";
import { getNotesList } from "@/lib/github";
import { EXPERIENCE, HERO } from "@/components/lab/heroData";

export const revalidate = 3600;

const W = 640;
const H = 520;
const CX = W / 2;
const CY = H / 2;

/** Topics from the published vault, laid out on a golden-angle spiral, biggest nearest the middle. */
function layout(topics: { name: string; count: number }[]) {
  const max = Math.max(...topics.map((t) => t.count), 1);
  const golden = Math.PI * (3 - Math.sqrt(5));
  return topics.map((t, i) => {
    const r = 9 + Math.sqrt(t.count / max) * 34;
    const dist = 118 + Math.sqrt(i) * 52;
    const a = i * golden - Math.PI / 2;
    // Keep every circle and its label inside the frame.
    const pad = r + 52;
    const x = Math.min(W - pad, Math.max(pad, CX + Math.cos(a) * dist * 1.25));
    const y = Math.min(H - r - 24, Math.max(r + 8, CY + Math.sin(a) * dist * 0.82));
    return { ...t, r, x, y };
  });
}

export default async function GardenHero() {
  const notes = await getNotesList();
  const counts = new Map<string, number>();
  for (const n of notes) counts.set(n.category, (counts.get(n.category) ?? 0) + 1);
  const topics = [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 12);
  const nodes = layout(topics);

  return (
    <div className="bg-[#eef3ec] dark:bg-[#0c130e] text-[#13241a] dark:text-[#dfeadf]">
      <section aria-labelledby="hero-name" className="container mx-auto max-w-6xl px-4 pt-32 pb-20 grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center">
        <div>
          <h1 id="hero-name" className="text-5xl md:text-6xl font-semibold tracking-[-0.035em]">{HERO.name}</h1>
          <p className="mt-4 text-xl text-[#2c4a36] dark:text-[#b9d4bf] text-balance">
            {HERO.role} in {HERO.place}. {EXPERIENCE.years} years of {HERO.focus.toLowerCase()}.
          </p>
          <p className="mt-6 text-base leading-relaxed text-[#3d5a46] dark:text-[#a3bfa9] max-w-md">
            I learn in public. Everything on the right is a real topic from my notes, sized by how much I&apos;ve written:
            <strong className="font-semibold text-[#13241a] dark:text-white"> {notes.length} notes</strong> so far.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={HERO.links.hire} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#1f5a35] dark:bg-[#9fe0b0] px-5 py-3 text-sm font-semibold text-white dark:text-[#0c130e] hover:bg-[#174628] dark:hover:bg-[#bdf0c9] transition-colors">
              Available for hire <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (LinkedIn, opens in a new tab)</span>
            </a>
            <a href={HERO.links.email} className="inline-flex items-center gap-2 rounded-full border border-[#1f5a35]/30 dark:border-[#9fe0b0]/30 px-5 py-3 text-sm font-semibold hover:border-[#1f5a35] dark:hover:border-[#9fe0b0] transition-colors">
              <Mail size={15} aria-hidden="true" /> Email
            </a>
            <a href={HERO.links.resume} download="Vatsal_Vora_Resume.pdf" className="inline-flex items-center gap-2 rounded-full border border-[#1f5a35]/30 dark:border-[#9fe0b0]/30 px-5 py-3 text-sm font-semibold hover:border-[#1f5a35] dark:hover:border-[#9fe0b0] transition-colors">
              <Download size={15} aria-hidden="true" /> Resume
            </a>
          </div>
          <Link href="/notes" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#1f5a35] dark:text-[#9fe0b0] hover:gap-3 transition-all">
            Walk the garden <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <figure className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-labelledby="garden-title">
            <title id="garden-title">{`Note topics by size: ${topics.map((t) => `${t.name} ${t.count}`).join(", ")}`}</title>
            {nodes.map((n) => (
              <line key={`l-${n.name}`} x1={CX} y1={CY} x2={n.x} y2={n.y} className="stroke-[#1f5a35]/25 dark:stroke-[#9fe0b0]/20" strokeWidth={1} />
            ))}
            <circle cx={CX} cy={CY} r={7} className="fill-[#13241a] dark:fill-white" />
            {nodes.map((n) => (
              <g key={n.name}>
                <circle cx={n.x} cy={n.y} r={n.r} className="fill-[#1f5a35]/15 stroke-[#1f5a35] dark:fill-[#9fe0b0]/15 dark:stroke-[#9fe0b0]" strokeWidth={1.25} />
                <text x={n.x} y={n.y + n.r + 16} textAnchor="middle" className="fill-[#13241a] dark:fill-[#dfeadf] text-[13px] font-medium">
                  {n.name}
                </text>
                <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-[#1f5a35] dark:fill-[#9fe0b0] text-[12px] font-semibold tabular-nums">
                  {n.count}
                </text>
              </g>
            ))}
          </svg>
        </figure>
      </section>
    </div>
  );
}
