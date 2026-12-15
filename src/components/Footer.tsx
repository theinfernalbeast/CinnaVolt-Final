import React from 'react';
import { CinnavoltLogo } from './CinnavoltLogo';

export const Footer: React.FC = () => {
  const handleBackToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="py-12">
      <div className="mx-auto max-w-6xl px-6 flex items-center justify-center">
        <a
          href="#top"
          onClick={handleBackToTop}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded transition-[filter] duration-200 hover:brightness-110 hover:drop-shadow-[0_0_14px_rgba(255,208,0,0.28)]"
          aria-label="Back to top"
        >
          <CinnavoltLogo size="md" />
        </a>
      </div>
    </footer>
  );
};
