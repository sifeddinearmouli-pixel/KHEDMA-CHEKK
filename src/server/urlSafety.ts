import dns from 'dns/promises';
import net from 'net';
import crypto from 'crypto';
import type { RiskLevel, SafetyFinding, WebsiteSafetyResult } from '../types/khedma.ts';
import { readDb } from './store.ts';

const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'click',
  'loan',
  'work',
  'zip',
  'mov',
  'buzz',
]);

const KNOWN_BRAND_DOMAINS: Array<{ brand: string; officialDomain: string; tokens: string[] }> = [
  { brand: 'OCP Group', officialDomain: 'ocpgroup.ma', tokens: ['ocp', 'ocpgroup'] },
  { brand: 'Maroc Telecom', officialDomain: 'iam.ma', tokens: ['maroctelecom', 'maroc-telecom', 'iam-'] },
  { brand: 'Attijariwafa Bank', officialDomain: 'attijariwafabank.com', tokens: ['attijari', 'attijariwafa'] },
  { brand: 'Royal Air Maroc', officialDomain: 'royalairmaroc.com', tokens: ['royalairmaroc', 'royal-air-maroc'] },
  { brand: 'Capgemini', officialDomain: 'capgemini.com', tokens: ['capgemini'] },
  { brand: 'Teleperformance', officialDomain: 'teleperformance.com', tokens: ['teleperformance'] },
  { brand: 'ANAPEC', officialDomain: 'anapec.org', tokens: ['anapec'] },
  { brand: 'LinkedIn', officialDomain: 'linkedin.com', tokens: ['linkedin'] },
  { brand: 'Indeed', officialDomain: 'indeed.com', tokens: ['indeed'] },
];

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // unique local
    if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) {
      return true; // link-local
    }
    if (lower.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(lower.slice('::ffff:'.length));
    }
    return false;
  }

  return true;
}

export function validateExternalUrl(rawInput: string): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 512) {
    return { ok: false, error: 'Please provide a valid URL under 512 characters.' };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: 'Invalid URL format.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// URLs are permitted.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    !host.includes('.')
  ) {
    return { ok: false, error: 'Local or internal hostnames are blocked for safety.' };
  }

  if (net.isIP(host) && isPrivateOrReservedIp(host)) {
    return { ok: false, error: 'Private or loopback IP addresses are blocked.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs containing embedded credentials are rejected.' };
  }

  return { ok: true, url: parsed };
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 60) return 'HIGH RISK';
  if (score >= 30) return 'MEDIUM RISK';
  return 'LOW RISK';
}

