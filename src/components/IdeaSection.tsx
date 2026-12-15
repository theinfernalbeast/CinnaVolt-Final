import React, { useState } from 'react';
import { PRODUCT_IDEAS } from '../constants/launch';
import { useInViewOnce } from '../hooks/useInViewOnce';

interface IdeaSectionProps {
  shouldReduceMotion: boolean;
}

export const IdeaSection: React.FC<IdeaSectionProps> = ({ shouldReduceMotion }) => {
  const [activeIndex, setActiveIndex] = useState<string | null>(null);
  const { ref, visible } = useInViewOnce<HTMLDivElement>({
    threshold: 0.2,
    disabled: shouldReduceMotion,
  });

  return (
    <section id="idea" className="bg-[#0A0A10] py-20 sm:py-24 scroll-mt-16">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div
            className={`lg:col-span-5 text-center sm:text-left transition-[opacity,transform] duration-500 ease-out ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <p className="text-xs font-semibold tracking-wide text-[#FFD000]">
              The Basic Idea
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
              Fast energy with Cinnamon.
            </h2>
            <p className="mt-4 max-w-lg mx-auto sm:max-w-none sm:mx-0 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
              Designed for athletes, builders, and late-night drivers who want immediate warmth, clarity, and caffeine in a single 2.5 fl oz pour.
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            {PRODUCT_IDEAS.map((item, idx) => {
              const delayClass = shouldReduceMotion
                ? ''
                : idx === 1
                  ? 'delay-75'
                  : idx === 2
                    ? 'delay-150'
                    : '';
              const isSelected = activeIndex === item.index;

              return (
                <div
                  key={item.index}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() =>
                    setActiveIndex((prev) => (prev === item.index ? null : item.index))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex((prev) => (prev === item.index ? null : item.index));
                    }
                  }}
                  className={`group relative overflow-hidden w-full rounded-xl p-6 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-6 items-center sm:items-baseline text-center sm:text-left cursor-pointer select-none transition-[background-color,box-shadow,opacity,transform] duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.992] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${delayClass} ${
                    isSelected
                      ? 'bg-[#171525] shadow-[0_14px_34px_rgba(0,0,0,0.45)]'
                      : 'bg-[#11101A] hover:bg-[#161522] hover:shadow-[0_12px_30px_rgba(0,0,0,0.38)]'
                  } ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none hidden sm:block absolute left-0 top-4 bottom-4 w-[2.5px] rounded-full bg-gradient-to-b from-[#FFD000] to-[#FF6B00] transition-opacity duration-200 ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />
                  <div className="sm:col-span-5 flex items-baseline justify-center sm:justify-start gap-2.5 sm:gap-3 transition-transform duration-200 sm:group-hover:translate-x-1">
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors duration-200 ${
                        isSelected
                          ? 'text-[#FFE135]'
                          : 'text-[#FFD000] group-hover:text-[#FFE135]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <h3 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-sm leading-relaxed text-[#A1A1AA] transition-colors duration-200 group-hover:text-[#C8C8D2]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
