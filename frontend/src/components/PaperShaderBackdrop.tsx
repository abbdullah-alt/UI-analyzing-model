import React, { Component, ReactNode } from 'react';
import { GrainGradient } from '@paper-design/shaders-react';
import { StudioThemeConfig } from '../types';

class ShaderBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface PaperShaderBackdropProps {
  theme: StudioThemeConfig;
  mode?: 'hero' | 'workspace';
}

export const PaperShaderBackdrop: React.FC<PaperShaderBackdropProps> = ({ theme, mode = 'hero' }) => {
  const isLight = theme.polarity === 'Light';
  const fallback = (
    <div
      className="h-full w-full"
      style={{
        background: `radial-gradient(circle at 70% 30%, ${theme.shaderColors[2]}66, transparent 55%), ${theme.bgSwatch}`,
      }}
    />
  );

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <ShaderBoundary fallback={fallback}>
        <GrainGradient
          className="h-full w-full"
          colors={[theme.shaderColors[1], theme.shaderColors[2], theme.shaderColors[3]]}
          colorBack={theme.bgSwatch}
          softness={0.55}
          intensity={mode === 'hero' ? 0.55 : 0.22}
          noise={0.35}
          shape="corners"
          speed={mode === 'hero' ? 0.35 : 0.12}
          style={{
            opacity: mode === 'hero' ? (isLight ? 0.55 : 0.88) : isLight ? 0.18 : 0.25,
          }}
        />
      </ShaderBoundary>
    </div>
  );
};
