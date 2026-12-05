import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Building2, GlobeLock, ShieldCheck, X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';

interface WelcomeHelpBannerProps {
  t: TranslationBundle;
  onSelectTab: (tab: 'analyzer' | 'companies' | 'website') => void;
  onDismiss: () => void;
}

export function WelcomeHelpBanner({
  t,
  onSelectTab,
  onDismiss,
}: WelcomeHelpBannerProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.aside
      aria-label={t.welcome.kicker}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-xl border border-teal-200 dark:border-teal-800/70 bg-gradient-to-br from-white via-teal-50/60 to-slate-50 dark:from-slate-900 dark:via-teal-950/30 dark:to-slate-950 p-5 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.welcome.kicker}</span>
          </div>

          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-snug">
            {t.welcome.headline}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {t.welcome.body}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSelectTab('analyzer');
                window.setTimeout(() => {
                  const el = document.getElementById('analyzer-content');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  el?.focus();
                }, 60);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.welcome.ctaOffer}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('companies');
                window.setTimeout(() => {
                  const el = document.getElementById('company-search-input');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  el?.focus();
                }, 80);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
            >
              <Building2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>{t.welcome.ctaCompany}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('website');
                window.setTimeout(() => {
                  const el = document.getElementById('website-url-input');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  el?.focus();
                }, 80);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
            >
              <GlobeLock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>{t.welcome.ctaWebsite}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.welcome.dismiss}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.aside>
  );
}
