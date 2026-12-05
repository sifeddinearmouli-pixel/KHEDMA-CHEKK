import { useEffect, useState, type FormEvent } from 'react';
import { ChevronDown, FileText, Flag, Info, Loader2, Settings, Trash2, UserCheck } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';
import type {
  AnalysisReport,
  CommunityReport,
  Language,
  ThemeMode,
  UserProfile,
} from '../types/khedma.ts';
import { RiskStatusTag } from './RiskGauge.tsx';
import { RevealTitle } from './RevealTitle.tsx';

interface DashboardViewProps {
  t: TranslationBundle;
  user: UserProfile | null;
  authToken: string | null;
  language: Language;
  theme: ThemeMode;
  savedAnalyses: AnalysisReport[];
  hasPendingSave?: boolean;
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onSignOut: () => void;
  onUserUpdated: (user: UserProfile) => void;
  onDeleteAnalysis: (id: string) => void;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (theme: ThemeMode) => void;
}

export function DashboardView({
  t,
  user,
  authToken,
  language,
  theme,
  savedAnalyses,
  hasPendingSave = false,
  onAuthSuccess,
  onSignOut,
  onUserUpdated,
  onDeleteAnalysis,
  onLanguageChange,
  onThemeChange,
}: DashboardViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Morocco');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'saved' | 'reports' | 'settings'>('saved');
  const [myReports, setMyReports] = useState<CommunityReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<AnalysisReport | null>(null);

  // Settings form state
  const [settingsName, setSettingsName] = useState(user?.name || '');
  const [settingsCountry, setSettingsCountry] = useState(user?.country || 'Morocco');
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setSettingsName(user.name);
      setSettingsCountry(user.country);
    }
  }, [user]);

  useEffect(() => {
    if (!user || !authToken) {
      setMyReports([]);
      return;
    }
    let active = true;
    async function loadUserReports() {
      try {
        const res = await fetch('/api/reports', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.reports)) {
          setMyReports(data.reports.filter((r: CommunityReport) => r.authorId === user?.id));
        }
      } catch {
        // Ignore transient network errors
      }
    }
    loadUserReports();
    return () => {
      active = false;
    };
  }, [user, authToken]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    if (authLoading) return;
    setAuthError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setAuthError(t.dashboard.authEmailError);
      return;
    }
    if (password.length < 8) {
      setAuthError(t.dashboard.authPasswordError);
      return;
    }
    if (authMode === 'register' && name.trim().length < 2) {
      setAuthError(t.dashboard.authNameError);
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        authMode === 'login'
          ? { email, password }
          : {
              email,
              password,
              name,
              country,
              preferredLanguage: language,
              preferredTheme: theme,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || t.errors.network);
        return;
      }
      onAuthSuccess(data.token, data.user);
      setPassword('');
    } catch {
      setAuthError(t.errors.network);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    if (!authToken) return;
    setSettingsSaving(true);
    setSettingsSavedMsg(null);
    setSettingsError(null);
    try {
      const res = await fetch('/api/auth/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: settingsName,
          country: settingsCountry,
          preferredLanguage: language,
          preferredTheme: theme,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSettingsError(data?.error || t.errors.network);
        return;
      }
      if (data?.user) {
        onUserUpdated(data.user);
        setSettingsSavedMsg(t.dashboard.settingsSaved);
      }
    } catch {
      setSettingsError(t.errors.network);
    } finally {
      setSettingsSaving(false);
    }
  }

  async function handleWithdrawReport(reportId: string) {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(reportId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setMyReports((prev) => prev.filter((r) => r.id !== reportId));
      }
    } catch {
      // Ignore transient network error
    }
  }

  if (!user) {
    return (
      <section aria-labelledby="dashboard-auth-heading" className="max-w-lg mx-auto py-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <RevealTitle
              id="dashboard-auth-heading"
              as="h2"
              text={t.dashboard.authTitle}
              className="text-xl font-semibold"
            />
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.dashboard.authSubtitle}
            </p>
          </div>

          {hasPendingSave && (
            <div className="p-3 rounded-lg border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 text-xs text-teal-900 dark:text-teal-200 flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.dashboard.pendingSaveNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors ${
                authMode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.dashboard.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors ${
                authMode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.dashboard.registerTab}
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
            {authMode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.dashboard.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.dashboard.countryLabel}
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.dashboard.emailLabel}
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.dashboard.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={8}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white transition-colors"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{authMode === 'login' ? t.dashboard.loginTab : t.dashboard.registerTab}</span>
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <RevealTitle
            id="dashboard-heading"
            as="h2"
            text={t.dashboard.title}
            className="text-2xl font-semibold tracking-tight"
          />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <UserCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <span className="font-medium text-slate-900 dark:text-slate-100">{user.name}</span>
          <span aria-hidden="true">·</span>
          <span>{user.country}</span>
          <button
            type="button"
            onClick={onSignOut}
            className="ms-2 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {t.actions.signOut}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('saved')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'saved'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.dashboard.savedAnalysesTab}</span>
          <span className="font-mono tabular-nums text-slate-400">({savedAnalyses.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'reports'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.dashboard.myReportsTab}</span>
          <span className="font-mono tabular-nums text-slate-400">({myReports.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'settings'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Settings className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.dashboard.settingsTab}</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'saved' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {savedAnalyses.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.noSavedTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {t.dashboard.noSavedBody}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {savedAnalyses.map((item) => (
                <div key={item.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedReport((prev) => (prev?.id === item.id ? null : item))
                        }
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-teal-700 dark:hover:text-teal-400 text-start"
                      >
                        <span>{item.companyName}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                            selectedReport?.id === item.id ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{item.riskScore}/100</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.analysisMode === 'ai' ? 'AI' : 'Demo'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <RiskStatusTag
                        level={item.riskLevel}
                        label={t.riskLevels[item.riskLevel]}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteAnalysis(item.id)}
                        aria-label={t.actions.delete}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {selectedReport?.id === item.id && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      <p>{item.summary}</p>
                      {item.reasoning.length > 0 && (
                        <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-1">
                          {item.reasoning.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {myReports.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.noReportsTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {t.dashboard.noReportsBody}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myReports.map((rep) => (
                <div key={rep.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {rep.companyOrAlias}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{t.reports.statusLabels[rep.moderationStatus]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono" dir="ltr">
                        {rep.websiteOrContact}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                      {rep.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleWithdrawReport(rep.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-red-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.actions.delete}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.dashboard.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.dashboard.countryLabel}
                </label>
                <input
                  type="text"
                  value={settingsCountry}
                  onChange={(e) => setSettingsCountry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.dashboard.languagePrefLabel}
                </label>
                <div className="inline-flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['en', 'fr', 'ar'] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onLanguageChange(lang)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md uppercase ${
                        language === lang
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.dashboard.themePrefLabel}
                </label>
                <div className="inline-flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['light', 'dark'] as ThemeMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onThemeChange(mode)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                        theme === mode
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {mode === 'light' ? t.actions.switchLight : t.actions.switchDark}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {settingsError && (
              <div role="alert" className="text-xs text-red-700 dark:text-red-400">
                {settingsError}
              </div>
            )}

            {settingsSavedMsg && (
              <div className="text-xs text-emerald-700 dark:text-emerald-400">
                {settingsSavedMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={settingsSaving}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
            >
              {settingsSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{t.actions.saveSettings}</span>
            </button>
          </form>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.mvpFreeTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.dashboard.mvpFreeBody}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
