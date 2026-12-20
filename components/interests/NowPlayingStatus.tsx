"use client";

import { useEffect, useState } from "react";

/** "Online, listening to …" when Spotify says something is playing, otherwise "Away from keyboard". */
export function NowPlayingStatus() {
  const [track, setTrack] = useState<{ title: string; artist?: string; songUrl?: string } | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/spotify/now-playing")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d?.isPlaying && d.title) setTrack({ title: d.title, artist: d.artist, songUrl: d.songUrl });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!track) {
    return (
      <p className="flex items-center gap-2 text-sm text-zinc-500">
        <span className="h-2 w-2 rounded-full bg-zinc-400" aria-hidden="true" /> Away from keyboard
      </p>
    );
  }
  return (
    <p className="flex min-w-0 items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
      </span>
      <span className="truncate">
        Online, listening to{" "}
        <a href={track.songUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">
          {track.title}
        </a>
        {track.artist && <span className="text-zinc-500"> by {track.artist}</span>}
      </span>
    </p>
  );
}
