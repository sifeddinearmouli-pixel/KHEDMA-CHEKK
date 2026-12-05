import crypto from 'crypto';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  AnalysisReport,
  Language,
  RiskLevel,
  SubmissionType,
  SuspiciousPhraseItem,
  WebsiteSafetyResult,
} from '../types/khedma.ts';
import { inspectRecruitmentWebsite } from './urlSafety.ts';

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function normalizeRiskLevel(score: number): RiskLevel {
  if (score >= 60) return 'HIGH RISK';
  if (score >= 30) return 'MEDIUM RISK';
  return 'LOW RISK';
}

const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic (Modern Standard Arabic, clear and professional)',
};

const DEMO_TRANSLATIONS = {
  en: {
    summaryHigh:
      'Demo Heuristic Assessment: Multiple high-risk recruitment scam indicators were detected in this submission. Exercise caution and verify independently before sharing personal documents or money.',
    summaryMedium:
      'Demo Heuristic Assessment: Some unverified or potentially risky recruitment signals were detected. Confirm the employer identity through official channels before proceeding.',
    summaryLow:
      'Demo Heuristic Assessment: No major automated scam triggers were found in the submitted text, though missing corporate details should still be verified directly.',
    missingAddress: 'No verifiable physical company office or commercial registration (RC/ICE) identified.',
    missingDomain: 'No verified corporate domain email provided in the message.',
    upfrontTrigger: (match: string) => `Detected potential upfront payment or fee wording: "${match}".`,
    salaryTrigger: (match: string) => `Unusually high or guaranteed compensation claim: "${match}".`,
    contactFreeMail: (email: string) => `Uses free webmail (${email}) rather than an official corporate domain.`,
    contactWhatsapp: 'Recruitment relies primarily on WhatsApp/Telegram messaging instead of an official HR portal.',
    actionStopPayment: 'Never send application, badge, visa, training, or equipment fees to any recruiter.',
    actionVerifyOfficial: 'Cross-check the company name and official website in KHEDMA CHECK Company Verification.',
    actionProtectDocs: 'Do not send passport scans, national ID (CIN), or bank RIB details over WhatsApp or free webmail.',
    reasonBaseLow: 'No upfront payment demands or high-risk messaging patterns matched the local rule set.',
  },
  fr: {
    summaryHigh:
      'Évaluation Démo (Heuristique) : Plusieurs signaux à haut risque typiques des offres frauduleuses ont été détectés. Soyez vigilant avant de partager vos documents ou d’envoyer des fonds.',
    summaryMedium:
      'Évaluation Démo (Heuristique) : Certains éléments nécessitent une vérification (informations manquantes ou canaux non officiels). Vérifiez l’identité de l’employeur.',
    summaryLow:
      'Évaluation Démo (Heuristique) : Aucun indicateur majeur d’escroquerie détecté par les règles locales, mais vérifiez toujours l’entreprise via son site officiel.',
    missingAddress: 'Aucune adresse physique vérifiable ni immatriculation commerciale (RC/ICE) mentionnée.',
    missingDomain: 'Aucune adresse e-mail professionnelle liée au domaine officiel de l’entreprise.',
    upfrontTrigger: (match: string) => `Mention potentielle de frais ou paiement préalable : « ${match} ».`,
    salaryTrigger: (match: string) => `Promesse salariale inhabituelle ou garantie sans entretien : « ${match} ».`,
    contactFreeMail: (email: string) => `Utilisation d’une messagerie gratuite (${email}) au lieu d’un domaine d’entreprise.`,
    contactWhatsapp: 'Le recrutement s’appuie principalement sur WhatsApp/Telegram plutôt que sur un portail RH officiel.',
    actionStopPayment: 'Ne versez jamais de frais de dossier, de visa, de badge ou de formation à un recruteur.',
    actionVerifyOfficial: 'Vérifiez l’entreprise et son domaine officiel dans l’outil Vérification d’Entreprise.',
    actionProtectDocs: 'Ne transmettez pas votre CIN, passeport ou RIB par WhatsApp ou messagerie gratuite.',
    reasonBaseLow: 'Aucune demande de paiement préalable ni formulation suspecte majeure détectée par les règles locales.',
  },
  ar: {
    summaryHigh:
      'تقييم الوضع التجريبي (تحليل قواعدي): تم رصد عدة مؤشرات عالية الخطورة شائعة في عروض العمل الاحتيالية. يرجى التحقق المستقل قبل إرسال أي وثائق أو مبالغ مالية.',
    summaryMedium:
      'تقييم الوضع التجريبي (تحليل قواعدي): توجد بعض المؤشرات غير الموثقة أو القنوات غير الرسمية. يُنصح بالتحقق من هوية الجهة المعلنة عبر موقعها الرسمي.',
    summaryLow:
      'تقييم الوضع التجريبي (تحليل قواعدي): لم يتم رصد مؤشرات احتيال كبرى في النص المُدخل، مع ضرورة التحقق دائماً من السجل الرسمي للشركة.',
    missingAddress: 'لم يتم ذكر مقر فعلي موثق أو سجل تجاري/ضريبي (RC/ICE) للشركة.',
    missingDomain: 'لا يوجد بريد إلكتروني رسمي مرتبط بنطاق الشركة المعتمد.',
    upfrontTrigger: (match: string) => `رصد عبارة تشير إلى طلب رسوم أو دفع مسبق: "${match}".`,
    salaryTrigger: (match: string) => `ادعاء أجر مرتفع بشكل غير واقعي أو ضمان بدون مقابلة: "${match}".`,
    contactFreeMail: (email: string) => `استخدام بريد إلكتروني مجاني (${email}) بدلاً من نطاق رسمي للشركة.`,
    contactWhatsapp: 'الاعتماد على واتساب أو تيليغرام للتوظيف بدلاً من بوابة توظيف رسمية.',
    actionStopPayment: 'لا تدفع أبداً أي رسوم ملف أو تأشيرة أو تدريب أو معدات لأي وسيط توظيف.',
    actionVerifyOfficial: 'تحقق من اسم الشركة ونطاقها الرسمي عبر أداة التحقق من الشركات في KHEDMA CHECK.',
    actionProtectDocs: 'لا ترسل صورة البطاقة الوطنية (CIN) أو جواز السفر أو الحساب البنكي عبر واتساب.',
    reasonBaseLow: 'لم ترصد القواعد المحلية طلبات دفع مسبق أو مؤشرات احتيال عالية الخطورة.',
  },
};

