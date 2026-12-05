import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types/khedma.ts';

interface SplashLoaderProps {
  durationMs?: number;
  language: Language;
  onComplete: () => void;
}

const LOADER_COPY: Record<Language, { tagline: string; skip: string; loading: string }> = {
  en: {
    tagline: 'Before You Apply. Before You Trust. Check It.',
    skip: 'Skip intro',
    loading: 'Initializing verification workspace',
  },
  fr: {
    tagline: 'Avant de postuler. Avant de faire confiance. Vérifiez.',
    skip: 'Passer',
    loading: 'Initialisation de l’espace de vérification',
  },
  ar: {
    tagline: 'قبل أن تتقدم. قبل أن تثق. تحقق أولاً.',
    skip: 'تخطي',
    loading: 'جاري تهيئة مساحة التحقق',
  },
};

export function SplashLoader({
  durationMs = 12000,
  language,
  onComplete,
}: SplashLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const fadingRef = useRef(false);

  const copy = LOADER_COPY[language];

  function handleSkip() {
    if (fadingRef.current) return;
    fadingRef.current = true;
    setFadingOut(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 180);
  }

  useEffect(() => {
    let rafId = 0;
    let fadeTimer = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / durationMs);
      setProgress(ratio);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!fadingRef.current) {
        fadingRef.current = true;
        setFadingOut(true);
        fadeTimer = window.setTimeout(() => {
          onCompleteRef.current();
        }, 450);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(rafId);
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [durationMs]);

  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const percent = Math.round(progress * 100);
  const remainingSeconds = Math.max(0, Math.ceil((durationMs * (1 - progress)) / 1000));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="KHEDMA CHECK"
      className={`fixed inset-0 z-50 overflow-y-auto flex flex-col items-center justify-center px-6 py-8 bg-[#061018] text-slate-100 transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(20, 184, 166, 0.11) 0%, rgba(15, 118, 110, 0.06) 40%, rgba(6, 16, 24, 1) 76%)',
      }}
    >
      {/* Center Progressive Emerald-Teal Circle & Logo */}
      <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80">
        <svg
          viewBox="0 0 280 280"
          className="w-full h-full -rotate-90"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="khedma-teal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0F766E" />
              <stop offset="45%" stopColor="#14B8A6" />
              <stop offset="85%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>

          {/* Subtle outer hairline */}
          <circle
            cx="140"
            cy="140"
            r="130"
            fill="none"
            stroke="rgba(45, 212, 191, 0.10)"
            strokeWidth="1"
          />

          {/* Track ring */}
          <circle
            cx="140"
            cy="140"
            r={radius}
            fill="none"
            stroke="rgba(45, 212, 191, 0.16)"
            strokeWidth="2.5"
          />

          {/* Progressively drawn teal circle */}
          <circle
            cx="140"
            cy="140"
            r={radius}
            fill="none"
            stroke="url(#khedma-teal-gradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>

        {/* Centered KHEDMA CHECK Brand Logo */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 select-none">
          <div className="mb-3 flex items-center justify-center w-14 h-14 rounded-2xl border border-teal-400/25 bg-[#0A1924]/90 shadow-lg">
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7 text-teal-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              aria-hidden="true"
            >
              <path d="M12 2L4 5.5v6c0 5.25 3.4 10.15 8 11.5 4.6-1.35 8-6.25 8-11.5v-6L12 2z" />
              <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="text-xl sm:text-2xl font-bold tracking-[0.14em] text-slate-50 whitespace-nowrap">
            KHEDMA CHECK
          </div>

          <div className="mt-2.5 flex items-center gap-2 text-xs font-mono tabular-nums text-teal-300/90">
            <span>{String(percent).padStart(2, '0')}%</span>
            <span aria-hidden="true" className="text-teal-500/40">
              ·
            </span>
            <span>{remainingSeconds}s</span>
          </div>
        </div>
      </div>

      {/* Subtle Tagline & Skip Action */}
      <div className="mt-8 flex flex-col items-center gap-4 text-center max-w-md">
        <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-300 text-balance">
          {copy.tagline}
        </p>
        <p className="text-xs text-slate-500">{copy.loading}</p>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-2 px-4 py-1.5 text-xs font-medium rounded-lg border border-teal-400/30 text-teal-300 hover:bg-teal-400/10 transition-colors whitespace-nowrap"
        >
          {copy.skip}
        </button>
      </div>
    </div>
  );
}
