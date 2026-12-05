import fs from 'fs';
import path from 'path';
import type {
  AnalysisReport,
  BusinessLead,
  CommunityReport,
  CompanyRecord,
  Language,
  ThemeMode,
} from '../types/khedma.ts';

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: 'user' | 'moderator';
  preferredLanguage: Language;
  preferredTheme: ThemeMode;
  country: string;
  createdAt: string;
}

export interface KhedmaDatabase {
  users: StoredUser[];
  analyses: AnalysisReport[];
  companies: CompanyRecord[];
  reports: CommunityReport[];
  businessLeads: BusinessLead[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'khedma-store.json');

if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database file path confinement');
}

const SEED_COMPANIES: CompanyRecord[] = [
  {
    id: 'comp-ocp',
    name: 'OCP Group',
    aliases: ['Office Chérifien des Phosphates', 'OCP S.A.', 'OCP Solutions'],
    country: 'Morocco',
    sector: 'Mining, Chemicals & Industrial Technology',
    officialDomain: 'ocpgroup.ma',
    officialWebsite: 'https://www.ocpgroup.ma',
    verificationStatus: 'verified',
    verifiedFacts: {
      registrationId: 'RC Casablanca 40327 (Publicly Listed State-Owned Enterprise)',
      headquarters: '2-4 Rue Al Abtal, Hay Erraha, Casablanca, Morocco',
      officialHrEmailPattern: '*@ocpgroup.ma / careers.ocpgroup.ma',
      verifiedChannels: ['https://www.ocpgroup.ma', 'LinkedIn Official Company Page'],
      sourceNote: 'Public Moroccan commercial registry & official corporate domain.',
    },
    unverifiedClaims: [],
    domainConsistency: {
      matchesOfficialDomain: true,
      note: 'Legitimate recruitment communications exclusively use @ocpgroup.ma or official careers portal.',
    },
    reputationSummary:
      'Established Moroccan industrial group. Job seekers should beware of third-party lookalike domains or WhatsApp recruiters requesting processing fees.',
    communityReportCount: 0,
  },
  {
    id: 'comp-iam',
    name: 'Maroc Telecom (Itissalat Al-Maghrib)',
    aliases: ['IAM', 'Maroc Telecom', 'Itissalat Al Maghrib'],
    country: 'Morocco',
    sector: 'Telecommunications',
    officialDomain: 'iam.ma',
    officialWebsite: 'https://www.iam.ma',
    verificationStatus: 'verified',
    verifiedFacts: {
      registrationId: 'RC Rabat 48947 (Casablanca Stock Exchange: IAM)',
      headquarters: 'Avenue Annakhil, Hay Riad, Rabat, Morocco',
      officialHrEmailPattern: '*@iam.ma',
      verifiedChannels: ['https://www.iam.ma'],
      sourceNote: 'Public Moroccan stock exchange filing & corporate registry.',
    },
    unverifiedClaims: [],
    domainConsistency: {
      matchesOfficialDomain: true,
      note: 'Official corporate website is iam.ma. Unofficial recruitment portals using .xyz or Gmail addresses are not affiliated.',
    },
    reputationSummary:
      'Major Moroccan telecommunications operator. Never charges candidates application or badge fees.',
    communityReportCount: 0,
  },
  {
    id: 'comp-attijari',
    name: 'Attijariwafa Bank',
    aliases: ['Attijariwafa', 'AWB', 'Attijari Bank'],
    country: 'Morocco',
    sector: 'Banking & Financial Services',
    officialDomain: 'attijariwafabank.com',
    officialWebsite: 'https://www.attijariwafabank.com',
    verificationStatus: 'verified',
    verifiedFacts: {
      registrationId: 'RC Casablanca 333 (Listed Financial Institution)',
      headquarters: '2 Boulevard Moulay Youssef, Casablanca, Morocco',
      officialHrEmailPattern: '*@attijariwafa.com / recrutement.attijariwafabank.com',
      verifiedChannels: ['https://www.attijariwafabank.com'],
      sourceNote: 'Bank Al-Maghrib regulated financial institution & public filings.',
    },
    unverifiedClaims: [],
    domainConsistency: {
      matchesOfficialDomain: true,
      note: 'Official banking and career communications originate from attijariwafabank.com or attijariwafa.com.',
    },
    reputationSummary:
      'Leading Moroccan banking group with strict formal hiring workflows.',
    communityReportCount: 0,
  },
  {
    id: 'comp-ram',
    name: 'Royal Air Maroc',
    aliases: ['RAM', 'Compagnie Nationale Royal Air Maroc'],
    country: 'Morocco',
    sector: 'Aviation & Transport',
    officialDomain: 'royalairmaroc.com',
    officialWebsite: 'https://www.royalairmaroc.com',
    verificationStatus: 'verified',
    verifiedFacts: {
      registrationId: 'RC Casablanca 22247',
      headquarters: 'Aéroport Casablanca-Anfa, Casablanca, Morocco',
      officialHrEmailPattern: '*@royalairmaroc.com',
      verifiedChannels: ['https://www.royalairmaroc.com'],
      sourceNote: 'Official national carrier corporate registry.',
    },
    unverifiedClaims: [],
    domainConsistency: {
      matchesOfficialDomain: true,
      note: 'Cabin crew and ground staff recruitment is published on official RAM channels without training deposits.',
    },
    reputationSummary:
      'National airline of Morocco. Frequent target of fake cabin-crew recruitment messages asking for medical or uniform deposits.',
    communityReportCount: 0,
  },
  {
    id: 'comp-capgemini',
    name: 'Capgemini Engineering Morocco',
    aliases: ['Capgemini Maroc', 'Altran Maroc', 'Capgemini'],
    country: 'Morocco / International',
    sector: 'IT Consulting & Engineering',
    officialDomain: 'capgemini.com',
    officialWebsite: 'https://www.capgemini.com',
    verificationStatus: 'verified',
    verifiedFacts: {
      registrationId: 'Casablanca Nearshore & Rabat Technopolis Operations',
      headquarters: 'Casanearshore Park, Sidi Maarouf, Casablanca, Morocco',
      officialHrEmailPattern: '*@capgemini.com',
      verifiedChannels: ['https://www.capgemini.com/ma-en/'],
      sourceNote: 'Multinational enterprise public corporate disclosure.',
    },
    unverifiedClaims: [],
    domainConsistency: {
      matchesOfficialDomain: true,
      note: 'All legitimate interviews and offer letters come from @capgemini.com addresses.',
    },
    reputationSummary:
      'Global IT services and engineering consultancy with major delivery centers in Casablanca and Rabat.',
    communityReportCount: 0,
  },
  {
    id: 'comp-teleperformance',
    name: 'Teleperformance Morocco',
    aliases: ['TP Morocco', 'Teleperformance Maroc'],
    country: 'Morocco / International',
    sector: 'Customer Experience & BPO',
    officialDomain: 'teleperformance.com',
    officialWebsite: 'https://www.teleperformance.com',
    verificationStatus: 'verified',
    verifiedFacts: {
      registrationId: 'Publicly Listed Subsidiary (Casablanca / Rabat / Fez)',
      headquarters: 'Casablanca, Morocco',
      officialHrEmailPattern: '*@teleperformance.com',
      verifiedChannels: ['https://www.teleperformance.com'],
      sourceNote: 'Corporate public registry & official careers domain.',
    },
    unverifiedClaims: [],
    domainConsistency: {
      matchesOfficialDomain: true,
      note: 'Verified domain is teleperformance.com.',
    },
    reputationSummary:
      'Large international BPO employer in Morocco. Never requests equipment deposits from applicants.',
    communityReportCount: 0,
  },
  {
    id: 'comp-atlas-horizon-example',
    name: 'Atlas Horizon Visa & Staffing',
    aliases: ['Atlas Horizon Jobs', 'Atlas Staffing Europe'],
    country: 'Unverified (Claims Casablanca / Montreal)',
    sector: 'International Placement Agency',
    officialDomain: '',
    officialWebsite: '',
    verificationStatus: 'unverified',
    verifiedFacts: {
      verifiedChannels: [],
      sourceNote: 'No verified commercial registration (RC/ICE) or corporate domain found in public directory.',
    },
    unverifiedClaims: [
      'Claims guaranteed Canadian & Schengen work permits within 14 days',
      'Uses free webmail and WhatsApp-only contact numbers',
      'Missing physical office registration or licensed ANAPEC/intermediary authorization',
    ],
    domainConsistency: {
      matchesOfficialDomain: false,
      note: 'No verified official corporate domain on record.',
    },
    reputationSummary:
      'Insufficient public verification data. Job seekers are advised to verify official licensing (such as ANAPEC authorization in Morocco) before sharing documents or paying fees.',
    communityReportCount: 2,
  },
];

