import type { Language, ReportCategory, ReportChannel, SubmissionType } from '../types/khedma.ts';

export interface TranslationBundle {
  brandName: string;
  slogan: string;
  heroTitle: string;
  heroSubtitle: string;
  nav: {
    analyzer: string;
    companies: string;
    website: string;
    reports: string;
    pricing: string;
    dashboard: string;
  };
  actions: {
    signIn: string;
    signOut: string;
    analyzeNow: string;
    analyzing: string;
    runDemoMode: string;
    saveReport: string;
    saved: string;
    clear: string;
    search: string;
    checkUrl: string;
    checkingUrl: string;
    submitReport: string;
    submitting: string;
    loadSample: string;
    delete: string;
    saveSettings: string;
    switchLight: string;
    switchDark: string;
    exportDossier: string;
    retry: string;
    reload: string;
  };
  analyzer: {
    title: string;
    subtitle: string;
    submissionTypeLabel: string;
    companyNameLabel: string;
    companyNamePlaceholder: string;
    websiteUrlLabel: string;
    websiteUrlPlaceholder: string;
    contentLabel: string;
    contentPlaceholder: string;
    samplesLabel: string;
    demoBannerTitle: string;
    demoBannerBody: string;
    aiVerifiedLabel: string;
    riskScoreLabel: string;
    summaryTitle: string;
    suspiciousPhrasesTitle: string;
    upfrontPaymentTitle: string;
    unrealisticSalaryTitle: string;
    suspiciousContactTitle: string;
    missingInfoTitle: string;
    reasoningTitle: string;
    recommendedActionsTitle: string;
    ethicsNotice: string;
    emptyStateTitle: string;
    emptyStateBody: string;
    noneDetected: string;
    contentTooShortError: string;
    submissionTypes: Record<SubmissionType, string>;
  };
  companies: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    verifiedLabel: string;
    partialLabel: string;
    unverifiedLabel: string;
    verifiedFactsTitle: string;
    unverifiedClaimsTitle: string;
    domainConsistencyTitle: string;
    reputationTitle: string;
    officialDomain: string;
    registration: string;
    headquarters: string;
    hrEmailPattern: string;
    reportsCount: string;
    noResults: string;
    neutralityNote: string;
    loadError: string;
  };
  website: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    safetyNotice: string;
    httpsLabel: string;
    dnsLabel: string;
    mxLabel: string;
    redirectsLabel: string;
    impersonationLabel: string;
    findingsTitle: string;
    emptyTitle: string;
    emptyBody: string;
    urlRequiredError: string;
  };
  reports: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterVerified: string;
    filterPending: string;
    formTitle: string;
    companyLabel: string;
    contactLabel: string;
    countryLabel: string;
    channelLabel: string;
    categoryLabel: string;
    descriptionLabel: string;
    evidenceLabel: string;
    attestationLabel: string;
    moderationInfo: string;
    statusLabels: Record<'pending_review' | 'verified_pattern' | 'needs_more_evidence' | 'dismissed', string>;
    channels: Record<ReportChannel, string>;
    categories: Record<ReportCategory, string>;
    successNotice: string;
    attestationRequiredError: string;
    fieldsRequiredError: string;
    loadError: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    authTitle: string;
    authSubtitle: string;
    loginTab: string;
    registerTab: string;
    emailLabel: string;
    passwordLabel: string;
    nameLabel: string;
    countryLabel: string;
    savedAnalysesTab: string;
    myReportsTab: string;
    settingsTab: string;
    noSavedTitle: string;
    noSavedBody: string;
    noReportsTitle: string;
    noReportsBody: string;
    languagePrefLabel: string;
    themePrefLabel: string;
    mvpFreeTitle: string;
    mvpFreeBody: string;
    settingsSaved: string;
    pendingSaveNotice: string;
    authEmailError: string;
    authPasswordError: string;
    authNameError: string;
  };
  monetization: {
    title: string;
    subtitle: string;
    billingMonthly: string;
    billingAnnual: string;
    annualSaveNote: string;
    streamsTitle: string;
    streams: { title: string; audience: string; price: string; detail: string }[];
    plansTitle: string;
    simulatorTitle: string;
    simulatorSubtitle: string;
    employersSlider: string;
    proSlider: string;
    apiSlider: string;
    projectedMrr: string;
    projectedArr: string;
    leadFormTitle: string;
    leadFormSubtitle: string;
    planSelectLabel: string;
    orgLabel: string;
    emailLabel: string;
    countryLabel: string;
    notesLabel: string;
    submitLead: string;
    leadSuccess: string;
    demandLabel: string;
    leadValidationError: string;
  };
  welcome: {
    kicker: string;
    headline: string;
    body: string;
    ctaOffer: string;
    ctaCompany: string;
    ctaWebsite: string;
    dismiss: string;
  };
  riskLevels: {
    'LOW RISK': string;
    'MEDIUM RISK': string;
    'HIGH RISK': string;
  };
  errors: {
    network: string;
    unexpectedTitle: string;
    unexpectedBody: string;
  };
  footer: {
    tagline: string;
    privacy: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    brandName: 'KHEDMA CHECK',
    slogan: 'Before You Apply. Before You Trust. Check It.',
    heroTitle: 'Employment Verification & Recruitment Risk Intelligence',
    heroSubtitle:
      'Analyze suspicious job offers, verify employer identity, inspect recruitment URLs without opening them, and protect your career across Morocco and internationally.',
    nav: {
      analyzer: 'Offer Analyzer',
      companies: 'Companies',
      website: 'Website Check',
      reports: 'Reports',
      pricing: 'Pro & Revenue',
      dashboard: 'Dashboard',
    },
    actions: {
      signIn: 'Sign In',
      signOut: 'Sign Out',
      analyzeNow: 'Analyze Offer',
      analyzing: 'Analyzing...',
      runDemoMode: 'Run Demo Analysis',
      saveReport: 'Save to Dashboard',
      saved: 'Saved',
      clear: 'Clear',
      search: 'Search',
      checkUrl: 'Inspect URL',
      checkingUrl: 'Inspecting...',
      submitReport: 'Submit Report',
      submitting: 'Submitting...',
      loadSample: 'Try Sample',
      delete: 'Delete',
      saveSettings: 'Save Settings',
      switchLight: 'Light',
      switchDark: 'Dark',
      exportDossier: 'Export (.txt)',
      retry: 'Retry',
      reload: 'Reload Page',
    },
    analyzer: {
      title: 'AI Job Offer & Contract Analyzer',
      subtitle:
        'Paste a job description, recruitment email, WhatsApp message, or employment contract clause to evaluate observable risk indicators.',
      submissionTypeLabel: 'Submission Format',
      companyNameLabel: 'Claimed Company Name (Optional)',
      companyNamePlaceholder: 'e.g. OCP Group or Atlas Horizon Staffing',
      websiteUrlLabel: 'Recruitment Website URL (Optional)',
      websiteUrlPlaceholder: 'https://careers.example.com',
      contentLabel: 'Offer, Email, WhatsApp Message, or Contract Text',
      contentPlaceholder:
        'Paste the full text you received from the recruiter, including salary claims, payment instructions, or contact emails...',
      samplesLabel: 'Quick Test Scenarios',
      demoBannerTitle: 'Demo Mode Active (Rule-Based Heuristic Analysis)',
      demoBannerBody:
        'No live Gemini API key is active on the server, so this assessment was produced by our deterministic multilingual rules engine—not an LLM.',
      aiVerifiedLabel: 'Live AI Analysis',
      riskScoreLabel: 'Risk Score',
      summaryTitle: 'Assessment Summary',
      suspiciousPhrasesTitle: 'Suspicious Phrases Detected',
      upfrontPaymentTitle: 'Upfront Payment Indicators',
      unrealisticSalaryTitle: 'Unrealistic Salary or Guarantee Claims',
      suspiciousContactTitle: 'Contact & Channel Signals',
      missingInfoTitle: 'Missing Company Information',
      reasoningTitle: 'Score Reasoning',
      recommendedActionsTitle: 'Recommended Protective Steps',
      ethicsNotice:
        'Neutrality Principle: KHEDMA CHECK reports observable risk indicators and missing verification details; it never declares an entity fraudulent without verified proof.',
      emptyStateTitle: 'Ready to Inspect a Job Offer',
      emptyStateBody:
        'Paste a message on the left or select one of the quick test scenarios to generate a 0–100 risk breakdown.',
      noneDetected: 'None detected in the submitted text.',
      contentTooShortError: 'Please paste at least 15 characters of the job offer, email, WhatsApp message, or select a sample above.',
      submissionTypes: {
        job_description: 'Job Description',
        recruitment_email: 'Recruitment Email',
        whatsapp_message: 'WhatsApp Message',
        contract_text: 'Employment Contract',
        company_url: 'Recruiter Pitch & URL',
      },
    },
    companies: {
      title: 'Company Verification Directory',
      subtitle:
        'Verify employer identity, official domains, and public registry details—with clear separation between verified facts and unverified claims.',
      searchPlaceholder: 'Search by company name, domain, sector, or country...',
      verifiedLabel: 'Verified Public Record',
      partialLabel: 'Partially Verified',
      unverifiedLabel: 'Unverified Identity',
      verifiedFactsTitle: 'Verified Public Facts',
      unverifiedClaimsTitle: 'Unverified Claims & Gaps',
      domainConsistencyTitle: 'Domain Consistency',
      reputationTitle: 'Context & Guidance',
      officialDomain: 'Official Domain',
      registration: 'Public Registry',
      headquarters: 'Headquarters',
      hrEmailPattern: 'HR Email Pattern',
      reportsCount: 'Community Reports',
      noResults: 'No matching company records found in our verified directory.',
      neutralityNote:
        'Records distinguish confirmed public registry data from unverified third-party claims.',
      loadError: 'Unable to load the company verification directory right now.',
    },
    website: {
      title: 'Recruitment Website Safety Checker',
      subtitle:
        'Inspect HTTPS transport, DNS/MX mail routing, off-domain redirects, and corporate lookalike patterns safely without opening the URL.',
      inputLabel: 'Recruitment Portal or Offer URL',
      inputPlaceholder: 'https://careers.example.com/apply',
      safetyNotice:
        'Safe Inspection Guarantee: URLs are never opened in a browser or executed on the server. Private/local network addresses are blocked.',
      httpsLabel: 'HTTPS Encryption',
      dnsLabel: 'Public DNS',
      mxLabel: 'Mail Routing (MX)',
      redirectsLabel: 'Redirect Hops',
      impersonationLabel: 'Brand Consistency',
      findingsTitle: 'Technical Inspection Breakdown',
      emptyTitle: 'Enter a URL to Inspect Safely',
      emptyBody:
        'Test an official portal like ocpgroup.ma or a lookalike link like ocp-recrutement-maroc.xyz to review technical trust signals.',
      urlRequiredError: 'Please enter a recruitment website URL or pick a sample below.',
    },
    reports: {
      title: 'Moderated Community Reports',
      subtitle:
        'Share documented suspicious recruitment experiences to warn job seekers. All new submissions enter moderation review to prevent false accusations.',
      filterAll: 'All Visible',
      filterVerified: 'Verified Patterns',
      filterPending: 'Pending Review',
      formTitle: 'Submit a Recruitment Incident Report',
      companyLabel: 'Claimed Company or Recruiter Alias',
      contactLabel: 'Website URL, Email, or Phone Pattern',
      countryLabel: 'Country / Target Corridor',
      channelLabel: 'Contact Channel',
      categoryLabel: 'Incident Category',
      descriptionLabel: 'Factual Description of What Happened',
      evidenceLabel: 'Supporting Evidence Summary (Headers, Receipts, Screenshots)',
      attestationLabel:
        'I confirm this report describes a real experience accurately and does not contain fabricated accusations.',
      moderationInfo:
        'Anti-Defamation Safeguard: Reports start in "Pending Review" until checked by moderators.',
      statusLabels: {
        pending_review: 'Pending Moderation',
        verified_pattern: 'Verified Pattern',
        needs_more_evidence: 'Needs Evidence',
        dismissed: 'Dismissed',
      },
      channels: {
        whatsapp: 'WhatsApp / Messaging',
        email: 'Email',
        website: 'Website / Portal',
        social_media: 'Social Media',
        contract: 'Contract Document',
      },
      categories: {
        upfront_payment: 'Upfront Payment Request',
        fake_recruiter: 'Unverified Recruiter',
        identity_theft: 'Brand Impersonation',
        misleading_contract: 'Misleading Contract Terms',
        phishing_site: 'Suspicious / Phishing Website',
      },
      successNotice: 'Your report has been submitted and queued for moderation review.',
      attestationRequiredError: 'Please check the confirmation box attesting that this report reflects a factual experience.',
      fieldsRequiredError: 'Please fill all fields (description at least 25 characters, evidence summary at least 10 characters).',
      loadError: 'Unable to load community reports right now.',
    },
    dashboard: {
      title: 'Personal Safety Dashboard',
      subtitle:
        'Manage your saved job-offer risk reports, track submitted community reports, and configure language & theme preferences.',
      authTitle: 'Sign In to Your Personal Dashboard',
      authSubtitle:
        'Create a free account to save risk assessments and track your submitted reports across sessions.',
      loginTab: 'Sign In',
      registerTab: 'Create Free Account',
      emailLabel: 'Email Address',
      passwordLabel: 'Password (min. 8 characters)',
      nameLabel: 'Full Name',
      countryLabel: 'Country / Region',
      savedAnalysesTab: 'Saved Risk Reports',
      myReportsTab: 'Submitted Reports',
      settingsTab: 'Account Settings',
      noSavedTitle: 'No Saved Risk Reports Yet',
      noSavedBody:
        'Run an analysis in the Offer Analyzer and click "Save to Dashboard" to keep a permanent record.',
      noReportsTitle: 'No Reports Submitted Yet',
      noReportsBody:
        'Community incident reports you submit while signed in will appear here with live moderation status.',
      languagePrefLabel: 'Preferred Language',
      themePrefLabel: 'Interface Theme',
      mvpFreeTitle: 'Free Community MVP Tier',
      mvpFreeBody:
        'All verification tools are 100% free during our MVP phase. Enterprise API access and recruiter verification badges are planned for future releases.',
      settingsSaved: 'Account preferences updated.',
      pendingSaveNotice: 'Sign in or create a free account to automatically save your current analysis report.',
      authEmailError: 'Please enter a valid email address.',
      authPasswordError: 'Password must be at least 8 characters.',
      authNameError: 'Please enter your full name (at least 2 characters).',
    },
    monetization: {
      title: 'Monetization Model & Pro Solutions',
      subtitle:
        'Core job-scam protection remains free for every job seeker. KHEDMA CHECK generates recurring revenue from verified employers, recruitment portals, and optional Pro contract tools.',
      billingMonthly: 'Monthly',
      billingAnnual: 'Annual (-20%)',
      annualSaveNote: '20% discount on annual commitments',
      streamsTitle: 'Four Ethical Revenue Streams',
      streams: [
        {
          title: '01. Verified Employer Seal (B2B)',
          audience: 'For Moroccan & international companies',
          price: '490 MAD / mo',
          detail:
            'Official domain, RC/ICE registry verification, and anti-impersonation monitoring so candidates trust genuine recruiters.',
        },
        {
          title: '02. Candidate Pro & Contract Audit',
          audience: 'For international & remote applicants',
          price: '49 MAD / mo',
          detail:
            'Deep clause-by-clause foreign contract review, exportable PDF verification dossiers, and real-time domain alerts.',
        },
        {
          title: '03. Recruitment Portal & HR API',
          audience: 'For job boards, universities & agencies',
          price: '1,490 MAD / mo',
          detail:
            'Automated API pre-screening that blocks advance-fee scams and phishing links before listings go live.',
        },
        {
          title: '04. Anti-Fraud Brand Intelligence',
          audience: 'For banks, telecoms & large groups',
          price: 'Custom B2B',
          detail:
            'Early-warning alerts when lookalike recruitment domains or fake WhatsApp campaigns impersonate corporate brands.',
        },
      ],
      plansTitle: 'Plan Comparison & Concrete Limits',
      simulatorTitle: 'Interactive Revenue Simulator (Founder Model)',
      simulatorSubtitle:
        'Estimate recurring monthly and annual revenue by adjusting active B2B employers, Candidate Pro members, and API partners.',
      employersSlider: 'Verified Employers (490 MAD/mo)',
      proSlider: 'Candidate Pro Members (49 MAD/mo)',
      apiSlider: 'API Partners (1,490 MAD/mo)',
      projectedMrr: 'Projected Monthly Revenue (MRR)',
      projectedArr: 'Projected Annual Revenue (ARR)',
      leadFormTitle: 'Partner & Pro Early-Access Request',
      leadFormSubtitle:
        'Validate demand before launching live billing. Submit your organization or Pro interest to reserve early-partner terms.',
      planSelectLabel: 'Selected Plan',
      orgLabel: 'Full Name or Organization',
      emailLabel: 'Work or Personal Email',
      countryLabel: 'Country',
      notesLabel: 'Use Case (Optional)',
      submitLead: 'Request Early Access',
      leadSuccess: 'Your request has been recorded. Thank you for validating KHEDMA CHECK.',
      demandLabel: 'Recorded partner & pro requests',
      leadValidationError: 'Please enter a valid organization/full name and email address.',
    },
    welcome: {
      kicker: 'Your Digital Career Shield',
      headline: 'Take a breath. We are here to help you protect your career and check every offer.',
      body: 'Whether you received a WhatsApp offer, a contract abroad, or a recruitment link, you never have to guess alone. Before you share your documents or send money, let us inspect every detail safely beside you.',
      ctaOffer: 'Check an Offer',
      ctaCompany: 'Verify an Employer',
      ctaWebsite: 'Inspect a Link',
      dismiss: 'Dismiss',
    },
    riskLevels: {
      'LOW RISK': 'LOW RISK',
      'MEDIUM RISK': 'MEDIUM RISK',
      'HIGH RISK': 'HIGH RISK',
    },
    errors: {
      network: 'Network error while reaching the verification server. Please retry.',
      unexpectedTitle: 'Unexpected Interface Error',
      unexpectedBody: 'An unexpected issue occurred while rendering this view. Reload to recover cleanly.',
    },
    footer: {
      tagline: 'KHEDMA CHECK — Employment Safety Platform · Morocco & International',
      privacy: 'Submitted URLs are never executed. Personal analyses remain private to your account.',
    },
  },
  fr: {
    brandName: 'KHEDMA CHECK',
    slogan: 'Avant de postuler. Avant de faire confiance. Vérifiez.',
    heroTitle: 'Vérification de l’Emploi & Analyse des Risques de Recrutement',
    heroSubtitle:
      'Analysez les offres suspectes, vérifiez l’identité des employeurs, inspectez les liens de recrutement sans les ouvrir et protégez votre parcours au Maroc et à l’international.',
    nav: {
      analyzer: 'Analyseur d’Offre',
      companies: 'Entreprises',
      website: 'Sécurité Web',
      reports: 'Signalements',
      pricing: 'Tarifs & Revenus',
      dashboard: 'Tableau de Bord',
    },
    actions: {
      signIn: 'Connexion',
      signOut: 'Déconnexion',
      analyzeNow: 'Analyser l’Offre',
      analyzing: 'Analyse en cours...',
      runDemoMode: 'Lancer le Mode Démo',
      saveReport: 'Sauvegarder',
      saved: 'Sauvegardé',
      clear: 'Effacer',
      search: 'Rechercher',
      checkUrl: 'Inspecter l’URL',
      checkingUrl: 'Inspection...',
      submitReport: 'Envoyer le Signalement',
      submitting: 'Envoi...',
      loadSample: 'Tester un Exemple',
      delete: 'Supprimer',
      saveSettings: 'Enregistrer',
      switchLight: 'Clair',
      switchDark: 'Sombre',
      exportDossier: 'Exporter (.txt)',
      retry: 'Réessayer',
      reload: 'Recharger la page',
    },
    analyzer: {
      title: 'Analyseur IA d’Offres & Contrats',
      subtitle:
        'Collez une description de poste, un e-mail de recrutement, un message WhatsApp ou une clause de contrat pour évaluer les signaux de risque.',
      submissionTypeLabel: 'Format du Document',
      companyNameLabel: 'Nom de l’Entreprise (Optionnel)',
      companyNamePlaceholder: 'ex. OCP Group ou Atlas Horizon Staffing',
      websiteUrlLabel: 'URL du Site de Recrutement (Optionnel)',
      websiteUrlPlaceholder: 'https://carrieres.exemple.com',
      contentLabel: 'Texte de l’Offre, E-mail, WhatsApp ou Contrat',
      contentPlaceholder:
        'Collez ici le texte complet reçu du recruteur (salaire promis, modalités de contact, demandes éventuelles)...',
      samplesLabel: 'Scénarios de Test Rapides',
      demoBannerTitle: 'Mode Démo Actif (Analyse Heuristique Locale)',
      demoBannerBody:
        'Aucune clé API Gemini n’est active sur le serveur : cette évaluation provient de notre moteur de règles multilingue, et non d’une IA générative.',
      aiVerifiedLabel: 'Analyse IA Active',
      riskScoreLabel: 'Score de Risque',
      summaryTitle: 'Synthèse de l’Évaluation',
      suspiciousPhrasesTitle: 'Formulations Suspectes Détectées',
      upfrontPaymentTitle: 'Demandes de Paiement Préalable',
      unrealisticSalaryTitle: 'Promesses Salariales ou Garanties Irréalistes',
      suspiciousContactTitle: 'Signaux liés aux Contacts & Canaux',
      missingInfoTitle: 'Informations d’Entreprise Manquantes',
      reasoningTitle: 'Explication du Score',
      recommendedActionsTitle: 'Actions de Protection Recommandées',
      ethicsNotice:
        'Principe de Neutralité : KHEDMA CHECK met en évidence des indicateurs observables sans jamais accuser une entreprise de fraude sans preuve vérifiée.',
      emptyStateTitle: 'Prêt à Vérifier une Offre d’Emploi',
      emptyStateBody:
        'Collez un message à gauche ou choisissez un scénario de test pour obtenir un score de risque détaillé sur 100.',
      noneDetected: 'Aucun signal particulier détecté dans ce texte.',
      contentTooShortError: 'Veuillez coller au moins 15 caractères (offre, e-mail, WhatsApp) ou cliquer sur un scénario de test ci-dessus.',
      submissionTypes: {
        job_description: 'Offre d’Emploi',
        recruitment_email: 'E-mail de Recrutement',
        whatsapp_message: 'Message WhatsApp',
        contract_text: 'Contrat de Travail',
        company_url: 'Annonce & Lien Web',
      },
    },
    companies: {
      title: 'Annuaire de Vérification des Entreprises',
      subtitle:
        'Consultez l’identité des employeurs, les domaines officiels et les registres publics en distinguant clairement faits vérifiés et informations non confirmées.',
      searchPlaceholder: 'Rechercher par nom d’entreprise, domaine, secteur ou pays...',
      verifiedLabel: 'Registre Public Vérifié',
      partialLabel: 'Vérification Partielle',
      unverifiedLabel: 'Identité Non Vérifiée',
      verifiedFactsTitle: 'Faits Publics Vérifiés',
      unverifiedClaimsTitle: 'Allégations Non Vérifiées & Lacunes',
      domainConsistencyTitle: 'Cohérence du Domaine',
      reputationTitle: 'Contexte & Recommandations',
      officialDomain: 'Domaine Officiel',
      registration: 'Registre Commercial',
      headquarters: 'Siège Social',
      hrEmailPattern: 'Format E-mail RH',
      reportsCount: 'Signalements Communauté',
      noResults: 'Aucune entreprise correspondante trouvée dans notre répertoire.',
      neutralityNote:
        'Chaque fiche sépare les données publiques vérifiées des éléments non confirmés.',
      loadError: 'Impossible de charger l’annuaire des entreprises pour le moment.',
    },
    website: {
      title: 'Vérificateur de Sécurité des Sites de Recrutement',
      subtitle:
        'Inspectez le protocole HTTPS, les enregistrements DNS/MX, les redirections externes et les imitations de marque sans jamais ouvrir le lien.',
      inputLabel: 'URL du Portail de Recrutement',
      inputPlaceholder: 'https://carrieres.exemple.com/postuler',
      safetyNotice:
        'Inspection Sécurisée : les URL soumises ne sont jamais ouvertes dans un navigateur ni exécutées. Les adresses locales ou privées sont bloquées.',
      httpsLabel: 'Chiffrement HTTPS',
      dnsLabel: 'Résolution DNS',
      mxLabel: 'Messagerie (MX)',
      redirectsLabel: 'Redirections',
      impersonationLabel: 'Cohérence de Marque',
      findingsTitle: 'Détails de l’Inspection Technique',
      emptyTitle: 'Entrez une URL à Inspecter en Sécurité',
      emptyBody:
        'Testez un site officiel comme ocpgroup.ma ou un domaine suspect comme ocp-recrutement-maroc.xyz.',
      urlRequiredError: 'Veuillez saisir une URL de recrutement ou choisir un exemple ci-dessous.',
    },
    reports: {
      title: 'Signalements Communautaires Modérés',
      subtitle:
        'Partagez des expériences de recrutement suspectes documentées pour protéger les candidats. Chaque envoi passe en modération contre les fausses accusations.',
      filterAll: 'Tous Visibles',
      filterVerified: 'Schémas Vérifiés',
      filterPending: 'En Modération',
      formTitle: 'Signaler un Incident de Recrutement',
      companyLabel: 'Nom d’Entreprise ou Pseudonyme Utilisé',
      contactLabel: 'Site Web, E-mail ou Numéro Utilisé',
      countryLabel: 'Pays / Destination',
      channelLabel: 'Canal de Contact',
      categoryLabel: 'Catégorie d’Incident',
      descriptionLabel: 'Description Factuelle des Faits',
      evidenceLabel: 'Résumé des Preuves (En-têtes E-mail, Reçus, Captures)',
      attestationLabel:
        'Je confirme que ce signalement décrit une expérience réelle de bonne foi, sans accusation diffamatoire.',
      moderationInfo:
        'Protection Anti-Diffamation : Les signalements restent « En Modération » jusqu’à vérification.',
      statusLabels: {
        pending_review: 'En Modération',
        verified_pattern: 'Schéma Vérifié',
        needs_more_evidence: 'Preuves Requises',
        dismissed: 'Rejeté',
      },
      channels: {
        whatsapp: 'WhatsApp / Messagerie',
        email: 'E-mail',
        website: 'Site Web / Portail',
        social_media: 'Réseaux Sociaux',
        contract: 'Document Contrat',
      },
      categories: {
        upfront_payment: 'Demande de Paiement Préalable',
        fake_recruiter: 'Recruteur Non Vérifié',
        identity_theft: 'Usurpation d’Identité',
        misleading_contract: 'Contrat Trompeur',
        phishing_site: 'Site Suspect / Phishing',
      },
      successNotice: 'Votre signalement a été enregistré et transmis à l’équipe de modération.',
      attestationRequiredError: 'Veuillez cocher la case confirmant que ce signalement décrit une expérience réelle.',
      fieldsRequiredError: 'Veuillez compléter tous les champs (description de 25 caractères min., preuves de 10 caractères min.).',
      loadError: 'Impossible de charger les signalements pour le moment.',
    },
    dashboard: {
      title: 'Tableau de Bord Personnel',
      subtitle:
        'Retrouvez vos rapports d’analyse enregistrés, suivez vos signalements et gérez vos préférences de langue et d’affichage.',
      authTitle: 'Accéder à Votre Tableau de Bord',
      authSubtitle:
        'Créez un compte gratuit pour sauvegarder vos analyses et suivre l’état de vos signalements.',
      loginTab: 'Connexion',
      registerTab: 'Créer un Compte Gratuit',
      emailLabel: 'Adresse E-mail',
      passwordLabel: 'Mot de passe (8 caractères min.)',
      nameLabel: 'Nom Complet',
      countryLabel: 'Pays / Région',
      savedAnalysesTab: 'Analyses Sauvegardées',
      myReportsTab: 'Mes Signalements',
      settingsTab: 'Paramètres du Compte',
      noSavedTitle: 'Aucune Analyse Sauvegardée',
      noSavedBody:
        'Lancez une vérification dans l’Analyseur d’Offre puis cliquez sur « Sauvegarder ».',
      noReportsTitle: 'Aucun Signalement Envoyé',
      noReportsBody:
        'Les signalements soumis lorsque vous êtes connecté apparaîtront ici avec leur statut de modération.',
      languagePrefLabel: 'Langue Préférée',
      themePrefLabel: 'Thème de l’Interface',
      mvpFreeTitle: 'Offre MVP Gratuite',
      mvpFreeBody:
        'Tous les outils de vérification sont 100 % gratuits durant notre phase MVP. Les accès API et outils RH pro suivront ultérieurement.',
      settingsSaved: 'Préférences mises à jour.',
      pendingSaveNotice: 'Connectez-vous ou créez un compte gratuit pour enregistrer automatiquement votre analyse en cours.',
      authEmailError: 'Veuillez saisir une adresse e-mail valide.',
      authPasswordError: 'Le mot de passe doit contenir au moins 8 caractères.',
      authNameError: 'Veuillez saisir votre nom complet (2 caractères minimum).',
    },
    monetization: {
      title: 'Modèle Économique & Offres Pro',
      subtitle:
        'La protection de base reste 100 % gratuite pour tous les candidats. KHEDMA CHECK génère des revenus récurrents via les employeurs vérifiés, les portails d’emploi (API) et l’audit avancé de contrats.',
      billingMonthly: 'Mensuel',
      billingAnnual: 'Annuel (-20 %)',
      annualSaveNote: '20 % de réduction sur l’abonnement annuel',
      streamsTitle: '4 Sources de Revenus Éthiques',
      streams: [
        {
          title: '01. Badge Employeur Vérifié (B2B)',
          audience: 'Pour les entreprises au Maroc & à l’international',
          price: '490 DH / mois',
          detail:
            'Vérification du RC/ICE et du domaine officiel pour rassurer les candidats et contrer l’usurpation de marque.',
        },
        {
          title: '02. Candidat Pro & Audit de Contrat',
          audience: 'Pour les candidatures à l’étranger & remote',
          price: '49 DH / mois',
          detail:
            'Analyse approfondie des clauses de contrats internationaux, rapports PDF certifiés et alertes en temps réel.',
        },
        {
          title: '03. API Anti-Fraude pour Portails RH',
          audience: 'Pour job boards, universités & cabinets',
          price: '1 490 DH / mois',
          detail:
            'Filtrage automatique via API des annonces suspectes et des liens trompeurs avant leur publication.',
        },
        {
          title: '04. Veille & Protection de Marque',
          audience: 'Pour banques, opérateurs & grands groupes',
          price: 'Sur devis B2B',
          detail:
            'Surveillance des faux domaines de recrutement et campagnes WhatsApp usurpant l’identité de votre entreprise.',
        },
      ],
      plansTitle: 'Comparatif des Offres & Limites',
      simulatorTitle: 'Simulateur de Revenus (Modèle Fondateur)',
      simulatorSubtitle:
        'Estimez vos revenus mensuels et annuels selon le nombre d’entreprises vérifiées, d’abonnés Pro et de partenaires API.',
      employersSlider: 'Employeurs Vérifiés (490 DH/mois)',
      proSlider: 'Abonnés Candidat Pro (49 DH/mois)',
      apiSlider: 'Partenaires API (1 490 DH/mois)',
      projectedMrr: 'Revenu Mensuel Estimé (MRR)',
      projectedArr: 'Revenu Annuel Estimé (ARR)',
      leadFormTitle: 'Demande d’Accès Anticipé & Partenariat B2B',
      leadFormSubtitle:
        'Validez la demande avant d’activer le paiement en ligne. Enregistrez votre intérêt pour bénéficier des tarifs fondateurs.',
      planSelectLabel: 'Offre souhaitée',
      orgLabel: 'Nom complet ou Entreprise',
      emailLabel: 'E-mail professionnel ou personnel',
      countryLabel: 'Pays',
      notesLabel: 'Besoin spécifique (Optionnel)',
      submitLead: 'Envoyer la Demande',
      leadSuccess: 'Votre demande a bien été enregistrée. Merci pour votre intérêt.',
      demandLabel: 'Demandes enregistrées',
      leadValidationError: 'Veuillez saisir un nom ou une entreprise et une adresse e-mail valides.',
    },
    welcome: {
      kicker: 'Votre Bouclier Professionnel',
      headline: 'Respirez. Nous sommes ici pour vous aider, vous protéger et éclairer chaque opportunité.',
      body: 'Un message WhatsApp pressant, un contrat à l’étranger ou un lien douteux ? Vous n’êtes plus seul face au doute. Avant de confier vos papiers, votre confiance ou le moindre dirham, vérifions chaque détail ensemble en toute sécurité.',
      ctaOffer: 'Analyser une Offre',
      ctaCompany: 'Vérifier une Entreprise',
      ctaWebsite: 'Contrôler un Lien',
      dismiss: 'Fermer',
    },
    riskLevels: {
      'LOW RISK': 'RISQUE FAIBLE',
      'MEDIUM RISK': 'RISQUE MOYEN',
      'HIGH RISK': 'RISQUE ÉLEVÉ',
    },
    errors: {
      network: 'Erreur réseau lors de la connexion au service de vérification. Veuillez réessayer.',
      unexpectedTitle: 'Erreur d’interface inattendue',
      unexpectedBody: 'Un problème inattendu est survenu. Rechargez la page pour continuer.',
    },
    footer: {
      tagline: 'KHEDMA CHECK — Plateforme de Sécurité de l’Emploi · Maroc & International',
      privacy: 'Les URL soumises ne sont jamais exécutées. Vos analyses restent privées.',
    },
  },
  ar: {
    brandName: 'KHEDMA CHECK',
    slogan: 'قبل أن تتقدم. قبل أن تثق. تحقق أولاً.',
    heroTitle: 'التحقق من عروض العمل وتحليل مخاطر التوظيف بالذكاء الاصطناعي',
    heroSubtitle:
      'افحص عروض العمل المشبوهة، وتحقق من هوية الشركات، وافحص روابط التوظيف بأمان دون فتحها لحماية مسارك المهني في المغرب والعالم.',
    nav: {
      analyzer: 'فحص العرض',
      companies: 'الشركات',
      website: 'فحص الروابط',
      reports: 'البلاغات',
      pricing: 'الخطط والعائدات',
      dashboard: 'لوحة التحكم',
    },
    actions: {
      signIn: 'تسجيل الدخول',
      signOut: 'تسجيل الخروج',
      analyzeNow: 'تحليل العرض',
      analyzing: 'جاري التحليل...',
      runDemoMode: 'تشغيل الوضع التجريبي',
      saveReport: 'حفظ في لوحتي',
      saved: 'تم الحفظ',
      clear: 'مسح',
      search: 'بحث',
      checkUrl: 'فحص الرابط',
      checkingUrl: 'جاري الفحص...',
      submitReport: 'إرسال البلاغ',
      submitting: 'جاري الإرسال...',
      loadSample: 'تجربة نموذج',
      delete: 'حذف',
      saveSettings: 'حفظ الإعدادات',
      switchLight: 'فاتح',
      switchDark: 'داكن',
      exportDossier: 'تصدير (.txt)',
      retry: 'إعادة المحاولة',
      reload: 'إعادة تحميل الصفحة',
    },
    analyzer: {
      title: 'محلل عروض العمل والعقود بالذكاء الاصطناعي',
      subtitle:
        'ألصق نص عرض العمل أو رسالة البريد الإلكتروني أو محادثة واتساب أو بنود العقد لتقييم مؤشرات المخاطر القابلة للرصد.',
      submissionTypeLabel: 'نوع المحتوى المُرسل',
      companyNameLabel: 'اسم الشركة المُعلنة (اختياري)',
      companyNamePlaceholder: 'مثال: OCP Group أو Atlas Horizon Staffing',
      websiteUrlLabel: 'رابط موقع التوظيف (اختياري)',
      websiteUrlPlaceholder: 'https://careers.example.com',
      contentLabel: 'نص العرض أو البريد أو رسالة واتساب أو العقد',
      contentPlaceholder:
        'ألصق هنا النص الكامل الذي توصلت به من المُعلن، بما في ذلك الراتب المقترح أو طريقة التواصل أو أي طلبات مالية...',
      samplesLabel: 'نماذج اختبار سريعة',
      demoBannerTitle: 'الوضع التجريبي مفعل (تحليل قواعدي محلي)',
      demoBannerBody:
        'لا يوجد مفتاح Gemini API مفعل على الخادم حالياً، لذا تم إنتاج هذا التقييم بواسطة محرك القواعد المحلي وليس عبر نموذج ذكاء اصطناعي حي.',
      aiVerifiedLabel: 'تحليل الذكاء الاصطناعي مفعل',
      riskScoreLabel: 'مؤشر الخطر',
      summaryTitle: 'ملخص التقييم',
      suspiciousPhrasesTitle: 'العبارات المثيرة للانتباه',
      upfrontPaymentTitle: 'مؤشرات طلب الدفع المسبق',
      unrealisticSalaryTitle: 'ادعاءات رواتب أو ضمانات غير واقعية',
      suspiciousContactTitle: 'مؤشرات قنوات التواصل',
      missingInfoTitle: 'معلومات الشركة الناقصة',
      reasoningTitle: 'أسباب احتساب النتيجة',
      recommendedActionsTitle: 'خطوات الحماية الموصى بها',
      ethicsNotice:
        'مبدأ الحياد: تعرض منصة KHEDMA CHECK مؤشرات الخطر والمعلومات الناقصة بموضوعية، ولا تتهم أي جهة بالاحتيال دون أدلة موثقة.',
      emptyStateTitle: 'جاهز لفحص عرض العمل',
      emptyStateBody:
        'ألصق نص العرض أو اختر أحد النماذج الجاهزة للحصول على تقييم من 0 إلى 100 مع شرح الأسباب.',
      noneDetected: 'لم يتم رصد مؤشرات في هذا القسم.',
      contentTooShortError: 'يرجى لصق 15 حرفاً على الأقل من العرض أو الرسالة، أو اختيار أحد النماذج الجاهزة أعلاه.',
      submissionTypes: {
        job_description: 'وصف وظيفي',
        recruitment_email: 'بريد توظيف',
        whatsapp_message: 'رسالة واتساب',
        contract_text: 'عقد عمل',
        company_url: 'إعلان ورابط توظيف',
      },
    },
    companies: {
      title: 'دليل التحقق من الشركات',
      subtitle:
        'ابحث عن الشركات وافحص النطاقات الرسمية والسجلات العامة، مع التمييز الواضح بين الحقائق الموثقة والادعاءات غير المؤكدة.',
      searchPlaceholder: 'ابحث باسم الشركة أو النطاق أو القطاع أو البلد...',
      verifiedLabel: 'سجل عام موثق',
      partialLabel: 'تحقق جزئي',
      unverifiedLabel: 'هوية غير موثقة',
      verifiedFactsTitle: 'الحقائق العامة الموثقة',
      unverifiedClaimsTitle: 'الادعاءات غير المؤكدة والنواقص',
      domainConsistencyTitle: 'تطابق النطاق الرسمي',
      reputationTitle: 'السياق والإرشادات',
      officialDomain: 'النطاق الرسمي',
      registration: 'السجل التجاري',
      headquarters: 'المقر الرئيسي',
      hrEmailPattern: 'صيغة بريد الموارد البشرية',
      reportsCount: 'بلاغات المجتمع',
      noResults: 'لم يتم العثور على شركات مطابقة في الدليل الموثق.',
      neutralityNote:
        'تفصل البطاقات بوضوح بين البيانات الرسمية المؤكدة والمعلومات غير الموثقة.',
      loadError: 'تعذر تحميل دليل الشركات حالياً. يرجى المحاولة مرة أخرى.',
    },
    website: {
      title: 'فاحص أمان مواقع التوظيف',
      subtitle:
        'افحص تشفير HTTPS وسجلات DNS/MX وإعادة التوجيه وانتحال العلامات التجارية بأمان دون فتح الرابط مطلقاً.',
      inputLabel: 'رابط بوابة التوظيف أو الإعلان',
      inputPlaceholder: 'https://careers.example.com/apply',
      safetyNotice:
        'ضمان الفحص الآمن: لا يتم فتح الروابط في متصفح ولا تشغيل أي شيفرة برمجية. يتم حظر عناوين الشبكات المحلية والخاصة تلقائياً.',
      httpsLabel: 'تشفير HTTPS',
      dnsLabel: 'سجل DNS العام',
      mxLabel: 'بنية البريد (MX)',
      redirectsLabel: 'تحويلات الرابط',
      impersonationLabel: 'تطابق العلامة التجارية',
      findingsTitle: 'نتائج الفحص التقني',
      emptyTitle: 'أدخل رابطاً لفحصه بأمان',
      emptyBody:
        'جرّب نطاقاً رسمياً مثل ocpgroup.ma أو رابطاً مشابهاً مثل ocp-recrutement-maroc.xyz لمراجعة مؤشرات الثقة.',
      urlRequiredError: 'يرجى إدخال رابط موقع توظيف أو اختيار أحد الأمثلة أدناه.',
    },
    reports: {
      title: 'بلاغات المجتمع الخاضعة للمراجعة',
      subtitle:
        'شارك تجارب التوظيف المشبوهة الموثقة لتنبيه الباحثين عن عمل. تخضع كل البلاغات الجديدة للمراجعة لحماية الجميع من الاتهامات الكيدية.',
      filterAll: 'جميع البلاغات',
      filterVerified: 'أنماط مؤكدة',
      filterPending: 'قيد المراجعة',
      formTitle: 'الإبلاغ عن تجربة توظيف مشبوهة',
      companyLabel: 'اسم الشركة المُعلنة أو الاسم المستعار',
      contactLabel: 'الموقع الإلكتروني أو البريد أو رقم الهاتف',
      countryLabel: 'البلد / الوجهة',
      channelLabel: 'قناة التواصل',
      categoryLabel: 'نوع المخالفة المحتملة',
      descriptionLabel: 'وصف موضوعي للواقعة',
      evidenceLabel: 'ملخص الأدلة (رأس الرسالة، إيصال، لقطة شاشة)',
      attestationLabel:
        'أؤكد أن هذا البلاغ يصف تجربة حقيقية بدقة ولا يتضمن اتهامات مختلقة.',
      moderationInfo:
        'حماية من التشهير: تبدأ البلاغات بحالة «قيد المراجعة» حتى يتم فحص الأدلة.',
      statusLabels: {
        pending_review: 'قيد المراجعة',
        verified_pattern: 'نمط مؤكد',
        needs_more_evidence: 'يحتاج أدلة إضافية',
        dismissed: 'مرفوض',
      },
      channels: {
        whatsapp: 'واتساب / مراسلة فورية',
        email: 'بريد إلكتروني',
        website: 'موقع إلكتروني',
        social_media: 'وسائل التواصل',
        contract: 'عقد عمل',
      },
      categories: {
        upfront_payment: 'طلب دفع رسوم مسبقة',
        fake_recruiter: 'مُعلن غير موثق',
        identity_theft: 'انتحال هوية شركة',
        misleading_contract: 'بنود عقد مضللة',
        phishing_site: 'موقع مشبوه أو تصيد',
      },
      successNotice: 'تم استلام بلاغك وإدراجه في قائمة المراجعة.',
      attestationRequiredError: 'يرجى تأكيد خانة الاختيار التي تقر بأن البلاغ يصف تجربة حقيقية بدقة.',
      fieldsRequiredError: 'يرجى ملء جميع الحقول المطلوبة (الوصف 25 حرفاً على الأقل، والأدلة 10 أحرف على الأقل).',
      loadError: 'تعذر تحميل البلاغات حالياً. يرجى المحاولة مرة أخرى.',
    },
    dashboard: {
      title: 'لوحة التحكم الشخصية',
      subtitle:
        'إدارة تقارير المخاطر المحفوظة، ومتابعة حالة البلاغات المرسلة، وضبط تفضيلات اللغة والمظهر.',
      authTitle: 'تسجيل الدخول إلى لوحتك الشخصية',
      authSubtitle:
        'أنشئ حساباً مجانياً لحفظ نتائج الفحص ومتابعة البلاغات التي أرسلتها.',
      loginTab: 'تسجيل الدخول',
      registerTab: 'إنشاء حساب مجاني',
      emailLabel: 'البريد الإلكتروني',
      passwordLabel: 'كلمة المرور (8 أحرف على الأقل)',
      nameLabel: 'الاسم الكامل',
      countryLabel: 'البلد / المنطقة',
      savedAnalysesTab: 'التقارير المحفوظة',
      myReportsTab: 'بلاغاتي المرسلة',
      settingsTab: 'إعدادات الحساب',
      noSavedTitle: 'لا توجد تقارير محفوظة بعد',
      noSavedBody:
        'قم بتحليل عرض عمل في أداة الفحص ثم اضغط على «حفظ في لوحتي».',
      noReportsTitle: 'لم ترسل أي بلاغات بعد',
      noReportsBody:
        'ستظهر هنا البلاغات التي ترسلها أثناء تسجيل دخولك مع حالة مراجعتها.',
      languagePrefLabel: 'اللغة المفضلة',
      themePrefLabel: 'مظهر الواجهة',
      mvpFreeTitle: 'النسخة المجانية للمجتمع',
      mvpFreeBody:
        'جميع أدوات التحقق مجانية 100% خلال مرحلة الإطلاق. سيتم طرح مزايا التحقق المؤسسي وواجهة API مستقبلاً.',
      settingsSaved: 'تم تحديث إعدادات الحساب.',
      pendingSaveNotice: 'سجّل الدخول أو أنشئ حساباً مجانياً لحفظ تقرير التحليل الحالي تلقائياً.',
      authEmailError: 'يرجى إدخال بريد إلكتروني صحيح.',
      authPasswordError: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
      authNameError: 'يرجى إدخال الاسم الكامل (حرفان على الأقل).',
    },
    monetization: {
      title: 'نموذج الربح والحلول المهنية',
      subtitle:
        'تبقى الحماية الأساسية مجانية 100% لجميع الباحثين عن عمل، بينما تحقق KHEDMA CHECK عائدات مستدامة من توثيق الشركات وخدمات API وباقات تدقيق العقود.',
      billingMonthly: 'شهري',
      billingAnnual: 'سنوي (-20%)',
      annualSaveNote: 'خصم 20% عند الاشتراك السنوي',
      streamsTitle: '4 مصادر دخل أخلاقية ومستدامة',
      streams: [
        {
          title: '01. شارة المشغّل الموثق (B2B)',
          audience: 'للشركات في المغرب والعالم',
          price: '490 درهم / شهر',
          detail:
            'توثيق السجل التجاري والنطاق الرسمي ومراقبة محاولات انتحال الهوية لتعزيز ثقة المترشحين.',
        },
        {
          title: '02. باقة المترشح المحترف وتدقيق العقود',
          audience: 'للباحثين عن فرص بالخارج والعمل عن بُعد',
          price: '49 درهم / شهر',
          detail:
            'مراجعة معمقة لبنود عقود العمل الدولية، وتقارير PDF موثقة، وتنبيهات فورية للنطاقات المشبوهة.',
        },
        {
          title: '03. واجهة برمجة (API) لبوابات التوظيف',
          audience: 'لمنصات التوظيف والجامعات ومكاتب التوظيف',
          price: '1,490 درهم / شهر',
          detail:
            'فحص تلقائي للإعلانات والروابط قبل نشرها لمنع عروض الاحتيال وطلبات الدفع المسبق.',
        },
        {
          title: '04. حماية العلامة التجارية للشركات الكبرى',
          audience: 'للبنوك وشركات الاتصالات والمجموعات الصناعية',
          price: 'عرض مخصص B2B',
          detail:
            'رصد مبكر للنطاقات المزيفة وحملات واتساب التي تنتحل اسم المؤسسة.',
        },
      ],
      plansTitle: 'مقارنة الباقات والحدود العملية',
      simulatorTitle: 'حاسبة العائدات التفاعلية',
      simulatorSubtitle:
        'احسب الدخل الشهري والسنوي المتوقع حسب عدد الشركات الموثقة ومشتركي الباقة الاحترافية وشركاء API.',
      employersSlider: 'شركات موثقة (490 درهم/شهر)',
      proSlider: 'مشتركو باقة المترشح (49 درهم/شهر)',
      apiSlider: 'شركاء API (1,490 درهم/شهر)',
      projectedMrr: 'الدخل الشهري المتوقع (MRR)',
      projectedArr: 'الدخل السنوي المتوقع (ARR)',
      leadFormTitle: 'طلب انضمام مبكر أو شراكة B2B',
      leadFormSubtitle:
        'سجل اهتمام مؤسستك أو حسابك الاحترافي للتحقق من الطلب والحصول على تسعيرة الإطلاق.',
      planSelectLabel: 'الباقة المطلوبة',
      orgLabel: 'الاسم الكامل أو اسم المؤسسة',
      emailLabel: 'البريد الإلكتروني المهني أو الشخصي',
      countryLabel: 'البلد',
      notesLabel: 'تفاصيل إضافية (اختياري)',
      submitLead: 'إرسال الطلب',
      leadSuccess: 'تم تسجيل طلبك بنجاح. شكراً لاهتمامك بمنصة KHEDMA CHECK.',
      demandLabel: 'الطلبات المسجلة',
      leadValidationError: 'يرجى إدخال اسم المؤسسة أو الاسم الكامل وبريد إلكتروني صحيح.',
    },
    welcome: {
      kicker: 'درعك الرقمي لحماية مسارك المهني',
      headline: 'اطمئن، لست وحدك — نحن هنا لمساعدتك وحمايتك قبل أن تثق أو تتقدم لأي عرض.',
      body: 'سواء توصّلت برسالة توظيف عبر واتساب أو عقد عمل بالخارج أو رابط موقع مشبوه، لا داعي للحيرة بمفردك. قبل إرسال وثائقك أو دفع أي مبلغ، دعنا نفحص كل التفاصيل بأمان وبخطوات واضحة.',
      ctaOffer: 'افحص عرض عمل',
      ctaCompany: 'تحقق من الشركة',
      ctaWebsite: 'افحص الرابط بأمان',
      dismiss: 'إغلاق',
    },
    riskLevels: {
      'LOW RISK': 'خطر منخفض',
      'MEDIUM RISK': 'خطر متوسط',
      'HIGH RISK': 'خطر مرتفع',
    },
    errors: {
      network: 'حدث خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.',
      unexpectedTitle: 'حدث خطأ غير متوقع في الواجهة',
      unexpectedBody: 'حدث خلل غير متوقع أثناء العرض. أعد تحميل الصفحة للمتابعة.',
    },
    footer: {
      tagline: 'KHEDMA CHECK — منصة أمان التوظيف · المغرب والعالم',
      privacy: 'لا يتم فتح الروابط المُرسلة تلقائياً، وتبقى تحليلاتك خاصة بحسابك.',
    },
  },
};
