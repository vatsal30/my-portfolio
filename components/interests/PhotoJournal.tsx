import Image from "next/image";
import type { Photo } from "@/lib/interestsShared";

/** My own photos, in a quiet masonry grid with a caption under each. */
export function PhotoJournal({ photos }: { photos: Photo[] }) {
  return (
    <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
      {photos.map((p) => (
        <li key={p.src} className="break-inside-avoid">
          <figure>
            {p.src.startsWith("data:") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.src} alt={p.alt} className="w-full rounded-xl" />
            ) : (
              <Image src={p.src} alt={p.alt} width={1200} height={800} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full rounded-xl" />
            )}
            {(p.caption || p.date) && (
              <figcaption className="mt-2 flex justify-between gap-4 text-xs text-zinc-500">
                <span>{p.caption}</span>
                {p.date && <span className="shrink-0 font-mono">{p.date}</span>}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}
