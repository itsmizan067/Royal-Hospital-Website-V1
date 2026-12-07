import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const GUIDE_CARDS_BN = [
  {
    stepLabel: 'ধাপ ০১',
    title: 'আসার আগে করণীয়',
    description:
      'আগের প্রেসক্রিপশন, পুরোনো রিপোর্ট এবং বর্তমানে যে ওষুধগুলো খাচ্ছেন তার তালিকা সাথে আনুন। দূর থেকে আসার আগে রিসেপশনে কল করে ডাক্তারের চেম্বারের সময় নিশ্চিত করুন।',
  },
  {
    stepLabel: 'ধাপ ০২',
    title: 'রোগ নির্ণয় সেবা ও রিপোর্ট সংগ্রহ',
    description:
      'রক্তের খালি পেটের পরীক্ষা (যেমন: ফাস্টিং সুগার বা লিপিড প্রোফাইল) থাকলে ৮–১০ ঘণ্টা না খেয়ে আসুন। আল্ট্রাসাউন্ড ও Laboratory রিপোর্ট নির্ধারিত সময়ে রিসেপশন থেকে সংগ্রহ করুন।',
  },
  {
    stepLabel: 'ধাপ ০৩',
    title: 'জরুরি বিভাগ ও ফার্মেসি সহায়তা',
    description:
      'জরুরি বিভাগ এবং ফার্মেসি দিনরাত ২৪ ঘণ্টা খোলা থাকে। যেকোনো জরুরি প্রয়োজনে সরাসরি জরুরি বিভাগে যোগাযোগ করুন বা আমাদের হটলাইনে কল করুন।',
  },
];

export default function PatientGuidePage() {
  const { content } = useSiteContent();
  const { lang, L } = useLanguage();
  const guide = content.patientGuidePage;

  return (
    <div>
      <section className="page-hero">
        <div className="ambient-mesh" aria-hidden="true">
          <div className="ambient-orb ambient-orb-1" />
          <div className="ambient-orb ambient-orb-2" />
        </div>
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="eyebrow-row">
            <span className="eyebrow-rule" />
            <p className="eyebrow">{L(guide.heroEyebrow, 'রোগী গাইড')}</p>
          </div>
          <h1 className="page-hero-title">
            {L(guide.heroTitle, 'হাসপাতালে আসার আগে প্রয়োজনীয় তথ্য')}
          </h1>
          <p className="section-lead" style={{ maxWidth: 660 }}>
            {L(
              guide.heroDescription,
              'অ্যাপয়েন্টমেন্ট, ডাক্তারের চেম্বারের সময়, রোগ নির্ণয় সেবা, রিপোর্ট সংগ্রহ এবং রোগীর গোপনীয়তা সম্পর্কে সহজ নির্দেশনা।'
            )}
          </p>
        </div>
      </section>

      <section className="tint-band section-pad">
        <div className="container grid-3">
          {(guide.cards || []).map((card, idx) => {
            const bnCard = GUIDE_CARDS_BN[idx];
            return (
              <Reveal key={idx} delay={idx * 90}>
                <div className="step-card" style={{ height: '100%' }}>
                  <span className="step-number">
                    {lang === 'bn' && bnCard ? bnCard.stepLabel : card.stepLabel}
                  </span>
                  <h2 style={{ margin: 0, fontSize: 24, color: 'var(--navy-deep)' }}>
                    {lang === 'bn' && bnCard ? bnCard.title : card.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 16, lineHeight: 1.68, color: 'var(--slate-muted)' }}>
                    {lang === 'bn' && bnCard ? bnCard.description : card.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="privacy" className="section-pad">
        <Reveal>
          <div className="container card" style={{ padding: 28, gap: 14 }}>
            <div className="eyebrow-row">
              <span className="eyebrow-rule" />
              <p className="eyebrow">{L(guide.privacyEyebrow, 'রোগীর গোপনীয়তা ও নিরাপত্তা')}</p>
            </div>
            <h2 style={{ margin: 0, fontSize: 30, color: 'var(--navy-deep)' }}>
              {L(guide.privacyTitle, 'আপনার রিপোর্ট ও ব্যক্তিগত তথ্য সম্পূর্ণ সুরক্ষিত')}
            </h2>
            <p className="section-lead" style={{ maxWidth: 740 }}>
              {L(
                guide.privacyDescription,
                'রয়েল আল্ট্রাসাউন্ড এন্ড হাসপাতালে প্রতিটি রোগীর ব্যক্তিগত তথ্য, অ্যাপয়েন্টমেন্টের হিস্টোরি এবং মেডিকেল রিপোর্ট সর্বোচ্চ গোপনীয়তার সাথে সংরক্ষণ করা হয়।'
              )}
            </p>
            <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/appointments" className="btn btn-primary">
                <span>{L('Book an Appointment', 'অ্যাপয়েন্টমেন্ট নিন')}</span>
                <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link to="/appointments/manage" className="btn btn-outline">
                <span>{L('View Appointment History', 'অ্যাপয়েন্টমেন্টের হিস্টোরি দেখুন')}</span>
                <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
