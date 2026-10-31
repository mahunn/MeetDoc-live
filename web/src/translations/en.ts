import type { TranslationSchema } from './types'

export const en: TranslationSchema = {
  nav: {
    brandTag: 'Telehealth',
    home: 'Home',
    findDoctors: 'Find Doctors',
    howItWorks: 'How It Works',
    specialties: 'Specialties',
    benefits: 'Key Benefits',
    aboutUs: 'About Us',
    faq: 'FAQ',
    login: 'Login',
    register: 'Register',
    registerAccount: 'Register Account',
    themeToggleLight: 'Switch to light mode',
    themeToggleDark: 'Switch to dark mode',
    langSwitch: 'Switch language to Bengali',
    langCurrent: 'EN',
    mobileMenuOpen: 'Open menu',
    mobileMenuClose: 'Close menu',
  },
  hero: {
    badgeText: '24/7 Virtual Consultations Available Now',
    titlePart1: 'Compassionate, Expert Healthcare',
    titleHighlight: 'At Your Fingertips.',
    subtitle:
      'Skip the waiting room. Connect with verified, board-certified doctors in under 15 minutes via secure HD video or audio. Get diagnoses, personalized treatment plans, and digital prescriptions sent to your local pharmacy.',
    ctaFind: 'Find a Doctor',
    ctaHow: 'See How It Works',
    ratingNum: '4.9 / 5 Rating',
    ratingSub: 'from 28,000+ patients',
    hipaaTitle: 'HIPAA Compliant',
    hipaaSub: 'Bank-grade 256-bit encryption',
    waitTitle: '< 15 Min Wait',
    waitSub: 'Average on-demand connect',
    showcaseTitle: 'Virtual Care Suite',
    showcaseTag: 'Telemedicine Platform',
    showcaseStatus: 'Online & Available 24/7',
    serviceVideoTitle: 'Instant Video Consultations',
    serviceVideoDesc: 'Encrypted HD video sessions with verified specialists in minutes',
    serviceVideoBadge: 'HD Video',
    serviceSpecialistTitle: 'Multi-Specialty Directory',
    serviceSpecialistDesc: 'Access board-certified doctors across 30+ medical clinical fields',
    serviceSpecialistBadge: '30+ Fields',
    serviceRxTitle: 'Direct E-Prescriptions',
    serviceRxDesc: 'Clinical prescriptions sent directly to your chosen local pharmacy',
    serviceRxBadge: 'Instant Rx',
    serviceRecordsTitle: 'Encrypted Health Portal',
    serviceRecordsDesc: 'Private consultation notes, lab requisitions, and care follow-up',
    serviceRecordsBadge: 'HIPAA Safe',
    showcaseCta: 'Explore Healthcare Services',
    floatRxTitle: 'E-Prescription Sent',
    floatRxSub: 'Direct to local pharmacy',
    floatSecurityTitle: '100% Confidential',
    floatSecuritySub: 'Encrypted & HIPAA-aligned',
  },
  search: {
    eyebrow: 'Instant Provider Directory',
    title: 'Find the Right Doctor For Your Needs',
    subtitle: 'Search over 1,200 licensed specialists by condition, symptom, or specialty.',
    placeholder: 'e.g. Fever, persistent cough, dermatologist, headache...',
    allSpecialties: 'All Specialties',
    searchBtn: 'Find Doctors',
    feedbackMsg: (term: string) =>
      `Searching for "${term}". Real-time doctor directory and database query filters will connect here!`,
    popularLabel: 'Popular Searches:',
    tags: [
      'General Physician',
      'Urgent Care',
      'Pediatrics',
      'Dermatology',
      'Mental Health',
      'Cardiology',
      'Prescription Refill',
      'Flu & Cough',
    ],
    specialtiesList: [
      'All Specialties',
      'Family Medicine & Primary Care',
      'Pediatrics (Child Health)',
      'Dermatology & Skin Care',
      'Mental Health & Therapy',
      'Cardiology & Heart Health',
      'Women’s Health & OB-GYN',
      'Urgent Care & Infections',
      'Allergy & Immunology',
      'Neurology',
    ],
    assurance1: 'Instant On-Demand Visits Available',
    assurance2: '340+ Doctors Online Now',
    assurance3: 'Same-Day Prescriptions',
  },
  howItWorks: {
    eyebrow: 'Simple & Seamless',
    heading: 'How MeetDoc Works',
    subheading:
      'Getting professional medical care shouldn’t require waiting hours in a clinic. Experience modern healthcare in 4 straightforward steps.',
    steps: [
      {
        stepNumber: '01',
        title: 'Choose Your Specialist',
        description:
          'Search through board-certified physicians, therapists, and specialists. Filter by availability, language, and verified patient reviews.',
        badgeText: 'Over 30 Specialties',
        highlights: ['Vetted credentials', 'Real patient ratings', 'Filter by language'],
      },
      {
        stepNumber: '02',
        title: 'Connect in HD Video',
        description:
          'Join your private, secure virtual exam room in under 15 minutes. No extra software needed—join directly from any phone, tablet, or browser.',
        badgeText: 'Zero Waiting Rooms',
        highlights: ['HIPAA encrypted', 'Crystal-clear audio/video', 'Device agnostic'],
      },
      {
        stepNumber: '03',
        title: 'Receive Care & Prescriptions',
        description:
          'Discuss your symptoms, receive an accurate medical diagnosis, and have official e-prescriptions routed straight to your local pharmacy.',
        badgeText: 'Instant Pharmacy Routing',
        highlights: ['E-prescriptions', 'Doctor medical notes', 'Personal care roadmap'],
      },
      {
        stepNumber: '04',
        title: 'Continuous Follow-Up',
        description:
          'Access your encrypted health records, review consultation notes, and send follow-up questions to your provider anytime.',
        badgeText: 'Ongoing Support',
        highlights: ['Direct chat follow-up', 'Exportable clinical notes', 'Care team sync'],
      },
    ],
  },
  specialties: {
    eyebrow: 'Comprehensive Virtual Clinic',
    heading: 'Browse Healthcare by Specialty',
    subheading:
      'Connect with certified clinicians across more than 30 clinical areas from the privacy of your home.',
    consultBtn: 'Consult',
    popularTag: 'Most Requested',
    items: [
      {
        title: 'Urgent Care & Infections',
        description:
          'Immediate care for flu, colds, sore throat, sinus infections, UTIs, and fever.',
        wait: 'Avg wait: 7 mins',
        popular: true,
      },
      {
        title: 'Primary & Preventive Care',
        description:
          'Routine wellness consultations, chronic condition management, and lab reviews.',
        wait: 'Avg wait: 12 mins',
        popular: true,
      },
      {
        title: 'Dermatology & Skin',
        description:
          'Expert evaluation for acne, rashes, eczema, skin lesions, and hair loss.',
        wait: 'Same-day appointments',
        popular: true,
      },
      {
        title: 'Mental Health & Therapy',
        description:
          'Confidential counseling for anxiety, depression, burnout, and emotional wellness.',
        wait: 'Book in advance or 24/7',
        popular: true,
      },
      {
        title: 'Pediatrics (Children)',
        description:
          'Gentle, experienced pediatric doctors for childhood fevers, coughs, and allergies.',
        wait: 'Avg wait: 10 mins',
        popular: false,
      },
      {
        title: 'Prescriptions & Refills',
        description:
          'Fast, secure renewal of ongoing maintenance medications sent to your pharmacy.',
        wait: 'Instant e-delivery',
        popular: false,
      },
      {
        title: 'Women’s Health',
        description:
          'Compassionate care for reproductive wellness, family planning, and hormone health.',
        wait: 'Avg wait: 15 mins',
        popular: false,
      },
      {
        title: 'Cardiology & Heart Health',
        description:
          'Specialist consultations for blood pressure, cholesterol, and preventive cardiology.',
        wait: 'Specialist scheduling',
        popular: false,
      },
    ],
  },
  benefits: {
    eyebrow: 'Why Patients Trust MeetDoc',
    heading: 'Modern Telehealth Built Around You',
    subheading:
      'We combined top-tier medical expertise with modern technology to deliver the fastest, safest, and most convenient healthcare experience possible.',
    verifiedStandard: 'Verified clinical standard',
    items: [
      {
        title: 'Board-Certified Physicians',
        description:
          'Every doctor on MeetDoc goes through thorough background verification, license verification, and rigorous clinical vetting.',
        badge: '100% Verified',
      },
      {
        title: '24/7 On-Demand Access',
        description:
          'Whether it is midnight or a holiday weekend, consult a physician in under 15 minutes without booking weeks in advance.',
        badge: 'Zero Wait Rooms',
      },
      {
        title: 'Direct-to-Pharmacy Prescriptions',
        description:
          'Medications and refills are digitally routed immediately to your designated pharmacy for convenient same-day pickup or delivery.',
        badge: 'Instant E-Routing',
      },
      {
        title: 'HIPAA & HITRUST Compliant',
        description:
          'All video sessions, clinical notes, and patient records are safeguarded with end-to-end 256-bit encryption and strict medical privacy.',
        badge: 'Military-Grade Security',
      },
      {
        title: 'Comprehensive Follow-Up Care',
        description:
          'Receive detailed consultation summaries, track health vitals, and send follow-up questions to your physician after your appointment.',
        badge: 'Continuous Support',
      },
      {
        title: 'Clear, Transparent Pricing',
        description:
          'No surprise out-of-network bills or hidden facility fees. See exact consultation fees before speaking with your doctor.',
        badge: 'No Hidden Costs',
      },
    ],
  },
  stats: {
    items: [
      {
        number: '1,200+',
        label: 'Licensed Providers',
        description: 'Board-certified across 30+ medical specialties',
      },
      {
        number: '< 15 min',
        label: 'Average Wait Time',
        description: 'Instant connect for on-demand virtual urgent care',
      },
      {
        number: '98.7%',
        label: 'Patient Satisfaction',
        description: 'Rated 4.9/5 stars across 28,000+ verified reviews',
      },
      {
        number: '250,000+',
        label: 'Completed Visits',
        description: 'Trusted by families and professionals nationwide',
      },
    ],
  },
  testimonials: {
    eyebrow: 'Real Patient Stories',
    heading: 'Loved by Over 250,000 Patients',
    subheading:
      'See how MeetDoc is making healthcare faster, friendlier, and more accessible every day.',
    verifiedVisit: 'Verified Visit',
    items: [
      {
        author: 'Marcus Vance',
        role: 'Working Parent',
        location: 'Austin, TX',
        rating: 5,
        title: 'Lifesaver on a Sunday night',
        comment:
          'My 4-year-old had a sudden 102°F fever and rash on a Sunday evening. Within 9 minutes we were talking to an incredible pediatrician who calmed our nerves, diagnosed an ear infection, and sent antibiotics to our 24h pharmacy.',
        consultType: 'Pediatrics Visit',
      },
      {
        author: 'Dr. Rebecca Miller, PhD',
        role: 'Research Scientist',
        location: 'Seattle, WA',
        rating: 5,
        title: 'Thorough, respectful, and so efficient',
        comment:
          'As a healthcare researcher, I have high standards for clinical communication. The MeetDoc physician took the time to review my full symptom history and explain my treatment options clearly. No rushed 5-minute dismissive visit.',
        consultType: 'Primary Care Consult',
      },
      {
        author: 'Daniel Kim',
        role: 'Software Architect',
        location: 'Denver, CO',
        rating: 5,
        title: 'No more wasting 3 hours at urgent care clinics',
        comment:
          'I woke up with severe strep symptoms while on a business trip. Connected with a MeetDoc physician from my hotel room, got diagnosed, and picked up my prescription downstairs 30 minutes later. Flawless experience.',
        consultType: 'Urgent Care Visit',
      },
    ],
  },
  faq: {
    eyebrow: 'Got Questions?',
    heading: 'Frequently Asked Questions',
    subheading:
      'Everything you need to know about online consultations, prescriptions, and privacy.',
    items: [
      {
        question: 'What health conditions can MeetDoc doctors treat online?',
        answer:
          'Our physicians can diagnose and manage a wide spectrum of non-emergency medical conditions, including colds, flu, allergies, sinus infections, bronchitis, sore throats, skin rashes, UTIs, pink eye, migraine headaches, minor injuries, anxiety, depression, and routine chronic condition follow-ups.',
      },
      {
        question: 'Can MeetDoc physicians prescribe medication and refills?',
        answer:
          'Yes. When medically appropriate, our licensed doctors can issue electronic prescriptions directly to your local pharmacy of choice (e.g., Walgreens, CVS, Walmart, or independent pharmacies). Please note that strict federal and state regulations prohibit prescribing DEA-controlled substances (such as narcotics, certain sedatives, or stimulant medications) via telemedicine.',
      },
      {
        question: 'How fast can I speak to a doctor?',
        answer:
          'On-demand urgent care consultations connect in an average of under 15 minutes, 24 hours a day, 7 days a week. You can also schedule an appointment in advance with a specific specialist at a time that works best for your calendar.',
      },
      {
        question: 'Is my consultation secure and HIPAA-compliant?',
        answer:
          'Absolutely. All video visits, chat sessions, and medical records on MeetDoc adhere to rigorous HIPAA security standards. Our platform uses end-to-end 256-bit encryption, and your sensitive health information is never sold or shared with third parties.',
      },
      {
        question: 'Can I receive a doctor’s note for my employer or school?',
        answer:
          'Yes. If your clinician determines that your condition requires time off to recover, they can issue an official digital doctor’s excuse note that you can download immediately from your patient portal.',
      },
      {
        question: 'What should I do if I have a life-threatening emergency?',
        answer:
          'MeetDoc is designed for non-emergency medical concerns. If you are experiencing chest pain, severe shortness of breath, sudden numbness, uncontrolled bleeding, or any life-threatening emergency, please call 911 or visit the nearest hospital emergency department immediately.',
      },
    ],
  },
  cta: {
    eyebrow: 'Start Feeling Better Today',
    heading: 'Ready to Speak with a Board-Certified Doctor?',
    description:
      'Connect in under 15 minutes. No waiting rooms, no stressful traffic, and no surprises. Accessible, compassionate healthcare on your schedule.',
    btnFind: 'Find a Doctor Now',
    btnRegister: 'Create Free Patient Account',
    badge1: 'HIPAA Compliant & Private',
    badge2: 'Available 24/7/365',
    badge3: 'Direct Pharmacy Routing',
  },
  footer: {
    emergencyTag: 'Medical Emergency Notice',
    emergencyText:
      'MeetDoc is intended for non-emergency medical consultations. If you are experiencing chest pain, severe difficulty breathing, sudden stroke-like symptoms, or any life-threatening emergency, please call 911 or go to the nearest emergency room immediately.',
    bio: 'Modern telemedicine platform connecting patients with licensed, board-certified physicians across all major specialties. Accessible, secure, and compassionate care 24/7.',
    hipaaAligned: 'HIPAA Aligned',
    sslEncrypted: '256-Bit SSL Encrypted',
    colPatients: 'For Patients',
    colSpecialties: 'Specialties',
    colProviders: 'For Providers',
    colContact: 'Contact & Support',
    phoneLabel: 'Support Phone',
    emailLabel: 'Inquiries Email',
    hoursLabel: 'Support Availability',
    hoursVal: '24/7 Virtual Assistance',
    socialHeading: 'Follow MeetDoc',
    rightsReserved: 'MeetDoc Telehealth Platform, Inc. All rights reserved.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    hipaa: 'HIPAA Notice',
    accessibility: 'Accessibility',
    unconfiguredNotice: 'Placeholder contact for development. Configure prior to release.',
  },
  authNotice: {
    title: 'MeetDoc Access Portal',
    loginMessage:
      'Patient and Doctor login will be integrated with Supabase in the next milestone.',
    registerMessage:
      'Patient and Doctor registration accounts will be activated in the next development stage.',
    ctaMessage:
      'Account creation and secure registration will connect to Supabase authentication.',
    scheduledFor: 'Development Roadmap: Authentication & Dashboards Phase',
    closeBtn: 'Understand & Dismiss',
  },
  doctorsPage: {
    eyebrow: 'Certified Clinical Specialists',
    title: 'MeetDoc Provider Directory',
    subtitle:
      'Browse over 1,200 board-certified physicians, therapists, and specialists. Search freely and view credentials; login is only required when booking a consultation.',
    searchPlaceholder: 'Search by doctor name, specialty, condition, or hospital...',
    filterSpecialty: 'Specialty',
    filterAvailability: 'Availability',
    filterGender: 'Clinician Gender',
    allSpecialties: 'All Specialties',
    availAll: 'All Schedules',
    availToday: 'Available Today',
    availOnline: 'Online Now',
    genderAll: 'All Genders',
    genderFemale: 'Female Clinicians',
    genderMale: 'Male Clinicians',
    resultsCount: (count: number) => `Showing ${count} verified healthcare specialists`,
    onlineNow: 'Online Now',
    offline: 'Available by Schedule',
    yearsExp: 'yrs experience',
    verifiedBadge: 'Verified License',
    feeLabel: 'Consultation Fee',
    nextAvailable: 'Next slot',
    languagesLabel: 'Languages',
    bookBtn: 'Book Appointment',
    loginToBookTitle: 'Patient Login Required to Book',
    loginToBookDesc:
      'You are browsing our public directory. To secure an appointment slot with this physician, please sign in or register your patient account.',
    loginToBookBtn: 'Go to Sign In',
    cancelBtn: 'Close',
    noResultsTitle: 'No Specialists Found',
    noResultsDesc:
      'No doctors matched your exact filter combination. Try clearing your search keyword or broadening your specialty filter.',
    resetFilters: 'Reset All Filters',
  },
  aboutPage: {
    eyebrow: 'Our Healthcare Mission',
    title: 'Bridging Distance in Modern Healthcare',
    subtitle:
      'MeetDoc was founded on a simple principle: every individual deserves immediate access to world-class, board-certified medical guidance—without the friction of travel, waiting rooms, or surprise medical bills.',
    missionTitle: 'Our Mission',
    missionDesc:
      'To provide equitable, secure, and compassionate digital medical care 24/7/365, connecting patients with verified specialists through modern telehealth technology.',
    visionTitle: 'Our Vision',
    visionDesc:
      'A future where preventive medicine, chronic disease management, and urgent clinical triage are accessible in minutes from any device, anywhere.',
    qualityTitle: 'Clinical Excellence & Verification',
    qualityDesc:
      'Every physician in the MeetDoc network undergoes comprehensive primary-source license verification, clinical background review, and continuous quality audits.',
    securityTitle: 'Privacy & Security First',
    securityDesc:
      'We comply fully with HIPAA and global medical privacy standards. All video streams and health records utilize military-grade 256-bit encryption.',
    statsDoctors: '1,200+ Verified Doctors',
    statsSpecialties: '30+ Clinical Specialties',
    statsSatisfaction: '98.7% Patient Satisfaction',
    statsSecurity: '256-Bit Bank-Grade SSL',
    pillarsHeading: 'Our Guiding Principles',
    pillar1Title: 'Accessibility Without Compromise',
    pillar1Desc:
      'Healthcare should adapt to your life. Connect on demand in under 15 minutes from your smartphone, tablet, or laptop.',
    pillar2Title: 'Meaning-Preserving Communication',
    pillar2Desc:
      'Medical consultation requires precision. Our multi-language support ensures patients communicate comfortably in English and Bengali.',
    pillar3Title: 'Continuity of Comprehensive Care',
    pillar3Desc:
      'From direct pharmacy e-prescriptions to structured consultation notes, our platform supports continuous, collaborative patient recovery.',
    ctaHeading: 'Experience Modern Telehealth Today',
    ctaDesc:
      'Join over 250,000 patients who have simplified their medical care with MeetDoc.',
    ctaBtn: 'Browse Doctor Directory',
  },
  faqPage: {
    eyebrow: 'Knowledge Base',
    title: 'Frequently Asked Questions',
    subtitle:
      'Find clear answers to questions about virtual consultations, electronic prescriptions, technical requirements, and data privacy.',
    searchPlaceholder: 'Search FAQs (e.g. prescription, insurance, privacy, emergency)...',
    categories: {
      all: 'All Categories',
      general: 'General & Service',
      consults: 'Video Consultations',
      rx: 'Prescriptions & Pharmacies',
      privacy: 'Privacy & HIPAA Security',
      billing: 'Fees & Payment',
    },
    noResults: 'No questions matched your search query. Please try different keywords.',
  },
  auth: {
    loginTitle: 'Welcome Back to MeetDoc',
    loginSubtitle: 'Sign in to access your consultations, medical records, and appointments.',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    rememberMe: 'Remember this device',
    forgotPassword: 'Forgot password?',
    signInBtn: 'Sign In to Portal',
    noAccount: "Don't have an account?",
    registerLink: 'Create an account',
    registerTitle: 'Create Your MeetDoc Account',
    registerSubtitle: 'Get started with virtual consultations and continuous care.',
    tabPatient: 'Patient Account',
    tabDoctor: 'Provider Registration',
    nameLabel: 'Full Legal Name',
    confirmPasswordLabel: 'Confirm Password',
    licenseLabel: 'Medical License / Registration ID',
    specialtyLabel: 'Clinical Specialty',
    termsAgreement: 'I agree to the Terms of Service, Privacy Policy, and HIPAA Notice.',
    createAccountBtn: 'Register Account',
    haveAccount: 'Already have an account?',
    loginLink: 'Sign In here',
    supabaseNoticeTitle: 'Supabase Authentication Readiness',
    supabaseNoticeDesc:
      'This form is fully configured for Supabase Auth integration. Form state and validation are active; authentication requests will connect to your Supabase backend in the next phase.',
    mockSubmitNotice:
      'Form submitted for validation. Supabase Auth backend will be connected in Phase 3.',
  },
  dashboard: {
    overview: 'Overview',
    appointments: 'Appointments',
    findDoctors: 'Find Doctors',
    aiAssistant: 'AI Medical Assistant',
    medicalRecords: 'Medical Records',
    notifications: 'Notifications',
    profile: 'Profile & Settings',
    schedule: 'Weekly Schedule',
    patients: 'Assigned Patients',
    consultations: 'Consultation History',
    doctorManagement: 'Doctor Directory',
    patientManagement: 'Patient Records',
    financialLedger: 'Financial Ledger',
    reviewsDisputes: 'Reviews & Disputes',
    auditSessions: 'Active Sessions & Audit',
    analyticsReports: 'Analytics & Reports',
    rolePatient: 'Patient',
    roleDoctor: 'Doctor',
    roleAdmin: 'Administrator',
    switchRole: 'Switch Role',
    signOut: 'Sign Out',
    backToHome: 'Back to Home',
    welcomeBack: 'Welcome back',
    search: 'Search',
    filter: 'Filter',
    all: 'All',
    upcoming: 'Upcoming',
    completed: 'Completed',
    cancelled: 'Cancelled',
    rescheduled: 'Rescheduled',
    noShow: 'No-Show',
    paid: 'Paid',
    refunded: 'Refunded',
    joinCall: 'Join Video Consultation',
    rescheduleBtn: 'Reschedule',
    cancelBtn: 'Cancel Appointment',
    viewDetails: 'View Details',
    exportCsv: 'Export to CSV',
    saveChanges: 'Save Changes',
    fee: 'Fee',
    bdtSymbol: '৳',
  },
}
