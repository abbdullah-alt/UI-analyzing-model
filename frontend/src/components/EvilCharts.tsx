import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { ScoresBreakdown, StudioThemeConfig } from '../types';

interface EvilChartsProps {
  scores: ScoresBreakdown | null;
  theme: StudioThemeConfig;
}

const DEFAULT_SCORES: ScoresBreakdown = {
  contrast: 0,
  hierarchy: 0,
  spacing: 0,
  responsiveness: 0,
};

export const EvilUXRadarChart: React.FC<EvilChartsProps> = ({ scores, theme }) => {
  const s = scores ?? DEFAULT_SCORES;
  const hasData = scores !== null;

  const data = [
    { metric: hasData ? `Contrast ${s.contrast}%` : 'Contrast', current: s.contrast, target: 94 },
    { metric: hasData ? `Hierarchy ${s.hierarchy}%` : 'Hierarchy', current: s.hierarchy, target: 92 },
    { metric: hasData ? `Spacing ${s.spacing}%` : 'Spacing', current: s.spacing, target: 95 },
    { metric: hasData ? `Responsive ${s.responsiveness}%` : 'Responsive', current: s.responsiveness, target: 96 },
  ];

  const primary = theme.orbColors[0];
  const secondary = theme.orbColors[1];

  return (
    <div className="relative flex flex-col">
      <div className="relative h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <defs>
              <filter id="evilGlowPrimary" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="evilRadarFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={primary} stopOpacity={0.65} />
                <stop offset="100%" stopColor={secondary} stopOpacity={0.28} />
              </linearGradient>
            </defs>
            <PolarGrid stroke="rgba(255,255,255,0.22)" gridType="polygon" />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: 'var(--text-primary)', fontSize: 11, fontWeight: 600 }}
            />
            <PolarRadiusAxis
              angle={45}
              domain={[0, 100]}
              tickCount={5}
              tick={{ fill: 'var(--text-muted)', fontSize: 9 }}
              axisLine={false}
            />
            {hasData && (
              <Radar
                name="Redesign Target"
                dataKey="target"
                stroke={secondary}
                strokeWidth={2}
                strokeDasharray="4 4"
                fill={secondary}
                fillOpacity={0.14}
              />
            )}
            <Radar
              name="Original UI"
              dataKey="current"
              stroke={primary}
              strokeWidth={3}
              fill="url(#evilRadarFill)"
              filter="url(#evilGlowPrimary)"
              dot={{ r: 5, fill: primary, stroke: '#09090b', strokeWidth: 1.5 }}
              activeDot={{ r: 6.5, fill: '#fff', stroke: primary, strokeWidth: 2 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                borderRadius: '12px',
                fontSize: '12px',
                color: 'var(--text-primary)',
                boxShadow: '0 12px 30px -10px rgba(0,0,0,0.65)',
              }}
              itemStyle={{ color: 'var(--text-primary)', fontWeight: 500 }}
              labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
            />
          </RadarChart>
        </ResponsiveContainer>

        {!hasData && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span
              className="rounded-full border px-3 py-1 font-mono text-[11px]"
              style={{
                borderColor: 'var(--border-hairline)',
                background: 'var(--bg-elevated)',
                color: 'var(--text-muted)',
              }}
            >
              Run audit to plot radar
            </span>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-1 flex items-center justify-center gap-5 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: primary }} />
            Original UI
          </span>
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <span className="h-2.5 w-2.5 rounded-full border border-dashed" style={{ borderColor: secondary, backgroundColor: `${secondary}33` }} />
            Redesign Target
          </span>
        </div>
      )}
    </div>
  );
};

export const EvilScoreBarChart: React.FC<EvilChartsProps> = ({ scores, theme }) => {
  const s = scores ?? DEFAULT_SCORES;
  const data = [
    { name: 'Contrast', value: s.contrast, color: theme.orbColors[0] },
    { name: 'Hierarchy', value: s.hierarchy, color: theme.orbColors[1] },
    { name: 'Spacing', value: s.spacing, color: '#f59e0b' },
    { name: 'Responsive', value: s.responsiveness, color: '#10b981' },
  ];

  return (
    <div className="h-36 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <defs>
            <filter id="evilBarGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <XAxis
            dataKey="name"
            tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'var(--bg-subtle)' }}
            contentStyle={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              borderRadius: '10px',
              fontSize: '12px',
              color: 'var(--text-primary)',
              boxShadow: '0 12px 28px -10px rgba(0,0,0,0.7)',
            }}
            itemStyle={{ color: 'var(--text-primary)', fontWeight: 500 }}
            labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
          />
          <Bar dataKey="value" radius={[6, 6, 2, 2]} maxBarSize={32} filter="url(#evilBarGlow)">
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const DEFAULT_TREND_DATA = [
  { metric: 'Contrast', before: 28, after: 96 },
  { metric: 'Hierarchy', before: 41, after: 94 },
  { metric: 'Spacing', before: 35, after: 95 },
  { metric: 'Responsive', before: 22, after: 98 },
];

export const EvilScoreTrendChart: React.FC<{
  data?: Array<{ metric: string; before: number; after: number }>;
}> = ({ data = DEFAULT_TREND_DATA }) => (
  <div className="h-44 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
        <defs>
          <filter id="evilAreaGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="evilBeforeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" stopOpacity={0.42} />
            <stop offset="100%" stopColor="#fb7185" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="evilAfterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a3e635" stopOpacity={0.48} />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border-hairline)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="metric"
          tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            borderRadius: '10px',
            fontSize: '12px',
            color: 'var(--text-primary)',
            boxShadow: '0 12px 28px -10px rgba(0,0,0,0.7)',
          }}
          itemStyle={{ color: 'var(--text-primary)', fontWeight: 500 }}
          labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
        />
        <Area
          type="monotone"
          dataKey="before"
          name="Before (Original)"
          stroke="#fb7185"
          strokeWidth={2}
          strokeDasharray="4 4"
          fill="url(#evilBeforeGrad)"
        />
        <Area
          type="monotone"
          dataKey="after"
          name="After (Redesign)"
          stroke="#a3e635"
          strokeWidth={2.5}
          fill="url(#evilAfterGrad)"
          filter="url(#evilAreaGlow)"
          dot={{ r: 3, fill: '#a3e635', strokeWidth: 0 }}
          activeDot={{ r: 5, fill: '#fff', stroke: '#a3e635', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);
