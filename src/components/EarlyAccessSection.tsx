import React from 'react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { EarlyAccessForm } from './EarlyAccessForm';
import type { WaitlistSource } from '../lib/waitlist';

interface EarlyAccessSectionProps {
  footerInputRef: React.RefObject<HTMLInputElement | null>;
  submittedEmail: string | null;
  shouldReduceMotion: boolean;
  onSuccess: (email: string, source: WaitlistSource) => Promise<void> | void;
  onReset: () => void;
}

export const EarlyAccessSection: React.FC<EarlyAccessSectionProps> = ({
  footerInputRef,
  submittedEmail,
  shouldReduceMotion,
  onSuccess,
  onReset,
}) => {
  const { ref, visible } = useInViewOnce<HTMLDivElement>({
    threshold: 0.25,
    disabled: shouldReduceMotion,
  });

  return (
    <section id="early-access" className="py-20 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-6">
        <div
          ref={ref}
          className={`group relative overflow-hidden rounded-2xl bg-[#0F0E17] p-7 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-8 lg:gap-12 text-center sm:text-left transition-[opacity,transform,background-color,box-shadow] duration-500 ease-out hover:bg-[#12111C] hover:shadow-[0_22px_54px_rgba(0,0,0,0.5)] ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(255,140,0,0.08),transparent_70%)] blur-2xl transition-opacity duration-500 opacity-80 group-hover:opacity-100"
          />

          <div className="relative max-w-lg mx-auto sm:mx-0">
            <p className="text-xs font-semibold tracking-wide text-[#FFD000]">
              Pre-Launch Waitlist · United States
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
              Be first when Cinnavolt drops.
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
              Leave your email for early-access launch pricing and first-shipment availability across the USA.
            </p>
          </div>

          <div className="relative w-full lg:w-auto lg:min-w-[420px] flex justify-center sm:justify-start lg:justify-end">
            <EarlyAccessForm
              id="waitlist-signup"
              source="waitlist-band"
              inputRef={footerInputRef}
              submittedEmail={submittedEmail}
              onSuccess={onSuccess}
              onReset={onReset}
              compact
            />
          </div>
        </div>
      </div>
    </section>
  );
};
