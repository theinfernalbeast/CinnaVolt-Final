import React, { Suspense, lazy, useRef, useState } from 'react';
import { KEY_SPECS } from '../constants/launch';
import { useHeroScrollProgress } from '../hooks/useHeroScrollProgress';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { BottleStaticCutout } from './BottleStaticCutout';
import { EarlyAccessForm } from './EarlyAccessForm';
import type { WaitlistSource } from '../lib/waitlist';

const CinnavoltBottleShowcase = lazy(() => import('./CinnavoltBottleShowcase'));

interface HeroSectionProps {
  heroInputRef: React.RefObject<HTMLInputElement | null>;
  submittedEmail: string | null;
  shouldReduceMotion: boolean;
  onSuccess: (email: string, source: WaitlistSource) => Promise<void> | void;
  onReset: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroInputRef,
  submittedEmail,
  shouldReduceMotion,
  onSuccess,
  onReset,
}) => {
  const heroStageRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const [activeSpec, setActiveSpec] = useState<string | null>(null);

  const heroScrollValue = useHeroScrollProgress(heroStageRef, shouldReduceMotion);
  const { ref: specsRef, visible: specsVisible } = useInViewOnce<HTMLDivElement>({
    threshold: 0.25,
    disabled: shouldReduceMotion,
  });

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse') return;
    const stage = heroStageRef.current;
    const orb = spotlightRef.current;
    if (!stage || !orb) return;

    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    orb.style.transform = `translate3d(${x - 210}px, ${y - 210}px, 0)`;
    orb.style.opacity = '1';
  };

  const handleHeroPointerLeave = () => {
    const orb = spotlightRef.current;
    if (orb) orb.style.opacity = '0';
  };

  return (
    <section
      id="product"
      ref={heroStageRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative overflow-hidden scroll-mt-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_52%_at_76%_42%,rgba(255,107,0,0.045),transparent_70%),radial-gradient(ellipse_40%_45%_at_18%_18%,rgba(56,189,248,0.025),transparent_65%)]"
      />

      {/* Subtle cursor-tracking ambient highlight on desktop */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute top-0 left-0 w-[420px] h-[420px] rounded-full opacity-0 transition-opacity duration-300 bg-[radial-gradient(circle,rgba(255,175,30,0.048),transparent_68%)]"
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
          <div className="lg:col-span-7 flex flex-col items-center text-center sm:items-start sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-medium tracking-wide text-[#A1A1AA]">
              <span className="text-[#FFD000] font-semibold">Upcoming USA Launch</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">75 mL (2.5 fl oz)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">200 mg Caffeine</span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.55rem,5.2vw,4.35rem)] sm:text-[clamp(2.75rem,5.2vw,4.35rem)] font-extrabold uppercase leading-[0.96] tracking-tight text-[#F8FAFC]">
              The Kick of Cinnamon.{' '}
              <span className="bg-gradient-to-r from-[#FFE135] via-[#FFAE00] to-[#FF4500] bg-clip-text text-transparent">
                Pure Electric Drive.
              </span>
            </h1>

            <p className="mt-5 max-w-xl mx-auto sm:mx-0 text-base sm:text-lg leading-relaxed text-[#B4B4BE]">
              Cinnavolt is a pocket-sized 75 mL energy shot built around a sharp cinnamon kick and 200 mg of natural caffeine. No oversized cans, no filler — arriving soon in the USA.
            </p>

            <div className="mt-8 w-full flex justify-center sm:justify-start">
              <EarlyAccessForm
                id="hero-signup"
                source="hero"
                inputRef={heroInputRef}
                submittedEmail={submittedEmail}
                onSuccess={onSuccess}
                onReset={onReset}
              />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <Suspense
              fallback={
                <div className="relative flex items-center justify-center w-full">
                  <div className="relative w-full max-w-[310px] h-[320px] sm:h-[380px] flex items-center justify-center">
                    <BottleStaticCutout />
                  </div>
                </div>
              }
            >
              <CinnavoltBottleShowcase scrollProgress={heroScrollValue} />
            </Suspense>
          </div>
        </div>

        <div
          ref={specsRef}
          className={`mt-16 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 transition-[opacity,transform] duration-500 ease-out ${
            specsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
          }`}
        >
          {KEY_SPECS.map((spec) => {
            const isSelected = activeSpec === spec.label;

            return (
              <button
                key={spec.label}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setActiveSpec((prev) => (prev === spec.label ? null : spec.label))
                }
                className={`group relative overflow-hidden flex flex-col items-center text-center sm:items-start sm:text-left rounded-xl px-4 sm:px-5 py-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
                  isSelected
                    ? 'bg-[#161422] shadow-[0_14px_32px_rgba(0,0,0,0.45)]'
                    : 'bg-[#0E0E15] hover:bg-[#14131E] hover:shadow-[0_12px_28px_rgba(0,0,0,0.35)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#FFD000]/65 to-transparent transition-opacity duration-200 ${
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                />
                <span
                  className={`font-display text-2xl min-[380px]:text-3xl sm:text-4xl font-bold tracking-tight tabular-nums transition-colors duration-200 ${
                    isSelected
                      ? 'text-[#FFE135]'
                      : 'text-[#F8FAFC] group-hover:text-[#FFE135]'
                  }`}
                >
                  {spec.value}
                </span>
                <span className="mt-1 text-xs sm:text-sm text-[#A1A1AA] transition-colors duration-200 group-hover:text-[#D4D4D8]">
                  {spec.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
