import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { analyzeJobOffer, isGeminiConfigured } from './src/server/analyzer.ts';
import {
  hashPassword,
  optionalAuth,
  requireAuth,
  signSessionToken,
  toPublicUser,
  verifyPassword,
  type AuthenticatedRequest,
} from './src/server/auth.ts';
import { createRateLimiter } from './src/server/rateLimit.ts';
import { readDb, writeDb } from './src/server/store.ts';
import { inspectRecruitmentWebsite } from './src/server/urlSafety.ts';
import type {
  AnalysisReport,
  BusinessLead,
  BusinessPlanType,
  CommunityReport,
  Language,
  ReportCategory,
  ReportChannel,
  SubmissionType,
  ThemeMode,
} from './src/types/khedma.ts';

const PORT = Number(process.env.PORT) || 3000;
const VALID_LANGUAGES = new Set<Language>(['en', 'fr', 'ar']);
const VALID_THEMES = new Set<ThemeMode>(['light', 'dark']);
const VALID_SUBMISSION_TYPES = new Set<SubmissionType>([
  'job_description',
  'recruitment_email',
  'whatsapp_message',
  'contract_text',
  'company_url',
]);
const VALID_CHANNELS = new Set<ReportChannel>([
  'whatsapp',
  'email',
  'website',
  'social_media',
  'contract',
]);
const VALID_CATEGORIES = new Set<ReportCategory>([
  'upfront_payment',
  'fake_recruiter',
  'identity_theft',
  'misleading_contract',
  'phishing_site',
]);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 180;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 30,
    message: 'Too many authentication attempts. Please wait a few minutes.',
  });

  const scanLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 40,
    message: 'Rate limit exceeded for analysis requests. Please wait a minute.',
  });

  const reportLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 15,
    message: 'Too many report submissions. Please try again shortly.',
  });

  // Health & config status (never exposes keys)
  app.get('/api/health', (_req, res) => {
    const db = readDb();
    res.json({
      ok: true,
      aiConfigured: isGeminiConfigured(),
      verifiedCompanies: db.companies.filter((c) => c.verificationStatus === 'verified').length,
      communityReports: db.reports.filter((r) => r.moderationStatus !== 'dismissed').length,
    });
  });

  // Auth routes
  app.post('/api/auth/register', authLimiter, (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim().slice(0, 80) : 'Morocco';
    const preferredLanguage: Language = VALID_LANGUAGES.has(req.body?.preferredLanguage)
      ? req.body.preferredLanguage
      : 'en';
    const preferredTheme: ThemeMode = VALID_THEMES.has(req.body?.preferredTheme)
      ? req.body.preferredTheme
      : 'light';

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }
    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    }

    const db = readDb();
    if (db.users.some((u) => u.email === email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: hashPassword(password),
      role: 'user' as const,
      preferredLanguage,
      preferredTheme,
      country: country || 'Morocco',
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    const token = signSessionToken(newUser.id);
    return res.status(201).json({
      token,
      user: toPublicUser(newUser),
    });
  });

  app.post('/api/auth/login', authLimiter, (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const db = readDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signSessionToken(user.id);
    return res.json({
      token,
      user: toPublicUser(user),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    return res.json({ user: req.user });
  });

  app.patch('/api/auth/settings', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const idx = db.users.findIndex((u) => u.id === req.user!.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const user = db.users[idx];
    if (typeof req.body?.name === 'string') {
      const trimmed = req.body.name.trim();
      if (trimmed.length < 2 || trimmed.length > 80) {
        return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      }
      user.name = trimmed;
    }
    if (typeof req.body?.country === 'string') {
      user.country = req.body.country.trim().slice(0, 80) || user.country;
    }
    if (VALID_LANGUAGES.has(req.body?.preferredLanguage)) {
      user.preferredLanguage = req.body.preferredLanguage;
    }
    if (VALID_THEMES.has(req.body?.preferredTheme)) {
      user.preferredTheme = req.body.preferredTheme;
    }

    db.users[idx] = user;
    writeDb(db);
    return res.json({ user: toPublicUser(user) });
  });

  // AI Job Offer Analyzer
  app.post('/api/analyze', scanLimiter, optionalAuth, async (req: AuthenticatedRequest, res) => {
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.trim().slice(0, 140) : '';
    const websiteUrl = typeof req.body?.websiteUrl === 'string' ? req.body.websiteUrl.trim().slice(0, 512) : '';
    const submissionType: SubmissionType = VALID_SUBMISSION_TYPES.has(req.body?.submissionType)
      ? req.body.submissionType
      : 'job_description';
    const language: Language = VALID_LANGUAGES.has(req.body?.language)
      ? req.body.language
      : 'en';
    const forceDemo = req.body?.forceDemo === true;
    const saveToDashboard = req.body?.saveToDashboard === true;

    if (content.length < 15 || content.length > 12000) {
      return res.status(400).json({
        error: 'Please enter between 15 and 12,000 characters of job offer, email, message, or contract text.',
      });
    }

    try {
      const report = await analyzeJobOffer({
        content,
        companyName,
        websiteUrl,
        submissionType,
        language,
        forceDemo,
      });

      if (saveToDashboard && req.user) {
        const db = readDb();
        const savedReport: AnalysisReport = { ...report, ownerId: req.user.id };
        db.analyses.unshift(savedReport);
        writeDb(db);
        return res.json({ report: savedReport, saved: true });
      }

      return res.json({ report, saved: false });
    } catch (err: any) {
      console.error('Analysis error:', err);
      const status = Number(err?.status || err?.statusCode) || 502;
      const message =
        err?.message ||
        'AI analysis service encountered an error. You can retry or run offline Demo Mode.';
      return res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
    }
  });

  // Saved analyses (Personal Dashboard)
  app.get('/api/analyses', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const items = db.analyses.filter((a) => a.ownerId === req.user!.id);
    return res.json({ analyses: items });
  });

  app.post('/api/analyses/save', requireAuth, (req: AuthenticatedRequest, res) => {
    const incoming = req.body?.report as Partial<AnalysisReport> | undefined;
    if (!incoming || typeof incoming.id !== 'string' || typeof incoming.riskScore !== 'number') {
      return res.status(400).json({ error: 'Invalid analysis report payload.' });
    }

    const db = readDb();
    const exists = db.analyses.some(
      (a) => a.id === incoming.id && a.ownerId === req.user!.id
    );
    if (exists) {
      return res.json({ saved: true });
    }

    const toStore: AnalysisReport = {
      id: incoming.id.slice(0, 64),
      createdAt: typeof incoming.createdAt === 'string' ? incoming.createdAt : new Date().toISOString(),
      language: VALID_LANGUAGES.has(incoming.language as Language) ? (incoming.language as Language) : 'en',
      submissionType: VALID_SUBMISSION_TYPES.has(incoming.submissionType as SubmissionType)
        ? (incoming.submissionType as SubmissionType)
        : 'job_description',
      companyName: String(incoming.companyName || 'Unspecified Company').slice(0, 140),
      websiteUrl: String(incoming.websiteUrl || '').slice(0, 512),
      contentSnippet: String(incoming.contentSnippet || '').slice(0, 300),
      riskScore: Math.max(0, Math.min(100, Math.round(incoming.riskScore))),
      riskLevel:
        incoming.riskLevel === 'HIGH RISK' ||
        incoming.riskLevel === 'MEDIUM RISK' ||
        incoming.riskLevel === 'LOW RISK'
          ? incoming.riskLevel
          : 'MEDIUM RISK',
      analysisMode: incoming.analysisMode === 'ai' ? 'ai' : 'demo',
      modelUsed: typeof incoming.modelUsed === 'string' ? incoming.modelUsed.slice(0, 60) : undefined,
      summary: String(incoming.summary || '').slice(0, 2000),
      suspiciousPhrases: Array.isArray(incoming.suspiciousPhrases)
        ? incoming.suspiciousPhrases.slice(0, 20)
        : [],
      missingCompanyInfo: Array.isArray(incoming.missingCompanyInfo)
        ? incoming.missingCompanyInfo.slice(0, 20)
        : [],
      unrealisticSalaryClaims: Array.isArray(incoming.unrealisticSalaryClaims)
        ? incoming.unrealisticSalaryClaims.slice(0, 20)
        : [],
      upfrontPaymentRequests: Array.isArray(incoming.upfrontPaymentRequests)
        ? incoming.upfrontPaymentRequests.slice(0, 20)
        : [],
      suspiciousContactInfo: Array.isArray(incoming.suspiciousContactInfo)
        ? incoming.suspiciousContactInfo.slice(0, 20)
        : [],
      reasoning: Array.isArray(incoming.reasoning) ? incoming.reasoning.slice(0, 20) : [],
      recommendedActions: Array.isArray(incoming.recommendedActions)
        ? incoming.recommendedActions.slice(0, 20)
        : [],
      urlCheckSummary: incoming.urlCheckSummary || null,
      ownerId: req.user!.id,
    };

    db.analyses.unshift(toStore);
    writeDb(db);
    return res.status(201).json({ saved: true, report: toStore });
  });

  app.delete('/api/analyses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const targetId = req.params.id;
    const found = db.analyses.find((a) => a.id === targetId && a.ownerId === req.user!.id);
    if (!found) {
      return res.status(404).json({ error: 'Saved report not found.' });
    }
    db.analyses = db.analyses.filter((a) => !(a.id === targetId && a.ownerId === req.user!.id));
    writeDb(db);
    return res.json({ deleted: true });
  });

  // Company Verification Directory
  app.get('/api/companies', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const db = readDb();

    const enriched = db.companies.map((company) => {
      const reportCount = db.reports.filter(
        (r) =>
          r.moderationStatus !== 'dismissed' &&
          (r.companyOrAlias.toLowerCase().includes(company.name.toLowerCase()) ||
            (company.officialDomain &&
              r.websiteOrContact.toLowerCase().includes(company.officialDomain.toLowerCase())))
      ).length;
      return {
        ...company,
        communityReportCount: Math.max(company.communityReportCount, reportCount),
      };
    });

    if (!query) {
      return res.json({ companies: enriched });
    }

    const filtered = enriched.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.officialDomain.toLowerCase().includes(query) ||
        c.sector.toLowerCase().includes(query) ||
        c.country.toLowerCase().includes(query) ||
        c.aliases.some((alias) => alias.toLowerCase().includes(query))
    );

    return res.json({ companies: filtered });
  });

  // Safe Website Safety Checker
  app.post('/api/website-check', scanLimiter, async (req, res) => {
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!url) {
      return res.status(400).json({ error: 'Please enter a recruitment website URL to inspect.' });
    }
    try {
      const result = await inspectRecruitmentWebsite(url);
      return res.json({ result });
    } catch (err: any) {
      return res.status(400).json({
        error: err?.message || 'Unable to inspect URL safely.',
      });
    }
  });

  // Community Reports
  app.get('/api/reports', optionalAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const visible = db.reports.filter((r) => {
      if (r.moderationStatus === 'verified_pattern' || r.moderationStatus === 'pending_review') {
        return true;
      }
      if (req.user && r.authorId === req.user.id) {
        return true;
      }
      return false;
    });
    return res.json({ reports: visible });
  });

  app.post('/api/reports', reportLimiter, optionalAuth, (req: AuthenticatedRequest, res) => {
    const companyOrAlias =
      typeof req.body?.companyOrAlias === 'string' ? req.body.companyOrAlias.trim() : '';
    const websiteOrContact =
      typeof req.body?.websiteOrContact === 'string' ? req.body.websiteOrContact.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : 'Morocco';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const evidenceSummary =
      typeof req.body?.evidenceSummary === 'string' ? req.body.evidenceSummary.trim() : '';
    const channel: ReportChannel = VALID_CHANNELS.has(req.body?.channel)
      ? req.body.channel
      : 'website';
    const category: ReportCategory = VALID_CATEGORIES.has(req.body?.category)
      ? req.body.category
      : 'fake_recruiter';
    const confirmedTruthful = req.body?.confirmedTruthful === true;

    if (!confirmedTruthful) {
      return res.status(400).json({
        error: 'You must confirm that your submission reflects factual experience and not unverified defamation.',
      });
    }
    if (companyOrAlias.length < 2 || companyOrAlias.length > 140) {
      return res.status(400).json({ error: 'Company name or recruiter alias must be 2–140 characters.' });
    }
    if (websiteOrContact.length < 3 || websiteOrContact.length > 200) {
      return res.status(400).json({ error: 'Please include the recruitment website, email, or phone pattern.' });
    }
    if (description.length < 25 || description.length > 2000) {
      return res.status(400).json({ error: 'Incident description must be between 25 and 2,000 characters.' });
    }
    if (evidenceSummary.length < 10 || evidenceSummary.length > 600) {
      return res.status(400).json({ error: 'Please describe the supporting evidence (10–600 characters).' });
    }

    const db = readDb();
    const report: CommunityReport = {
      id: `rep-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      companyOrAlias,
      websiteOrContact,
      country: country.slice(0, 80) || 'Morocco',
      channel,
      category,
      description,
      evidenceSummary,
      moderationStatus: 'pending_review',
      moderatorNote:
        'Awaiting moderator evidence verification before permanent classification.',
      authorId: req.user?.id,
      authorName: req.user ? req.user.name : 'Community Member',
    };

    db.reports.unshift(report);
    writeDb(db);
    return res.status(201).json({ report });
  });

  app.delete('/api/reports/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const target = db.reports.find((r) => r.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    if (target.authorId !== req.user!.id && req.user!.role !== 'moderator') {
      return res.status(403).json({ error: 'You can only withdraw your own submitted reports.' });
    }
    db.reports = db.reports.filter((r) => r.id !== req.params.id);
    writeDb(db);
    return res.json({ deleted: true });
  });

  // Monetization & B2B Partner Lead Capture (for MVP demand validation)
  const VALID_PLANS = new Set<BusinessPlanType>([
    'candidate_pro',
    'verified_employer',
    'enterprise_api',
  ]);

  app.get('/api/business-leads/stats', (_req, res) => {
    const db = readDb();
    const counts: Record<BusinessPlanType, number> = {
      candidate_pro: 0,
      verified_employer: 0,
      enterprise_api: 0,
    };
    for (const lead of db.businessLeads) {
      if (lead.plan in counts) {
        counts[lead.plan] += 1;
      }
    }
    return res.json({
      total: db.businessLeads.length,
      counts,
    });
  });

  app.post('/api/business-leads', reportLimiter, (req, res) => {
    const plan: BusinessPlanType = VALID_PLANS.has(req.body?.plan)
      ? req.body.plan
      : 'verified_employer';
    const billingCycle = req.body?.billingCycle === 'annual' ? 'annual' : 'monthly';
    const organizationName =
      typeof req.body?.organizationName === 'string' ? req.body.organizationName.trim() : '';
    const contactEmail =
      typeof req.body?.contactEmail === 'string' ? req.body.contactEmail.trim().toLowerCase() : '';
    const country =
      typeof req.body?.country === 'string' ? req.body.country.trim().slice(0, 80) : 'Morocco';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 600) : '';

    if (organizationName.length < 2 || organizationName.length > 140) {
      return res.status(400).json({ error: 'Name or organization must be 2–140 characters.' });
    }
    if (!isValidEmail(contactEmail)) {
      return res.status(400).json({ error: 'Please provide a valid contact email address.' });
    }

    const db = readDb();
    const lead: BusinessLead = {
      id: `lead-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      plan,
      billingCycle,
      organizationName,
      contactEmail,
      country: country || 'Morocco',
      notes,
    };
    db.businessLeads.unshift(lead);
    writeDb(db);

    return res.status(201).json({
      submitted: true,
      leadId: lead.id,
    });
  });

  // Return JSON 404 for unknown API routes instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure API errors always return valid JSON (never HTML)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api/')) {
      const status = Number(err?.status || err?.statusCode) || 400;
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: err?.message || 'Invalid request payload.',
      });
    }
    return next(err);
  });

  // Frontend serving (Vite dev middleware or static dist)
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KHEDMA CHECK server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
