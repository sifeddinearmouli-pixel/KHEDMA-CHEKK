import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Flag, Loader2, ShieldAlert } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';
import type { CommunityReport, ReportCategory, ReportChannel } from '../types/khedma.ts';
import { RevealTitle } from './RevealTitle.tsx';

interface CommunityReportsViewProps {
  t: TranslationBundle;
  authToken: string | null;
  onReportCreated: (report: CommunityReport) => void;
}

const CHANNELS: ReportChannel[] = ['whatsapp', 'email', 'website', 'social_media', 'contract'];
const CATEGORIES: ReportCategory[] = [
  'upfront_payment',
  'fake_recruiter',
  'identity_theft',
  'misleading_contract',
  'phishing_site',
];

export function CommunityReportsView({
  t,
  authToken,
  onReportCreated,
}: CommunityReportsViewProps) {
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [filter, setFilter] = useState<'all' | 'verified_pattern' | 'pending_review'>('all');
  const [loading, setLoading] = useState(true);

  // Submission form state
  const [companyOrAlias, setCompanyOrAlias] = useState('');
  const [websiteOrContact, setWebsiteOrContact] = useState('');
  const [country, setCountry] = useState('Morocco');
  const [channel, setChannel] = useState<ReportChannel>('whatsapp');
  const [category, setCategory] = useState<ReportCategory>('upfront_payment');
  const [description, setDescription] = useState('');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [confirmedTruthful, setConfirmedTruthful] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadReports() {
      setLoading(true);
      setLoadError(null);
      try {
        const headers: Record<string, string> = {};
        if (authToken) headers.Authorization = `Bearer ${authToken}`;
        const res = await fetch('/api/reports', { headers });
        if (!res.ok) {
          if (active) setLoadError(t.reports.loadError);
          return;
        }
        const data = await res.json().catch(() => null);
        if (active && Array.isArray(data?.reports)) {
          setReports(data.reports);
        }
      } catch {
        if (active) setLoadError(t.reports.loadError);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReports();
    return () => {
      active = false;
    };
  }, [authToken, reloadNonce, t.reports.loadError]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);

    if (
      companyOrAlias.trim().length < 2 ||
      websiteOrContact.trim().length < 3 ||
      description.trim().length < 25 ||
      evidenceSummary.trim().length < 10
    ) {
      setError(t.reports.fieldsRequiredError);
      return;
    }

    if (!confirmedTruthful) {
      setError(t.reports.attestationRequiredError);
      return;
    }

    setSubmitting(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          companyOrAlias,
          websiteOrContact,
          country,
          channel,
          category,
          description,
          evidenceSummary,
          confirmedTruthful,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.report) {
        setError(data?.error || t.errors.network);
        return;
      }

      const created = data.report as CommunityReport;
      setReports((prev) => [created, ...prev]);
      onReportCreated(created);
      setCompanyOrAlias('');
      setWebsiteOrContact('');
      setDescription('');
      setEvidenceSummary('');
      setConfirmedTruthful(false);
      setSuccess(t.reports.successNotice);
    } catch {
      setError(t.errors.network);
    } finally {
      setSubmitting(false);
    }
  }

  const visibleReports = reports.filter((r) => {
    if (filter === 'all') return true;
    return r.moderationStatus === filter;
  });

  return (
    <section aria-labelledby="reports-heading" className="space-y-6">
      <div className="space-y-1.5">
        <RevealTitle
          id="reports-heading"
          as="h2"
          text={t.reports.title}
          className="text-2xl font-semibold tracking-tight"
        />
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {t.reports.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Feed Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
              {(['all', 'verified_pattern', 'pending_review'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab === 'all'
                    ? t.reports.filterAll
                    : tab === 'verified_pattern'
                    ? t.reports.filterVerified
                    : t.reports.filterPending}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {visibleReports.length}
            </span>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
            {loadError ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-red-700 dark:text-red-300">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
                >
                  {t.actions.retry}
                </button>
              </div>
            ) : loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
            ) : visibleReports.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No reports match this filter.
              </div>
            ) : (
              visibleReports.map((item) => (
                <article key={item.id} className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.companyOrAlias}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                        item.moderationStatus === 'verified_pattern'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {item.moderationStatus === 'verified_pattern' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{t.reports.statusLabels[item.moderationStatus]}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono text-slate-700 dark:text-slate-300" dir="ltr">
                      {item.websiteOrContact}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.reports.categories[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.reports.channels[item.channel]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.country}</span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span className="font-medium">Evidence:</span> {item.evidenceSummary}
                  </div>

                  {item.moderatorNote && (
                    <div className="text-xs text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                      <span className="font-medium">Moderation Note:</span> {item.moderatorNote}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>

        {/* Submit Report Form */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.reports.formTitle}
            </h3>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t.reports.moderationInfo}
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.reports.companyLabel}
              </label>
              <input
                type="text"
                required
                value={companyOrAlias}
                onChange={(e) => setCompanyOrAlias(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.reports.contactLabel}
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={websiteOrContact}
                  onChange={(e) => setWebsiteOrContact(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.reports.countryLabel}
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.reports.channelLabel}
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as ReportChannel)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {t.reports.channels[ch]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.reports.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.reports.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.reports.descriptionLabel}
              </label>
              <textarea
                rows={4}
                required
                minLength={25}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.reports.evidenceLabel}
              </label>
              <input
                type="text"
                required
                minLength={10}
                value={evidenceSummary}
                onChange={(e) => setEvidenceSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={confirmedTruthful}
                onChange={(e) => setConfirmedTruthful(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span className="leading-relaxed">{t.reports.attestationLabel}</span>
            </label>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200 flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="p-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-800 dark:text-emerald-200"
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? t.actions.submitting : t.actions.submitReport}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
