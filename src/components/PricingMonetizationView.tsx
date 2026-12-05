import { useEffect, useState, type FormEvent } from 'react';
import { Building2, Calculator, Check, Loader2, ShieldCheck, TrendingUp } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';
import type { BusinessPlanType } from '../types/khedma.ts';
import { RevealTitle } from './RevealTitle.tsx';

interface PricingMonetizationViewProps {
  t: TranslationBundle;
}

export function PricingMonetizationView({ t }: PricingMonetizationViewProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  // Interactive Revenue Simulator State
  const [verifiedEmployers, setVerifiedEmployers] = useState(25);
  const [proCandidates, setProCandidates] = useState(180);
  const [apiPartners, setApiPartners] = useState(4);

  // Early-access / B2B partner form state
  const [selectedPlan, setSelectedPlan] = useState<BusinessPlanType>('verified_employer');
  const [organizationName, setOrganizationName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [country, setCountry] = useState('Morocco');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [demandCount, setDemandCount] = useState<number>(0);

  useEffect(() => {
    fetch('/api/business-leads/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.total === 'number') {
          setDemandCount(data.total);
        }
      })
      .catch(() => {});
  }, []);

  const discountFactor = billingCycle === 'annual' ? 0.8 : 1;
  const employerUnitMad = Math.round(490 * discountFactor);
  const proUnitMad = Math.round(49 * discountFactor);
  const apiUnitMad = Math.round(1490 * discountFactor);

  const projectedMrrMad =
    verifiedEmployers * employerUnitMad +
    proCandidates * proUnitMad +
    apiPartners * apiUnitMad;
  const projectedArrMad = projectedMrrMad * 12;
  const projectedMrrEur = Math.round(projectedMrrMad / 10.8);

  async function handleLeadSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);

    if (organizationName.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail.trim())) {
      setError(t.monetization.leadValidationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/business-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: selectedPlan,
          billingCycle,
          organizationName,
          contactEmail,
          country,
          notes,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || t.errors.network);
        return;
      }
      setSuccess(t.monetization.leadSuccess);
      setOrganizationName('');
      setContactEmail('');
      setNotes('');
      setDemandCount((prev) => prev + 1);
    } catch {
      setError(t.errors.network);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="monetization-heading" className="space-y-8">
      {/* Header & Billing Cadence Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <RevealTitle
            id="monetization-heading"
            as="h2"
            text={t.monetization.title}
            className="text-2xl font-semibold tracking-tight"
          />
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            {t.monetization.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg self-start shrink-0">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              billingCycle === 'monthly'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.monetization.billingMonthly}
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              billingCycle === 'annual'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.monetization.billingAnnual}
          </button>
        </div>
      </div>

      {/* 4 Ethical Revenue Streams */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {t.monetization.streamsTitle}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.monetization.streams.map((stream, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  {stream.audience}
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {stream.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {stream.detail}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {stream.price}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Plan Comparison Matrix */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.monetization.plansTitle}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {billingCycle === 'annual' ? t.monetization.annualSaveNote : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-6 text-start font-semibold">Feature / Limit</th>
                <th className="py-3 px-4 text-start font-semibold">
                  Community Free (MVP)
                </th>
                <th className="py-3 px-4 text-start font-semibold">
                  Candidate Pro · <span className="font-mono tabular-nums">{proUnitMad} MAD/mo</span>
                </th>
                <th className="py-3 px-4 text-start font-semibold">
                  Verified Employer · <span className="font-mono tabular-nums">{employerUnitMad} MAD/mo</span>
                </th>
                <th className="py-3 px-6 text-start font-semibold">
                  Enterprise API · <span className="font-mono tabular-nums">{apiUnitMad} MAD/mo</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3 px-6 font-medium">Job Offer & WhatsApp Scans</td>
                <td className="py-3 px-4 font-mono tabular-nums">20 / day</td>
                <td className="py-3 px-4 font-mono tabular-nums">250 / day</td>
                <td className="py-3 px-4 font-mono tabular-nums">500 / day</td>
                <td className="py-3 px-6 font-mono tabular-nums">50,000 / mo</td>
              </tr>
              <tr>
                <td className="py-3 px-6 font-medium">Website Safety & DNS Checks</td>
                <td className="py-3 px-4 font-mono tabular-nums">20 / day</td>
                <td className="py-3 px-4 font-mono tabular-nums">Unlimited</td>
                <td className="py-3 px-4 font-mono tabular-nums">Domain Watch (5)</td>
                <td className="py-3 px-6 font-mono tabular-nums">REST API Access</td>
              </tr>
              <tr>
                <td className="py-3 px-6 font-medium">Abroad Contract Clause Audit</td>
                <td className="py-3 px-4">Standard Risk Score</td>
                <td className="py-3 px-4">Full Clause & PDF Export</td>
                <td className="py-3 px-4">Template Verification</td>
                <td className="py-3 px-6">Webhook + Batch</td>
              </tr>
              <tr>
                <td className="py-3 px-6 font-medium">Verified Public Company Seal</td>
                <td className="py-3 px-4 text-slate-400">—</td>
                <td className="py-3 px-4 text-slate-400">—</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>RC/ICE + Official HR Seal</span>
                  </span>
                </td>
                <td className="py-3 px-6 font-medium">Multi-Brand Registry</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Founder Revenue Simulator + Early-Access Partner Lead Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Revenue Simulator */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Calculator className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.monetization.simulatorTitle}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.monetization.simulatorSubtitle}
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-employers" className="font-medium text-slate-700 dark:text-slate-300">
                  {t.monetization.employersSlider}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {verifiedEmployers}
                </span>
              </div>
              <input
                id="sim-employers"
                type="range"
                min={0}
                max={200}
                step={5}
                value={verifiedEmployers}
                onChange={(e) => setVerifiedEmployers(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-pro" className="font-medium text-slate-700 dark:text-slate-300">
                  {t.monetization.proSlider}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {proCandidates}
                </span>
              </div>
              <input
                id="sim-pro"
                type="range"
                min={0}
                max={2000}
                step={20}
                value={proCandidates}
                onChange={(e) => setProCandidates(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-api" className="font-medium text-slate-700 dark:text-slate-300">
                  {t.monetization.apiSlider}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {apiPartners}
                </span>
              </div>
              <input
                id="sim-api"
                type="range"
                min={0}
                max={50}
                step={1}
                value={apiPartners}
                onChange={(e) => setApiPartners(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.monetization.projectedMrr}
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-teal-700 dark:text-teal-400">
                {projectedMrrMad.toLocaleString()} MAD
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                ≈ {projectedMrrEur.toLocaleString()} EUR / mo
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.monetization.projectedArr}
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {projectedArrMad.toLocaleString()} MAD
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>≈ {Math.round(projectedArrMad / 10.8).toLocaleString()} EUR / yr</span>
              </div>
            </div>
          </div>
        </div>

        {/* Partner & Pro Early-Access Request Form */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.monetization.leadFormTitle}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.monetization.leadFormSubtitle}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
              {t.monetization.demandLabel}: {demandCount}
            </span>
          </div>

          <form onSubmit={handleLeadSubmit} noValidate className="space-y-3.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t.monetization.planSelectLabel}
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
                {(
                  [
                    { id: 'candidate_pro', label: 'Candidate Pro' },
                    { id: 'verified_employer', label: 'Verified Employer' },
                    { id: 'enterprise_api', label: 'Enterprise API' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedPlan(opt.id)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors truncate ${
                      selectedPlan === opt.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.monetization.orgLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.monetization.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.monetization.countryLabel}
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.monetization.notesLabel}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="p-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{t.monetization.submitLead}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
