import { useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Download,
  Info,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_CASES } from '../data/sampleCases.ts';
import type { TranslationBundle } from '../i18n/translations.ts';
import type { AnalysisReport, Language, SubmissionType } from '../types/khedma.ts';
import { RiskGauge } from './RiskGauge.tsx';
import { RevealTitle } from './RevealTitle.tsx';

interface OfferAnalyzerViewProps {
  t: TranslationBundle;
  language: Language;
  aiConfigured: boolean;
  isAuthenticated: boolean;
  authToken: string | null;
  report: AnalysisReport | null;
  savedIds: string[];
  onReportChange: (report: AnalysisReport | null) => void;
  onRequireAuth: (pendingReport?: AnalysisReport) => void;
  onReportSaved: (report: AnalysisReport) => void;
}

const SUBMISSION_TYPES: SubmissionType[] = [
  'job_description',
  'recruitment_email',
  'whatsapp_message',
  'contract_text',
  'company_url',
];

export function OfferAnalyzerView({
  t,
  language,
  aiConfigured,
  isAuthenticated,
  authToken,
  report,
  savedIds,
  onReportChange,
  onRequireAuth,
  onReportSaved,
}: OfferAnalyzerViewProps) {
  const [submissionType, setSubmissionType] = useState<SubmissionType>('job_description');
  const [companyName, setCompanyName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [content, setContent] = useState('');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runAnalysis(forceDemo = false) {
    if (loading) return;
    if (content.trim().length < 15) {
      setError(t.analyzer.contentTooShortError);
      document.getElementById('analyzer-content')?.focus();
      return;
    }
    setError(null);
    setSavedId(null);
    setLoading(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          submissionType,
          companyName,
          websiteUrl,
          content,
          language,
          forceDemo,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.report) {
        setError(data?.error || t.errors.network);
        return;
      }
      onReportChange(data.report);
    } catch {
      setError(t.errors.network);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveReport() {
    if (!report) return;
    if (!isAuthenticated || !authToken) {
      onRequireAuth(report);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/analyses/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ report }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || t.errors.network);
        return;
      }
      setSavedId(report.id);
      onReportSaved(data?.report || report);
    } catch {
      setError(t.errors.network);
    } finally {
      setSaving(false);
    }
  }

  function applySample(sampleId: string) {
    const found = SAMPLE_CASES.find((s) => s.id === sampleId);
    if (!found) return;
    setActiveSampleId(sampleId);
    setSubmissionType(found.submissionType);
    setCompanyName(found.companyName);
    setWebsiteUrl(found.websiteUrl);
    setContent(found.content[language]);
    setError(null);
    setSavedId(null);
    window.setTimeout(() => {
      document.getElementById('analyzer-content')?.focus();
    }, 30);
  }

  function handleClear() {
    setActiveSampleId(null);
    setCompanyName('');
    setWebsiteUrl('');
    setContent('');
    onReportChange(null);
    setError(null);
    setSavedId(null);
  }

  function handleExportDossier() {
    if (!report) return;
    const lines = [
      'KHEDMA CHECK — EMPLOYMENT VERIFICATION DOSSIER',
      '================================================',
      `Report ID: ${report.id}`,
      `Date: ${new Date(report.createdAt).toISOString()}`,
      `Company Claimed: ${report.companyName}`,
      `URL Claimed: ${report.websiteUrl || 'None provided'}`,
      `Risk Score: ${report.riskScore}/100 (${report.riskLevel})`,
      `Engine: ${report.analysisMode === 'ai' ? 'Gemini AI' : 'Heuristic Demo Mode'}`,
      '',
      'SUMMARY',
      '-------',
      report.summary,
      '',
      'SUSPICIOUS PHRASES',
      '------------------',
      ...((report.suspiciousPhrases ?? []).length
        ? (report.suspiciousPhrases ?? []).map(
            (p) => `- [${(p.severity || 'medium').toUpperCase()}] "${p.phrase}": ${p.reason}`
          )
        : ['- None detected']),
      '',
      'UPFRONT PAYMENT INDICATORS',
      '--------------------------',
      ...((report.upfrontPaymentRequests ?? []).length
        ? (report.upfrontPaymentRequests ?? []).map((x) => `- ${x}`)
        : ['- None detected']),
      '',
      'REASONING & RECOMMENDED ACTIONS',
      '-------------------------------',
      ...(report.reasoning ?? []).map((r) => `* ${r}`),
      ...(report.recommendedActions ?? []).map((a) => `> ${a}`),
      '',
      'Neutrality Notice: KHEDMA CHECK reports observable risk indicators and never declares fraud without verified proof.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `khedma-check-dossier-${report.id.slice(0, 8)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const isReportSaved = Boolean(report && (savedId === report.id || savedIds.includes(report.id)));

  return (
    <section aria-labelledby="analyzer-heading" className="space-y-6">
      <div className="flex flex-col gap-2">
        <RevealTitle
          id="analyzer-heading"
          as="h2"
          text={t.analyzer.title}
          className="text-2xl font-semibold tracking-tight"
        />
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {t.analyzer.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form Column */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.analyzer.samplesLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_CASES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => applySample(sample.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors text-start ${
                    activeSampleId === sample.id
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-teal-600 dark:hover:border-teal-500'
                  }`}
                >
                  {sample.label[language]}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                {t.analyzer.submissionTypeLabel}
              </label>
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
                {SUBMISSION_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSubmissionType(type)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      submissionType === type
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t.analyzer.submissionTypes[type]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="analyzer-company"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.analyzer.companyNameLabel}
                </label>
                <input
                  id="analyzer-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={t.analyzer.companyNamePlaceholder}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label
                  htmlFor="analyzer-url"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.analyzer.websiteUrlLabel}
                </label>
                <input
                  id="analyzer-url"
                  type="url"
                  dir="ltr"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder={t.analyzer.websiteUrlPlaceholder}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="analyzer-content"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.analyzer.contentLabel}
              </label>
              <textarea
                id="analyzer-content"
                rows={7}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    runAnalysis(false);
                  }
                }}
                placeholder={t.analyzer.contentPlaceholder}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 leading-relaxed"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                {aiConfigured && (
                  <button
                    type="button"
                    onClick={() => runAnalysis(true)}
                    className="text-xs font-semibold underline hover:no-underline"
                  >
                    {t.actions.runDemoMode}
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={() => runAnalysis(false)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{loading ? t.actions.analyzing : t.actions.analyzeNow}</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.clear}</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-200 dark:border-slate-800 pt-3">
            {t.analyzer.ethicsNotice}
          </p>
        </div>

        {/* Result Column */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          {!report ? (
            <div className="py-16 text-center space-y-3 max-w-md mx-auto">
              <ShieldCheck
                className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-600"
                aria-hidden="true"
              />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.analyzer.emptyStateTitle}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.analyzer.emptyStateBody}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {report.analysisMode === 'demo' && (
                <div className="p-3.5 rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-0.5">
                    <div className="font-semibold">{t.analyzer.demoBannerTitle}</div>
                    <p className="opacity-90 leading-relaxed">{t.analyzer.demoBannerBody}</p>
                  </div>
                </div>
              )}

              {/* Header Score & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <RiskGauge
                  score={report.riskScore}
                  level={report.riskLevel}
                  scoreLabel={t.analyzer.riskScoreLabel}
                  levelLabel={t.riskLevels[report.riskLevel]}
                />

                <div className="flex flex-col items-end gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportDossier}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.actions.exportDossier}</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving || isReportSaved}
                      onClick={handleSaveReport}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-teal-600 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                    >
                      {isReportSaved ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isReportSaved ? t.actions.saved : t.actions.saveReport}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {report.analysisMode === 'ai' ? t.analyzer.aiVerifiedLabel : 'Demo Engine'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(report.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.analyzer.summaryTitle}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {report.summary}
                </p>
              </div>

              {/* Suspicious Phrases */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.analyzer.suspiciousPhrasesTitle}
                </h3>
                {(report.suspiciousPhrases ?? []).length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.analyzer.noneDetected}</p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(report.suspiciousPhrases ?? []).map((item, idx) => (
                      <li key={idx} className="py-2.5 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-mono font-medium text-slate-900 dark:text-slate-100">
                            “{item.phrase}”
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              item.severity === 'high'
                                ? 'text-red-600 dark:text-red-400'
                                : item.severity === 'medium'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {(item.severity || 'medium').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{item.reason}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Structured Indicators Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 dark:border-slate-800 pt-4">
                <IndicatorList
                  title={t.analyzer.upfrontPaymentTitle}
                  items={report.upfrontPaymentRequests}
                  emptyText={t.analyzer.noneDetected}
                />
                <IndicatorList
                  title={t.analyzer.unrealisticSalaryTitle}
                  items={report.unrealisticSalaryClaims}
                  emptyText={t.analyzer.noneDetected}
                />
                <IndicatorList
                  title={t.analyzer.suspiciousContactTitle}
                  items={report.suspiciousContactInfo}
                  emptyText={t.analyzer.noneDetected}
                />
                <IndicatorList
                  title={t.analyzer.missingInfoTitle}
                  items={report.missingCompanyInfo}
                  emptyText={t.analyzer.noneDetected}
                />
              </div>

              {/* Reasoning & Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 dark:border-slate-800 pt-4">
                <IndicatorList
                  title={t.analyzer.reasoningTitle}
                  items={report.reasoning}
                  emptyText={t.analyzer.noneDetected}
                />
                <IndicatorList
                  title={t.analyzer.recommendedActionsTitle}
                  items={report.recommendedActions}
                  emptyText={t.analyzer.noneDetected}
                />
              </div>

              {/* Embedded URL Check Summary */}
              {report.urlCheckSummary && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
                      URL: {report.urlCheckSummary.hostname}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      HTTPS: {report.urlCheckSummary.isHttps ? 'Yes' : 'No'} · DNS:{' '}
                      {report.urlCheckSummary.dnsResolved ? 'Yes' : 'No'} · Score:{' '}
                      {report.urlCheckSummary.riskScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {report.urlCheckSummary.domainConsistencyNote}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function IndicatorList({
  title,
  items,
  emptyText,
}: {
  title: string;
  items: string[];
  emptyText: string;
}) {
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
      {items.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{emptyText}</p>
      ) : (
        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
          {items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
