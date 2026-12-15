import React, { useEffect, useState } from 'react';
import { CinnavoltLogo } from './CinnavoltLogo';

interface NavbarProps {
  logoRef: React.RefObject<HTMLAnchorElement | null>;
  logoEnergized: boolean;
  onLogoClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onJoinWaitlistClick: () => void;
}

const NAV_LINK_CLASS =
  'py-1 hover:text-[#F8FAFC] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:text-[#F8FAFC]';

export const Navbar: React.FC<NavbarProps> = ({
  logoRef,
  logoEnergized,
  onLogoClick,
  onJoinWaitlistClick,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled
          ? 'bg-[#06060A]/98 shadow-[0_10px_32px_rgba(0,0,0,0.55)]'
          : 'bg-[#06060A]/90'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-5 sm:px-6">
        <a
          ref={logoRef}
          href="#top"
          onClick={onLogoClick}
          className="py-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded"
          aria-label="Cinnavolt home — trigger electric volt"
        >
          <CinnavoltLogo
            size="sm"
            className={`transition-[filter] duration-150 ${
              logoEnergized
                ? 'brightness-125 drop-shadow-[0_0_18px_rgba(255,42,24,0.88)]'
                : 'brightness-100'
            }`}
          />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
        >
          <a href="#product" className={NAV_LINK_CLASS}>
            Product
          </a>
          <a href="#idea" className={NAV_LINK_CLASS}>
            The Idea
          </a>
          <a href="#early-access" className={NAV_LINK_CLASS}>
            USA Launch
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onJoinWaitlistClick}
            className="group relative overflow-hidden inline-flex items-center justify-center min-h-[38px] rounded-lg bg-gradient-to-r from-[#FFD000] to-[#FF8A00] px-4 py-2 text-xs font-bold text-[#06060A] shadow-[0_0_18px_rgba(255,190,0,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:brightness-110 hover:shadow-[0_0_24px_rgba(255,190,0,0.34)] active:translate-y-0 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-500 group-hover:translate-x-[320%]"
            />
            <span className="relative">Join Waitlist</span>
          </button>
        </div>
      </div>
    </header>
  );
};
