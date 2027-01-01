import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, CheckCircle2, Code2, ImagePlus, Layers, Pause, Play, Sparkles, Zap } from 'lucide-react';
import { StudioThemeConfig, StudioThemeId } from '../types';
import { UI_PRESETS } from '../data/presets';
import { ExplodedUIStack } from './ExplodedUIStack';
import { Hero3DLogo } from './Hero3DLogo';
import { LogoParticleIntro } from './LogoParticleIntro';
import { EvilScoreTrendChart, EvilUXRadarChart } from './EvilCharts';
import { MagneticButton, SpotlightCard, ThemeSwitcher } from './InteractivePrimitives';

interface LandingEditorialProps {
  theme: StudioThemeConfig;
  onSelectTheme: (id: StudioThemeId) => void;
  onEnterStudio: () => void;
  onLaunchPreset: (presetId: 'cluttered_form' | 'low_contrast' | 'broken_navbar') => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

const DEMO_SCORES = {
  contrast: 28,
  hierarchy: 41,
  spacing: 35,
  responsiveness: 22,
};

const PIPELINE_STAGES = [
  'DOM Parse',
  'WCAG Contrast',
  'Hierarchy',
  'Responsive Grid',
  'AI Redesign',
];

const LAYER_LEGEND = [
  { id: 'L05', name: 'WCAG & Critique HUD', color: '#fb7185' },
  { id: 'L04', name: 'Typography & Scale', color: '#d9f99d' },
  { id: 'L03', name: 'Live UI Surface', color: '#ffffff' },
  { id: 'L02', name: '12-Col Grid Blueprint', color: '#22d3ee' },
  { id: 'L01', name: '16-Theme Tokens', color: '#a855f7' },
];

export const LandingEditorial: React.FC<LandingEditorialProps> = ({
  theme,
  onSelectTheme,
  onEnterStudio,
  onLaunchPreset,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollP, setScrollP] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [activeDiffIdx, setActiveDiffIdx] = useState(0);
  const [introPhase, setIntroPhase] = useState<'particles' | 'logo-formed' | 'ui-ready'>('particles');

  const handleLogoFormed = useCallback(() => {
    setIntroPhase((cur) => (cur === 'particles' ? 'logo-formed' : cur));
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroPhase('ui-ready');
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const mountTime = performance.now();

    const onScroll = () => {
      // Allow manual scrolling after initial 150ms mount reset to skip intro
      if (performance.now() - mountTime > 150 && window.scrollY > 25) {
        setIntroPhase('ui-ready');
      }
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxDist = Math.max(1, el.offsetHeight - window.innerHeight);
      setScrollP(clamp01(-rect.top / maxDist));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // 1-Click Play Reel auto-scroll tour across all chapters, stopping cleanly at #how-it-works
  useEffect(() => {
    if (!isAutoPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const getStopY = () => {
      const howEl = document.getElementById('how-it-works');
      const currentPageMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return howEl ? Math.min(currentPageMax, Math.max(1, howEl.offsetTop - 56)) : currentPageMax;
    };

    const initialStopY = getStopY();
    if (window.scrollY >= initialStopY - 4) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    const stopAuto = () => setIsAutoPlaying(false);
    window.addEventListener('wheel', stopAuto, { passive: true });
    window.addEventListener('touchstart', stopAuto, { passive: true });
    window.addEventListener('keydown', stopAuto);

    const step = (now: number) => {
      const dt = (now - lastTime) * 0.001;
      lastTime = now;

      const el = trackRef.current;
      const stopY = getStopY();
      const trackDist = el ? Math.max(1, el.offsetHeight - window.innerHeight) : stopY;
      // Smoothly pace across the 760vh track (~22s) and stop right at #how-it-works
      const deltaPx = (trackDist / 22) * dt;
      const nextY = window.scrollY + deltaPx;

      if (nextY >= stopY) {
        window.scrollTo({ top: stopY, behavior: 'instant' as ScrollBehavior });
        setIsAutoPlaying(false);
        return;
      }

      window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopAuto);
      window.removeEventListener('touchstart', stopAuto);
      window.removeEventListener('keydown', stopAuto);
    };
  }, [isAutoPlaying]);

  // Sequential highlight pulse for Stage 3 CSS diff cards
  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveDiffIdx((prev) => (prev === 0 ? 1 : 0));
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  const jumpToFraction = (fraction: number) => {
    setIsAutoPlaying(false);
    const el = trackRef.current;
    if (!el) return;
    const maxDist = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: Math.round(maxDist * fraction), behavior: 'smooth' });
  };

  const jumpToHowItWorks = () => {
    setIsAutoPlaying(false);
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Intro handoff: 3D Logo glides left out of the way as ExplodedUIStack enters from right
  const introT = smoothstep(0.01, 0.14, scrollP);
  const stageScrollP = clamp01((scrollP - 0.12) / 0.88);

  // Smooth chapter opacities (driven by stageScrollP so chapters carry on seamlessly after handoff)
  const heroAlpha = 1 - smoothstep(0.14, 0.24, stageScrollP);
  const xrayAlpha = smoothstep(0.2, 0.3, stageScrollP) * (1 - smoothstep(0.48, 0.56, stageScrollP));
  const graphsAlpha = smoothstep(0.52, 0.62, stageScrollP) * (1 - smoothstep(0.76, 0.84, stageScrollP));

  // Scroll-scrubbed pipeline timeline (0 -> 2000ms)
  const timelineFrac = clamp01((stageScrollP - 0.2) / 0.34);
  const timelineMs = Math.round(timelineFrac * 2000);
  const activePassIdx = Math.min(PIPELINE_STAGES.length - 1, Math.floor(timelineFrac * PIPELINE_STAGES.length));

  const chapters = [
    { label: '01 Scan', frac: 0.16, active: stageScrollP < 0.24 },
    { label: '02 5-Layer X-Ray', frac: 0.45, active: stageScrollP >= 0.24 && stageScrollP < 0.54 },
    { label: '03 UX Analytics', frac: 0.72, active: stageScrollP >= 0.54 && stageScrollP < 0.8 },
    { label: '04 Redesign', frac: 0.97, active: stageScrollP >= 0.8 },
  ];

  return (
    <motion.div
      key="landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative"
      onPointerMove={(e) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        setPointer({ x: nx, y: ny });
      }}
    >
      {/* PARTICLE SWIRL ASSEMBLY INTRO ON LOAD / REFRESH */}
      {introPhase !== 'ui-ready' && (
        <LogoParticleIntro
          theme={theme}
          onLogoFormed={handleLogoFormed}
          onComplete={handleIntroComplete}
        />
      )}

      {/* FIXED TOP ARCHITECTURAL BAR (Reveals after particles form the logo) */}
      <header
        className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b px-5 backdrop-blur-xl transition-all duration-500 lg:px-10"
        style={{
          borderColor: 'var(--border-hairline)',
          background: 'var(--bg-surface)',
          opacity: introPhase === 'ui-ready' ? 1 : 0,
          transform: introPhase === 'ui-ready' ? 'translateY(0)' : 'translateY(-20px)',
          pointerEvents: introPhase === 'ui-ready' ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          onClick={() => jumpToFraction(0)}
          className="flex items-center gap-2.5 cursor-pointer"
          title="Back to top"
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{
              backgroundColor: 'var(--accent-primary)',
              boxShadow: '0 0 12px var(--accent-primary)',
            }}
          />
          <span className="font-mono text-xs font-semibold tracking-widest uppercase">
            ROAST//LAB
          </span>
        </button>

        {/* Clickable 4-Chapter Scrub Nav + Play Reel Button */}
        <div className="hidden items-center gap-2 md:flex">
          <nav className="flex items-center gap-1.5" aria-label="Scroll chapters">
            {chapters.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => jumpToFraction(c.frac)}
                className="rounded-md px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition-colors cursor-pointer"
                style={{
                  background: c.active ? 'var(--accent-glow)' : 'transparent',
                  color: c.active ? 'var(--accent-primary)' : 'var(--text-muted)',
                }}
              >
                {c.label}
              </button>
            ))}
            <button
              type="button"
              onClick={jumpToHowItWorks}
              className="rounded-md px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition-colors hover:text-white cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              05 How It Works
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setIsAutoPlaying((p) => !p)}
            className="tactile-press ml-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase cursor-pointer"
            style={{
              borderColor: isAutoPlaying ? 'var(--accent-primary)' : 'var(--border-strong)',
              background: isAutoPlaying ? 'var(--accent-glow)' : 'var(--bg-subtle)',
              color: isAutoPlaying ? 'var(--accent-primary)' : 'var(--text-primary)',
            }}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="h-3 w-3" /> Pause Reel
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Play Reel
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitcher currentTheme={theme} onSelect={onSelectTheme} />
          <MagneticButton variant="primary" size="sm" onClick={onEnterStudio}>
            Launch Studio <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>
      </header>

