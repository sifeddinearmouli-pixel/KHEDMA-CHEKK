import type { Language, SubmissionType } from '../types/khedma.ts';

export interface SampleCase {
  id: string;
  label: Record<Language, string>;
  submissionType: SubmissionType;
  companyName: string;
  websiteUrl: string;
  content: Record<Language, string>;
}

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'high-risk-whatsapp',
    label: {
      en: 'High Risk: WhatsApp Visa & Fee Request',
      fr: 'Risque Élevé : WhatsApp Visa & Frais',
      ar: 'خطر مرتفع: رسالة واتساب تطلب رسوماً',
    },
    submissionType: 'whatsapp_message',
    companyName: 'OCP Careers Express',
    websiteUrl: 'https://ocp-recrutement-maroc.xyz',
    content: {
      en: 'URGENT HIRING! Congratulations, you are selected for an administrative coordinator role at OCP Careers Express (18,000 MAD/month + guaranteed Schengen visa option). No interview required. Reply within 24 hours via WhatsApp and send a 850 MAD processing & badge registration fee via CashPlus to confirm your slot. Contact: recruitment.ocp.ma@gmail.com',
      fr: 'RECRUTEMENT URGENT ! Félicitations, vous êtes retenu pour un poste de coordinateur chez OCP Careers Express (18 000 DH/mois + visa garanti). Aucun entretien requis. Répondez sous 24h sur WhatsApp et envoyez 850 DH de frais de dossier via CashPlus pour valider votre badge. Contact : recruitment.ocp.ma@gmail.com',
      ar: 'توظيف عاجل جداً! مبروك تم اختيارك للعمل كمنسق إداري براتب 18,000 درهم شهرياً مع عقد وتأشيرة مضمونة بدون مقابلة. المرجو الرد خلال 24 ساعة عبر واتساب وإرسال 850 درهم كرسوم التسجيل والملف عبر كاش بلوس لتأكيد مكانك. البريد: recruitment.ocp.ma@gmail.com',
    },
  },
  {
    id: 'medium-risk-abroad',
    label: {
      en: 'Medium Risk: Unverified Abroad Contract',
      fr: 'Risque Moyen : Contrat Étranger Non Vérifié',
      ar: 'خطر متوسط: عقد عمل بالخارج غير موثق',
    },
    submissionType: 'contract_text',
    companyName: 'Atlas Horizon Visa & Staffing',
    websiteUrl: '',
    content: {
      en: 'Employment Pre-Agreement for Logistics Assistant in Montreal, Canada. Gross monthly compensation: 4,400 CAD. Candidate agrees to submit passport copy and cover administrative LMIA verification expenses prior to embassy appointment. Correspondence handled exclusively via atlashorizon.jobs2026@gmail.com.',
      fr: 'Pré-contrat de travail pour Assistant Logistique à Montréal, Canada. Rémunération brute : 4 400 CAD/mois. Le candidat s’engage à transmettre son passeport et à couvrir les frais administratifs de validation avant le rendez-vous consulaire. Contact unique : atlashorizon.jobs2026@gmail.com.',
      ar: 'اتفاق مبدئي للعمل كمساعد لوجستي في مونتريال بكندا براتب 4,400 دولار كندي شهرياً. يلتزم المترشح بإرسال نسخة جواز السفر وتغطية مصاريف التحقق الإداري للملف قبل موعد القنصلية. التواصل يتم حصرياً عبر atlashorizon.jobs2026@gmail.com.',
    },
  },
  {
    id: 'low-risk-verified',
    label: {
      en: 'Low Risk: Formal Corporate Interview Invite',
      fr: 'Risque Faible : Entretien Corporate Formel',
      ar: 'خطر منخفض: دعوة مقابلة رسمية واضحة',
    },
    submissionType: 'recruitment_email',
    companyName: 'Capgemini Engineering Morocco',
    websiteUrl: 'https://www.capgemini.com',
    content: {
      en: 'Hello, Thank you for applying to the Full-Stack Software Engineer position at Capgemini Engineering Morocco (Casanearshore Park, Sidi Maarouf, Casablanca). We would like to schedule a 45-minute technical interview via Microsoft Teams next Tuesday. Please confirm your availability by replying to sara.benali@capgemini.com. Note: Capgemini never requests any payment during recruitment.',
      fr: 'Bonjour, Suite à votre candidature au poste d’Ingénieur Full-Stack chez Capgemini Engineering Maroc (Casanearshore Park, Sidi Maarouf, Casablanca), nous souhaitons planifier un entretien technique de 45 minutes sur Microsoft Teams mardi prochain. Merci de confirmer vos disponibilités à sara.benali@capgemini.com. Capgemini ne demande jamais de frais de recrutement.',
      ar: 'مرحباً، نشكركم على التقدم لوظيفة مهندس برمجيات لدى Capgemini Engineering Morocco بمقر كازانيرشور، سيدي معروف، الدار البيضاء. نود تحديد موعد مقابلة تقنية مدتها 45 دقيقة عبر Microsoft Teams يوم الثلاثاء المقبل. يرجى تأكيد التوقيت عبر sara.benali@capgemini.com.',
    },
  },
];
