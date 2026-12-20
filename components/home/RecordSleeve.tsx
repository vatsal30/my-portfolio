"use client";

import { useRef } from "react";
import Image from "next/image";

/**
 * The cover as a physical object: it tilts toward the pointer in 3D, and a vinyl
 * record slides out from behind it and turns slowly. Pure CSS transforms, no 3D library.
 * With reduced motion the record stays tucked in and the cover stays flat.
 */
export function RecordSleeve({ since }: { since: number }) {
  const sleeve = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = sleeve.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  }

  function onLeave() {
    const el = sleeve.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <div className="group relative w-full max-w-[34rem] [perspective:1200px]" onPointerMove={onMove} onPointerLeave={onLeave}>
      {/* Vinyl: sits behind the sleeve and slides out to the right on wider screens. */}
      <div
        aria-hidden="true"
        className="absolute inset-y-[4%] right-[4%] hidden aspect-square sm:block transition-transform duration-700 ease-out motion-safe:translate-x-[12%] motion-safe:group-hover:translate-x-[20%]"
      >
        <div
          className="h-full w-full rounded-full shadow-[0_18px_50px_-18px_rgb(0_0_0/0.7)] motion-safe:animate-[spin_14s_linear_infinite]"
          style={{
            background:
              "radial-gradient(circle, #f3f1ea 0 7%, #1638b8 7.5% 17%, #0b0b0f 17.5% 18.5%, transparent 19%), repeating-radial-gradient(circle, #111114 0 2px, #1a1a1f 2px 3px), #111114",
          }}
        >
          <div className="h-full w-full rounded-full bg-[conic-gradient(from_200deg,transparent_0deg,rgb(255_255_255/0.08)_40deg,transparent_80deg,transparent_180deg,rgb(255_255_255/0.06)_220deg,transparent_260deg)]" />
        </div>
      </div>

      {/* Sleeve */}
      <div
        ref={sleeve}
        className="relative aspect-square w-full overflow-hidden bg-[#0f2a8f] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] transition-transform duration-300 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
      >
        <Image
          src="/images/avatar.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 34rem, 100vw"
          className="object-cover grayscale contrast-125 mix-blend-luminosity opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f2a8f] via-transparent to-transparent" aria-hidden="true" />
        {/* Light catching the glossy sleeve as it tilts. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgb(255 255 255 / 0.18), transparent 45%)" }}
        />
        <p className="absolute left-5 top-5 font-mono text-xs uppercase tracking-[0.2em] text-[#f3f1ea]/80">VV-{since}</p>
        <h1
          id="hero-name"
          className="absolute bottom-5 left-5 right-5 text-[clamp(3rem,9vw,6rem)] font-bold leading-[0.85] tracking-[-0.045em] text-[#f3f1ea]"
        >
          Vatsal
          <br />
          Vora
        </h1>
      </div>
    </div>
  );
}
