import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ lang, onToggleLang }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="utility-bar">
        <span>
          {lang === 'bn'
            ? '২৪/৭ হাসপাতাল, জরুরি বিভাগ ও ফার্মেসি · তাহেরপুর, বাগমারা'
            : '24/7 hospital, emergency & pharmacy · Taherpur, Bagmara'}
        </span>
        <div className="utility-right">
          <span>
            {lang === 'bn' ? 'অ্যাপয়েন্টমেন্ট' : 'Appointments'}{' '}
            <a href="tel:+8801780800071" style={{ color: '#fafeff', fontWeight: 600 }}>
              +880 1780-800071
            </a>
          </span>
          <Link to="/contact">{lang === 'bn' ? 'যোগাযোগ' : 'Contact & Visit'}</Link>
          <button
            type="button"
            className="lang-toggle"
            onClick={onToggleLang}
            aria-label="Toggle language"
          >
            {lang === 'bn' ? 'EN / বাংলা' : 'EN / বাংলা'}
          </button>
        </div>
      </div>

      <header className="nav-wrapper">
        <nav className="primary-nav" aria-label="Main navigation">
          <Link to="/" onClick={() => setMenuOpen(false)}>
            <img
              src="/assets/royal-logo.png"
              alt="Royal Ultrasound & Hospital"
              className="nav-logo"
            />
          </Link>

          <div className="nav-links">
            <NavLink to="/doctors">
              {lang === 'bn' ? 'ডাক্তার খুঁজুন' : 'Find a Doctor'}
            </NavLink>
            <NavLink to="/services">
              {lang === 'bn' ? 'সেবা ও চিকিৎসা' : 'Care & Services'}
            </NavLink>
            <NavLink to="/patient-guide">
              {lang === 'bn' ? 'রোগী নির্দেশিকা' : 'Patient Guide'}
            </NavLink>
            <NavLink to="/about">
              {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Royal'}
            </NavLink>
          </div>

          <Link to="/appointments" className="btn btn-primary nav-cta-desktop">
            <span>{lang === 'bn' ? 'অ্যাপয়েন্টমেন্ট নিন' : 'Book an Appointment'}</span>
            <span>↗</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </nav>

        {menuOpen && (
          <div
            className="card"
            style={{
              marginTop: 8,
              padding: 20,
              gap: 12,
              background: '#ffffff',
            }}
          >
            <Link to="/doctors" onClick={() => setMenuOpen(false)}>Find a Doctor</Link>
            <Link to="/services" onClick={() => setMenuOpen(false)}>Care &amp; Services</Link>
            <Link to="/patient-guide" onClick={() => setMenuOpen(false)}>Patient Guide</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)}>About Royal</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact &amp; Visit</Link>
            <Link
              to="/appointments"
              className="btn btn-primary"
              onClick={() => setMenuOpen(false)}
            >
              <span>Book an Appointment</span>
              <span>↗</span>
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
