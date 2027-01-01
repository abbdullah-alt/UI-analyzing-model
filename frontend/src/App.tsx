import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  Code2,
  Crown,
  Download,
  ImagePlus,
  KeyRound,
  LayoutDashboard,
  LayoutPanelLeft,
  Loader2,
  Lock,
  Palette,
  Unlock,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Radar,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import {
  AuditHistoryEntry,
  AuditTone,
  AuthUser,
  CritiqueCategory,
  ImprovementLevel,
  StudioThemeId,
  UIAuditResponse,
} from './types';
import { REDESIGN_THEMES, STUDIO_THEMES, UI_PRESETS } from './data/presets';
import { AuthModal, AuthModalMode } from './components/AuthModal';
import { LogOut, User as UserIcon } from 'lucide-react';
import { PaperShaderBackdrop } from './components/PaperShaderBackdrop';
import { OrbUI } from './components/OrbUI';
import {
  CodeModal,
  HistoryDrawer,
  MagneticButton,
  SegmentedControl,
  SpotlightCard,
  ThemeSwitcher,
  ToastBanner,
} from './components/InteractivePrimitives';
import { EvilScoreBarChart, EvilUXRadarChart } from './components/EvilCharts';
import { ComparisonBoard, FlawBoard } from './components/BoardUI';
import { LandingEditorial } from './components/LandingEditorial';

const API_BASE = '';
const HISTORY_KEY = 'ai_ux_studio_pro_history_v2';
const THEME_KEY = 'ai_ux_studio_pro_theme_v3';
const TOKEN_KEY = 'roastlab_jwt_token_v1';

type WorkspaceTab = 'ide' | 'canvas' | 'audit';

