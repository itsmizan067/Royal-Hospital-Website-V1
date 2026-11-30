import { Link } from 'react-router-dom';

export default function DoctorCard({ doctor }) {
  return (
    <article className="card doctor-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="doctor-portrait">
          {doctor.portrait ? (
            <img src={doctor.portrait} alt={doctor.name} />
          ) : (
            <div
              style={{
                textAlign: 'center',
                fontSize: 10,
                fontWeight: 700,
                color: 'var(--navy)',
                lineHeight: 1.3,
              }}
            >
              <div>Photo</div>
              <div>pending</div>
            </div>
          )}
        </div>
        <p className="eyebrow">{doctor.role}</p>
      </div>

      <h3
        style={{
          margin: 0,
          fontSize: 22,
          fontWeight: 600,
          lineHeight: 1.25,
          color: 'var(--navy-deep)',
        }}
      >
        {doctor.name}
      </h3>

      <p
        style={{
          margin: 0,
          fontSize: 15,
          lineHeight: 1.7,
          color: 'var(--slate-muted)',
          flex: 1,
        }}
      >
        {doctor.specialty}
      </p>

      <div style={{ height: 1, background: 'var(--border-blue)' }} />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          color: 'var(--navy)',
        }}
      >
        <Link to={`/doctors/${doctor.slug}`}>View profile ↗</Link>
        <Link
          to={`/appointments?doctor=${encodeURIComponent(doctor.slug)}`}
          style={{ fontWeight: 600 }}
        >
          Request visit →
        </Link>
      </div>
    </article>
  );
}
