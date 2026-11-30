import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div>
      <section className="section-pad" style={{ paddingBottom: 48 }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: 14 }}>Rooted in Bagmara · Since 2018</p>
          <h1 style={{ margin: '0 0 18px', fontSize: 52, lineHeight: 1.15 }}>
            A local beginning. A lasting commitment.
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: 'var(--slate-muted)', maxWidth: 720 }}>
            Royal Ultrasound &amp; Hospital was founded in Taherpur in 2018 to bring specialist
            consultations, modern diagnostics, and 24/7 hospital care closer to families across
            Bagmara and Rajshahi.
          </p>
        </div>
      </section>

      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 48,
            alignItems: 'center',
          }}
        >
          <img
            src="/assets/story-photo.png"
            alt="Royal Ultrasound & Hospital care"
            style={{ width: '100%', height: 360, objectFit: 'cover', borderRadius: 8 }}
          />
          <div id="leadership" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <p className="eyebrow">Our mission</p>
            <h2 style={{ margin: 0, fontSize: 34, lineHeight: 1.2 }}>
              Every person. Every story.
            </h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              We believe quality healthcare should feel calm, clear, and respectful—whether you are
              visiting for a routine ultrasound, a specialist consultation, or urgent round-the-clock
              care.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/doctors" className="btn btn-primary">
                <span>Meet our doctors</span>
                <span>↗</span>
              </Link>
              <Link to="/contact" className="btn btn-outline">
                <span>Contact &amp; Visit</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
