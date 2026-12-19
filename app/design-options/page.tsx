import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OPTIONS } from "@/components/design-options/shared";

export default function DesignOptionsIndex() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Preview only</p>
      <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight">Home page directions</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
        Three different directions for the top of the home page. Each uses the same facts as the live site. Pick one and it
        gets applied to the real home page; nothing here is live yet.
      </p>
      <ul className="mt-10 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {OPTIONS.map((o) => (
          <li key={o.slug}>
            <Link href={`/design-options/${o.slug}`} className="group flex items-center gap-4 py-5">
              <div className="flex-1">
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{o.label}</p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{o.blurb}</p>
              </div>
              <ArrowRight size={16} aria-hidden="true" className="text-zinc-400 transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
