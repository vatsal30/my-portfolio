import type { NoteMeta } from "@/lib/github";

export const MAP_W = 1000;
export const MAP_H = 640;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export interface Hub {
  topic: string;
  count: number;
  x: number;
  y: number;
  r: number;
  /** Radius of the cluster of stars around the hub, used to place the label clear of it. */
  spread: number;
}

export interface Star {
  slug: string;
  title: string;
  topic: string;
  x: number;
  y: number;
}

/**
 * Deterministic "constellation" layout: one hub per topic on an ellipse (biggest topic
 * first), each note a star around its hub on a golden-angle spiral. No randomness, so the
 * server and the browser draw the same picture.
 */
export function layoutConstellation(notes: Pick<NoteMeta, "slug" | "title" | "category">[]): { hubs: Hub[]; stars: Star[] } {
  const byTopic = new Map<string, typeof notes>();
  for (const n of notes) byTopic.set(n.category, [...(byTopic.get(n.category) ?? []), n]);
  const topics = [...byTopic.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  if (topics.length === 0) return { hubs: [], stars: [] };

  const cx = MAP_W / 2;
  const cy = MAP_H / 2;
  const max = topics[0][1].length;
  const hubs: Hub[] = [];
  const stars: Star[] = [];

  topics.forEach(([topic, items], i) => {
    // The biggest topic sits in the middle; the rest ring around it.
    const ring = i === 0 && topics.length > 2 ? 0 : 1;
    const k = topics.length > 2 ? i - 1 : i;
    const n = topics.length > 2 ? topics.length - 1 : topics.length;
    const angle = (k / n) * Math.PI * 2 - Math.PI / 2;
    const x = ring === 0 ? cx : cx + Math.cos(angle) * MAP_W * 0.36;
    const y = ring === 0 ? cy : cy + Math.sin(angle) * MAP_H * 0.34;
    const spread = 14 + 52 * Math.sqrt(items.length / max);
    hubs.push({ topic, count: items.length, x, y, r: 5 + 7 * Math.sqrt(items.length / max), spread: spread + 10 });

    items
      .slice()
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .forEach((note, j) => {
        const t = j + 1;
        const rr = spread * Math.sqrt(t / items.length) + 10;
        stars.push({
          slug: note.slug,
          title: note.title,
          topic,
          x: clamp(x + Math.cos(t * GOLDEN) * rr * 1.25, 8, MAP_W - 8),
          y: clamp(y + Math.sin(t * GOLDEN) * rr, 8, MAP_H - 8),
        });
      });
  });

  return { hubs, stars };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
