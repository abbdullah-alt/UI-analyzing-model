import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Flame,
  Monitor,
  Tablet,
  Smartphone,
  Code2,
  Download,
  Sparkles,
  Send,
  AlertTriangle,
  AlertCircle,
  Wand2,
  LayoutList,
  Kanban,
  Loader2,
  ExternalLink,
  Timer,
} from 'lucide-react';
import { AuditTone, CritiqueCategory, CritiqueItem, CritiqueSeverity } from '../types';
import { MagneticButton, SegmentedControl, SpotlightCard } from './InteractivePrimitives';

/* =========================================================================
   boardUI: Interactive Before / After Comparison Studio Canvas
   ========================================================================= */
interface ComparisonBoardProps {
  beforeHtml: string;
  beforeImageUrl: string | null;
  afterHtml: string;
  hasResult: boolean;
  isAnalyzing: boolean;
  isRefining: boolean;
  isRestyling: boolean;
  elapsedSeconds: number;
  onRefine: (instruction: string) => void;
  onOpenCode: () => void;
  onDownload: () => void;
}

export const ComparisonBoard: React.FC<ComparisonBoardProps> = ({
  beforeHtml,
  beforeImageUrl,
  afterHtml,
  hasResult,
  isAnalyzing,
  isRefining,
  isRestyling,
  elapsedSeconds,
  onRefine,
  onOpenCode,
  onDownload,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeLayer, setActiveLayer] = useState<'before' | 'after'>('after');
  const [refinePrompt, setRefinePrompt] = useState('');

  const handleOpenFullDisplay = () => {
    if (!hasResult) return;
    if (activeLayer === 'before' && beforeImageUrl) {
      window.open(beforeImageUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const html = activeLayer === 'before' ? beforeHtml : afterHtml;
    if (!html?.trim()) return;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const isBusy = isAnalyzing || isRefining || isRestyling;

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinePrompt.trim() || !hasResult || isRefining) return;
    onRefine(refinePrompt.trim());
    setRefinePrompt('');
  };

  const frameMaxWidth =
    viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <SpotlightCard className="p-5 lg:p-6">
      {/* BoardUI Top Canvas Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-bold tracking-tight">
              Live Before / After Studio Board
            </h2>
            {isBusy && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                {isAnalyzing ? 'Analyzingâ€¦' : isRefining ? 'Refiningâ€¦' : 'Restylingâ€¦'} ({elapsedSeconds.toFixed(1)}s)
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Switch between Original (Before) and AI Redesign (After) across Desktop, Tablet, and Mobile viewports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            layoutId="board-before-after-toggle"
            size="xs"
            value={activeLayer}
            onChange={setActiveLayer}
            options={[
              { value: 'before', label: 'Before (Original)', icon: <AlertTriangle className="h-3 w-3 text-rose-400" /> },
              { value: 'after', label: 'After (AI Redesign)', icon: <Sparkles className="h-3 w-3 text-emerald-400" /> },
            ]}
          />

          <SegmentedControl
            layoutId="board-viewport"
            size="xs"
            value={viewport}
            onChange={setViewport}
            options={[
              { value: 'desktop', label: 'Desktop', icon: <Monitor className="h-3 w-3" /> },
              { value: 'tablet', label: 'Tablet', icon: <Tablet className="h-3 w-3" /> },
              { value: 'mobile', label: 'Mobile', icon: <Smartphone className="h-3 w-3" /> },
            ]}
          />

          <MagneticButton
            variant="secondary"
            size="sm"
            onClick={handleOpenFullDisplay}
            disabled={!hasResult}
            title={`Open the ${activeLayer === 'before' ? 'original' : 'redesigned'} website in a new browser tab`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Fullscreen
          </MagneticButton>
          <MagneticButton variant="secondary" size="sm" onClick={onDownload} disabled={!hasResult}>
            <Download className="h-3.5 w-3.5" /> Export
          </MagneticButton>
          <MagneticButton variant="primary" size="sm" onClick={onOpenCode} disabled={!hasResult}>
            <Code2 className="h-3.5 w-3.5" /> View Code
          </MagneticButton>
        </div>
      </div>

      {/* Board Canvas Container */}
      <div className="board-architect-grid relative flex flex-1 justify-center rounded-xl border p-3 sm:p-4" style={{ borderColor: 'var(--border-hairline)' }}>
        {/* Live Processing Overlay with Stopwatch Timer */}
        {isBusy && (
          <div
            className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl backdrop-blur-md"
            style={{ background: 'var(--bg-surface)' }}
          >
            <div
              className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-24"
              style={{ background: 'linear-gradient(180deg, transparent, var(--accent-glow), transparent)' }}
            />
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-indigo-400" />
            <h4 className="font-display text-sm font-bold">
              {isAnalyzing ? 'Processing & Redesigning UIâ€¦' : isRefining ? 'Applying Live Refinementâ€¦' : 'Applying Color Themeâ€¦'}
            </h4>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Compiling code metrics, isolating line flaws, and styling your redesign
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs text-cyan-300" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}>
              <Timer className="h-3.5 w-3.5" /> {elapsedSeconds.toFixed(1)}s
            </div>
          </div>
        )}

        <div
          style={{
            maxWidth: frameMaxWidth,
            borderColor: 'var(--border-strong)',
            background: hasResult ? '#ffffff' : 'var(--bg-surface)',
          }}
          className="relative h-[560px] w-full overflow-hidden rounded-xl border shadow-2xl transition-[max-width] duration-300"
        >
          {!hasResult ? (
            <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <div
                className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border"
                style={{
                  borderColor: 'var(--border-strong)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Monitor className="h-5 w-5" />
              </div>
              <h4 className="font-display text-sm font-bold">Display is empty</h4>
              <p
                className="mt-1.5 max-w-sm text-xs leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                Paste HTML/CSS or upload a screenshot, then click{' '}
                <strong style={{ color: 'var(--accent-primary)' }}>Analyze &amp; Redesign</strong>{' '}
                to render your Before &amp; After screens.
              </p>
            </div>
          ) : activeLayer === 'before' ? (
            beforeImageUrl ? (
              <img
                src={beforeImageUrl}
                alt="Original UI screenshot"
                className="h-full w-full bg-slate-950 object-contain"
              />
            ) : (
              <iframe title="Original UI Preview" srcDoc={beforeHtml} sandbox="allow-scripts" className="h-full w-full border-0" />
            )
          ) : (
            <iframe title="Redesigned UI Preview" srcDoc={afterHtml} sandbox="allow-scripts" className="h-full w-full border-0" />
          )}
        </div>
      </div>

      {/* Live AI Refine Dock Bar */}
      <form onSubmit={handleRefineSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div
          className="flex flex-1 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors focus-within:border-indigo-400"
          style={{
            borderColor: 'var(--border-hairline)',
            background: 'var(--bg-subtle)',
          }}
        >
          <Sparkles className="h-4 w-4 shrink-0 text-indigo-400" />
          <input
            type="text"
            value={refinePrompt}
            onChange={(e) => setRefinePrompt(e.target.value)}
            disabled={!hasResult || isRefining}
            placeholder="Ask AI to refine the redesign (e.g., 'Add a glass pricing table and increase button contrast')..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-slate-500 disabled:opacity-50"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
        <MagneticButton
          type="submit"
          variant="primary"
          disabled={!hasResult || isRefining || !refinePrompt.trim()}
          className="shrink-0"
        >
          {isRefining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Refine Live
        </MagneticButton>
      </form>
    </SpotlightCard>
  );
};

/* =========================================================================
   boardUI: Flaw Stream + Kanban Board
   ========================================================================= */