      {/* =================================================================
          760VH SCROLL-CHOREOGRAPHED TRACK WITH STICKY 100VH STAGE
          ================================================================= */}
      <div ref={trackRef} className="relative h-[760vh]">
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden pt-14">
          {/* AMBIENT CINEMATIC LIGHT STREAKS */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div
              className="animate-ambient-streak absolute top-1/4 left-0 h-40 w-[420px] blur-3xl"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(217,249,157,0.12), rgba(34,211,238,0.12), transparent)',
              }}
            />
            <div
              className="animate-ambient-streak absolute bottom-1/4 left-0 h-32 w-[360px] blur-3xl"
              style={{
                animationDelay: '-4.5s',
                background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.1), rgba(168,85,247,0.1), transparent)',
              }}
            />
          </div>

          {/* STAGE 1 OVERLAY: HERO HEADLINE + LIVE TELEMETRY STRIP + CTAS (Reveals after logo forms) */}
          <div
            style={{
              opacity: introPhase === 'ui-ready' ? heroAlpha : 0,
              pointerEvents: introPhase === 'ui-ready' && heroAlpha > 0.2 ? 'auto' : 'none',
              transform: `translateY(${(1 - heroAlpha) * -24}px)`,
            }}
            className="absolute inset-0 z-20 flex flex-col justify-between px-6 pt-16 pb-6 transition-opacity duration-500 lg:px-12"
          >
            <div
              className="mx-auto max-w-4xl text-center transition-all duration-500"
              style={{
                opacity: introPhase === 'ui-ready' ? 1 : 0,
                transform: introPhase === 'ui-ready' ? 'translateY(0)' : 'translateY(16px)',
              }}
            >
              <div className="mb-2 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-wider text-zinc-300 uppercase">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-lime-300" />
                <Sparkles className="h-3 w-3 text-lime-300" />
                60 FPS · SCANNING · CONTRAST +9.8:1 · 1,248 NODES
              </div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Dissect broken UI.{' '}
                <span
                  className="font-serif-editorial font-normal italic"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Ship precision live.
                </span>
              </h1>
            </div>

            <div
              className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-4 transition-all delay-150 duration-500"
              style={{
                opacity: introPhase === 'ui-ready' ? 1 : 0,
                transform: introPhase === 'ui-ready' ? 'translateY(0)' : 'translateY(18px)',
              }}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <MagneticButton variant="primary" size="md" onClick={onEnterStudio}>
                  Enter Spatial Studio <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  size="md"
                  onClick={() => onLaunchPreset('cluttered_form')}
                >
                  <Zap className="h-3.5 w-3.5 text-amber-400" /> Run 1-Click Live Roast
                </MagneticButton>
                <MagneticButton
                  variant="ghost"
                  size="md"
                  className="md:hidden"
                  onClick={() => setIsAutoPlaying((p) => !p)}
                >
                  {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isAutoPlaying ? 'Pause' : 'Play Reel'}
                </MagneticButton>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/45 px-3 py-2 font-mono text-[10px] text-zinc-300 backdrop-blur-md">
                <span>SCROLL TO EXPLODE LAYERS</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-lime-300" />
              </div>
            </div>
          </div>

          {/* STAGE 2 OVERLAY: ARCHITECTURAL AUDIT PIPELINE FRAME */}
          <div
            style={{
              opacity: xrayAlpha,
              pointerEvents: xrayAlpha > 0.2 ? 'auto' : 'none',
              transform: `scale(${0.96 + xrayAlpha * 0.04})`,
            }}
            className="absolute inset-x-4 top-18 bottom-5 z-10 mx-auto flex max-w-[1340px] flex-col justify-between rounded-2xl border p-4 shadow-2xl backdrop-blur-md lg:inset-x-10 lg:p-5"
          >
            <div
              className="flex items-center justify-between border-b pb-3"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center gap-2 font-mono text-xs">
                <Layers className="h-4 w-4 text-cyan-400" />
                <span className="font-semibold">5-LAYER ARCHITECTURAL X-RAY</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="hidden text-zinc-400 sm:inline">CONTRAST +9.8:1 · NODES 1,248</span>
                <span className="text-lime-300">ISOMETRIC Z-SEPARATION ACTIVE</span>
              </div>
            </div>

            {/* Left Layer Stack Legend */}
            <div className="my-auto hidden w-56 space-y-2 lg:block">
              {LAYER_LEGEND.map((layer) => (
                <div
                  key={layer.id}
                  className="flex items-center gap-2.5 rounded-lg border px-3 py-2 font-mono text-[10px]"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    background: 'var(--bg-surface)',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: layer.color, boxShadow: `0 0 8px ${layer.color}` }}
                  />
                  <span className="text-zinc-400">{layer.id}</span>
                  <span className="truncate font-semibold text-zinc-100">{layer.name}</span>
                </div>
              ))}
            </div>

            {/* Bottom Scroll-Scrubbed Audit Pass Timeline */}
            <div
              className="rounded-xl border p-3"
              style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-surface)' }}
            >
              <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                <div className="flex items-center gap-2 text-zinc-300">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                  </span>
                  <span>LIVE AUDIT PIPELINE TIMELINE</span>
                </div>
                <span className="rounded bg-black/50 px-2 py-0.5 text-lime-300">
                  {String(timelineMs).padStart(4, '0')} ms / 2000 ms
                </span>
              </div>

              <div className="relative grid grid-cols-5 gap-1.5 rounded-lg bg-black/45 p-1.5">
                {PIPELINE_STAGES.map((stage, idx) => (
                  <div
                    key={stage}
                    className="flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-center font-mono text-[10px] transition-colors"
                    style={{
                      background:
                        idx <= activePassIdx ? 'rgba(217, 249, 157, 0.2)' : 'rgba(255,255,255,0.03)',
                      color: idx <= activePassIdx ? '#d9f99d' : '#71717a',
                      border:
                        idx === activePassIdx
                          ? '1px solid rgba(217, 249, 157, 0.5)'
                          : '1px solid transparent',
                    }}
                  >
                    {idx === activePassIdx && (
                      <span className="inline-flex h-3 items-end gap-[2px]">
                        <span className="animate-eq-bar h-full w-[2px] bg-lime-300" />
                        <span
                          className="animate-eq-bar h-full w-[2px] bg-lime-300"
                          style={{ animationDelay: '0.2s' }}
                        />
                        <span
                          className="animate-eq-bar h-full w-[2px] bg-lime-300"
                          style={{ animationDelay: '0.4s' }}
                        />
                      </span>
                    )}
                    <span className="truncate">{stage}</span>
                  </div>
                ))}
                <div
                  className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#fb7185] shadow-[0_0_12px_#fb7185]"
                  style={{ left: `${timelineFrac * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* OPENING 3D BRAND LOGO (Blooms as particles coalesce; glides left out of the way on scroll) */}
          <div
            style={{
              opacity: introPhase === 'particles' ? 0 : 1 - smoothstep(0.55, 1, introT),
              pointerEvents: introPhase !== 'particles' && introT < 0.35 ? 'auto' : 'none',
              transform: `translate3d(${-introT * 100}vw, ${-introT * 16 + 18}px, 0) scale(${
                (introPhase === 'particles' ? 0.72 : 1) * (1 - introT * 0.2)
              })`,
              transition:
                introT === 0 ? 'opacity 550ms cubic-bezier(0.23,1,0.32,1), transform 550ms cubic-bezier(0.23,1,0.32,1)' : undefined,
            }}
            className="absolute z-20 flex items-center justify-center"
          >
            <Hero3DLogo theme={theme} pointer={pointer} />
          </div>

          {/* CENTERPIECE TRUE-3D MULTI-LAYERED UI STACK (Enters physically from off-screen right) */}
          <div
            style={{
              opacity: introT > 0.005 ? 1 : 0,
              pointerEvents: introT > 0.25 ? 'auto' : 'none',
              transform: `translate3d(${(1 - introT) * 100}vw, 0, 0)`,
            }}
            className="relative z-20 flex items-center justify-center"
          >
            <ExplodedUIStack scrollP={stageScrollP} pointer={pointer} theme={theme} />
          </div>

          {/* STAGE 3 OVERLAY: REAL EVILCHARTS TELEMETRY BENTO (RIGHT SIDE) */}
          <div
            style={{
              opacity: graphsAlpha,
              pointerEvents: graphsAlpha > 0.25 ? 'auto' : 'none',
              transform: `translateX(${(1 - graphsAlpha) * 36}px)`,
            }}
            className="absolute inset-y-16 right-4 z-30 flex w-full max-w-[460px] flex-col justify-center gap-3 px-4 lg:right-10"
          >
            <SpotlightCard className="p-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase">
                  UX Health Radar
                </span>
                <span className="font-mono text-[11px] text-lime-300">
                  31/100 → 96/100
                </span>
              </div>
              <EvilUXRadarChart scores={DEMO_SCORES} theme={theme} />
            </SpotlightCard>

            <SpotlightCard className="p-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase">
                  Before vs. After Lift
                </span>
                <span className="font-mono text-[10px] text-cyan-300">WCAG AAA</span>
              </div>
              <EvilScoreTrendChart />
            </SpotlightCard>

            {/* Real Code-Fix Diff Chips with Sequential Applied Pulse */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { oldLine: '- color: #cccccc;', newLine: '+ color: #f8fafc;' },
                { oldLine: '- width: 1400px;', newLine: '+ max-width: 100%;' },
              ].map((diff, idx) => {
                const highlighted = idx === activeDiffIdx;
                return (
                  <div
                    key={diff.oldLine}
                    className="rounded-xl border bg-black/75 p-2.5 font-mono text-[10px] backdrop-blur-md transition-all duration-300"
                    style={{
                      borderColor: highlighted ? 'rgba(52, 211, 153, 0.65)' : 'rgba(255,255,255,0.1)',
                      boxShadow: highlighted ? '0 0 18px rgba(52, 211, 153, 0.2)' : 'none',
                    }}
                  >
                    <div className="mb-1 flex items-center justify-between text-[9px]">
                      <span className="text-zinc-500">AUTO-PATCH 0{idx + 1}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-2.5 w-2.5" /> APPLIED
                      </span>
                    </div>
                    <div className="text-rose-400">{diff.oldLine}</div>
                    <div className="text-emerald-400">{diff.newLine}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          HOW ROAST//LAB IMPROVES YOUR CODE & SCREEN (BELOW THE 680VH STAGE)
          ===================================================================== */}
      <section
        id="how-it-works"
        className="relative z-30 border-t px-6 py-24 lg:px-12"
        style={{
          borderColor: 'var(--border-hairline)',
          background: 'var(--bg-base)',
        }}
      >
        <div className="mx-auto max-w-6xl space-y-12">
          {/* Section Header */}
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-widest text-lime-300 uppercase">
              05 // ARCHITECTURAL UPGRADE ENGINE
            </div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              How ROAST//LAB improves your{' '}
              <span
                className="font-serif-editorial font-normal italic"
                style={{ color: 'var(--accent-primary)' }}
              >
                code &amp; screen
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
              Whether you paste raw HTML/CSS markup or upload a UI screenshot, ROAST//LAB runs a
              multi-pass audit that pinpoints exact line flaws, calculates WCAG contrast and layout
              scores, and compiles a clean responsive redesign you can refine live.
            </p>
          </div>

          {/* 2-Column Bento Pipeline Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Column 1: HTML/CSS Code Upgrade Pipeline */}
            <SpotlightCard className="p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-lime-300/30 bg-lime-300/10 text-lime-300">
                    <Code2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold">HTML / CSS Code Pipeline</h3>
                    <p className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      STATIC DOM + AI SEMANTIC REFACTOR
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-lime-300/15 px-2 py-0.5 font-mono text-[10px] text-lime-300">
                  LINE-LEVEL
                </span>
              </div>

              <div className="space-y-3.5">
                {[
                  {
                    step: '01',
                    title: 'Static DOM & WCAG Parser',
                    desc: 'Scans inline styles, deprecated tags, missing viewport metas, and low-contrast hex pairs with exact line numbers.',
                  },
                  {
                    step: '02',
                    title: 'Typography & 8px Spacing Rhythm',
                    desc: 'Replaces cramped or mismatched font stacks with a balanced 1.25× scale, readable line lengths, and 8px grid padding.',
                  },
                  {
                    step: '03',
                    title: 'Responsive Bootstrap 5.3 Grid Rebuild',
                    desc: 'Converts brittle fixed-pixel widths (1400px) and float hacks into fluid containers that adapt from 390px mobile to 1440px desktop.',
                  },
                  {
                    step: '04',
                    title: '16-Theme Restyle & Live Prompt Refine',
                    desc: 'Switch between 16 curated palettes instantly or type natural-language refinements without re-uploading your source.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-3 rounded-xl border p-3.5"
                    style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-subtle)' }}
                  >
                    <span className="font-mono text-xs font-bold text-lime-300">{item.step}</span>
                    <div>
                      <div className="text-xs font-semibold">{item.title}</div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>

            {/* Column 2: UI Screenshot Vision Upgrade Pipeline */}
            <SpotlightCard className="p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                    <ImagePlus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold">Screenshot Vision Pipeline</h3>
                    <p className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      PNG · JPG · WEBP VISUAL RECONSTRUCTION
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-cyan-400/15 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                  MULTIMODAL
                </span>
              </div>

              <div className="space-y-3.5">
                {[
                  {
                    step: '01',
                    title: 'Multimodal Visual Flaw Detection',
                    desc: 'Inspects uploaded screenshots for visual clutter, weak call-to-action hierarchy, cramped cards, and illegible text.',
                  },
                  {
                    step: '02',
                    title: 'Semantic Component Reconstruction',
                    desc: 'Rebuilds the pictured interface from scratch into clean, self-contained HTML5 + Bootstrap 5.3 markup.',
                  },
                  {
                    step: '03',
                    title: 'WCAG AAA Contrast & Touch Targets',
                    desc: 'Enforces crisp foreground-to-background contrast ratios and 44×44px accessible button hit areas.',
                  },
                  {
                    step: '04',
                    title: 'Side-by-Side Inspection & HTML5 Export',
                    desc: 'Drag the split divider directly over your original screenshot and export the production-ready .html file in one click.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-3 rounded-xl border p-3.5"
                    style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-subtle)' }}
                  >
                    <span className="font-mono text-xs font-bold text-cyan-300">{item.step}</span>
                    <div>
                      <div className="text-xs font-semibold">{item.title}</div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>

          {/* 4-Tile Concrete Improvement Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'CONTRAST LIFT', value: '1.6:1 → 11.4:1', note: 'WCAG AAA legible text' },
              { label: 'VIEWPORT FIT', value: '390–1440px', note: 'Zero horizontal overflow' },
              { label: 'ARCHITECTURE', value: 'Clean HTML5', note: 'Semantic tokens & grid' },
              { label: 'TURNAROUND', value: '< 3s Live', note: 'Instant restyle & refine' },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border p-4"
                style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-surface)' }}
              >
                <div className="font-mono text-[10px] tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {metric.label}
                </div>
                <div className="mt-1.5 font-display text-xl font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {metric.value}
                </div>
                <div className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {metric.note}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Action Bar */}
          <div
            className="flex flex-col items-center justify-between gap-4 rounded-2xl border p-6 lg:flex-row"
            style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-surface)' }}
          >
            <div>
              <div className="font-mono text-[10px] tracking-widest text-lime-300 uppercase">
                START AUDITING NOW
              </div>
              <h3 className="mt-1 font-display text-xl font-bold">
                Try a benchmark preset or open the full spatial workbench
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {UI_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onLaunchPreset(preset.id)}
                  className="tactile-press rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-mono text-[11px] hover:border-lime-300/60 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
              <MagneticButton variant="primary" size="md" onClick={onEnterStudio}>
                Launch Spatial Studio <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
