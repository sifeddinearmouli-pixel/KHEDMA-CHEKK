import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { CompanyVerificationView } from './components/CompanyVerificationView.tsx';
import { CommunityReportsView } from './components/CommunityReportsView.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { OfferAnalyzerView } from './components/OfferAnalyzerView.tsx';
import { PricingMonetizationView } from './components/PricingMonetizationView.tsx';
import { RevealTitle } from './components/RevealTitle.tsx';
import { SplashLoader } from './components/SplashLoader.tsx';
import { WebsiteSafetyView } from './components/WebsiteSafetyView.tsx';
import { WelcomeHelpBanner } from './components/WelcomeHelpBanner.tsx';
import { TRANSLATIONS } from './i18n/translations.ts';
import type {
  AnalysisReport,
  Language,
  ThemeMode,
  UserProfile,
} from './types/khedma.ts';

type WorkspaceTab = 'analyzer' | 'companies' | 'website' | 'reports' | 'pricing' | 'dashboard';

function detectInitialLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en';
  const code = (navigator.language || 'en').toLowerCase();
  if (code.startsWith('fr')) return 'fr';
  if (code.startsWith('ar')) return 'ar';
  return 'en';
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);
  const [language, setLanguage] = useState<Language>(detectInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('analyzer');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [platformCounts, setPlatformCounts] = useState({ verifiedCompanies: 6, communityReports: 3 });

  // Auth token kept strictly in React memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [savedAnalyses, setSavedAnalyses] = useState<AnalysisReport[]>([]);
  const [currentReport, setCurrentReport] = useState<AnalysisReport | null>(null);
  const [pendingSaveReport, setPendingSaveReport] = useState<AnalysisReport | null>(null);

  const t = TRANSLATIONS[language];

  // Sync HTML lang, dir (RTL for Arabic), and dark class
  useEffect(() => {
    const html = document.documentElement;
    html.lang = language;
    html.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        }
        if (typeof data?.verifiedCompanies === 'number' && typeof data?.communityReports === 'number') {
          setPlatformCounts({
            verifiedCompanies: data.verifiedCompanies,
            communityReports: data.communityReports,
          });
        }
      })
      .catch(() => {
        setAiConfigured(false);
      });
  }, []);

  useEffect(() => {
    if (!authToken) {
      setSavedAnalyses([]);
      return;
    }
    fetch('/api/analyses', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.analyses)) {
          setSavedAnalyses(data.analyses);
        }
      })
      .catch(() => {
        // Ignore transient errors
      });
  }, [authToken]);

  async function handleAuthSuccess(token: string, profile: UserProfile) {
    setAuthToken(token);
    setUser(profile);
    if (profile.preferredLanguage) {
      setLanguage(profile.preferredLanguage);
    }
    if (profile.preferredTheme) {
      setTheme(profile.preferredTheme);
    }

    if (pendingSaveReport) {
      const toSave = pendingSaveReport;
      setPendingSaveReport(null);
      try {
        const res = await fetch('/api/analyses/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ report: toSave }),
        });
        if (res.ok) {
          const data = await res.json();
          const saved = data.report || toSave;
          setSavedAnalyses((prev) =>
            prev.some((item) => item.id === saved.id) ? prev : [saved, ...prev]
          );
        }
      } catch {
        // Ignore transient network error
      }
    }
  }

  function handleSignOut() {
    setAuthToken(null);
    setUser(null);
    setSavedAnalyses([]);
    setPendingSaveReport(null);
  }

  async function handleDeleteAnalysis(id: string) {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/analyses/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setSavedAnalyses((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // Ignore transient network error
    }
  }

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'analyzer', label: t.nav.analyzer },
    { id: 'companies', label: t.nav.companies },
    { id: 'website', label: t.nav.website },
    { id: 'reports', label: t.nav.reports },
    { id: 'pricing', label: t.nav.pricing },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {showSplash && (
        <SplashLoader
          durationMs={12000}
          language={language}
          onComplete={() => setShowSplash(false)}
        />
      )}
      {/* Top Bar Contract: [Brand wordmark] — [5 single-line nav links] — [1 primary action] */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('analyzer');
            }}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 text-teal-700 dark:text-teal-400 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M12 2L4 5.5v6c0 5.25 3.4 10.15 8 11.5 4.6-1.35 8-6.25 8-11.5v-6L12 2z" />
              <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{t.brandName}</span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === item.id
                    ? 'border-teal-700 dark:border-teal-400 text-slate-900 dark:text-slate-100'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              {user ? t.nav.dashboard : t.actions.signIn}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip (non-sticky, compact) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto"
      >
        <div className="flex items-center gap-4 px-4 py-2.5 text-xs font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`pb-1 whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === item.id
                  ? 'border-teal-700 dark:border-teal-400 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Workspace Hero & Language / Theme Toolbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
              {t.slogan}
            </p>
            <RevealTitle
              as="h1"
              text={t.heroTitle}
              replayKey={showSplash ? 'splash' : 'ready'}
              className="text-xl sm:text-2xl font-bold tracking-tight"
            />
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Instant Multilingual & Theme Controls */}
          <div className="flex items-center gap-3 self-start lg:self-center shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {(['en', 'fr', 'ar'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    language === lang
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'fr' ? 'FR' : 'AR'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.actions.switchDark : t.actions.switchLight}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{theme === 'light' ? t.actions.switchDark : t.actions.switchLight}</span>
            </button>
          </div>
        </div>

        {/* 4-Column Claim-to-Proof Trust & Safeguards Strip */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
          <dl className="max-w-7xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                {language === 'fr'
                  ? 'Scoring Objectif'
                  : language === 'ar'
                  ? 'تقييم موضوعي للمخاطر'
                  : 'Objective Risk Scale'}
              </dt>
              <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                0 – 100 · LOW / MED / HIGH
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                {language === 'fr'
                  ? 'Inspection Web Sécurisée'
                  : language === 'ar'
                  ? 'فحص الروابط دون فتحها'
                  : 'Non-Executing URL Scan'}
              </dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                HTTPS · DNS · MX · SSRF
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                {language === 'fr'
                  ? 'Entreprises & Signalements'
                  : language === 'ar'
                  ? 'الشركات والبلاغات المسجلة'
                  : 'Verified Registry & Reports'}
              </dt>
              <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {platformCounts.verifiedCompanies} Verified · {platformCounts.communityReports} Reports
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                {language === 'fr'
                  ? 'Couverture Multilingue'
                  : language === 'ar'
                  ? 'دعم اللغات والاتجاه'
                  : 'Multilingual & RTL'}
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                EN · FR · العربية (RTL)
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Main Workspace Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <ErrorBoundary
          title={t.errors.unexpectedTitle}
          body={t.errors.unexpectedBody}
          reloadLabel={t.actions.reload}
        >
          {!showSplash && showWelcome && (
            <WelcomeHelpBanner
              t={t}
              onSelectTab={(tab) => setActiveTab(tab)}
              onDismiss={() => setShowWelcome(false)}
            />
          )}
        {activeTab === 'analyzer' && (
          <OfferAnalyzerView
            t={t}
            language={language}
            aiConfigured={aiConfigured}
            isAuthenticated={Boolean(user)}
            authToken={authToken}
            report={currentReport}
            savedIds={savedAnalyses.map((a) => a.id)}
            onReportChange={setCurrentReport}
            onRequireAuth={(pending) => {
              if (pending) setPendingSaveReport(pending);
              setActiveTab('dashboard');
            }}
            onReportSaved={(saved) =>
              setSavedAnalyses((prev) =>
                prev.some((x) => x.id === saved.id) ? prev : [saved, ...prev]
              )
            }
          />
        )}

        {activeTab === 'companies' && <CompanyVerificationView t={t} />}

        {activeTab === 'website' && <WebsiteSafetyView t={t} />}

        {activeTab === 'reports' && (
          <CommunityReportsView
            t={t}
            authToken={authToken}
            onReportCreated={() =>
              setPlatformCounts((prev) => ({
                ...prev,
                communityReports: prev.communityReports + 1,
              }))
            }
          />
        )}

        {activeTab === 'pricing' && <PricingMonetizationView t={t} />}

        {activeTab === 'dashboard' && (
          <DashboardView
            t={t}
            user={user}
            authToken={authToken}
            language={language}
            theme={theme}
            savedAnalyses={savedAnalyses}
            hasPendingSave={Boolean(pendingSaveReport)}
            onAuthSuccess={handleAuthSuccess}
            onSignOut={handleSignOut}
            onUserUpdated={setUser}
            onDeleteAnalysis={handleDeleteAnalysis}
            onLanguageChange={setLanguage}
            onThemeChange={setTheme}
          />
        )}
        </ErrorBoundary>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{t.footer.tagline}</span>
          <span>{t.footer.privacy}</span>
        </div>
      </footer>
    </div>
  );
}
