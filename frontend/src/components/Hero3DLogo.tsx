import React from 'react';
import { StudioThemeConfig } from '../types';
import { OrbUI } from './OrbUI';

interface Hero3DLogoProps {
  theme: StudioThemeConfig;
  pointer: { x: number; y: number };
}

/**
 * True-3D sculptural OrbUI SmokeRing brand centerpiece (preserve-3d + GPU orbital rings).
 * Shown centered at scroll = 0 when the reel is not playing; glides out to the left
 * as the ExplodedUIStack slides in from the right.
 */
export const Hero3DLogo: React.FC<Hero3DLogoProps> = ({ theme, pointer }) => {
  const c1 = theme.orbColors[0];
  const c2 = theme.orbColors[1];

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      style={{ perspective: '1400px' }}
    >
      {/* Ambient core glow */}
      <div
        className="pointer-events-none absolute h-80 w-80 rounded-full blur-3xl"
        style={{
          background: `radial-gradient(circle, ${c1}38 0%, ${c2}22 45%, transparent 72%)`,
        }}
      />

      {/* 3D Mouse-Parallax Assembly */}
      <div
        className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${pointer.y * -12}deg) rotateY(${pointer.x * 12}deg)`,
          transition: 'transform 140ms ease-out',
        }}
      >
        {/* Orbital Ring 1 (Outer tilted gyro) */}
        <div
          className="animate-orbit-x pointer-events-none absolute h-72 w-72 rounded-full border-2"
          style={{
            borderColor: `${c1}66`,
            borderTopColor: c1,
            borderBottomColor: 'transparent',
            boxShadow: `0 0 24px ${c1}44`,
          }}
        />

        {/* Orbital Ring 2 (Mid counter-rotating gyro) */}
        <div
          className="animate-orbit-y pointer-events-none absolute h-60 w-60 rounded-full border"
          style={{
            borderColor: `${c2}55`,
            borderLeftColor: c2,
            borderRightColor: 'transparent',
            boxShadow: `0 0 20px ${c2}44`,
          }}
        />

        {/* Central 3D OrbUI SmokeRing Glass Sphere */}
        <div
          id="hero-3d-orb-anchor"
          className="relative z-10 flex items-center justify-center"
          style={{ transform: 'translateZ(36px)' }}
        >
          <OrbUI theme={theme} size={196} active />
        </div>
      </div>

      {/* Glowing Floor Reflection */}
      <div
        className="mt-2 h-3 w-48 rounded-full blur-md"
        style={{
          background: `radial-gradient(ellipse, ${c1}55 0%, transparent 72%)`,
        }}
      />
    </div>
  );
};
