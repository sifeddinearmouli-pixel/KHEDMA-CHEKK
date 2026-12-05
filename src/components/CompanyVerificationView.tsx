import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Globe, HelpCircle, Search, ShieldAlert } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';
import type { CompanyRecord } from '../types/khedma.ts';
import { RevealTitle } from './RevealTitle.tsx';

interface CompanyVerificationViewProps {
  t: TranslationBundle;
}

export function CompanyVerificationView({ t }: CompanyVerificationViewProps) {
  const [query, setQuery] = useState('');
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/companies?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          if (active) setLoadError(t.companies.loadError);
          return;
        }
        const data = await res.json().catch(() => null);
        if (active && Array.isArray(data?.companies)) {
          setCompanies(data.companies);
          if (data.companies.length > 0) {
            setSelectedId((prev) =>
              data.companies.some((c: CompanyRecord) => c.id === prev)
                ? prev
                : data.companies[0].id
            );
          } else {
            setSelectedId(null);
          }
        }
      } catch (err: any) {
        if (active && err?.name !== 'AbortError') {
          setLoadError(t.companies.loadError);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(load, 180);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, reloadNonce, t.companies.loadError]);

  const selected = companies.find((c) => c.id === selectedId) || null;

  return (
    <section aria-labelledby="companies-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <RevealTitle
            id="companies-heading"
            as="h2"
            text={t.companies.title}
            className="text-2xl font-semibold tracking-tight"
          />
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            {t.companies.subtitle}
          </p>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.companies.neutralityNote}</p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl">
        <Search
          className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="company-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.companies.searchPlaceholder}
          className="w-full ps-10 pe-16 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              document.getElementById('company-search-input')?.focus();
            }}
            className="absolute top-1/2 -translate-y-1/2 end-2.5 px-2 py-1 text-xs font-medium rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {t.actions.clear}
          </button>
        )}
      </div>

      {loadError ? (
        <div
          role="alert"
          className="bg-white dark:bg-slate-900 border border-red-300 dark:border-red-800 rounded-xl p-8 text-center space-y-3"
        >
          <p className="text-sm text-red-700 dark:text-red-300">{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
          >
            {t.actions.retry}
          </button>
        </div>
      ) : loading && companies.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-64 rounded-xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
          <div className="lg:col-span-7 h-64 rounded-xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
        </div>
      ) : companies.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.companies.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Directory List */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {companies.map((company) => {
              const isSelected = company.id === selected?.id;
              return (
                <button
                  key={company.id}
                  type="button"
                  onClick={() => setSelectedId(company.id)}
                  className={`w-full text-start p-4 transition-colors flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-teal-50/70 dark:bg-teal-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {company.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{company.country}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono truncate">
                        {company.officialDomain || 'No verified domain'}
                      </span>
                    </div>
                  </div>
                  <VerificationStatusLabel status={company.verificationStatus} t={t} />
                </button>
              );
            })}
          </div>

          {/* Selected Dossier */}
          {selected && (
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {selected.name}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{selected.sector}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selected.country}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {t.companies.reportsCount}: {selected.communityReportCount}
                    </span>
                  </div>
                </div>
                <VerificationStatusLabel status={selected.verificationStatus} t={t} />
              </div>

              {/* Verified Public Facts */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.companies.verifiedFactsTitle}</span>
                </h4>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.companies.officialDomain}</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{selected.officialDomain || '—'}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.companies.registration}</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">
                      {selected.verifiedFacts.registrationId || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.companies.headquarters}</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">
                      {selected.verifiedFacts.headquarters || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.companies.hrEmailPattern}</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                      {selected.verifiedFacts.officialHrEmailPattern || '—'}
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selected.verifiedFacts.sourceNote}
                </p>
              </div>

              {/* Unverified Claims & Gaps */}
              {selected.unverifiedClaims.length > 0 && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
                  <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                    <span>{t.companies.unverifiedClaimsTitle}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {selected.unverifiedClaims.map((claim, idx) => (
                      <li key={idx}>{claim}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Domain Consistency & Reputation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-200 dark:border-slate-800 pt-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {t.companies.domainConsistencyTitle}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {selected.domainConsistency.note}
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {t.companies.reputationTitle}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {selected.reputationSummary}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function VerificationStatusLabel({
  status,
  t,
}: {
  status: CompanyRecord['verificationStatus'];
  t: TranslationBundle;
}) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.companies.verifiedLabel}</span>
      </span>
    );
  }
  if (status === 'partial') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.companies.partialLabel}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400 whitespace-nowrap shrink-0">
      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{t.companies.unverifiedLabel}</span>
    </span>
  );
}