const SEED_REPORTS: CommunityReport[] = [
  {
    id: 'rep-101',
    createdAt: '2026-11-18T10:30:00.000Z',
    companyOrAlias: 'Impersonation claiming "OCP Careers Express"',
    websiteOrContact: 'ocp-recrutement-maroc.xyz / +212 6XX-XXX-104',
    country: 'Morocco',
    channel: 'whatsapp',
    category: 'upfront_payment',
    description:
      'Received an unsolicited WhatsApp message offering an administrative role in Khouribga with immediate onboarding after sending 850 MAD via CashPlus for badge and safety-file processing.',
    evidenceSummary: 'WhatsApp chat transcript + CashPlus payment instruction + unofficial .xyz domain.',
    moderationStatus: 'verified_pattern',
    moderatorNote:
      'Pattern verified by moderation: official OCP Group domain is ocpgroup.ma and never collects CashPlus processing fees.',
    authorName: 'Youssef B. (Casablanca)',
  },
  {
    id: 'rep-102',
    createdAt: '2026-11-24T15:45:00.000Z',
    companyOrAlias: 'Atlas Horizon Visa & Staffing',
    websiteOrContact: 'atlashorizon.jobs2026@gmail.com',
    country: 'Morocco -> Canada',
    channel: 'email',
    category: 'fake_recruiter',
    description:
      'Offer email promised 4,200 CAD/month warehouse contract with zero interview, requesting passport scan and 2,500 MAD "LMIA dossier fee" before issuing a visa letter.',
    evidenceSummary: 'Gmail header, PDF contract missing Quebec business number (NEQ), fee demand.',
    moderationStatus: 'verified_pattern',
    moderatorNote:
      'Confirmed classic advance-fee immigration job-offer pattern; uses generic @gmail.com instead of a registered corporate domain.',
    authorName: 'Salma E. (Rabat)',
  },
  {
    id: 'rep-103',
    createdAt: '2026-11-29T09:15:00.000Z',
    companyOrAlias: 'Remote Task Pay Europe',
    websiteOrContact: 'https://remotetask-eu-verify.top',
    country: 'International',
    channel: 'website',
    category: 'phishing_site',
    description:
      'Website asked applicants to deposit 50 EUR in crypto or prepaid voucher to "unlock tier-2 data entry assignments" after showing fake pending earnings.',
    evidenceSummary: 'URL screenshot and deposit wallet prompt.',
    moderationStatus: 'pending_review',
    moderatorNote: 'Queued for moderator verification of domain history.',
    authorName: 'Karim M. (Tangier)',
  },
];

function createInitialDb(): KhedmaDatabase {
  return {
    users: [],
    analyses: [],
    companies: SEED_COMPANIES,
    reports: SEED_REPORTS,
    businessLeads: [],
  };
}

export function readDb(): KhedmaDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialDb();
      writeDb(initial);
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<KhedmaDatabase>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      analyses: Array.isArray(parsed.analyses) ? parsed.analyses : [],
      companies:
        Array.isArray(parsed.companies) && parsed.companies.length > 0
          ? parsed.companies
          : SEED_COMPANIES,
      reports: Array.isArray(parsed.reports) ? parsed.reports : SEED_REPORTS,
      businessLeads: Array.isArray(parsed.businessLeads) ? parsed.businessLeads : [],
    };
  } catch (err) {
    console.error('Failed to read store, falling back to initial state:', err);
    return createInitialDb();
  }
}

export function writeDb(db: KhedmaDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.resolve(DATA_DIR, `khedma-store.${process.pid}.tmp`);
  if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp file path');
  }
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}
