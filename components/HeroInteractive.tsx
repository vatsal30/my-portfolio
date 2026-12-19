"use client";

import { useState } from "react";
import Image from "next/image";

/** Small seeded PRNG so the star field is identical on the server and the client (no hydration mismatch). */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = seeded(30);
const STARS = Array.from({ length: 40 }, () => ({
  x: rand() * 100,
  y: rand() * 100,
  size: rand() * 2 + 1,
  duration: rand() * 3 + 2,
  delay: rand() * 2,
}));

export function HeroInteractive() {
  const [auraActive, setAuraActive] = useState(false);
  const stars = STARS;

  return (
    <>
      {/* Dark Mode Page Border Highlight */}
      {auraActive && (
        <div className="fixed inset-0 pointer-events-none z-[100] hidden dark:block border-0 md:border-[1px] border-transparent"
          style={{ animation: 'page-border-glow 6s ease-in-out infinite' }}
        />
      )}
      
      {/* Dark Mode Stars Background */}
      {auraActive && (
        <div className="fixed inset-0 pointer-events-none z-0 hidden dark:block overflow-hidden">
          {stars.map((star, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
              style={{
                width: star.size + 'px',
                height: star.size + 'px',
                top: star.y + '%',
                left: star.x + '%',
                animation: `star-twinkle ${star.duration}s infinite ${star.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <div
        className="relative mb-8 cursor-pointer select-none"
        onClick={() => setAuraActive(!auraActive)}
        style={{ width: '160px', height: '160px' }}
      >
        {/* Aura layers */}
        {auraActive && (<>
          <div style={{
            position: 'absolute', inset: '0', borderRadius: '50%',
            border: '2px solid rgba(168,85,247,0.8)',
            animation: 'zen-wave 3s cubic-bezier(0.0, 0, 0.2, 1) infinite',
            zIndex: 1,
          }} />
          <div style={{
            position: 'absolute', inset: '0', borderRadius: '50%',
            border: '2px solid rgba(168,85,247,0.8)',
            animation: 'zen-wave 3s cubic-bezier(0.0, 0, 0.2, 1) infinite 1s',
            zIndex: 1,
          }} />
          <div style={{
            position: 'absolute', inset: '0', borderRadius: '50%',
            border: '2px solid rgba(168,85,247,0.8)',
            animation: 'zen-wave 3s cubic-bezier(0.0, 0, 0.2, 1) infinite 2s',
            zIndex: 1,
          }} />
          <div style={{
            position: 'absolute', inset: '-10px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(168,85,247,0.2) 0%, transparent 60%)',
            filter: 'blur(10px)',
            zIndex: 1,
            animation: 'ss-portrait-glow 2s ease-in-out infinite'
          }} />
        </>)}

        {!auraActive && (
          <div className="absolute inset-[-12px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background: 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)',
              filter: 'blur(12px)',
            }}
          />
        )}

        <div
          className="relative w-full h-full rounded-full overflow-hidden border-4 transition-all duration-500"
          style={auraActive ? {
            borderColor: 'rgba(168,85,247,0.7)',
            animation: 'ss-portrait-glow 2s ease-in-out infinite',
            zIndex: 10,
          } : {
            borderColor: 'rgba(161,161,170,0.3)',
          }}
        >
          <Image
            src="/images/avatar.jpg"
            alt="Vatsal Vora Profile"
            width={160}
            height={160}
            priority
            fetchPriority="high"
            className={`object-cover w-full h-full transition-all duration-700 ${auraActive ? 'brightness-110 saturate-150' : 'grayscale hover:grayscale-0'}`}
          />
        </div>
      </div>
    </>
  );
}