function runDemoHeuristicAnalysis(input: {
  content: string;
  companyName: string;
  websiteUrl: string;
  submissionType: SubmissionType;
  language: Language;
  urlCheckSummary: WebsiteSafetyResult | null;
}): AnalysisReport {
  const t = DEMO_TRANSLATIONS[input.language];
  const text = input.content;
  const lower = text.toLowerCase();

  let score = 8;
  const suspiciousPhrases: SuspiciousPhraseItem[] = [];
  const missingCompanyInfo: string[] = [];
  const unrealisticSalaryClaims: string[] = [];
  const upfrontPaymentRequests: string[] = [];
  const suspiciousContactInfo: string[] = [];
  const reasoning: string[] = [];

  // 1. Upfront payment patterns (EN / FR / AR)
  const paymentRegexes = [
    /(cashplus|wafacash|western union|moneygram|crypto|usdt|bitcoin|gift card)/gi,
    /(registration fee|processing fee|visa fee|badge fee|training deposit|equipment deposit|upfront payment|pay first|refundable deposit)/gi,
    /(frais de dossier|frais d'inscription|frais de visa|frais de formation|caution|paiement préalable|mandat)/gi,
    /(رسوم التسجيل|رسوم الملف|رسوم التأشيرة|دفع مسبق|كاش بلوس|وفا كاش|حوالة مالية|مبلغ رمزي)/gi,
  ];

  for (const regex of paymentRegexes) {
    const matches = text.match(regex);
    if (matches) {
      for (const m of matches.slice(0, 3)) {
        score += 28;
        const detail = t.upfrontTrigger(m);
        upfrontPaymentRequests.push(detail);
        suspiciousPhrases.push({ phrase: m, reason: detail, severity: 'high' });
      }
    }
  }

  // 2. Unrealistic salary or zero-interview guarantee
  const salaryRegexes = [
    /(guaranteed visa|100% visa|no interview required|no experience needed.{0,30}\$\d{3,}|earn \$?\d{3,} (daily|per day)|5000\s?(mad|dh|eur|usd)\s?(per week|weekly))/gi,
    /(visa garanti|sans entretien|sans diplôme.{0,30}\d{4}|gagnez \d{3,} (par jour|par semaine))/gi,
    /(تأشيرة مضمونة|عقد عمل مضمون|بدون مقابلة|ربح يومي|راتب خيالي)/gi,
  ];
  for (const regex of salaryRegexes) {
    const matches = text.match(regex);
    if (matches) {
      for (const m of matches.slice(0, 3)) {
        score += 20;
        const detail = t.salaryTrigger(m);
        unrealisticSalaryClaims.push(detail);
        suspiciousPhrases.push({ phrase: m, reason: detail, severity: 'medium' });
      }
    }
  }

  // 3. Free webmail / messaging-only contact channels
  const freeMailMatches = text.match(/[a-zA-Z0-9._%+-]+@(gmail|yahoo|hotmail|outlook|live|yandex|protonmail)\.[a-z]{2,}/gi);
  if (freeMailMatches) {
    for (const email of freeMailMatches.slice(0, 2)) {
      score += 18;
      suspiciousContactInfo.push(t.contactFreeMail(email));
    }
  }

  if (/(whatsapp|wa\.me|telegram|t\.me|واتساب|تيليغرام)/i.test(lower)) {
    score += 14;
    suspiciousContactInfo.push(t.contactWhatsapp);
  }

  // 4. Urgency / pressure tactics
  if (/(urgent|reply within 24|limited slots|act immediately|avant ce soir|عاجل جداً|آخر أجل اليوم)/i.test(lower)) {
    score += 10;
    const match = text.match(/(urgent|reply within 24 hours|limited slots|act immediately|avant ce soir|عاجل جداً|آخر أجل اليوم)/i)?.[0] || 'Urgency';
    suspiciousPhrases.push({
      phrase: match,
      reason:
        input.language === 'fr'
          ? 'Pression temporelle visant à empêcher la vérification.'
          : input.language === 'ar'
          ? 'أسلوب استعجال يضغط على المتقدم لعدم التحقق.'
          : 'Artificial urgency designed to rush applicants before verifying details.',
      severity: 'medium',
    });
  }

  // 5. Missing company details
  if (!/(rc\s?\d|ice\s?\d|street|avenue|boulevard|rue|شارع|حي|casablanca|rabat|tanger|marrakech|london|paris|montreal|dubai)/i.test(lower)) {
    score += 10;
    missingCompanyInfo.push(t.missingAddress);
  }
  if (!input.websiteUrl && !/@[a-z0-9-]+\.[a-z]{2,}/i.test(lower.replace(/@(gmail|yahoo|hotmail|outlook|live)\./gi, ''))) {
    score += 8;
    missingCompanyInfo.push(t.missingDomain);
  }

  // 6. Incorporate URL check if present
  if (input.urlCheckSummary) {
    if (input.urlCheckSummary.riskScore >= 50) {
      score += 25;
      reasoning.push(`URL check flagged ${input.urlCheckSummary.hostname} (${input.urlCheckSummary.riskLevel}).`);
    } else if (input.urlCheckSummary.riskScore >= 25) {
      score += 12;
      reasoning.push(`URL check noted warnings on ${input.urlCheckSummary.hostname}.`);
    }
  }

  const finalScore = Math.max(0, Math.min(100, score));
  const riskLevel = normalizeRiskLevel(finalScore);

  if (upfrontPaymentRequests.length > 0) reasoning.push(...upfrontPaymentRequests);
  if (unrealisticSalaryClaims.length > 0) reasoning.push(...unrealisticSalaryClaims);
  if (suspiciousContactInfo.length > 0) reasoning.push(...suspiciousContactInfo);
  if (missingCompanyInfo.length > 0) reasoning.push(...missingCompanyInfo);
  if (reasoning.length === 0) reasoning.push(t.reasonBaseLow);

  const summary =
    riskLevel === 'HIGH RISK'
      ? t.summaryHigh
      : riskLevel === 'MEDIUM RISK'
      ? t.summaryMedium
      : t.summaryLow;

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    language: input.language,
    submissionType: input.submissionType,
    companyName: input.companyName.trim() || 'Unspecified Company',
    websiteUrl: input.websiteUrl.trim(),
    contentSnippet: text.slice(0, 260),
    riskScore: finalScore,
    riskLevel,
    analysisMode: 'demo',
    modelUsed: 'demo-heuristic-v1',
    summary,
    suspiciousPhrases,
    missingCompanyInfo,
    unrealisticSalaryClaims,
    upfrontPaymentRequests,
    suspiciousContactInfo,
    reasoning,
    recommendedActions: [t.actionStopPayment, t.actionVerifyOfficial, t.actionProtectDocs],
    urlCheckSummary: input.urlCheckSummary,
  };
}

