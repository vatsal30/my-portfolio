import { ArrowUpRight, Download, Mail } from "lucide-react";
import { careerSpans, EXPERIENCE, HERO } from "@/components/lab/heroData";

// Short labels for the facts in content/career.ts. They are listed as logs on each span,
// not placed at points in time, because the source has no dates for them.
const EVENT_LABELS: Record<string, string[]> = {
  "crest-data": ["ML-assisted KPI thresholding engine", "Nightly search time cut by 90%", "Service Insights for 700+ enterprise customers", "Configuration Assistant, recognised at Splunk.conf24"],
  hcltech: ["Legacy logistics platform → React + FastAPI", "Real-time geospatial engine, 250+ concurrent drivers", "Job Creation workflows and Driver Audit reports"],
};

function duration(months: number) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y}y` : "", m ? `${m}m` : ""].filter(Boolean).join(" ") || "0m";
}

export default function TraceHero() {
  const spans = careerSpans();
  const t0 = Math.floor(spans[0].start);
  const t1 = Math.ceil(spans[spans.length - 1].end + 0.01);
  const pct = (t: number) => ((t - t0) / (t1 - t0)) * 100;
  const years = Array.from({ length: t1 - t0 + 1 }, (_, i) => t0 + i);
  const totalMonths = spans.reduce((a, s) => Math.max(a, Math.round((s.end - spans[0].start) * 12)), 0);

  return (
    <div className="container mx-auto max-w-5xl px-4 pt-32 pb-24">
      <section aria-labelledby="hero-name">
        <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          trace <span className="text-zinc-800 dark:text-zinc-200">vatsal-vora</span> · {HERO.place} · {EXPERIENCE.years} yrs in production
        </p>
        <h1 id="hero-name" className="mt-4 text-5xl md:text-7xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
          {HERO.name}
        </h1>
        <p className="mt-4 max-w-2xl text-xl md:text-2xl text-zinc-700 dark:text-zinc-300 text-balance">
          {HERO.role}. I work where requests fan out and things fail: <span className="text-[#2f55d4] dark:text-[#93acff]">{HERO.focus.toLowerCase()}</span>.
        </p>

        {/* The career as a trace waterfall */}
        <figure className="mt-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 overflow-hidden">
          <figcaption className="sr-only">Career shown as a trace: one span per job, with what was shipped listed under each.</figcaption>
          {/* Header row: column title + year axis */}
          <div className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
            <div className="px-4 py-2.5">span</div>
            <div className="relative px-2 py-2.5" aria-hidden="true">
              {years.map((y) => (
                <span key={y} className="absolute top-2.5 -translate-x-1/2 tabular-nums" style={{ left: `${pct(y)}%` }}>
                  {y === t0 || y === t1 ? "" : `’${String(y).slice(2)}`}
                </span>
              ))}
              &nbsp;
            </div>
          </div>

          {/* Root span */}
          <Row label={<><span className="text-zinc-950 dark:text-white font-medium">career</span><span className="block text-zinc-500 dark:text-zinc-400">since {EXPERIENCE.since}</span></>}>
            <Bar left={0} width={pct(spans[spans.length - 1].end)} tone="root" text={duration(totalMonths)} ongoing />
          </Row>

          {spans.map((s) => (
            <div key={s.id} className="border-t border-zinc-200 dark:border-zinc-800">
              <Row
                label={
                  <>
                    <span className="block pl-3 border-l border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white font-medium">{s.company}</span>
                    <span className="block pl-3 border-l border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400">{s.role}</span>
                  </>
                }
              >
                <Bar left={pct(s.start)} width={pct(s.end) - pct(s.start)} tone="child" text={duration(s.months)} ongoing={s.ongoing} />
              </Row>
              <ul className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] pb-3 text-sm">
                {(EVENT_LABELS[s.id] ?? []).map((e) => (
                  <li key={e} className="col-start-2 flex items-baseline gap-2 py-0.5 pr-4 text-zinc-700 dark:text-zinc-300" style={{ paddingLeft: `calc(min(${pct(s.start)}%, 35%) + 0.5rem)` }}>
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full bg-[#2f55d4] dark:bg-[#93acff]" />
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </figure>

        <div className="mt-10 flex flex-wrap gap-3">
          <a href={HERO.links.hire} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 dark:bg-white px-5 py-3 text-sm font-semibold text-white dark:text-zinc-950 hover:bg-[#2f55d4] dark:hover:bg-[#93acff] transition-colors">
            Available for hire <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (LinkedIn, opens in a new tab)</span>
          </a>
          <a href={HERO.links.email} className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:border-zinc-500 transition-colors">
            <Mail size={15} aria-hidden="true" /> Email me
          </a>
          <a href={HERO.links.resume} download="Vatsal_Vora_Resume.pdf" className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:border-zinc-500 transition-colors">
            <Download size={15} aria-hidden="true" /> Resume
          </a>
        </div>
      </section>
    </div>
  );
}

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] items-center">
      <div className="px-4 py-3 text-xs md:text-sm leading-snug">{label}</div>
      <div className="relative h-9 mr-4">{children}</div>
    </div>
  );
}

function Bar({ left, width, tone, text, ongoing }: { left: number; width: number; tone: "root" | "child"; text: string; ongoing?: boolean }) {
  return (
    <div
      className={
        tone === "root"
          ? "absolute top-1/2 h-6 -translate-y-1/2 rounded-md bg-zinc-900 dark:bg-zinc-200"
          : "absolute top-1/2 h-6 -translate-y-1/2 rounded-md bg-[#2f55d4] dark:bg-[#93acff]"
      }
      style={{ left: `${left}%`, width: `${Math.max(width, 2)}%` }}
    >
      <span className={`absolute inset-y-0 left-2 flex items-center font-mono text-[11px] tabular-nums ${tone === "root" ? "text-white dark:text-zinc-950" : "text-white dark:text-zinc-950"}`}>
        {text}
      </span>
      {ongoing && <span aria-hidden="true" className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-current animate-pulse text-emerald-500" />}
    </div>
  );
}
