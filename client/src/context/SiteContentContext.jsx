import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

export const HOSPITAL_MEDIA_OPTIONS = [
  { label: 'Ultrasound Suite', value: '/assets/gallery/ultrasound-chamber.jpg' },
  { label: 'Pathology Laboratory', value: '/assets/gallery/pathology-lab.jpg' },
  { label: '24-Hour Pharmacy Counter', value: '/assets/gallery/pharmacy-counter.jpg' },
  { label: 'Emergency & Triage Unit', value: '/assets/gallery/emergency-triage.jpg' },
  { label: 'General Surgery Suite', value: '/assets/services/general-surgery.jpg' },
  { label: 'Dermatology Chamber', value: '/assets/services/dermatology.jpg' },
  { label: 'ENT Examination Room', value: '/assets/services/ent.jpg' },
  { label: 'Orthopaedics & Bone X-Ray Desk', value: '/assets/services/orthopaedics.jpg' },
  { label: 'Neuromedicine & MRI Chamber', value: '/assets/services/neuromedicine.jpg' },
  { label: 'Cardiology & 12-Lead ECG Room', value: '/assets/services/cardiology.jpg' },
  { label: 'Infertility Care Artwork', value: '/assets/services/infertility-care.svg' },
  { label: 'Outpatient Consultation (Hero)', value: '/assets/hero-photo.png' },
  { label: 'Antenatal Diagnostics Monitor', value: '/assets/diagnostics-photo.png' },
  { label: 'Bedside Nursing Care (Story)', value: '/assets/story-photo.png' },
  { label: 'Mother & Child Wellness', value: '/assets/journal-wellbeing.png' },
  { label: 'Healthy Lifestyle & Check-ups', value: '/assets/journal-healthy-life.png' },
  { label: 'Diabetes Nutrition & Care', value: '/assets/journal-diabetes.png' },
  { label: 'Taherpur Location Map', value: '/assets/taherpur-map.png' },
];

