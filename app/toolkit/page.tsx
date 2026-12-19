import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, IndianRupee } from "lucide-react";
import LLMWrapper from "@/components/LLMWrapper";
import { PomodoroTimer } from "@/components/PomodoroTimer";
import { AmbientNoiseGenerator } from "@/components/AmbientNoiseGenerator";

export const metadata: Metadata = {
    title: "Toolkit",
    description: "Browser-based tools: personal finance calculators for India, a Pomodoro timer and a zero-asset ambient noise generator built on the Web Audio API.",
    alternates: { canonical: "/toolkit" },
};

export default function ToolkitPage() {
    const llmMarkdown = `
# Developer Toolkit

### 💸 [Finance calculators (India, ₹)](/toolkit/finance)
SIP, goal SIP, SWP, FI number, 50/30/20 budget and corpus-by-age calculators. Pure, unit-tested TypeScript formulas, Indian number formatting and inflation-adjusted results. Runs fully client-side.

This is a collection of functional, browser-based utilities built to enhance engineering workflows and focus, demonstrating modern React state management and low-level browser APIs.

### ⏱️ Pomodoro Timer
A fully functional Focus/Break timer engineered with **React Hooks** (\`useState\`, \`useEffect\`) and animated via **Framer Motion**. It uses \`AnimatePresence\` for number ticking and layout animation for the mode switcher tabs.

### 🌊 Ambient Noise Generator (Zero Assets)
An algorithmic soundscape engine built purely with the native browser **Web Audio API**. 
Instead of loading large MP3 files, this component synthetically generates static waveforms and applies algorithmic biquad lowpass filters in real-time to mimic auditory frequencies:
- **Brown Noise**: Deep & Rumble (400Hz cutoff)
- **Pink Noise**: Balanced Rain-like distribution (1000Hz cutoff)
- **White Noise**: High-fidelity static (3000Hz cutoff)

Both components sit inside glassmorphic Tailwind CSS cards that instantly sync with the global Dark/Light mode theme.
  `;

    return (
        <LLMWrapper llmContent={llmMarkdown}>
            <div className="container mx-auto px-4 max-w-5xl pt-24 pb-16 space-y-12">
                <header className="space-y-4 max-w-3xl">
                    <h1 className="text-5xl md:text-7xl font-black tracking-[-0.04em] leading-[0.92] text-balance">Toolkit</h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400 text-pretty">
                        Small, useful tools and scripts I&apos;ve built to lock in and boost daily productivity.
                    </p>
                </header>

                <section aria-labelledby="finance-tools">
                    <Link
                        href="/toolkit/finance"
                        className="group relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-purple-50 via-white to-emerald-50 dark:from-purple-500/10 dark:via-zinc-900/40 dark:to-emerald-500/10 p-6 md:p-8 transition-all hover:border-purple-400/70 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 md:flex-row md:items-center md:justify-between"
                    >
                        <div className="flex items-start gap-4">
                            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-600 text-white">
                                <IndianRupee size={22} aria-hidden="true" />
                            </span>
                            <div className="space-y-1.5">
                                <p className="text-xs font-mono uppercase tracking-widest text-purple-700 dark:text-purple-300">New</p>
                                <h2 id="finance-tools" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Finance calculators</h2>
                                <p className="text-zinc-600 dark:text-zinc-400 max-w-xl">
                                    SIP, goal SIP, SWP, FI number, 50/30/20 budget and corpus by age. Rupees, lakh and crore, and today&apos;s money next to every big number.
                                </p>
                            </div>
                        </div>
                        <span className="inline-flex items-center gap-1 self-start rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-800 dark:text-zinc-200 group-hover:border-purple-500 group-hover:text-purple-700 dark:group-hover:text-purple-300 md:self-center">
                            Open calculators <ArrowUpRight size={16} aria-hidden="true" />
                        </span>
                    </Link>
                </section>

                <section aria-label="Focus tools">
                    <div className="grid md:grid-cols-2 gap-8 items-start">
                        <PomodoroTimer />
                        <AmbientNoiseGenerator />
                    </div>
                </section>
            </div>
        </LLMWrapper>
    );
}