async function generateWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const status = err?.status ?? err?.statusCode;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

export async function analyzeJobOffer(input: {
  content: string;
  companyName?: string;
  websiteUrl?: string;
  submissionType: SubmissionType;
  language: Language;
  forceDemo?: boolean;
}): Promise<AnalysisReport> {
  const companyName = (input.companyName || '').trim();
  const websiteUrl = (input.websiteUrl || '').trim();

  let urlCheckSummary: WebsiteSafetyResult | null = null;
  if (websiteUrl) {
    try {
      urlCheckSummary = await inspectRecruitmentWebsite(websiteUrl);
    } catch {
      urlCheckSummary = null;
    }
  }

  if (input.forceDemo || !isGeminiConfigured()) {
    return runDemoHeuristicAnalysis({
      content: input.content,
      companyName,
      websiteUrl,
      submissionType: input.submissionType,
      language: input.language,
      urlCheckSummary,
    });
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const targetLang = LANGUAGE_LABELS[input.language];
  const systemInstruction = `You are KHEDMA CHECK's employment safety & anti-fraud analyst protecting job seekers in Morocco and internationally.
Analyze the submitted job offer, recruitment message, contract text, or recruiter details objectively.
CRITICAL ETHICS RULE: Never declare or accuse a real or named company of being fraudulent as an established fact without verified proof. Frame risk strictly in terms of observable indicators, missing verification details, and patterns in the submitted text.
Respond exclusively in ${targetLang} for all human-readable strings (except riskLevel, which MUST be one of "LOW RISK", "MEDIUM RISK", or "HIGH RISK").`;

  const prompt = `Submission Type: ${input.submissionType}
Claimed Company Name: ${companyName || 'Not provided'}
Claimed Website URL: ${websiteUrl || 'Not provided'}
${
  urlCheckSummary
    ? `Automated URL Scan Result: Host=${urlCheckSummary.hostname}, HTTPS=${urlCheckSummary.isHttps}, DNS=${urlCheckSummary.dnsResolved}, MX=${urlCheckSummary.hasMxRecord}, ImpersonationWarning=${urlCheckSummary.matchedImpersonationTarget || 'None'}, URLRiskScore=${urlCheckSummary.riskScore}/100`
    : ''
}

Submitted Text to Analyze:
"""
${input.content}
"""`;

  const response = await generateWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: {
              type: Type.INTEGER,
              description: 'Integer risk score from 0 (lowest observable risk) to 100 (highest risk indicators).',
            },
            riskLevel: {
              type: Type.STRING,
              description: 'Must be exactly "LOW RISK", "MEDIUM RISK", or "HIGH RISK".',
            },
            summary: {
              type: Type.STRING,
              description: 'Concise, objective summary of findings without making unproven legal accusations.',
            },
            suspiciousPhrases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phrase: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  severity: { type: Type.STRING },
                },
                required: ['phrase', 'reason', 'severity'],
              },
            },
            missingCompanyInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            unrealisticSalaryClaims: { type: Type.ARRAY, items: { type: Type.STRING } },
            upfrontPaymentRequests: { type: Type.ARRAY, items: { type: Type.STRING } },
            suspiciousContactInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoning: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'riskScore',
            'riskLevel',
            'summary',
            'suspiciousPhrases',
            'missingCompanyInfo',
            'unrealisticSalaryClaims',
            'upfrontPaymentRequests',
            'suspiciousContactInfo',
            'reasoning',
            'recommendedActions',
          ],
        },
      },
    })
  );

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText) as {
    riskScore: number;
    riskLevel?: string;
    summary: string;
    suspiciousPhrases: Array<{ phrase: string; reason: string; severity: string }>;
    missingCompanyInfo: string[];
    unrealisticSalaryClaims: string[];
    upfrontPaymentRequests: string[];
    suspiciousContactInfo: string[];
    reasoning: string[];
    recommendedActions: string[];
  };

  const clampedScore = Math.max(0, Math.min(100, Math.round(Number(parsed.riskScore) || 0)));

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    language: input.language,
    submissionType: input.submissionType,
    companyName: companyName || 'Unspecified Company',
    websiteUrl,
    contentSnippet: input.content.slice(0, 260),
    riskScore: clampedScore,
    riskLevel: normalizeRiskLevel(clampedScore),
    analysisMode: 'ai',
    modelUsed: 'gemini-4-hydrogen',
    summary: parsed.summary || '',
    suspiciousPhrases: (parsed.suspiciousPhrases || []).map((item) => ({
      phrase: String(item.phrase || ''),
      reason: String(item.reason || ''),
      severity:
        item.severity === 'high' || item.severity === 'medium' || item.severity === 'low'
          ? item.severity
          : 'medium',
    })),
    missingCompanyInfo: Array.isArray(parsed.missingCompanyInfo) ? parsed.missingCompanyInfo : [],
    unrealisticSalaryClaims: Array.isArray(parsed.unrealisticSalaryClaims)
      ? parsed.unrealisticSalaryClaims
      : [],
    upfrontPaymentRequests: Array.isArray(parsed.upfrontPaymentRequests)
      ? parsed.upfrontPaymentRequests
      : [],
    suspiciousContactInfo: Array.isArray(parsed.suspiciousContactInfo)
      ? parsed.suspiciousContactInfo
      : [],
    reasoning: Array.isArray(parsed.reasoning) ? parsed.reasoning : [],
    recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions : [],
    urlCheckSummary,
  };
}
