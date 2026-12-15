import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { EarlyAccessSection } from './components/EarlyAccessSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IdeaSection } from './components/IdeaSection';
import { Navbar } from './components/Navbar';
import type { ThunderStormTrigger } from './components/ElectricThunderbolt';
import { useReducedMotion } from './hooks/useReducedMotion';
import {
  clearWaitlistEmail,
  getSavedWaitlistEmail,
  saveWaitlistEmail,
  saveWaitlistToFirestore,
  submitToNetlifyForm,
  type WaitlistSource,
} from './lib/waitlist';

const ElectricThunderbolt = lazy(() =>
  import('./components/ElectricThunderbolt').then((m) => ({
    default: m.ElectricThunderbolt,
  }))
);

export default function App() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(() =>
    getSavedWaitlistEmail()
  );
  const [thunderStorms, setThunderStorms] = useState<ThunderStormTrigger[]>([]);
  const [logoEnergized, setLogoEnergized] = useState(false);

  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const footerInputRef = useRef<HTMLInputElement | null>(null);
  const headerLogoRef = useRef<HTMLAnchorElement | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const surgeTimerRef = useRef<number | null>(null);
  const stormCounterRef = useRef(0);

  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    // Verify Firestore connectivity on boot without blocking initial paint
    void import('./lib/firebase').then((m) => m.testConnection());

    // Pre-warm optional chunks during browser idle time for zero-latency click & 3D interaction
    const prefetch = () => {
      void import('./components/ElectricThunderbolt');
      void import('./components/CinnavoltBottleShowcase');
    };

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let fallbackId: number | null = null;

    if (typeof idleWin.requestIdleCallback === 'function') {
      idleId = idleWin.requestIdleCallback(prefetch, { timeout: 1200 });
    } else {
      fallbackId = window.setTimeout(prefetch, 600);
    }

    return () => {
      if (idleId !== null) idleWin.cancelIdleCallback?.(idleId);
      if (fallbackId !== null) window.clearTimeout(fallbackId);
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
      if (surgeTimerRef.current !== null) window.clearTimeout(surgeTimerRef.current);
    };
  }, []);

  const spawnThunderStorm = useCallback(() => {
    const rect = headerLogoRef.current?.getBoundingClientRect();
    const originX = rect ? rect.left + rect.width * 0.52 : 96;
    const originY = rect ? rect.top + rect.height * 0.52 : 34;

    stormCounterRef.current += 1;
    const nextStorm: ThunderStormTrigger = {
      id: stormCounterRef.current,
      originX,
      originY,
    };

    setThunderStorms((prev) => [...prev.slice(-3), nextStorm]);
  }, []);

  const triggerLogoPulse = useCallback(() => {
    setLogoEnergized(true);
    if (surgeTimerRef.current !== null) {
      window.clearTimeout(surgeTimerRef.current);
    }
    surgeTimerRef.current = window.setTimeout(() => {
      setLogoEnergized(false);
      surgeTimerRef.current = null;
    }, 260);
  }, []);

  const handleEarlyAccessSuccess = useCallback(
    async (email: string, source: WaitlistSource) => {
      await saveWaitlistToFirestore(email, source);
      setSubmittedEmail(email);
      saveWaitlistEmail(email);
      submitToNetlifyForm(email);
      spawnThunderStorm();
      triggerLogoPulse();
    },
    [spawnThunderStorm, triggerLogoPulse]
  );

  const handleEarlyAccessReset = useCallback(() => {
    setSubmittedEmail(null);
    clearWaitlistEmail();
  }, []);

  const scrollToEarlyAccess = useCallback(() => {
    const el = document.getElementById('early-access');
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = window.setTimeout(() => {
        footerInputRef.current?.focus({ preventScroll: true });
        focusTimerRef.current = null;
      }, 360);
    } else {
      heroInputRef.current?.focus();
    }
  }, [shouldReduceMotion]);

  const handleLogoClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();

      if (window.scrollY > 8) {
        window.scrollTo({
          top: 0,
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
        });
      }

      spawnThunderStorm();
      triggerLogoPulse();
    },
    [shouldReduceMotion, spawnThunderStorm, triggerLogoPulse]
  );

  return (
    <div
      id="top"
      className="min-h-screen bg-[#06060A] text-[#F8FAFC] flex flex-col overflow-x-clip"
    >
      {thunderStorms.length > 0 && (
        <Suspense fallback={null}>
          <ElectricThunderbolt
            storms={thunderStorms}
            onWavePulse={triggerLogoPulse}
          />
        </Suspense>
      )}

      <Navbar
        logoRef={headerLogoRef}
        logoEnergized={logoEnergized}
        onLogoClick={handleLogoClick}
        onJoinWaitlistClick={scrollToEarlyAccess}
      />

      <main className="flex-1">
        <HeroSection
          heroInputRef={heroInputRef}
          submittedEmail={submittedEmail}
          shouldReduceMotion={shouldReduceMotion}
          onSuccess={handleEarlyAccessSuccess}
          onReset={handleEarlyAccessReset}
        />

        <IdeaSection shouldReduceMotion={shouldReduceMotion} />

        <EarlyAccessSection
          footerInputRef={footerInputRef}
          submittedEmail={submittedEmail}
          shouldReduceMotion={shouldReduceMotion}
          onSuccess={handleEarlyAccessSuccess}
          onReset={handleEarlyAccessReset}
        />
      </main>

      <Footer />
    </div>
  );
}
