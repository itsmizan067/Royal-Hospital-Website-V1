import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function DoctorProfilePage() {
  const { slug } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getDoctor(slug)
      .then(setDoctor)
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) {
    return (
      <section className="section-pad">
        <div className="container card">
          <h2>Doctor not found</h2>
          <Link to="/doctors" className="btn btn-outline" style={{ width: 'fit-content' }}>
            Back to Find a Doctor
          </Link>
        </div>
      </section>
    );
  }

  if (!doctor) {
    return (
      <section className="section-pad">
        <div className="container">Loading doctor profile...</div>
      </section>
    );
  }

  return (
    <section className="section-pad">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <Link to="/doctors" style={{ fontSize: 14, color: 'var(--slate-muted)' }}>
          ← Back to all doctors
        </Link>

        <div
          className="card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 36,
            padding: 40,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="doctor-portrait" style={{ width: 180, height: 220 }}>
              {doctor.portrait ? (
                <img src={doctor.portrait} alt={doctor.name} />
              ) : (
                <div style={{ fontWeight: 700, color: 'var(--navy)', textAlign: 'center' }}>
                  Photo pending
                </div>
              )}
            </div>
            <p className="eyebrow">{doctor.role}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h1 style={{ margin: 0, fontSize: 38, lineHeight: 1.15 }}>{doctor.name}</h1>
            <p style={{ margin: 0, fontSize: 18, color: 'var(--berry)', fontWeight: 600 }}>
              {doctor.specialty}
            </p>
            <p style={{ margin: 0, fontSize: 15, color: 'var(--navy)' }}>
              <strong>Qualifications:</strong> {doctor.qualifications}
            </p>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              {doctor.bio}
            </p>

            <div className="notice-box" style={{ marginTop: 8 }}>
              <strong style={{ fontSize: 14, color: 'var(--navy)' }}>Consultation schedule</strong>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--slate-muted)' }}>
                {doctor.schedule}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 8 }}>
              <Link
                to={`/appointments?doctor=${encodeURIComponent(doctor.slug)}`}
                className="btn btn-primary"
              >
                <span>Request an appointment</span>
                <span>↗</span>
              </Link>
              <a href="tel:+8801780800071" className="btn btn-outline">
                <span>Call +880 1780-800071</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