export default function App() {
  const [view, setView] = useState<'landing' | 'studio'>('landing');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('ide');
  const [leftPaneOpen, setLeftPaneOpen] = useState(true);
  const [rightPaneOpen, setRightPaneOpen] = useState(true);
  const [palettePopoverOpen, setPalettePopoverOpen] = useState(false);

  const [studioThemeId, setStudioThemeId] = useState<StudioThemeId>(() => {
    const saved = localStorage.getItem(THEME_KEY) as StudioThemeId | null;
    return saved && STUDIO_THEMES.some((t) => t.id === saved) ? saved : 'cyber';
  });

  // Workspace inputs
  const [inputMode, setInputMode] = useState<'html' | 'image'>('html');
  const [htmlInput, setHtmlInput] = useState<string>(UI_PRESETS[0].before);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [tone, setTone] = useState<AuditTone>('constructive');
  const [improvementLevel, setImprovementLevel] = useState<ImprovementLevel>('polish');
  const [authToken, setAuthToken] = useState<string | null>(() => {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  });
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [pendingLevel, setPendingLevel] = useState<ImprovementLevel | null>(null);
  const [redesignTheme, setRedesignTheme] = useState<string>('midnight_slate');
  const [activeLabel, setActiveLabel] = useState<string>(UI_PRESETS[0].label);

  // Audit result state (preview stays empty until Analyze & Redesign is clicked)
  const [auditResult, setAuditResult] = useState<UIAuditResponse | null>(null);
  const [beforePreviewHtml, setBeforePreviewHtml] = useState<string>('');
  const [afterPreviewHtml, setAfterPreviewHtml] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<CritiqueCategory | null>(null);

  // Dock quick refine prompt
  const [dockRefineInput, setDockRefineInput] = useState('');

  // Loading & UI modals
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRestyling, setIsRestyling] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [history, setHistory] = useState<AuditHistoryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const activeTheme = useMemo(
    () => STUDIO_THEMES.find((t) => t.id === studioThemeId) ?? STUDIO_THEMES[0],
    [studioThemeId]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-studio-theme', studioThemeId);
    localStorage.setItem(THEME_KEY, studioThemeId);
  }, [studioThemeId]);

  useEffect(() => {
    if (!authToken) {
      setCurrentUser(null);
      setImprovementLevel('polish');
      return;
    }
    fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .catch(() => {
        setAuthToken(null);
        setCurrentUser(null);
        try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
      });
  }, [authToken]);

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setImprovementLevel('polish');
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
    showToast('Signed out.');
  };

  useEffect(() => {
    const busy = isAnalyzing || isRestyling || isRefining;
    if (!busy) return;
    const start = performance.now();
    setElapsedSeconds(0);
    const id = window.setInterval(() => {
      setElapsedSeconds((performance.now() - start) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [isAnalyzing, isRestyling, isRefining]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  };

  const pushHistory = (entry: AuditHistoryEntry) => {
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 15);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota
      }
      return next;
    });
  };

  const updateLatestHistoryRedesign = (redesignedHtml: string, themeKey: string) => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const updated = [
        {
          ...prev[0],
          theme: themeKey,
          result: { ...prev[0].result, redesigned_html: redesignedHtml },
        },
        ...prev.slice(1),
      ];
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota
      }
      return updated;
    });
  };

  const handleImageSelect = (file: File | null) => {
    setImageFile(file);
    if (!file) {
      setImagePreviewUrl(null);
      return;
    }
    setActiveLabel(file.name);
    const reader = new FileReader();
    reader.onload = () => setImagePreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (
    overrideHtml?: string,
    overrideLabel?: string,
    overrideTone?: AuditTone,
    overrideLevel?: ImprovementLevel,
    overrideToken?: string | null
  ) => {
    const codeToSend = overrideHtml !== undefined ? overrideHtml : htmlInput;
    const activeTone = overrideTone ?? tone;
    const activeLevel = overrideLevel ?? improvementLevel;
    const activeToken = overrideToken !== undefined ? overrideToken : authToken;

    if (!activeToken && activeLevel !== 'polish') {
      setPendingLevel(activeLevel);
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    if (activeLevel === 'premium' && currentUser && (currentUser.role !== 'premium' || currentUser.premium_uses_left <= 0) && overrideToken === undefined) {
      setPendingLevel('premium');
      setAuthModalMode('upgrade');
      setAuthModalOpen(true);
      return;
    }
    if (inputMode === 'html' && !codeToSend.trim()) {
      showToast('Paste HTML/CSS or pick a quick preset first.');
      return;
    }
    if (inputMode === 'image' && !imageFile) {
      showToast('Upload a UI screenshot first.');
      return;
    }

    setIsAnalyzing(true);
    setCategoryFilter(null);
    const label =
      overrideLabel ||
      (inputMode === 'image' ? imageFile?.name || 'Uploaded Screenshot' : activeLabel || 'Custom HTML Audit');
    setActiveLabel(label);

    try {
      const formData = new FormData();
      formData.append('tone', activeTone);
      formData.append('theme', redesignTheme);
      formData.append('improvement_level', activeLevel);
      formData.append('title', label);
      if (inputMode === 'html') {
        formData.append('html_code', codeToSend);
      } else if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch(`${API_BASE}/api/analyze-ui`, {
        method: 'POST',
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : undefined,
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setAuthModalMode('login');
          setAuthModalOpen(true);
        } else if (res.status === 403 && activeLevel === 'premium' && currentUser?.role !== 'premium') {
          setAuthModalMode('upgrade');
          setAuthModalOpen(true);
        }
        throw new Error(err.detail || `Server responded with ${res.status}`);
      }

      const data: UIAuditResponse = await res.json();
      setAuditResult(data);
      if (data.premium_uses_left !== undefined && data.premium_uses_left !== null) {
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                premium_uses_left: data.premium_uses_left ?? prev.premium_uses_left,
                premium_uses_total: data.premium_uses_total ?? prev.premium_uses_total,
              }
            : prev
        );
      }
      if (inputMode === 'html') {
        setBeforePreviewHtml(codeToSend);
      }
      setAfterPreviewHtml(data.redesigned_html);

      pushHistory({
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        label,
        tone: activeTone,
        theme: redesignTheme,
        inputHtml: inputMode === 'html' ? codeToSend : '',
        inputImageDataUrl: inputMode === 'image' ? imagePreviewUrl : null,
        result: data,
      });

      showToast(`Audit complete — ${data.overall_score}/100`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to analyze UI');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToneChange = (nextTone: AuditTone) => {
    setTone(nextTone);
    if (auditResult && !isAnalyzing) {
      handleAnalyze(undefined, undefined, nextTone);
    }
  };

  const handleLevelChange = (nextLevel: ImprovementLevel) => {
    if (!currentUser && nextLevel !== 'polish') {
      setPendingLevel(nextLevel);
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    if (nextLevel === 'premium' && currentUser?.role !== 'premium') {
      setPendingLevel('premium');
      setAuthModalMode('upgrade');
      setAuthModalOpen(true);
      return;
    }
    if (nextLevel === 'premium' && currentUser && currentUser.premium_uses_left <= 0) {
      showToast('Premium quota exhausted (0 / 50 uses remaining).');
      return;
    }
    setImprovementLevel(nextLevel);
    if (auditResult && !isAnalyzing) {
      handleAnalyze(undefined, undefined, undefined, nextLevel);
    }
  };

  const handleAuthenticated = async (token: string, user: AuthUser, upgraded = false) => {
    setAuthToken(token);
    setCurrentUser(user);
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ignore */ }
    setAuthModalOpen(false);
    const nextLvl: ImprovementLevel | null =
      pendingLevel && (pendingLevel !== 'premium' || user.role === 'premium')
        ? pendingLevel
        : upgraded
        ? 'premium'
        : null;
    setPendingLevel(null);
    showToast(
      upgraded
        ? `Premium quota ready: ${user.premium_uses_left} / ${user.premium_uses_total} uses left.`
        : `Signed in as ${user.full_name} (${user.role})`
    );
    if (nextLvl) {
      setImprovementLevel(nextLvl);
      if (auditResult || htmlInput.trim()) {
        await handleAnalyze(undefined, undefined, undefined, nextLvl, token);
      }
    }
  };

  const handleRestyle = async (newTheme: string) => {
    setRedesignTheme(newTheme);
    setPalettePopoverOpen(false);
    if (!afterPreviewHtml || !auditResult) return;

    setIsRestyling(true);
    try {
      const formData = new FormData();
      formData.append('html_code', afterPreviewHtml);
      formData.append('theme', newTheme);
      const res = await fetch(`${API_BASE}/api/restyle`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Restyle request failed');
      const data = await res.json();
      setAfterPreviewHtml(data.redesigned_html);
      updateLatestHistoryRedesign(data.redesigned_html, newTheme);
      showToast(`Applied ${REDESIGN_THEMES.find((t) => t.id === newTheme)?.name || newTheme}`);
    } catch {
      showToast('Could not restyle right now.');
    } finally {
      setIsRestyling(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!afterPreviewHtml) return;
    setIsRefining(true);
    try {
      const formData = new FormData();
      formData.append('html_code', afterPreviewHtml);
      formData.append('instruction', instruction);
      formData.append('theme', redesignTheme);
      const res = await fetch(`${API_BASE}/api/refine`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Refine request failed');
      const data = await res.json();
      setAfterPreviewHtml(data.redesigned_html);
      updateLatestHistoryRedesign(data.redesigned_html, redesignTheme);
      showToast('Live redesign refined!');
    } catch {
      showToast('Could not refine redesign.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([afterPreviewHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `redesign-${redesignTheme}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded redesigned HTML');
  };

  const launchPreset = (presetId: 'cluttered_form' | 'low_contrast' | 'broken_navbar') => {
    const preset = UI_PRESETS.find((p) => p.id === presetId) ?? UI_PRESETS[0];
    setView('studio');
    setInputMode('html');
    setHtmlInput(preset.before);
    setBeforePreviewHtml(preset.before);
    setAfterPreviewHtml(preset.after);
    setActiveLabel(preset.label);
    setTimeout(() => handleAnalyze(preset.before, preset.label), 180);
  };

  const scoreCards: Array<{ key: CritiqueCategory; field: keyof UIAuditResponse['scores']; color: string }> = [
    { key: 'Contrast', field: 'contrast', color: activeTheme.orbColors[0] },
    { key: 'Hierarchy', field: 'hierarchy', color: activeTheme.orbColors[1] },
    { key: 'Spacing', field: 'spacing', color: '#f59e0b' },
    { key: 'Responsiveness', field: 'responsiveness', color: '#10b981' },
  ];

  const railItems: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: 'ide', label: 'IDE Studio', icon: <LayoutPanelLeft className="h-4 w-4" /> },
    { id: 'canvas', label: 'Canvas', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'audit', label: 'Audit Lab', icon: <Radar className="h-4 w-4" /> },
  ];

  const isBusy = isAnalyzing || isRestyling || isRefining;

  return (
    <div className="relative min-h-screen">
      {/* Paper Shaders GrainGradient Backdrop */}
      <PaperShaderBackdrop theme={activeTheme} mode={view === 'landing' ? 'hero' : 'workspace'} />

      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <LandingEditorial
            theme={activeTheme}
            onSelectTheme={setStudioThemeId}
            onEnterStudio={() => setView('studio')}
            onLaunchPreset={launchPreset}
          />
        ) : (
          /* =================================================================
             FIGMA / LINEAR SPATIAL WORKBENCH (Left Rail + Top Chrome + Dock)
             ================================================================= */
          <motion.div
            key="studio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex min-h-screen"
          >
            {/* LEFT VERTICAL ICON RAIL */}
            <aside
              className="sticky top-0 z-30 flex h-screen w-16 shrink-0 flex-col items-center justify-between border-r py-3"
              style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-surface)' }}
            >
              <div className="flex flex-col items-center gap-4">
                <button
                  type="button"
                  onClick={() => setView('landing')}
                  title="Back to ROAST//LAB Home"
                  className="tactile-press cursor-pointer"
                >
                  <OrbUI theme={activeTheme} size={34} active={isBusy} />
                </button>

                <div className="h-px w-8" style={{ background: 'var(--border-hairline)' }} />

                <nav className="flex flex-col items-center gap-2" aria-label="Workspace modes">
                  {railItems.map((item) => {
                    const active = workspaceTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setWorkspaceTab(item.id)}
                        title={item.label}
                        className="relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors cursor-pointer"
                        style={{
                          color: active ? 'var(--accent-ink)' : 'var(--text-secondary)',
                        }}
                      >
                        {active && (
                          <motion.span
                            layoutId="rail-active-pill"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-lg"
                            style={{ background: 'var(--accent-primary)' }}
                          />
                        )}
                        {item.icon}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom Rail Quick Actions */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHistoryOpen(true)}
                  title="Audit History"
                  className="tactile-press relative flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                >
                  <Clock className="h-4 w-4" />
                  {history.length > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] font-bold"
                      style={{ background: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                    >
                      {history.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setCodeModalOpen(true)}
                  disabled={!afterPreviewHtml}
                  title="Inspect Redesigned HTML"
                  className="tactile-press flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-40 cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                >
                  <Code2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!afterPreviewHtml}
                  title="Download HTML5"
                  className="tactile-press flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-40 cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </aside>

            {/* MAIN SPATIAL WORKBENCH COLUMN */}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* TOP ARCHITECTURAL CHROME BAR */}
              <header
                className="sticky top-0 z-20 flex h-12 flex-wrap items-center justify-between gap-2 border-b px-4 backdrop-blur-xl"
                style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-surface)' }}
              >
                <div className="flex items-center gap-2.5 font-mono text-xs">
                  <span className="font-semibold">ROAST//LAB</span>
                  <span style={{ color: 'var(--text-muted)' }}>/</span>
                  <span className="max-w-[180px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {activeLabel}
                  </span>
                  {auditResult && (
                    <span
                      className="rounded-md px-2 py-0.5 text-[11px] font-bold"
                      style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)' }}
                    >
                      SCORE {auditResult.overall_score}/100
                    </span>
                  )}
                  {auditResult?.model_used && (
                    <span
                      className="hidden rounded-md border px-2 py-0.5 text-[10px] sm:inline-block"
                      style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
                    >
                      {auditResult.is_mock ? 'STATIC' : auditResult.model_used}
                    </span>
                  )}
                </div>

                {/* Right Pane Toggles & Theme Switcher */}
                <div className="flex items-center gap-2">
                  {workspaceTab === 'ide' && (
                    <div className="hidden items-center gap-1 lg:flex">
                      <button
                        type="button"
                        onClick={() => setLeftPaneOpen((v) => !v)}
                        title="Toggle Input Inspector"
                        className="rounded-md border p-1.5 hover:border-white/30 cursor-pointer"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                      >
                        {leftPaneOpen ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRightPaneOpen((v) => !v)}
                        title="Toggle Telemetry Inspector"
                        className="rounded-md border p-1.5 hover:border-white/30 cursor-pointer"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                      >
                        {rightPaneOpen ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  )}
                  <ThemeSwitcher currentTheme={activeTheme} onSelect={setStudioThemeId} />

                  {/* Auth / Role / Live 50-Use Quota Controls */}
                  {!currentUser ? (
                    <button
                      type="button"
                      onClick={() => { setAuthModalMode('login'); setAuthModalOpen(true); }}
                      className="tactile-press inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-bold cursor-pointer"
                      style={{ background: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                    >
                      <UserIcon className="h-3.5 w-3.5" /> Sign In
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      {currentUser.role === 'premium' ? (
                        <button
                          type="button"
                          onClick={() => { setAuthModalMode('upgrade'); setAuthModalOpen(true); }}
                          title="Click to enter a Premium Key and refresh to 50/50 uses"
                          className="tactile-press inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer hover:brightness-110"
                          style={{ borderColor: 'rgba(251, 191, 36, 0.5)', background: 'rgba(251, 191, 36, 0.14)', color: '#fbbf24' }}
                        >
                          <Crown className="h-3 w-3" />
                          {currentUser.full_name.split(' ')[0]} · {currentUser.premium_uses_left}/{currentUser.premium_uses_total} left
                        </button>
                      ) : (
                        <>
                          <span
                            className="hidden items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[10px] sm:inline-flex"
                            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                          >
                            {currentUser.full_name.split(' ')[0]} · Normal
                          </span>
                          <button
                            type="button"
                            onClick={() => { setAuthModalMode('upgrade'); setAuthModalOpen(true); }}
                            className="tactile-press inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold text-black cursor-pointer"
                            style={{ background: 'linear-gradient(100deg, #fbbf24, #f59e0b)' }}
                          >
                            <Crown className="h-3 w-3" /> Upgrade
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        title="Sign Out"
                        className="tactile-press rounded-lg border p-1.5 hover:border-rose-400/50 hover:text-rose-300 cursor-pointer"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                      >
                        <LogOut className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </header>

              {/* WORKSPACE BODY BY TAB */}
              <main className="flex-1 p-4 pb-24">
                {workspaceTab === 'ide' && (
                  <div className="space-y-4">
                    {/* TOP ROW: Source Input + UX Score & Flaws */}
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                      {/* LEFT COLLAPSIBLE PANE: INPUT INSPECTOR */}
                      {leftPaneOpen && (
                        <SpotlightCard
                          className={`flex flex-col p-4 ${rightPaneOpen ? 'xl:col-span-6' : 'xl:col-span-12'}`}
                        >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
                            01 // Source Input
                          </span>
                        </div>

                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <SegmentedControl
                              layoutId="ide-input-mode"
                              size="xs"
                              value={inputMode}
                              onChange={setInputMode}
                              options={[
                                { value: 'html', label: 'HTML/CSS', icon: <Code2 className="h-3 w-3" /> },
                                { value: 'image', label: 'Screenshot', icon: <ImagePlus className="h-3 w-3" /> },
                              ]}
                            />

                            {inputMode === 'html' && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {UI_PRESETS.map((p) => (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => launchPreset(p.id)}
                                    className="tactile-press rounded-md border px-2 py-1 font-mono text-[10px] transition-colors hover:border-white/30 cursor-pointer"
                                    style={{
                                      borderColor: activeLabel === p.label ? 'var(--accent-primary)' : 'var(--border-hairline)',
                                      color: activeLabel === p.label ? 'var(--text-primary)' : 'var(--text-muted)',
                                      background: activeLabel === p.label ? 'var(--accent-glow)' : 'var(--bg-subtle)',
                                    }}
                                  >
                                    {p.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (inputMode === 'html') {
                                setHtmlInput('');
                              } else {
                                setImageFile(null);
                                setImagePreviewUrl(null);
                              }
                              showToast('Input cleared');
                            }}
                            disabled={inputMode === 'html' ? !htmlInput.trim() : !imageFile}
                            title="Clear input"
                            className="tactile-press inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] text-rose-300 transition-colors hover:border-rose-400/50 hover:bg-rose-500/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            style={{ borderColor: 'var(--border-hairline)' }}
                          >
                            <Trash2 className="h-3 w-3" />
                            Clear
                          </button>
                        </div>

                        {inputMode === 'html' ? (
                          <textarea
                            value={htmlInput}
                            onChange={(e) => setHtmlInput(e.target.value)}
                            spellCheck={false}
                            rows={13}
                            placeholder="Paste HTML/CSS here..."
                            className="min-h-[260px] w-full flex-1 resize-none rounded-lg border bg-black/40 p-3 font-mono text-[11px] leading-relaxed outline-none focus:border-white/30"
                            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                          />
                        ) : (
                          <label
                            className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-5 text-center"
                            style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-subtle)' }}
                          >
                            <Upload className="mb-2 h-6 w-6" style={{ color: 'var(--accent-primary)' }} />
                            <span className="text-xs font-semibold">Drop UI screenshot</span>
                            <span className="mt-1 font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                              PNG / JPG / WebP
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageSelect(e.target.files?.[0] ?? null)}
                            />
                            {imagePreviewUrl && (
                              <img
                                src={imagePreviewUrl}
                                alt="Uploaded preview"
                                className="mt-3 max-h-36 rounded border object-contain"
                                style={{ borderColor: 'var(--border-strong)' }}
                              />
                            )}
                          </label>
                        )}

                        {/* Compact 16-theme swatch grid */}
                        <div className="mt-3 border-t pt-3" style={{ borderColor: 'var(--border-hairline)' }}>
                          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                            <span>16 Redesign Themes</span>
                            <span>{REDESIGN_THEMES.find((t) => t.id === redesignTheme)?.name}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {REDESIGN_THEMES.map((rt) => (
                              <button
                                key={rt.id}
                                type="button"
                                onClick={() => handleRestyle(rt.id)}
                                title={`${rt.name} (${rt.polarity} · bg ${rt.bg}, accent ${rt.dot})`}
                                className="tactile-press flex h-6 w-6 items-center justify-center rounded-md border cursor-pointer"
                                style={{
                                  borderColor: rt.id === redesignTheme ? 'var(--accent-primary)' : 'var(--border-hairline)',
                                  background: rt.id === redesignTheme ? 'var(--bg-elevated)' : 'var(--bg-subtle)',
                                }}
                              >
                                <span
                                  className="h-3.5 w-3.5 rounded-full border border-white/25"
                                  style={{ background: `linear-gradient(135deg, ${rt.bg} 48%, ${rt.dot} 48%)` }}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <MagneticButton
                          type="button"
                          variant="primary"
                          className="mt-4 w-full py-2.5"
                          disabled={isAnalyzing}
                          onClick={() => handleAnalyze()}
                        >
                          {isAnalyzing ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Scanning ({elapsedSeconds.toFixed(1)}s)
                            </>
                          ) : (
                            <>
                              <Zap className="h-3.5 w-3.5" /> Analyze &amp; Redesign
                            </>
                          )}
                        </MagneticButton>

                        {/* Improvement Level Selector (4 Levels including locked L4 Premium) */}
                        <div className="mt-3 border-t pt-3" style={{ borderColor: 'var(--border-hairline)' }}>
                          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                            <span>Improvement Level</span>
                            <span style={{ color: improvementLevel === 'premium' ? '#fbbf24' : 'var(--accent-primary)' }}>
                              {improvementLevel === 'polish'
                                ? 'Color & UI Only'
                                : improvementLevel === 'balanced'
                                ? 'UI + Some Content'
                                : improvementLevel === 'complete'
                                ? 'Rebuild + Motion & SVG'
                                : 'Premium · Cinematic FX'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                            {([
                              { id: 'polish', title: 'L1 · Color & UI', sub: 'Guest · Free', locked: false },
                              { id: 'balanced', title: 'L2 · + Content', sub: currentUser ? 'Copy & UI' : 'Login required', locked: !currentUser },
                              { id: 'complete', title: 'L3 · Rebuild', sub: currentUser ? 'Motion + SVG' : 'Login required', locked: !currentUser },
                              {
                                id: 'premium',
                                title: 'L4 · Premium',
                                sub:
                                  currentUser?.role === 'premium'
                                    ? `${currentUser.premium_uses_left} / ${currentUser.premium_uses_total} left`
                                    : 'PRO · 50 uses',
                                locked: currentUser?.role !== 'premium' || (currentUser?.premium_uses_left ?? 0) <= 0,
                              },
                            ] as Array<{ id: ImprovementLevel; title: string; sub: string; locked: boolean }>).map((lvl) => {
                              const active = improvementLevel === lvl.id;
                              const isPrem = lvl.id === 'premium';
                              return (
                                <button
                                  key={lvl.id}
                                  type="button"
                                  onClick={() => handleLevelChange(lvl.id)}
                                  className="tactile-press relative flex flex-col items-start rounded-lg border px-2.5 py-2 text-left cursor-pointer"
                                  style={{
                                    borderColor: active
                                      ? isPrem ? '#fbbf24' : 'var(--accent-primary)'
                                      : isPrem ? 'rgba(251, 191, 36, 0.45)' : 'var(--border-hairline)',
                                    background: active
                                      ? isPrem ? 'rgba(251, 191, 36, 0.16)' : 'var(--accent-glow)'
                                      : isPrem ? 'rgba(251, 191, 36, 0.06)' : 'var(--bg-subtle)',
                                  }}
                                >
                                  <span className="flex w-full items-center justify-between gap-1 font-mono text-[10px] font-bold" style={{ color: isPrem ? '#fbbf24' : active ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                    <span>{lvl.title}</span>
                                    {lvl.locked
                                      ? <Lock className="h-3 w-3 shrink-0" />
                                      : isPrem
                                      ? <Unlock className="h-3 w-3 shrink-0" />
                                      : null}
                                  </span>
                                  <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
                                    {lvl.sub}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </SpotlightCard>
                    )}

                    {/* RIGHT COLLAPSIBLE PANE: EVILCHARTS + FLAWS INSPECTOR */}
                    {rightPaneOpen && (
                      <SpotlightCard
                        className={`flex flex-col p-4 ${leftPaneOpen ? 'xl:col-span-6' : 'xl:col-span-12'}`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
                            02 // UX Score &amp; Flaws
                          </span>
                          <span className="font-mono text-[11px]" style={{ color: 'var(--accent-primary)' }}>
                            {auditResult ? `${auditResult.overall_score}/100` : '--'}
                          </span>
                        </div>

                        <EvilUXRadarChart scores={auditResult?.scores ?? null} theme={activeTheme} />

                        <div className="my-3 grid grid-cols-2 gap-1.5">
                          {scoreCards.map((card) => {
                            const val = auditResult ? auditResult.scores[card.field] : null;
                            const selected = categoryFilter === card.key;
                            return (
                              <button
                                key={card.key}
                                type="button"
                                onClick={() =>
                                  setCategoryFilter((cur) => (cur === card.key ? null : card.key))
                                }
                                className="tactile-press rounded-lg border px-2.5 py-1.5 text-left cursor-pointer"
                                style={{
                                  borderColor: selected ? card.color : 'var(--border-hairline)',
                                  background: selected ? 'var(--bg-elevated)' : 'var(--bg-subtle)',
                                }}
                              >
                                <div className="flex items-center justify-between text-[10px]">
                                  <span style={{ color: 'var(--text-muted)' }}>{card.key}</span>
                                  <span className="font-mono font-bold" style={{ color: card.color }}>
                                    {val !== null ? `${val}%` : '--'}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <FlawBoard
                          critiques={auditResult?.critiques ?? []}
                          isScanning={isAnalyzing}
                          categoryFilter={categoryFilter}
                          onClearCategory={() => setCategoryFilter(null)}
                          tone={tone}
                          onToneChange={handleToneChange}
                        />
                      </SpotlightCard>
                    )}
                    </div>

                    {/* FULL-WIDTH DISPLAY SCREEN BELOW (like previous website design) */}
                    <div className="w-full">
                      <ComparisonBoard
                        beforeHtml={beforePreviewHtml}
                        beforeImageUrl={inputMode === 'image' ? imagePreviewUrl : null}
                        afterHtml={afterPreviewHtml}
                        hasResult={Boolean(afterPreviewHtml)}
                        isAnalyzing={isAnalyzing}
                        isRefining={isRefining}
                        isRestyling={isRestyling}
                        elapsedSeconds={elapsedSeconds}
                        onRefine={handleRefine}
                        onOpenCode={() => setCodeModalOpen(true)}
                        onDownload={handleDownload}
                      />
                    </div>
                  </div>
                )}

                {workspaceTab === 'canvas' && (
                  <ComparisonBoard
                    beforeHtml={beforePreviewHtml}
                    beforeImageUrl={inputMode === 'image' ? imagePreviewUrl : null}
                    afterHtml={afterPreviewHtml}
                    hasResult={Boolean(afterPreviewHtml)}
                    isAnalyzing={isAnalyzing}
                    isRefining={isRefining}
                    isRestyling={isRestyling}
                    elapsedSeconds={elapsedSeconds}
                    onRefine={handleRefine}
                    onOpenCode={() => setCodeModalOpen(true)}
                    onDownload={handleDownload}
                  />
                )}

                {workspaceTab === 'audit' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <SpotlightCard className="p-5 lg:col-span-5">
                        <div className="mb-2 flex items-center justify-between font-mono text-xs uppercase">
                          <span>UX Radar Telemetry</span>
                          <span style={{ color: 'var(--accent-primary)' }}>UX Metrics</span>
                        </div>
                        <EvilUXRadarChart scores={auditResult?.scores ?? null} theme={activeTheme} />
                      </SpotlightCard>

                      <SpotlightCard className="flex flex-col justify-between p-5 lg:col-span-7">
                        <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {scoreCards.map((card) => {
                            const val = auditResult ? auditResult.scores[card.field] : null;
                            return (
                              <button
                                key={card.key}
                                type="button"
                                onClick={() =>
                                  setCategoryFilter((cur) => (cur === card.key ? null : card.key))
                                }
                                className="tactile-press rounded-lg border p-3 text-left cursor-pointer"
                                style={{
                                  borderColor: categoryFilter === card.key ? card.color : 'var(--border-hairline)',
                                  background: 'var(--bg-subtle)',
                                }}
                              >
                                <div className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                                  {card.key}
                                </div>
                                <div className="mt-1 font-display text-2xl font-bold" style={{ color: card.color }}>
                                  {val !== null ? `${val}%` : '--'}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <EvilScoreBarChart scores={auditResult?.scores ?? null} theme={activeTheme} />
                      </SpotlightCard>
                    </div>

                    <SpotlightCard className="p-5">
                      <FlawBoard
                        critiques={auditResult?.critiques ?? []}
                        isScanning={isAnalyzing}
                        categoryFilter={categoryFilter}
                        onClearCategory={() => setCategoryFilter(null)}
                        tone={tone}
                        onToneChange={handleToneChange}
                      />
                    </SpotlightCard>
                  </div>
                )}
              </main>

              {/* FLOATING BOTTOM COMMAND DOCK (Raycast / Figma Style) */}
              <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 pl-20">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!dockRefineInput.trim() || !afterPreviewHtml || isRefining) return;
                    handleRefine(dockRefineInput.trim());
                    setDockRefineInput('');
                  }}
                  className="pointer-events-auto relative flex w-full max-w-3xl items-center gap-2 rounded-xl border p-1.5 shadow-2xl backdrop-blur-2xl"
                  style={{
                    borderColor: 'var(--border-strong)',
                    background: 'var(--bg-elevated)',
                  }}
                >
                  {/* 16-Theme Quick Palette Popover */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setPalettePopoverOpen((o) => !o)}
                      title="Switch Redesign Palette (16 styles)"
                      className="tactile-press flex h-9 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[11px] cursor-pointer"
                      style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                    >
                      <Palette className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                      <span className="hidden sm:inline">
                        {REDESIGN_THEMES.find((t) => t.id === redesignTheme)?.name}
                      </span>
                    </button>

                    <AnimatePresence>
                      {palettePopoverOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.96 }}
                          className="absolute bottom-12 left-0 z-50 w-72 rounded-xl border p-3 shadow-2xl"
                          style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}
                        >
                          <div className="mb-2 font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                            Redesign Color Palette (16)
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {REDESIGN_THEMES.map((rt) => (
                              <button
                                key={rt.id}
                                type="button"
                                onClick={() => handleRestyle(rt.id)}
                                className="tactile-press inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] cursor-pointer"
                                style={{
                                  borderColor: rt.id === redesignTheme ? 'var(--accent-primary)' : 'var(--border-hairline)',
                                  background: rt.id === redesignTheme ? 'var(--accent-glow)' : 'var(--bg-subtle)',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                                  style={{ background: `linear-gradient(135deg, ${rt.bg} 48%, ${rt.dot} 48%)` }}
                                />
                                {rt.name}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Quick Refine Prompt Input */}
                  <div className="flex flex-1 items-center gap-2 px-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                    <input
                      type="text"
                      value={dockRefineInput}
                      onChange={(e) => setDockRefineInput(e.target.value)}
                      disabled={!afterPreviewHtml || isRefining}
                      placeholder="Command dock: refine redesign (e.g. 'Make cards 2-column with bold typography')..."
                      className="w-full bg-transparent text-xs outline-none placeholder:text-zinc-500"
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </div>

                  <MagneticButton
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={!dockRefineInput.trim() || !afterPreviewHtml || isRefining}
                  >
                    <Send className="h-3 w-3" /> Refine
                  </MagneticButton>

                  <MagneticButton
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={isAnalyzing}
                    onClick={() => handleAnalyze()}
                  >
                    {isAnalyzing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                    Audit
                  </MagneticButton>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals, Drawers & Toasts */}
      <CodeModal
        open={codeModalOpen}
        code={afterPreviewHtml}
        onClose={() => setCodeModalOpen(false)}
        onDownload={handleDownload}
        onCopied={() => showToast('Redesigned HTML copied to clipboard!')}
      />

      <HistoryDrawer
        open={historyOpen}
        entries={history}
        onClose={() => setHistoryOpen(false)}
        onClear={() => {
          setHistory([]);
          localStorage.removeItem(HISTORY_KEY);
          showToast('Audit history cleared');
        }}
        onRestore={(entry) => {
          setAuditResult(entry.result);
          setTone(entry.tone);
          setRedesignTheme(entry.theme);
          setActiveLabel(entry.label);
          if (entry.inputImageDataUrl) {
            setInputMode('image');
            setImagePreviewUrl(entry.inputImageDataUrl);
          } else {
            setInputMode('html');
            setHtmlInput(entry.inputHtml);
            setBeforePreviewHtml(entry.inputHtml);
          }
          setAfterPreviewHtml(entry.result.redesigned_html);
          showToast(`Restored "${entry.label}"`);
        }}
      />

      {/* Auth / Register / Upgrade Account Modal */}
      <AuthModal
        open={authModalOpen}
        mode={authModalMode}
        token={authToken}
        currentUser={currentUser}
        onModeChange={setAuthModalMode}
        onClose={() => { setAuthModalOpen(false); setPendingLevel(null); }}
        onAuthenticated={handleAuthenticated}
      />

      <ToastBanner message={toast} />
    </div>
  );
}
