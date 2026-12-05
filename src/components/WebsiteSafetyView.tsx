import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GlobeLock,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';
import type { WebsiteSafetyResult } from '../types/khedma.ts';
import { RiskGauge } from './RiskGauge.tsx';
import { RevealTitle } from './RevealTitle.tsx';

interface WebsiteSafetyViewProps {
  t: TranslationBundle;
}

const SAMPLE_URLS = [
  'https://www.ocpgroup.ma',
  'https://ocp-recrutement-maroc.xyz',
  'http://remotetask-eu-verify.top',
];

export function WebsiteSafetyView({ t }: WebsiteSafetyViewProps) {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WebsiteSafetyResult | null>(null);

  async function inspectUrl(targetUrl?: string) {
    if (loading) return;
    const candidate = (targetUrl ?? urlInput).trim();
    if (!candidate) {
      setError(t.website.urlRequiredError);
      document.getElementById('website-url-input')?.focus();
      return;
    }
    if (targetUrl) setUrlInput(targetUrl);

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/website-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: candidate }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.result) {
        setError(data?.error || t.errors.network);
        return;
      }
      setResult(data.result);
    } catch {
      setError(t.errors.network);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="website-heading" className="space-y-6">
      <div className="space-y-1.5">
        <RevealTitle
          id="website-heading"
          as="h2"
          text={t.website.title}
          className="text-2xl font-semibold tracking-tight"
        />
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {t.website.subtitle}
        </p>
      </div>

      {/* Input Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            inspectUrl();
          }}
          className="space-y-3"
        >
          <label
            htmlFor="website-url-input"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {t.website.inputLabel}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="website-url-input"
              type="text"
              dir="ltr"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.website.inputPlaceholder}
              className="flex-1 px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <GlobeLock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{loading ? t.actions.checkingUrl : t.actions.checkUrl}</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample}
              type="button"
              dir="ltr"
              onClick={() => inspectUrl(sample)}
              className="px-2.5 py-1 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-teal-600 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200"
          >
            {error}
          </div>
        )}

        <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
          {t.website.safetyNotice}
        </p>
      </div>

      {/* Results */}
      {!result ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-2.5">
          <ShieldCheck
            className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-600"
            aria-hidden="true"
          />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.website.emptyTitle}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t.website.emptyBody}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <RiskGauge
              score={result.riskScore}
              level={result.riskLevel}
              scoreLabel={t.analyzer.riskScoreLabel}
              levelLabel={t.riskLevels[result.riskLevel]}
            />
            <div className="text-end space-y-1">
              <div className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100" dir="ltr">
                {result.hostname}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                HTTP {result.httpStatus ?? '—'} · {new Date(result.checkedAt).toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Key Telemetry Row */}
          <dl className="grid grid-cols-2 sm:grid-cols-5 gap-4 pb-5 border-b border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">{t.website.httpsLabel}</dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {result.isHttps ? 'HTTPS Active' : 'Unencrypted HTTP'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">{t.website.dnsLabel}</dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {result.dnsResolved ? 'Resolved' : 'Unresolved'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">{t.website.mxLabel}</dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {result.hasMxRecord ? 'MX Present' : 'No MX Record'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">{t.website.redirectsLabel}</dt>
              <dd className="mt-1 font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {result.redirectChain.length}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">{t.website.impersonationLabel}</dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {result.matchedImpersonationTarget ? 'Mismatch Alert' : 'Clear'}
              </dd>
            </div>
          </dl>

          {/* Findings List */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.website.findingsTitle}
            </h3>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.findings.map((finding, idx) => (
                <li key={idx} className="py-3 flex items-start gap-3">
                  {finding.status === 'pass' ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : finding.status === 'warn' ? (
                    <AlertTriangle
                      className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <ShieldAlert
                      className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {finding.label}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {finding.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            {result.safetyDisclaimer}
          </p>
        </div>
      )}
    </section>
  );
}
