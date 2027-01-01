import React, { useEffect, useState } from 'react';
import { StudioThemeConfig } from '../types';

interface ExplodedUIStackProps {
  scrollP: number; // 0..1 continuous scroll progress
  pointer: { x: number; y: number }; // -1..1 mouse parallax
  theme: StudioThemeConfig;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const TOKEN_SWATCHES = [
  '#38bdf8', '#f472b6', '#34d399', '#c084fc',
  '#fb7185', '#fde047', '#22d3ee', '#a3e635',
];

/**
 * True 3D CSS/SVG multi-layered UI Stack with continuous 60fps launch-video motion:
 * - Autonomous oscillating laser scan beam (Stage 1 & 2)
 * - Live synced UX Score & Mobile Fit counters
 * - Gentle 3D floating breath + 4 corner Z-depth connector beams
 * - Sequential token highlights (L01), grid sweep (L02), synthetic showcase cursor (L03),
 *   typography cursor pulse (L04), and live pinging WCAG badges (L05).
 */
export const ExplodedUIStack: React.FC<ExplodedUIStackProps> = ({
  scrollP,
  pointer,
  theme,
}) => {
  const [animTime, setAnimTime] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setAnimTime((now - start) * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Stage weights
  const explodeT = smoothstep(0.18, 0.36, scrollP) * (1 - smoothstep(0.74, 0.88, scrollP));
  const graphShiftT = smoothstep(0.5, 0.66, scrollP) * (1 - smoothstep(0.78, 0.9, scrollP));
  const finalLockT = smoothstep(0.78, 0.92, scrollP);

  // Continuous 3D floating breath
  const floatRotX = Math.sin(animTime * 0.9) * 3.5;
  const floatRotY = Math.cos(animTime * 0.75) * 3.5;
  const floatY = Math.sin(animTime * 1.1) * 7;

  // 3D rotation angles (degrees)
  const rotX = lerp(4, 52, explodeT) + pointer.y * -5 + floatRotX;
  const rotZ = lerp(0, -34, explodeT) + pointer.x * 3.5;
  const rotY = lerp(pointer.x * 7, 8, explodeT) + floatRotY;

  // Z-separation between the 5 architectural layers
  const zSpread = lerp(0, 48, explodeT);

  // Scale & horizontal/vertical offsets across stages for zero overlap
  const heroOffsetT = 1 - smoothstep(0.08, 0.22, scrollP);
  const scale = lerp(1, 0.8, explodeT) * lerp(1, 0.86, graphShiftT);
  const shiftX = lerp(0, 8, explodeT * (1 - graphShiftT)) + lerp(0, -22, graphShiftT);
  const shiftY = lerp(0, 36, heroOffsetT) + floatY;

  // Autonomous continuous laser scan (Stage 1 & 2): oscillates 18% -> 84% on ~5.5s sine cycle
  const autoScanWave = (Math.sin(animTime * ((Math.PI * 2) / 5.5) - Math.PI / 2) + 1) * 0.5;
  const autoScanPct = lerp(18, 84, autoScanWave);
  const scanPct =
    finalLockT > 0.1
      ? lerp(autoScanPct, 100, finalLockT)
      : clamp01((autoScanPct + scrollP * 18) / 100) * 100;

  // Live synced telemetry counters driven by the scan beam sweep
  const scanRevealNorm = clamp01((scanPct - 18) / 66);
  const liveUxScore = Math.round(lerp(34, 96, finalLockT > 0.3 ? 1 : scanRevealNorm));
  const liveMobileFit = Math.round(lerp(48, 100, finalLockT > 0.3 ? 1 : scanRevealNorm));

  // Sequential active swatch index (~0.9s per swatch)
  const activeSwatchIdx = Math.floor(animTime / 0.9) % TOKEN_SWATCHES.length;
  const hudBobZ = Math.sin(animTime * 2.1) * 4;

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{
        perspective: '1600px',
        transform: `translate3d(${shiftX}%, ${shiftY}px, 0)`,
      }}
    >
      <div
        className="relative h-[330px] w-[500px] sm:h-[370px] sm:w-[580px]"
        style={{
          transformStyle: 'preserve-3d',
          transform: `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
          willChange: 'transform',
        }}
      >
        {/* 4 CORNER Z-DEPTH CONNECTOR BEAMS (Visible when exploded) */}
        {explodeT > 0.15 &&
          [
            'top-0 left-0',
            'top-0 right-0',
            'bottom-0 left-0',
            'bottom-0 right-0',
          ].map((pos, idx) => (
            <div
              key={idx}
              className={`pointer-events-none absolute ${pos} w-[2px]`}
              style={{
                height: `${zSpread * 4}px`,
                opacity: explodeT * 0.72,
                transformOrigin: 'top center',
                transform: `translateZ(${-zSpread * 2}px) rotateX(-90deg)`,
                background:
                  'linear-gradient(180deg, rgba(168,85,247,0.7), rgba(34,211,238,0.85), rgba(217,249,157,0.85), rgba(251,113,133,0.9))',
                boxShadow: '0 0 10px rgba(34,211,238,0.45)',
              }}
            />
          ))}

        {/* =============================================================
            LAYER 1 (BOTTOM): DESIGN TOKENS & 16-THEME ENGINE SUBSTRATE
            ============================================================= */}
        <div
          className="absolute inset-0 rounded-2xl border p-4 shadow-2xl"
          style={{
            transform: `translateZ(${-zSpread * 2}px)`,
            opacity: lerp(0.35, 1, explodeT),
            borderColor: 'rgba(255,255,255,0.14)',
            background: 'linear-gradient(145deg, rgba(14,14,18,0.96), rgba(24,24,30,0.92))',
            boxShadow: '0 30px 70px -20px rgba(0,0,0,0.85)',
          }}
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
            <span>L01 // DESIGN TOKEN SUBSTRATE</span>
            <span style={{ color: theme.orbColors[1] }}>16 PALETTES READY</span>
          </div>
          <div className="mt-4 grid grid-cols-8 gap-2">
            {TOKEN_SWATCHES.map((hex, i) => {
              const isHighlighted = i === activeSwatchIdx;
              return (
                <div
                  key={hex}
                  className="flex flex-col items-center gap-1 rounded-lg border bg-black/40 p-2 transition-all duration-300"
                  style={{
                    borderColor: isHighlighted ? hex : 'rgba(255,255,255,0.1)',
                    boxShadow: isHighlighted ? `0 0 14px ${hex}55` : 'none',
                    transform: isHighlighted ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <span
                    className="h-4 w-4 rounded-full transition-transform duration-300"
                    style={{
                      backgroundColor: hex,
                      boxShadow: `0 0 10px ${hex}88`,
                      transform: isHighlighted ? 'scale(1.18)' : 'scale(1)',
                    }}
                  />
                  <span className="font-mono text-[8px] text-zinc-400">{hex.slice(1, 5)}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-[9px] text-zinc-500">
            <div className="rounded border border-white/10 bg-black/30 px-2.5 py-1.5">--radius: 12px</div>
            <div className="rounded border border-white/10 bg-black/30 px-2.5 py-1.5">--ease-out: 0.23,1</div>
            <div className="rounded border border-white/10 bg-black/30 px-2.5 py-1.5">--wcag: AAA 7:1</div>
          </div>
        </div>

        {/* =============================================================
            LAYER 2: 12-COLUMN RESPONSIVE ARCHITECTURE BLUEPRINT
            ============================================================= */}
        <div
          className="absolute inset-0 overflow-hidden rounded-2xl border p-4"
          style={{
            transform: `translateZ(${-zSpread}px)`,
            opacity: lerp(0.15, 0.96, explodeT),
            borderColor: 'rgba(34, 211, 238, 0.35)',
            background: 'rgba(8, 20, 28, 0.78)',
            backdropFilter: 'blur(8px)',
          }}
        >
          {/* Sweeping cyan highlight beam across the 12 columns */}
          <div
            className="animate-grid-beam pointer-events-none absolute inset-y-0 left-0 w-24"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.28), transparent)',
            }}
          />
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-cyan-300">
            <span>L02 // 12-COL RESPONSIVE GRID</span>
            <span>390px · 768px · 1440px</span>
          </div>
          <div className="grid h-[84%] grid-cols-12 gap-1.5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="flex items-end justify-center rounded-sm border border-cyan-400/20 bg-cyan-400/8 pb-1 font-mono text-[8px] text-cyan-300/60"
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        {/* =============================================================
            LAYER 3 (CORE): LIVE BEFORE -> AFTER RENDERED UI SURFACE
            ============================================================= */}
        <div
          className="absolute inset-0 overflow-hidden rounded-2xl border shadow-2xl"
          style={{
            transform: 'translateZ(0px)',
            borderColor: 'rgba(255,255,255,0.2)',
            background: '#0d0f17',
            boxShadow: '0 25px 60px -15px rgba(0,0,0,0.8)',
          }}
        >
          {/* Crisp Browser Chrome */}
          <div className="flex h-8 items-center justify-between border-b border-white/10 bg-[#151822] px-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <div className="rounded bg-black/40 px-3 py-0.5 font-mono text-[10px] text-zinc-400">
              app.redesign-studio.dev // live-surface
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold text-lime-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" />
              {finalLockT > 0.4 ? 'REDESIGNED' : 'LIVE SCAN'}
            </span>
          </div>

          {/* Split Surface: Left = Broken 2008 UI, Right = Crisp Modern Redesign */}
          <div className="relative h-[calc(100%-2rem)] w-full overflow-hidden">
            {/* MODERN REDESIGNED LAYER (Full Underneath) */}
            <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#0b1020] via-[#11182c] to-[#0a0f1d] p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-5 w-5 rounded-md bg-gradient-to-br from-lime-300 to-cyan-400" />
                  <span className="font-display text-xs font-bold tracking-tight">CloudScale UI</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-400">
                  <span>Docs</span>
                  <span>Pricing</span>
                  <span className="rounded-md bg-lime-300 px-2 py-0.5 font-semibold text-zinc-950">
                    Deploy
                  </span>
                </div>
              </div>

              <div className="my-auto grid grid-cols-12 items-center gap-4">
                <div className="col-span-7">
                  <span className="inline-block rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] text-emerald-300">
                    WCAG AAA · 11.4:1 CONTRAST
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold leading-tight text-white">
                    Ship interfaces with zero layout debt.
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-300">
                    Balanced 8px rhythm, crisp type scale, and fluid responsive cards.
                  </p>
                  <div className="relative mt-3 flex gap-2">
                    <span className="relative rounded-lg bg-lime-300 px-3 py-1.5 text-[10px] font-bold text-zinc-950">
                      Get Started
                      {finalLockT > 0.4 && (
                        <span className="animate-demo-ripple pointer-events-none absolute inset-0 rounded-lg border-2 border-lime-200" />
                      )}
                    </span>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] text-zinc-200">
                      Inspect HTML
                    </span>
                  </div>
                </div>
                <div className="col-span-5 space-y-2">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <div className="flex justify-between font-mono text-[9px] text-zinc-400">
                      <span>UX Score</span>
                      <span className="text-lime-300">{liveUxScore}/100</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-lime-300 to-cyan-400"
                        style={{ width: `${liveUxScore}%` }}
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <div className="flex justify-between font-mono text-[9px] text-zinc-400">
                      <span>Mobile Fit</span>
                      <span className="text-cyan-300">{liveMobileFit}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{ width: `${liveMobileFit}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[9px] text-zinc-500">
                <span>Bootstrap 5.3 + Semantic HTML5</span>
                <span className="text-emerald-400">0 Critical Flaws</span>
              </div>
            </div>

            {/* Synthetic Showcase Cursor in Stage 4 */}
            {finalLockT > 0.4 && (
              <div className="animate-demo-cursor pointer-events-none absolute top-0 left-0 z-20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 3L19 12L12 14L9 21L5 3Z"
                    fill="#d9f99d"
                    stroke="#09090b"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}

            {/* BROKEN ORIGINAL LAYER (Clipped by live scan beam!) */}
            <div
              className="absolute inset-0 bg-[#f6f6f6] p-5 text-[#c8c8c8]"
              style={{
                clipPath: `inset(0 ${scanPct}% 0 0)`,
              }}
            >
              <div className="mb-2 border-2 border-dashed border-rose-500 bg-yellow-200 px-2 py-1 font-mono text-[10px] font-bold text-red-700">
                *** SIGN UP NOW 2008 — FIXED WIDTH 1400PX ***
              </div>
              <div className="text-base font-light text-[#d4d4d4] underline">
                Subtle Cloud Registration Form
              </div>
              <p className="mt-1 text-[10px] text-[#cccccc]">
                Low contrast 1.6:1 text on white background with broken float columns and missing viewport meta.
              </p>
              <div className="mt-3 flex gap-2">
                <span className="border-2 border-orange-500 bg-lime-300 px-2 py-0.5 text-[9px] font-bold text-red-600">
                  SUBMIT!!
                </span>
                <span className="border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-[9px] text-zinc-300">
                  Cancel
                </span>
              </div>
            </div>

            {/* Glowing Vertical Scan Laser */}
            {scanPct < 99.5 && (
              <div
                className="animate-laser-glow pointer-events-none absolute inset-y-0 w-[2px]"
                style={{
                  left: `${100 - scanPct}%`,
                  background: '#d9f99d',
                  boxShadow: '0 0 18px #d9f99d, 0 0 36px #22d3ee',
                }}
              />
            )}
          </div>
        </div>

        {/* =============================================================
            LAYER 4: TYPOGRAPHY & HIERARCHY OPTICAL WIREFRAME
            ============================================================= */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl border p-4"
          style={{
            transform: `translateZ(${zSpread}px)`,
            opacity: lerp(0, 0.92, explodeT),
            borderColor: 'rgba(217, 249, 157, 0.42)',
            background: 'rgba(20, 26, 12, 0.24)',
          }}
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-lime-300">
            <span>L04 // TYPOGRAPHY &amp; HIERARCHY</span>
            <span>SCALE 1.25× · 8PX BASELINE</span>
          </div>
          <div className="mt-7 grid grid-cols-12 gap-3">
            <div className="col-span-7 space-y-2">
              <div className="flex items-center justify-between rounded border border-dashed border-lime-300/60 px-2 py-1 font-mono text-[9px] text-lime-200">
                <span>H1 · 32px / 1.08 · Weight 700</span>
                <span className="h-2.5 w-1 animate-pulse bg-lime-300" />
              </div>
              <div className="rounded border border-dashed border-lime-300/35 px-2 py-2 font-mono text-[9px] text-lime-200/75">
                Body · 15px / 1.6 · Max 62ch
              </div>
            </div>
            <div className="col-span-5 rounded border border-dashed border-amber-300/50 p-2 font-mono text-[9px] text-amber-200">
              <div className="flex items-center justify-between">
                <span>CTA Tap Target</span>
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-300" />
              </div>
              44×44px PASS
            </div>
          </div>
        </div>

        {/* =============================================================
            LAYER 5 (TOP): WCAG CONTRAST & AI CRITIQUE HUD OVERLAY
            ============================================================= */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl border p-4"
          style={{
            transform: `translateZ(${zSpread * 2 + hudBobZ}px)`,
            opacity: lerp(0, 1, explodeT),
            borderColor: 'rgba(251, 113, 133, 0.5)',
            background: 'rgba(30, 10, 16, 0.2)',
          }}
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-rose-300">
            <span>L05 // AI CRITIQUE &amp; WCAG TELEMETRY</span>
            <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-200">
              4 CRITICAL → FIXED
            </span>
          </div>

          <div className="mt-8 flex flex-wrap justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-lg border border-rose-400/50 bg-[#160b0f]/90 px-2.5 py-1.5 font-mono text-[9px] text-rose-200 shadow-lg">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-400" />
              </span>
              Line 14: Contrast 1.6:1 → 11.4:1
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-[#091712]/90 px-2.5 py-1.5 font-mono text-[9px] text-emerald-200 shadow-lg">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Flex/Grid Overflow → Fixed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
