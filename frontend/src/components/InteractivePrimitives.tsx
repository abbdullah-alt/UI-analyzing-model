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
};

/* =========================================================================
   hover.dev: Magnetic CTA Button with Emil Kowalski press scale
   ========================================================================= */
interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  disabled,
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    setOffset({ x, y });
  };

  const sizeClass =
    size === 'lg'
      ? 'px-6 py-3 text-sm font-semibold rounded-lg'
      : size === 'sm'
      ? 'px-3 py-1.5 text-xs font-medium rounded-lg'
      : 'px-4 py-2 text-xs font-semibold rounded-lg';

  const variantStyle: React.CSSProperties =
    variant === 'primary'
      ? {
          background: 'var(--accent-primary)',
          color: 'var(--accent-ink)',
          boxShadow: '0 8px 24px -10px var(--accent-glow)',
        }
      : variant === 'secondary'
      ? {
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-strong)',
        }
      : {
          background: 'transparent',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-hairline)',
        };

  return (
    <button
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      disabled={disabled}
      style={{
        ...variantStyle,
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`tactile-press inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${sizeClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

/* =========================================================================
   transition.dev + originKIT: Shared-Element Spring Segmented Control
   ========================================================================= */
export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  size?: 'xs' | 'sm';
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = 'sm',
}: SegmentedControlProps<T>) {
  return (
    <div
      className="inline-flex items-center rounded-lg border p-0.5"
      style={{
        borderColor: 'var(--border-hairline)',
        background: 'var(--bg-subtle)',
      }}
      role="tablist"
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 inline-flex items-center gap-1.5 rounded-md transition-colors cursor-pointer ${
              size === 'xs' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
            } font-medium`}
            style={{
              color: isActive ? 'var(--accent-ink)' : 'var(--text-secondary)',
            }}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-md"
                style={{
                  background: 'var(--accent-primary)',
                }}
              />
            )}
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* =========================================================================
   originKIT: Accessible Studio Theme Switcher Popover
   ========================================================================= */
interface ThemeSwitcherProps {
  currentTheme: StudioThemeConfig;
  onSelect: (id: StudioThemeId) => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ currentTheme, onSelect }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="tactile-press inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer"
        style={{
          borderColor: 'var(--border-hairline)',
          background: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        }}
      >
        <span
          className="h-3 w-3 rounded-full border border-white/20"
          style={{ background: currentTheme.accentSwatch }}
        />
        <Palette className="h-3.5 w-3.5 opacity-75" />
        <span>{currentTheme.shortName}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              style={{
                borderColor: 'var(--border-strong)',
                background: 'var(--bg-elevated)',
                transformOrigin: 'top right',
              }}
              className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border p-2 shadow-2xl backdrop-blur-xl"
            >
              <div
                className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                Studio Surface Theme
              </div>
              <div className="max-h-80 space-y-1 overflow-y-auto pr-0.5">
                {STUDIO_THEMES.map((t) => {
                  const active = t.id === currentTheme.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelect(t.id);
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer"
                      style={{
                        background: active ? 'var(--bg-subtle)' : 'transparent',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-lg border"
                          style={{
                            background: t.bgSwatch,
                            borderColor: 'var(--border-strong)',
                          }}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: t.accentSwatch }}
                          />
                        </span>
                        <div>
                          <div className="text-xs font-semibold leading-tight">{t.name}</div>
                          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {t.meta}
                          </div>
                        </div>
