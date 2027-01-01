import React, { useEffect, useRef } from 'react';
import { StudioThemeConfig } from '../types';

interface LogoParticleIntroProps {
  theme: StudioThemeConfig;
  onLogoFormed: () => void;
  onComplete: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const PARTICLE_COUNT = 14000; // 140 x 100 trail-free stardust particles

/**
 * Full-viewport 60fps particle assembly intro:
 * 14,000 trail-free glowing micro-particles streak in from off-screen,
 * perform random orbital spins, and coalesce onto the exact DOM center
 * of the OrbUI SmokeRing sphere before revealing the header & buttons.
 */
export const LogoParticleIntro: React.FC<LogoParticleIntroProps> = ({
  theme,
  onLogoFormed,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const formedFiredRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const measureCenter = () => {
      const canvasRect = canvas.getBoundingClientRect();
      const anchor = document.getElementById('hero-3d-orb-anchor');
      if (anchor) {
        const rect = anchor.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          return {
            cx: rect.left - canvasRect.left + rect.width * 0.5,
            cy: rect.top - canvasRect.top + rect.height * 0.5,
          };
        }
      }
      return { cx: w * 0.5, cy: h * 0.5 + 36 };
    };

    const resize = () => {
      const canvasRect = canvas.getBoundingClientRect();
      w = canvasRect.width || window.innerWidth;
      h = canvasRect.height || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let { cx, cy } = measureCenter();
    const maxEdge = Math.hypot(w, h) * 0.65;

    const palette = [theme.orbColors[0], theme.orbColors[1], theme.orbColors[2], '#ffffff'];

    // Typed buffers for zero-GC 60fps rendering of 14,000 particles
    const startDist = new Float32Array(PARTICLE_COUNT);
    const targetAngle = new Float32Array(PARTICLE_COUNT);
    const targetRadius = new Float32Array(PARTICLE_COUNT);
    const spinDir = new Float32Array(PARTICLE_COUNT);
    const spinTurns = new Float32Array(PARTICLE_COUNT);
    const sizeArr = new Float32Array(PARTICLE_COUNT);
    const delayArr = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      startDist[i] = maxEdge + Math.random() * 280;
      targetAngle[i] = Math.random() * Math.PI * 2;
      targetRadius[i] = 34 + Math.random() * 36;
      spinDir[i] = Math.random() > 0.5 ? 1 : -1;
      spinTurns[i] = 1.0 + Math.random() * 2.2;
      sizeArr[i] = 1.1 + Math.random() * 1.9;
      delayArr[i] = Math.random() * 0.28;
    }

    const startTime = performance.now();
    let rafId = 0;
    const TWO_PI = Math.PI * 2;

    const draw = (now: number) => {
      const elapsed = (now - startTime) * 0.001;

      // Keep center locked onto #hero-3d-orb-anchor throughout convergence
      if (elapsed < 1.85) {
        const measured = measureCenter();
        cx = measured.cx;
        cy = measured.cy;
      }

      if (elapsed >= 1.45 && !formedFiredRef.current) {
        formedFiredRef.current = true;
        onLogoFormed();
      }

      if (elapsed >= 2.35 && !completedRef.current) {
        completedRef.current = true;
        onComplete();
        return;
      }

      ctx.clearRect(0, 0, w, h);

      const fadeAlpha = elapsed > 1.85 ? 1 - clamp01((elapsed - 1.85) / 0.5) : 1;
      if (fadeAlpha <= 0) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fadeAlpha * 0.72;

      // 4 batched color passes (3,500 particles per pass, zero trails, zero shadowBlur)
      for (let bucket = 0; bucket < 4; bucket++) {
        ctx.fillStyle = palette[bucket];
        for (let i = bucket; i < PARTICLE_COUNT; i += 4) {
          const localT = clamp01((elapsed - delayArr[i]) / 1.52);
          const radiusT = easeOutCubic(localT);
          const angleT = easeInOutCubic(localT);

          const dist = startDist[i] + (targetRadius[i] - startDist[i]) * radiusT;
          const angle = targetAngle[i] + spinDir[i] * spinTurns[i] * TWO_PI * (1 - angleT);

          const px = cx + Math.cos(angle) * dist;
          const py = cy + Math.sin(angle) * dist;
          const s = sizeArr[i];
          ctx.fillRect(px - s * 0.5, py - s * 0.5, s, s);
        }
      }

      // Crisp coalescence ring pulse around the OrbUI center (1.42s -> 2.15s)
      if (elapsed >= 1.42 && elapsed <= 2.15) {
        const pulseT = clamp01((elapsed - 1.42) / 0.7);
        const pulseR = 88 + easeOutCubic(pulseT) * 96;
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, 0, TWO_PI);
        ctx.strokeStyle = theme.orbColors[0];
        ctx.lineWidth = 2.5 * (1 - pulseT);
        ctx.globalAlpha = (1 - pulseT) * 0.85;
        ctx.stroke();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme, onLogoFormed, onComplete]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%' }}
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      aria-hidden="true"
    />
  );
};
