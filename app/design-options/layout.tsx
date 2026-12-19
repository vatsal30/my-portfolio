import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design options",
  robots: { index: false, follow: false },
};

export default function DesignOptionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
