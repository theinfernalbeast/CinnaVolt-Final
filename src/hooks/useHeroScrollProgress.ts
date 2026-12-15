import { useEffect, useRef, useState, type RefObject } from 'react';

export function useHeroScrollProgress(
  targetRef: RefObject<HTMLElement | null>,
  disabled = false
): number {
  const [progress, setProgress] = useState(0);
  const currentRef = useRef(0);
  const targetValueRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (disabled) {
      setProgress(0);
      return;
    }

    const computeTarget = () => {
      const el = targetRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height);
      const raw = -rect.top / total;
      return Math.min(1, Math.max(0, raw));
    };

    const tick = () => {
      const diff = targetValueRef.current - currentRef.current;
      if (Math.abs(diff) < 0.002) {
        currentRef.current = targetValueRef.current;
        setProgress(currentRef.current);
        rafRef.current = null;
        return;
      }

      currentRef.current += diff * 0.14;
      setProgress(currentRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetValueRef.current = computeTarget();
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    targetValueRef.current = computeTarget();
    currentRef.current = targetValueRef.current;
    setProgress(currentRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [targetRef, disabled]);

  return progress;
}
