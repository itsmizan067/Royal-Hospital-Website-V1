import { Link } from 'react-router-dom';
import HospitalLocationCard from '../components/HospitalLocationCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';

export default function AboutPage() {
  const { L } = useLanguage();
  const { content } = useSiteContent();
  const about = content.aboutPage;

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
            <p className="eyebrow">{L(about.heroEyebrow, 'আমাদের সম্পর্কে')}</p>
          </div>
          <h1 className="page-hero-title">
            {L(about.heroTitle, 'তাহেরপুর ও বাগমারায় আধুনিক ও মানবিক চিকিৎসাসেবার নির্ভরযোগ্য ঠিকানা।')}
          </h1>
          <p className="section-lead" style={{ maxWidth: 700 }}>
            {L(
              about.heroDescription,
              '২০১৮ সালে প্রতিষ্ঠিত রয়্যাল আল্ট্রাসাউন্ড এন্ড হসপিটাল বিশেষজ্ঞ চিকিৎসক, ৪ডি আল্ট্রাসাউন্ড, আধুনিক প্যাথলজি Laboratory এবং ২৪/৭ জরুরি বিভাগ ও ফার্মেসি সেবা নিয়ে মানুষের পাশে রয়েছে।'
            )}
          </p>
        </div>
      </section>

      <section className="tint-band section-pad">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 52,
            alignItems: 'center',
          }}
        >
          <Reveal direction="left">
            <div
              style={{
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-float)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <img
                src={about.missionImage || '/assets/story-photo.png'}
                alt={L('Royal Ultrasound & Hospital care', 'রয়্যাল আল্ট্রাসাউন্ড এন্ড হসপিটাল')}
                referrerPolicy="no-referrer"
                style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block' }}
              />
            </div>
          </Reveal>

          <Reveal direction="right" delay={100}>
            <div id="leadership" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="eyebrow-row">
                <span className="eyebrow-rule" />
                <p className="eyebrow">{L(about.missionEyebrow, 'আমাদের লক্ষ্য ও সেবা')}</p>
              </div>
              <h2 className="section-heading" style={{ fontSize: 36 }}>
                {L(about.missionTitle, 'আধুনিক রোগ নির্ণয় সেবা ও আন্তরিক চিকিৎসাসেবা প্রতিটি রোগীর জন্য।')}
              </h2>
              <p className="section-lead">
                {L(
                  about.missionDescription,
                  'নিয়মিত বহির্বিভাগ (OPD) চেম্বার, অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক, নির্ভুল Laboratory রিপোর্ট এবং সার্বক্ষণিক জরুরি চিকিৎসাসেবা নিশ্চিত করে আমরা রোগী ও পরিবারের আস্থা অর্জন করেছি।'
                )}
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8 }}>
                <Link to="/doctors" className="btn btn-primary">
                  <span>{L('Find a Doctor', 'ডাক্তার খুঁজুন')}</span>
                  <span className="btn-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link to="/contact" className="btn btn-secondary">
                  <span>{L('Contact & Visit', 'যোগাযোগ ও অবস্থান')}</span>
                  <span className="btn-arrow" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Dedicated Hospital Location Section on About Royal Page */}
      <section className="section-pad" id="location">
        <div className="container">
          <Reveal>
            <HospitalLocationCard />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
