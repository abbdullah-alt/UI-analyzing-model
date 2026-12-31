import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { SmokeRing } from '@paper-design/shaders-react';
import { StudioThemeConfig } from '../types';

interface OrbUIProps {
  theme: StudioThemeConfig;
  size?: number;
  active?: boolean;
  label?: string;
}

export const OrbUI: React.FC<OrbUIProps> = ({ theme, size = 152, active = false, label }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 18 });
  const sy = useSpring(my, { stiffness: 180, damping: 18 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    mx.set(dx * 10);
    my.set(dy * 10);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative inline-flex flex-col items-center justify-center select-none"
    >
      <motion.div
        style={{ x: sx, y: sy, width: size, height: size }}
        animate={{
          scale: active ? [1, 1.055, 1] : [1, 1.02, 1],
        }}
        transition={{
          duration: active ? 1.4 : 4.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative rounded-full p-[3px]"
      >
        {/* Outer luminescent halo */}
        <div
          className="absolute -inset-4 rounded-full blur-2xl transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle, ${theme.orbColors[0]}66 0%, ${theme.orbColors[1]}33 45%, transparent 72%)`,
            opacity: active ? 0.95 : 0.58,
          }}
        />

        {/* Glass sphere housing with real Paper Shaders SmokeRing */}
        <div
          className="relative h-full w-full overflow-hidden rounded-full border shadow-2xl"
          style={{
            borderColor: 'var(--border-strong)',
            background: theme.bgSwatch,
            boxShadow: `inset 0 1px 22px rgba(255,255,255,0.22), 0 16px 40px -12px ${theme.orbColors[0]}66`,
          }}
        >
          <SmokeRing
            className="h-full w-full"
            colors={theme.orbColors}
            colorBack={theme.bgSwatch}
            speed={active ? 1.85 : 0.55}
            noiseScale={active ? 2.4 : 1.75}
            noiseIterations={5}
            radius={0.34}
            thickness={active ? 0.42 : 0.3}
          />
          {/* Specular glass reflection */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 30% 24%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 28%, transparent 56%)',
            }}
          />
        </div>
      </motion.div>

      {label && (
        <span
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-wide uppercase"
          style={{
            borderColor: 'var(--border-hairline)',
            background: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: active ? theme.orbColors[1] : theme.orbColors[0],
              boxShadow: `0 0 8px ${theme.orbColors[0]}`,
            }}
          />
          {label}
        </span>
      )}
    </div>
  );
};
