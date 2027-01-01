export type CritiqueCategory = 'Contrast' | 'Hierarchy' | 'Spacing' | 'Responsiveness';
export type CritiqueSeverity = 'Critical' | 'Moderate' | 'Polish';
export type AuditTone = 'constructive' | 'brutal';
export type ImprovementLevel = 'polish' | 'balanced' | 'complete' | 'premium';
export type UserRole = 'normal' | 'premium';
export type StudioThemeId = 'cyber' | 'kyoto' | 'mint' | 'solar';

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  premium_uses_total: number;
  premium_uses_left: number;
  created_at?: string | null;
}

export interface ScoresBreakdown {
  contrast: number;
  hierarchy: number;
  spacing: number;
  responsiveness: number;
}

export interface CritiqueItem {
  category: CritiqueCategory;
  severity: CritiqueSeverity;
  line_number?: number | null;
  code_snippet?: string | null;
  roast: string;
  fix: string;
}

export interface UIAuditResponse {
  overall_score: number;
  scores: ScoresBreakdown;
  critiques: CritiqueItem[];
  redesigned_html: string;
  is_mock: boolean;
  model_used?: string | null;
  audit_id?: number | null;
  premium_uses_left?: number | null;
  premium_uses_total?: number | null;
}

export interface RestyleResponse {
  redesigned_html: string;
  is_mock: boolean;
  model_used?: string | null;
  audit_id?: number | null;
  premium_uses_left?: number | null;
  premium_uses_total?: number | null;
}

export interface AuditHistoryEntry {
  id: string;
  timestamp: string;
  label: string;
  tone: AuditTone;
  theme: string;
  inputHtml: string;
  inputImageDataUrl?: string | null;
  result: UIAuditResponse;
}

export interface StudioThemeConfig {
  id: StudioThemeId;
  name: string;
  shortName: string;
  meta: string;
  polarity: 'Dark' | 'Light';
  bgSwatch: string;
  accentSwatch: string;
  shaderColors: [string, string, string, string];
  orbColors: [string, string, string];
}

export interface RedesignThemeOption {
  id: string;
  name: string;
  bg: string;
  dot: string;
  polarity: 'Dark' | 'Light';
}
