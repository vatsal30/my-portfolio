import type { Metadata } from "next";
import Link from "next/link";

// Design lab: unlisted previews of hero directions. Not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: "Design lab",
  robots: { index: false, follow: false },
};

const VARIANTS = [
  { href: "/lab/a", label: "A · Trace" },
  { href: "/lab/b", label: "B · Garden" },
  { href: "/lab/c", label: "C · Liner notes" },
];

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav
        aria-label="Design variants"
        className="fixed left-1/2 top-16 z-40 -translate-x-1/2 flex gap-1 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white/90 dark:bg-zinc-950/90 p-1 text-xs font-medium shadow-sm"
      >
        {VARIANTS.map((v) => (
          <Link key={v.href} href={v.href} className="whitespace-nowrap rounded-full px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            {v.label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );
}
