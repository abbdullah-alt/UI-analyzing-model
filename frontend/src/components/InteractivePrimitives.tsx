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
                      </div>
                      {active && <Check className="h-3.5 w-3.5 text-indigo-400" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

/* =========================================================================
   originKIT: Code Inspection Modal with Copy & Download
   ========================================================================= */
interface CodeModalProps {
  open: boolean;
  code: string;
  onClose: () => void;
  onDownload: () => void;
  onCopied: () => void;
}

export const CodeModal: React.FC<CodeModalProps> = ({
  open,
  code,
  onClose,
  onDownload,
  onCopied,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    onCopied();
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
            style={{
              borderColor: 'var(--border-strong)',
              background: 'var(--bg-elevated)',
            }}
          >
            <div
              className="flex items-center justify-between border-b px-5 py-3.5"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <h3 className="font-display text-sm font-semibold">Redesigned HTML5 Source</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Self-contained responsive markup ready to ship
                </p>
              </div>
              <div className="flex items-center gap-2">
                <MagneticButton variant="secondary" size="sm" onClick={onDownload}>
                  <Download className="h-3.5 w-3.5" /> Download
                </MagneticButton>
                <MagneticButton variant="primary" size="sm" onClick={handleCopy}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy HTML'}
                </MagneticButton>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 rounded-full p-1.5 transition-colors hover:bg-white/10 cursor-pointer"
                  aria-label="Close code modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <pre className="m-0 flex-1 overflow-auto bg-[#070a12] p-5 font-mono text-xs leading-relaxed text-slate-200">
              <code>{code}</code>
            </pre>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/* =========================================================================
   originKIT + transition.dev: Spring Audit History Drawer
   ========================================================================= */
interface HistoryDrawerProps {
  open: boolean;
  entries: AuditHistoryEntry[];
  onClose: () => void;
  onRestore: (entry: AuditHistoryEntry) => void;
  onClear: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  entries,
  onClose,
  onRestore,
  onClear,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l shadow-2xl"
            style={{
              borderColor: 'var(--border-strong)',
              background: 'var(--bg-elevated)',
            }}
          >
            <div
              className="flex items-center justify-between border-b px-5 py-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-indigo-400" />
                <h3 className="font-display text-sm font-semibold">Recent Audit History</h3>
              </div>
              <div className="flex items-center gap-2">
                {entries.length > 0 && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-1.5 hover:bg-white/10 cursor-pointer"
                  aria-label="Close history"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {entries.length === 0 ? (
                <div className="py-16 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  No audits saved yet. Run an analysis to populate your history.
                </div>
              ) : (
                entries.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onRestore(item);
                      onClose();
                    }}
                    className="tactile-press w-full rounded-xl border p-3.5 text-left transition-colors hover:border-indigo-400/50 cursor-pointer"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold">{item.label}</span>
                      <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-300">
                        {item.result.overall_score}/100
                      </span>
                    </div>
                    <div
                      className="mt-1.5 flex items-center justify-between text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span>{item.tone === 'brutal' ? 'Brutal Roast' : 'Constructive'}</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

/* =========================================================================
   originKIT: Floating Toast Notification
   ========================================================================= */
export const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => (
  <AnimatePresence>
    {message && (
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-xl"
        style={{
          borderColor: 'var(--border-strong)',
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
        }}
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        {message}
      </motion.div>
    )}
  </AnimatePresence>
);
