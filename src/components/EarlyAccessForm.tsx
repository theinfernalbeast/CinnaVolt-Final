import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { validateEmail, type WaitlistSource } from '../lib/waitlist';

interface EarlyAccessFormProps {
  id?: string;
  source: WaitlistSource;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  submittedEmail: string | null;
  onSuccess: (email: string, source: WaitlistSource) => Promise<void> | void;
  onReset: () => void;
  compact?: boolean;
}

export const EarlyAccessForm: React.FC<EarlyAccessFormProps> = ({
  id,
  source,
  inputRef,
  submittedEmail,
  onSuccess,
  onReset,
  compact = false,
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const result = validateEmail(email);
    if (!result.valid) {
      setError(result.error ?? 'Enter a valid email address.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSuccess(result.email, source);
      setEmail('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Quota exceeded')) {
        setError('Daily signup capacity reached. Please try again tomorrow.');
      } else {
        setError('Could not save your email right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id={id} className="w-full max-w-md mx-auto sm:mx-0">
      {submittedEmail ? (
        <div
          className="animate-[cv-fade-up_220ms_ease-out] flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-[#FFD000]/35 bg-[#12111B] px-4 py-3.5 text-center sm:text-left shadow-[0_0_24px_rgba(255,208,0,0.08)]"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 sm:gap-3">
            <CheckCircle2
              className="w-5 h-5 text-[#FFD000] shrink-0 sm:mt-0.5"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-semibold text-[#F8FAFC]">
                You are on the USA early-access list.
              </p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Confirmation saved for{' '}
                <span className="text-[#F8FAFC] font-medium">{submittedEmail}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="self-center text-xs font-medium text-[#FFD000] hover:text-[#FFE55C] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded"
          >
            Add another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="w-full">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor={`${id || 'hero'}-email`} className="sr-only">
              Email address for USA early access
            </label>
            <input
              ref={inputRef}
              id={`${id || 'hero'}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              disabled={isSubmitting}
              placeholder="Enter your email for early access"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id || 'hero'}-error` : undefined}
              className="flex-1 min-h-[46px] rounded-lg border border-white/15 bg-[#101018] px-4 py-2.5 text-center sm:text-left text-base sm:text-sm text-[#F8FAFC] placeholder:text-[#71717A] transition-[border-color,box-shadow,background-color] duration-200 hover:border-white/25 focus:border-[#FFD000] focus:bg-[#13131D] focus:outline-none focus:ring-2 focus:ring-[#FFD000]/25 focus:shadow-[0_0_18px_rgba(255,208,0,0.12)] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative overflow-hidden inline-flex items-center justify-center gap-2 min-h-[46px] rounded-lg bg-gradient-to-r from-[#FFD000] via-[#FFAE00] to-[#FF6B00] px-5 py-2.5 text-sm font-bold text-[#06060A] shadow-[0_0_20px_rgba(255,180,0,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:brightness-110 hover:shadow-[0_0_28px_rgba(255,180,0,0.34)] active:translate-y-0 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06060A]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-500 group-hover:translate-x-[320%]"
              />
              <span className="relative">{isSubmitting ? 'Joining...' : 'Get Early Access'}</span>
              <ArrowRight
                className="relative w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          {error ? (
            <p
              id={`${id || 'hero'}-error`}
              role="alert"
              className="animate-[cv-fade-up_180ms_ease-out] mt-2 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-[#FF5757]"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : (
            !compact && (
              <p className="mt-2.5 text-xs text-[#8E8E98] text-center sm:text-left">
                First-batch USA release updates only. Zero spam.
              </p>
            )
          )}
        </form>
      )}
    </div>
  );
};