export async function inspectRecruitmentWebsite(rawUrl: string): Promise<WebsiteSafetyResult> {
  const validated = validateExternalUrl(rawUrl);
  if (!validated.ok) {
    throw new Error(validated.error);
  }

  const parsed = validated.url;
  const hostname = parsed.hostname.toLowerCase();
  const isHttps = parsed.protocol === 'https:';
  const findings: SafetyFinding[] = [];
  let riskScore = 0;

  // 1. HTTPS Check
  if (isHttps) {
    findings.push({
      label: 'HTTPS Transport',
      status: 'pass',
      detail: 'URL uses encrypted HTTPS protocol.',
    });
  } else {
    riskScore += 25;
    findings.push({
      label: 'HTTPS Transport',
      status: 'fail',
      detail: 'URL uses unencrypted HTTP. Legitimate employers rarely collect personal CVs over plain HTTP.',
    });
  }

  // 2. Punycode / Homograph & TLD Check
  if (hostname.includes('xn--')) {
    riskScore += 30;
    findings.push({
      label: 'Internationalized Domain (Punycode)',
      status: 'fail',
      detail: 'Domain contains punycode (xn--), which is sometimes used in homograph lookalike scams.',
    });
  }

  const tld = hostname.split('.').pop() || '';
  if (SUSPICIOUS_TLDS.has(tld)) {
    riskScore += 22;
    findings.push({
      label: 'Domain Extension',
      status: 'warn',
      detail: `Uses .${tld} TLD, frequently associated with disposable recruitment campaigns.`,
    });
  } else {
    findings.push({
      label: 'Domain Extension',
      status: 'pass',
      detail: `Standard domain extension (.${tld}).`,
    });
  }

  // 3. Brand Impersonation / Domain Consistency Check
  let matchedImpersonationTarget: string | null = null;
  let domainConsistencyNote = 'No known corporate lookalike pattern detected.';
  for (const brand of KNOWN_BRAND_DOMAINS) {
    const exactMatch =
      hostname === brand.officialDomain || hostname.endsWith(`.${brand.officialDomain}`);
    if (exactMatch) {
      domainConsistencyNote = `Verified domain match for ${brand.brand} (${brand.officialDomain}).`;
      findings.push({
        label: 'Brand & Domain Consistency',
        status: 'pass',
        detail: domainConsistencyNote,
      });
      break;
    }
    const containsBrandToken = brand.tokens.some((tok) => hostname.includes(tok));
    if (containsBrandToken) {
      matchedImpersonationTarget = `${brand.brand} (official: ${brand.officialDomain})`;
      riskScore += 42;
      domainConsistencyNote = `Domain mentions "${brand.brand}" but does not match official domain ${brand.officialDomain}.`;
      findings.push({
        label: 'Brand & Domain Consistency',
        status: 'fail',
        detail: domainConsistencyNote,
      });
      break;
    }
  }

  // 4. DNS Resolution & SSRF IP Verification
  let dnsResolved = false;
  let resolvedIps: string[] = [];
  let hasMxRecord = false;

  try {
    const lookup = await withTimeout(dns.lookup(hostname, { all: true }), 3000, 'DNS lookup');
    resolvedIps = lookup.map((item) => item.address);
    if (resolvedIps.some((ip) => isPrivateOrReservedIp(ip))) {
      throw new Error('Target resolves to a restricted private or loopback IP address.');
    }
    dnsResolved = resolvedIps.length > 0;
    findings.push({
      label: 'DNS Resolution',
      status: 'pass',
      detail: `Domain resolves cleanly to public network (${resolvedIps.length} record${resolvedIps.length > 1 ? 's' : ''}).`,
    });
  } catch (err: any) {
    if (err instanceof Error && err.message.includes('restricted')) {
      throw err;
    }
    riskScore += 20;
    findings.push({
      label: 'DNS Resolution',
      status: 'warn',
      detail: 'Domain did not resolve via public DNS (could be newly registered, offline, or misspelled).',
    });
  }

  if (dnsResolved) {
    try {
      const mx = await withTimeout(dns.resolveMx(hostname), 3000, 'MX lookup');
      hasMxRecord = mx.length > 0;
      findings.push({
        label: 'Email Infrastructure (MX)',
        status: hasMxRecord ? 'pass' : 'warn',
        detail: hasMxRecord
          ? 'Domain has valid MX mail routing records.'
          : 'No MX email records found; this domain cannot receive official corporate email replies.',
      });
      if (!hasMxRecord) riskScore += 10;
    } catch {
      findings.push({
        label: 'Email Infrastructure (MX)',
        status: 'warn',
        detail: 'Could not verify MX email routing records for this domain.',
      });
      riskScore += 8;
    }
  }

  // 5. Safe Non-Executing HEAD Inspection (Manual Redirects, Never Opens/Executes Page)
  const redirectChain: string[] = [];
  let httpStatus: number | null = null;

  if (dnsResolved) {
    let currentUrl = parsed.toString();
    for (let hop = 0; hop < 3; hop += 1) {
      const check = validateExternalUrl(currentUrl);
      if (!check.ok) break;

      if (hop > 0) {
        try {
          const hopLookup = await withTimeout(
            dns.lookup(check.url.hostname, { all: true }),
            3000,
            'Redirect DNS lookup'
          );
          if (hopLookup.some((item) => isPrivateOrReservedIp(item.address))) {
            findings.push({
              label: 'Redirect SSRF Safeguard',
              status: 'fail',
              detail: 'Blocked a redirect pointing to a private or internal network address.',
            });
            riskScore += 35;
            break;
          }
        } catch {
          break;
        }
      }

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(currentUrl, {
          method: 'HEAD',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'KhedmaCheck-SafetyScanner/1.0 (+non-executing-head)',
          },
        });
        clearTimeout(timeout);
        httpStatus = res.status;

        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get('location');
          if (location) {
            const nextUrl = new URL(location, currentUrl).toString();
            redirectChain.push(nextUrl);
            currentUrl = nextUrl;
            continue;
          }
        }
        break;
      } catch {
        break;
      }
    }

    if (redirectChain.length > 0) {
      const finalHost = (() => {
        try {
          return new URL(redirectChain[redirectChain.length - 1]).hostname.toLowerCase();
        } catch {
          return hostname;
        }
      })();

      if (finalHost !== hostname && !finalHost.endsWith(`.${hostname}`)) {
        riskScore += 18;
        findings.push({
          label: 'Redirect Behavior',
          status: 'warn',
          detail: `Redirects off-domain to ${finalHost} (${redirectChain.length} hop${redirectChain.length > 1 ? 's' : ''}).`,
        });
      } else {
        findings.push({
          label: 'Redirect Behavior',
          status: 'pass',
          detail: `Internal redirect within same domain (${redirectChain.length} hop${redirectChain.length > 1 ? 's' : ''}).`,
        });
      }
    } else if (httpStatus !== null) {
      findings.push({
        label: 'HTTP Header Probe',
        status: 'pass',
        detail: `Server responded safely to non-executing HEAD probe (HTTP ${httpStatus}).`,
      });
    }
  }

  // 6. Community Reports Cross-Check
  const db = readDb();
  const matchingReports = db.reports.filter(
    (r) =>
      r.moderationStatus !== 'dismissed' &&
      (r.websiteOrContact.toLowerCase().includes(hostname) ||
        hostname.includes(r.websiteOrContact.toLowerCase().replace(/^https?:\/\//, '').split('/')[0]))
  );

  if (matchingReports.length > 0) {
    riskScore += Math.min(30, matchingReports.length * 18);
    findings.push({
      label: 'Community Reports Cross-Check',
      status: 'fail',
      detail: `${matchingReports.length} community report(s) reference this domain.`,
    });
  } else {
    findings.push({
      label: 'Community Reports Cross-Check',
      status: 'pass',
      detail: 'No community scam reports currently match this exact domain.',
    });
  }

  const finalScore = Math.max(0, Math.min(100, riskScore));

  return {
    id: crypto.randomUUID(),
    checkedAt: new Date().toISOString(),
    normalizedUrl: parsed.toString(),
    hostname,
    isHttps,
    dnsResolved,
    hasMxRecord,
    redirectChain,
    httpStatus,
    domainConsistencyNote,
    matchedImpersonationTarget,
    communityFlagsCount: matchingReports.length,
    riskScore: finalScore,
    riskLevel: getRiskLevel(finalScore),
    findings,
    safetyDisclaimer:
      'KHEDMA CHECK inspects URL metadata, DNS, and header redirects safely without opening or executing page scripts. A low risk score does not guarantee an employer is legitimate.',
  };
}
