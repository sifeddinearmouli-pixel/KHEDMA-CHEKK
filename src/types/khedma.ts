export type Language = 'en' | 'fr' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type RiskLevel = 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK';
export type SubmissionType =
  | 'job_description'
  | 'recruitment_email'
  | 'whatsapp_message'
  | 'contract_text'
  | 'company_url';

export interface SuspiciousPhraseItem {
  phrase: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
}

export interface SafetyFinding {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface WebsiteSafetyResult {
  id: string;
  checkedAt: string;
  normalizedUrl: string;
  hostname: string;
  isHttps: boolean;
  dnsResolved: boolean;
  hasMxRecord: boolean;
  redirectChain: string[];
  httpStatus: number | null;
  domainConsistencyNote: string;
  matchedImpersonationTarget: string | null;
  communityFlagsCount: number;
  riskScore: number;
  riskLevel: RiskLevel;
  findings: SafetyFinding[];
  safetyDisclaimer: string;
}

export interface AnalysisReport {
  id: string;
  createdAt: string;
  language: Language;
  submissionType: SubmissionType;
  companyName: string;
  websiteUrl: string;
  contentSnippet: string;
  riskScore: number;
  riskLevel: RiskLevel;
  analysisMode: 'ai' | 'demo';
  modelUsed?: string;
  summary: string;
  suspiciousPhrases: SuspiciousPhraseItem[];
  missingCompanyInfo: string[];
  unrealisticSalaryClaims: string[];
  upfrontPaymentRequests: string[];
  suspiciousContactInfo: string[];
  reasoning: string[];
  recommendedActions: string[];
  urlCheckSummary?: WebsiteSafetyResult | null;
  ownerId?: string;
}

export interface CompanyRecord {
  id: string;
  name: string;
  aliases: string[];
  country: string;
  sector: string;
  officialDomain: string;
  officialWebsite: string;
  verificationStatus: 'verified' | 'partial' | 'unverified';
  verifiedFacts: {
    registrationId?: string;
    headquarters?: string;
    officialHrEmailPattern?: string;
    verifiedChannels: string[];
    sourceNote: string;
  };
  unverifiedClaims: string[];
  domainConsistency: {
    matchesOfficialDomain: boolean;
    note: string;
  };
  reputationSummary: string;
  communityReportCount: number;
}

export type ReportChannel = 'whatsapp' | 'email' | 'website' | 'social_media' | 'contract';
export type ReportCategory =
  | 'upfront_payment'
  | 'fake_recruiter'
  | 'identity_theft'
  | 'misleading_contract'
  | 'phishing_site';
export type ModerationStatus =
  | 'pending_review'
  | 'verified_pattern'
  | 'needs_more_evidence'
  | 'dismissed';

export interface CommunityReport {
  id: string;
  createdAt: string;
  companyOrAlias: string;
  websiteOrContact: string;
  country: string;
  channel: ReportChannel;
  category: ReportCategory;
  description: string;
  evidenceSummary: string;
  moderationStatus: ModerationStatus;
  moderatorNote?: string;
  authorId?: string;
  authorName: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'moderator';
  preferredLanguage: Language;
  preferredTheme: ThemeMode;
  country: string;
  createdAt: string;
}

export type BusinessPlanType = 'candidate_pro' | 'verified_employer' | 'enterprise_api';

export interface BusinessLead {
  id: string;
  createdAt: string;
  plan: BusinessPlanType;
  billingCycle: 'monthly' | 'annual';
  organizationName: string;
  contactEmail: string;
  country: string;
  notes: string;
}
