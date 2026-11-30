import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <img
              src="/assets/royal-logo.png"
              alt="Royal Ultrasound & Hospital"
              style={{ width: 172, height: 'auto', objectFit: 'contain' }}
            />
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              Royal Ultrasound &amp; Hospital · Since 2018.
            </p>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              South of Khandakar Mosque, beside the nursery, Taherpur Municipality, Bagmara,
              Rajshahi, Bangladesh.
            </p>
            <p
              className="font-bangla"
              style={{ margin: 0, fontSize: 17, color: 'var(--berry)' }}
            >
              আপনার সুস্থতায়, আপনার পাশে।
            </p>
          </div>

          <div className="footer-col">
            <h4>Find your care</h4>
            <Link to="/doctors">Find a Doctor</Link>
            <Link to="/services">Care &amp; Services</Link>
            <Link to="/services/pathology">Pathology</Link>
            <Link to="/services/ultrasound-imaging">Ultrasound &amp; Imaging</Link>
            <Link to="/services/pharmacy">Pharmacy</Link>
            <Link to="/services/health-check-ups">Health Check-ups</Link>
          </div>

          <div className="footer-col">
            <h4>Your visit</h4>
            <Link to="/appointments">Book an Appointment</Link>
            <Link to="/appointments/manage">Manage appointment request</Link>
            <Link to="/patient-guide">Patient Guide</Link>
            <Link to="/contact">Contact &amp; Visit</Link>
            <Link to="/patient-guide#privacy">Privacy &amp; booking consent</Link>
          </div>

          <div className="footer-col">
            <h4>Discover Royal</h4>
            <Link to="/about">About Royal</Link>
            <Link to="/about#leadership">Our story &amp; leadership</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/journal">Health Journal</Link>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">
              Facebook ↗
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer">
              YouTube ↗
            </a>
          </div>
        </div>

        <div className="footer-contact-strip">
          <span>Appointments +880 1780-800071</span>
          <span>Information +880 1314-200607</span>
          <span>admin@royalcarebd.com</span>
          <span style={{ color: 'var(--berry)', fontWeight: 600 }}>Open 24 hours</span>
        </div>

        <div className="footer-legal">
          <span>© 2026 Royal Ultrasound &amp; Hospital</span>
          <span>Taherpur · Bagmara · Rajshahi · Bangladesh</span>
        </div>
      </div>
    </footer>
  );
}
