import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, Download, X, Clock, Trash2, Palette, ChevronDown } from 'lucide-react';
import { AuditHistoryEntry, StudioThemeConfig, StudioThemeId } from '../types';
import { STUDIO_THEMES } from '../data/presets';

/* =========================================================================
   hover.dev + affectUI: Cursor-tracking Spotlight Card
   ========================================================================= */
interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  hoverLift = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`studio-panel relative overflow-hidden rounded-2xl transition-all duration-200 ${
        hoverLift ? 'hover:-translate-y-0.5' : ''
      } ${className}`}
      style={{
        borderColor: pos.active ? 'var(--border-strong)' : 'var(--border-hairline)',
      }}
    >
      {/* AffectUI radial cursor spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, var(--accent-glow), transparent 62%)`,
        }}
      />
      <div className="relative z-10 flex h-full w-full flex-col">{children}</div>
    </div>
  );
