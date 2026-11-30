import { Link } from 'react-router-dom';

export default function PatientGuidePage() {
  return (
    <div>
      <section className="section-pad" style={{ paddingBottom: 48 }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: 14 }}>Patient Guide</p>
          <h1 style={{ margin: '0 0 18px', fontSize: 50, lineHeight: 1.15 }}>
            Preparing for your visit.
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: 'var(--slate-muted)', maxWidth: 680 }}>
            Everything you need to know before visiting Royal Ultrasound &amp; Hospital in Taherpur.
          </p>
        </div>
      </section>

      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)' }}>
        <div className="container grid-3">
          <div className="card">
            <p className="eyebrow">01 / Before you arrive</p>
            <h2 style={{ margin: 0, fontSize: 24 }}>What to bring</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              Bring previous prescriptions, recent diagnostic reports, and your current list of
              medicines so your doctor has the full picture.
            </p>
          </div>
          <div className="card">
            <p className="eyebrow">02 / Confirmation</p>
            <h2 style={{ margin: 0, fontSize: 24 }}>How bookings work</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              Online requests are confirmed by phone. Our team will call you on the number you
              provide to finalize your slot.
            </p>
          </div>
          <div className="card">
            <p className="eyebrow">03 / Urgent symptoms</p>
            <h2 style={{ margin: 0, fontSize: 24 }}>24/7 Emergency</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              For urgent symptoms, please come directly to our 24/7 emergency desk—do not wait for
              an online appointment callback.
            </p>
          </div>
        </div>
      </section>

      <section id="privacy" className="section-pad">
        <div className="container card" style={{ padding: 40, gap: 16 }}>
          <p className="eyebrow">Privacy &amp; booking consent</p>
          <h2 style={{ margin: 0, fontSize: 28 }}>How we use your contact details</h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
            Details shared through our appointment or inquiry forms are used solely by Royal
            Ultrasound &amp; Hospital’s care coordination team to schedule and confirm your visit.
          </p>
          <div>
            <Link to="/appointments" className="btn btn-primary">
              <span>Book an Appointment</span>
              <span>↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