export const FALLBACK_SITE_CONTENT = {
  home: {
    hero: {
      eyebrow: 'Taherpur, Bagmara · Serving Families Since 2018',
      title: 'Care that feels',
      titleAccent: 'close to home.',
      subtitle:
        'Visiting specialists, 4D ultrasound, modern pathology, and round-the-clock hospital care—built for families in Taherpur and Bagmara.',
      image: '/assets/hero-photo.png',
      visualTitle: 'Every person. Every story.',
      visualSubtitle: 'Royal Ultrasound & Hospital · Taherpur',
      metrics: [
        { value: '24/7', label: 'Emergency & Pharmacy' },
        { value: '12+', label: 'Specialist Consultants' },
        { value: '4D', label: 'Ultrasound & Diagnostics' },
      ],
    },
    specialtiesHeader: {
      eyebrow: 'Care for every chapter',
      title: 'The right specialist, closer to you.',
      description: 'Explore ten specialist departments coordinated under one roof.',
    },
    diagnosticsBand: {
      eyebrow: 'Diagnostic precision',
      title: 'Modern imaging & lab testing under one roof.',
      description:
        'Clear answers help your doctor decide faster. Our diagnostic unit pairs modern 4D ultrasound and digital radiography with dependable in-house pathology.',
      image: '/assets/diagnostics-photo.png',
      cards: [
        {
          title: '4D Color Ultrasound',
          detail: 'High-resolution obstetric, abdominal, and Doppler imaging.',
        },
        {
          title: 'Digital & Dental X-Ray',
          detail: 'Low-dose rapid radiographic imaging with clear reporting.',
        },
        {
          title: 'ECG & Cardiac Screening',
          detail: 'Immediate heart rhythm evaluation for preventive & urgent care.',
        },
        {
          title: 'Automated Pathology Lab',
          detail: 'Reliable blood, hormone, diabetes, and biochemistry testing.',
        },
      ],
    },
    doctorsHeader: {
      eyebrow: 'Medical Specialists',
      title: 'Trusted doctors behind your care.',
    },
    visitSteps: {
      eyebrow: 'A simpler way to begin',
      title: 'You don’t have to figure it out alone.',
      cards: [
        {
          stepLabel: '01. Find your care',
          title: 'Start with what you need',
          description:
            'Browse our visiting specialists or departments. Unsure where to begin? Our desk is a phone call away.',
        },
        {
          stepLabel: '02. Request a visit',
          title: 'Share your preference',
          description:
            'Pick your preferred doctor, date, and part of day online in under a minute.',
        },
        {
          stepLabel: '03. We confirm',
          title: 'Plan your visit together',
          description:
            'Our coordination team calls to confirm your doctor’s exact chamber time before you travel.',
        },
      ],
    },
    storyBand: {
      eyebrow: 'Rooted in Bagmara',
      title: 'A local beginning. A lasting commitment.',
      description:
        'Founded in Taherpur in 2018, Royal Ultrasound & Hospital brings dependable specialist consultations, modern diagnostics, and calm family-focused hospital care right to our community.',
      image: '/assets/story-photo.png',
    },
    urgentBanner: {
      badge: '24/7',
      title: 'Here when care can’t wait.',
      description:
        'Hospital admission, emergency desk, and in-house pharmacy are open around the clock. For urgent symptoms, visit immediately.',
      phone: '+880 1780-800071',
    },
    journalHeader: {
      eyebrow: 'Blog & News',
      title: 'Small steps for a healthier everyday.',
    },
    locationBand: {
      eyebrow: 'Your neighbourhood hospital',
      title: 'Find us in Taherpur.',
      description:
        'South of Khandakar Mosque, beside the nursery, Taherpur Municipality, Bagmara, Rajshahi, Bangladesh.',
      hoursLine: 'Open 24 Hours · Appointments +880 1780-800071',
      image: '/assets/taherpur-map.png',
      mapCardLabel: 'Hospital address',
      mapCardAddress:
        'Royal Ultrasound & Hospital, south of Khandakar Mosque, Taherpur Municipality, Bagmara, Rajshahi.',
    },
  },
  servicesPage: {
    heroEyebrow: 'Care & Services',
    heroTitle: 'Comprehensive care for every stage of life.',
    heroDescription:
      'Specialist consultations, maternity care, 4D ultrasonography, clinical pathology, 24-hour pharmacy, and round-the-clock emergency support in Taherpur.',
    diagnosticSectionEyebrow: 'Core Clinical Units',
    diagnosticSectionTitle: 'Hospital & Diagnostic Services',
    diagnosticSectionNote: 'Everyday diagnostics and hospital support under one roof',
    specialtySectionEyebrow: 'Specialist Departments',
    specialtySectionTitle: 'Medical Specialties',
  },
  doctorsPage: {
    heroEyebrow: 'Visiting Specialists · Taherpur',
    heroTitle: 'The right doctor. A reassuring start.',
    heroDescription:
      'Search visiting consultants by name, specialty, or chamber day and request a visit online.',
    travelNoticeTitle: 'Plan before you travel',
    travelNoticeDescription:
      'Chamber days reflect regular weekly visits, and online requests are confirmed by phone. Our desk verifies exact serial time before your journey.',
    ctaTitle: 'Not sure which specialist to see?',
    ctaDescription:
      'Share your symptoms with our coordination team and we’ll guide you to the right doctor.',
  },
  galleryPage: {
    heroEyebrow: 'Hospital Gallery',
    heroTitle: 'Inside Royal Ultrasound & Hospital.',
    heroDescription:
      'A closer look at our clinical pathology lab, ultrasonography suite, 24-hour pharmacy, patient care spaces, and announcements welcoming new visiting specialists.',
  },
  blogPage: {
    heroEyebrow: 'Blog & News',
    heroTitle: 'Hospital news, new specialists & health guides.',
    heroDescription:
      'Stay informed about newly joining visiting consultants, diagnostic updates, seasonal chamber notices, and practical everyday health advice for families in Bagmara.',
  },
  aboutPage: {
    heroEyebrow: 'Rooted in Bagmara · Since 2018',
    heroTitle: 'A local beginning. A lasting commitment.',
    heroDescription:
      'Royal Ultrasound & Hospital was founded in Taherpur in 2018 to bring specialist consultations, modern diagnostics, and 24/7 hospital care closer to families across Bagmara and Rajshahi.',
    missionEyebrow: 'Our mission',
    missionTitle: 'Every person. Every story.',
    missionDescription:
      'We believe quality healthcare should feel calm, clear, and respectful—whether you are visiting for a routine ultrasound, a specialist consultation, or urgent round-the-clock care.',
    missionImage: '/assets/story-photo.png',
  },
  patientGuidePage: {
    heroEyebrow: 'Patient Guide',
    heroTitle: 'Preparing for your visit.',
    heroDescription:
      'Everything you need to know before visiting Royal Ultrasound & Hospital in Taherpur.',
    cards: [
      {
        stepLabel: '01. Before you arrive',
        title: 'What to bring',
        description:
          'Bring previous prescriptions, recent diagnostic reports, and your current list of medicines so your doctor has the complete picture.',
      },
      {
        stepLabel: '02. Confirmation',
        title: 'How bookings work',
        description:
          'Online requests are confirmed by phone. Our team will call the number you provide to finalize your doctor’s chamber slot.',
      },
      {
        stepLabel: '03. Urgent symptoms',
        title: '24/7 Emergency',
        description:
          'For urgent symptoms, please come directly to our 24/7 emergency desk—do not wait for an online appointment callback.',
      },
    ],
    privacyEyebrow: 'Privacy & booking consent',
    privacyTitle: 'How we use your contact details',
    privacyDescription:
      'Details shared through our appointment or inquiry forms are used solely by Royal Ultrasound & Hospital’s care coordination team to schedule and confirm your visit.',
  },
  contactPage: {
    heroEyebrow: 'Contact & Visit',
    heroTitle: 'Find us in Taherpur.',
    heroDescription:
      'South of Khandakar Mosque, beside the nursery, Taherpur Municipality, Bagmara, Rajshahi, Bangladesh.',
    phoneCardTitle: 'Direct phone & hours',
    phoneAppointments: '+880 1780-800071',
    phoneInfo: '+880 1314-200607',
    email: 'admin@royalcarebd.com',
    hoursText: 'Open 24 hours (Hospital, Emergency & Pharmacy)',
    mapImage: '/assets/taherpur-map.png',
    formCardTitle: 'Send an inquiry',
  },
  footer: {
    description:
      'Serving Taherpur, Bagmara & Rajshahi with specialist care, 4D diagnostics, and 24/7 emergency support since 2018.',
    address: 'South of Khandakar Mosque, beside the nursery, Taherpur Municipality, Bagmara, Rajshahi.',
    taglineBn: 'আপনার সুস্থতায়, আপনার পাশে।',
    copyright: '© 2026 Royal Ultrasound & Hospital',
  },
};

const SiteContentContext = createContext({
  content: FALLBACK_SITE_CONTENT,
  refreshSiteContent: async () => {},
});

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(FALLBACK_SITE_CONTENT);

  const refreshSiteContent = useCallback(async () => {
    try {
      const data = await api.getSiteContent();
      if (data && data.content) {
        setContent(data.content);
      }
    } catch {
      // Keep fallback content cleanly if API is temporarily unavailable
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();
  }, [refreshSiteContent]);

  return (
    <SiteContentContext.Provider value={{ content, refreshSiteContent }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
