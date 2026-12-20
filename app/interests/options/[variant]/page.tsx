import { notFound } from "next/navigation";
import { getInterests } from "@/lib/interests";
import { PageHeader } from "@/components/ui/Liner";
import { PosterWall } from "@/components/interests/PosterWall";
import { NowBoard } from "@/components/interests/NowBoard";
import { TerminalLs } from "@/components/interests/TerminalLs";

// TEMPORARY design-options page for review. Removed once a design is chosen.
export const metadata = { title: "Interests options", robots: { index: false, follow: false } };
export function generateStaticParams() {
  return [{ variant: "a" }, { variant: "b" }, { variant: "c" }];
}

export default async function InterestsOption({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const shelves = await getInterests();
  const View = { a: PosterWall, b: NowBoard, c: TerminalLs }[variant];
  if (!View) notFound();
  return (
    <div className="container mx-auto max-w-6xl px-4 pt-28 pb-32 space-y-12">
      <PageHeader eyebrow="Off the clock" title="Interests" intro="What I'm listening to, watching and playing right now, pulled live from Spotify, AniList, TMDB and my games list." />
      <View shelves={shelves} />
    </div>
  );
}
