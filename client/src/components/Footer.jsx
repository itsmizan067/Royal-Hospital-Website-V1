import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import RoyalLogo from './RoyalLogo.jsx';

export default function Footer() {
  const { L } = useLanguage();
  const { content } = useSiteContent();
  const footer = content.footer;
  const contact = content.contactPage;

  return (
    <footer className="site-footer">
      <div className="footer-watermark" aria-hidden="true">
        <img
          src="/assets/royal-logo.png"
          alt=""
          className="footer-watermark-img"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="container footer-inner">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-logo-surface">
              <RoyalLogo height={44} interactive={false} />
            </div>
            <p className="footer-about-copy">
              {L(
                footer.description,
                'তাহেরপুর ও বাগমারার মানুষের জন্য বিশেষজ্ঞ চিকিৎসক, আধুনিক রোগ নির্ণয় সেবা, ৪ডি আল্ট্রাসাউন্ড, Laboratory এবং ২৪/৭ জরুরি বিভাগ ও ফার্মেসি সেবা।'
              )}
            </p>
            <p className="footer-address-copy">
              {L(
                footer.address,
                'খন্দকার মসজিদের দক্ষিণে, নার্সারির পাশে, তাহেরপুর পৌরসভা, বাগমারা, রাজশাহী।'
              )}
            </p>
            <p className="font-bangla footer-motto">{footer.taglineBn}</p>
          </div>

          <div className="footer-col">
            <h4>{L('Find your care', 'আমাদের ডিপার্টমেন্ট ও সেবা')}</h4>
            <Link to="/doctors">{L('Find a Doctor', 'ডাক্তার খুঁজুন')}</Link>
            <Link to="/services">{L('Care & Services', 'আমাদের সেবাগুলো সম্পর্কে জানুন')}</Link>
            <Link to="/services/pathology">{L('Pathology & Laboratory', 'প্যাথলজি ও Laboratory')}</Link>
            <Link to="/services/ultrasound-imaging">{L('Ultrasound & Imaging', 'রোগ নির্ণয় সেবা ও ৪ডি আল্ট্রাসাউন্ড')}</Link>
            <Link to="/services/pharmacy">{L('Pharmacy', 'ফার্মেসি')}</Link>
            <Link to="/services/health-check-ups">{L('Health Check-ups', 'স্বাস্থ্য পরীক্ষা')}</Link>
          </div>

          <div className="footer-col">
            <h4>{L('Your visit', 'রোগী সেবা ও অ্যাপয়েন্টমেন্ট')}</h4>
            <Link to="/appointments">{L('Book an Appointment', 'অ্যাপয়েন্টমেন্ট নিন')}</Link>
            <Link to="/appointments/manage">{L('View Appointment History', 'অ্যাপয়েন্টমেন্টের হিস্টোরি দেখুন')}</Link>
            <Link to="/patient-guide">{L('Patient Guide', 'রোগীর নির্দেশিকা')}</Link>
            <Link to="/contact">{L('Contact & Visit', 'যোগাযোগ ও অবস্থান')}</Link>
            <Link to="/patient-guide#privacy">{L('Privacy & booking consent', 'গোপনীয়তা ও বুকিং নীতিমালা')}</Link>
          </div>

          <div className="footer-col">
            <h4>{L('Discover Royal', 'রয়্যাল হাসপাতাল সম্পর্কে')}</h4>
            <Link to="/about">{L('About Royal', 'আমাদের সম্পর্কে')}</Link>
            <Link to="/about#leadership">{L('Our story & leadership', 'আমাদের পথচলা ও নেতৃত্ব')}</Link>
            <Link to="/gallery">{L('Gallery', 'গ্যালারি')}</Link>
            <Link to="/blog">{L('Blog & News', 'ব্লগ ও সংবাদ')}</Link>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">
              {L('Facebook ↗', 'ফেসবুক পেজ ↗')}
            </a>
          </div>
        </div>

        <div className="footer-contact-strip">
          <span className="tabular-nums">
            {L('Appointments:', 'অ্যাপয়েন্টমেন্ট:')} {contact.phoneAppointments}
          </span>
          <span className="tabular-nums">
            {L('Information:', 'তথ্য ডেস্ক:')} {contact.phoneInfo}
          </span>
          <span>{contact.email}</span>
          <span style={{ color: '#7dd3fc', fontWeight: 600 }}>
            {L('Open 24 Hours · 7 Days', '২৪ ঘণ্টা খোলা · সপ্তাহে ৭ দিন')}
          </span>
        </div>

        <div className="footer-legal">
          <span>
            {L(
              footer.copyright,
              '© ২০২৬ রয়্যাল আল্ট্রাসাউন্ড এন্ড হসপিটাল। সর্বস্বত্ব সংরক্ষিত।'
            )}
          </span>
          <span>{L('Taherpur · Bagmara · Rajshahi · Bangladesh', 'তাহেরপুর · বাগমারা · রাজশাহী · বাংলাদেশ')}</span>
        </div>
      </div>
    </footer>
  );
}
