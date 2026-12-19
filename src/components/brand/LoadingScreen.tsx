import React, { useEffect, useState } from 'react';
import { VeridianLogo } from './VeridianLogo';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 1050);
    const doneTimer = window.setTimeout(() => onComplete(), 1380);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Preparing your controlled workspace"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F7F7F2] veridian-grid-bg transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <VeridianLogo size="lg" variant="dark" animated />
        <div className="mt-7 w-56 h-[2px] bg-[#E4E8E1] overflow-hidden rounded-full">
          <div className="h-full w-full bg-[#193D35] animate-loading-bar" />
        </div>
        <p className="mt-4 text-xs font-medium tracking-[0.08em] text-[#69736E]">
          Preparing your controlled workspace
        </p>
      </div>
      <div className="absolute bottom-8 text-[11px] tracking-[0.12em] uppercase text-[#69736E]/70">
        Veridian Quality Document Control &middot; Demo Simulation
      </div>
    </div>
  );
};
