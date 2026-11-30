import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getService(slug)
      .then(setItem)
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) {
    return (
      <section className="section-pad">
        <div className="container card">
          <h2>Service not found</h2>
          <Link to="/services" className="btn btn-outline" style={{ width: 'fit-content' }}>
            Back to Care &amp; Services
          </Link>
        </div>
      </section>
    );
  }

  if (!item) {
    return (
      <section className="section-pad">
        <div className="container">Loading service details...</div>
      </section>
    );
  }

  const bullets = item.highlights || item.details || [];

  return (
    <section className="section-pad">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Link to="/services" style={{ fontSize: 14, color: 'var(--slate-muted)' }}>
          ← All Care &amp; Services
        </Link>

        <div className="card" style={{ padding: 40, gap: 22 }}>
          <p className="eyebrow">{item.category || item.filterTag}</p>
          <h1 style={{ margin: 0, fontSize: 44, lineHeight: 1.15 }}>{item.name}</h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: 'var(--slate-muted)', maxWidth: 720 }}>
            {item.summary}
          </p>

          {bullets.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {bullets.map((line) => (
                <li key={line} style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--navy)' }}>
                  {line}
                </li>
              ))}
            </ul>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 10 }}>
            <Link to="/appointments" className="btn btn-primary">
              <span>Book an Appointment</span>
              <span>↗</span>
            </Link>
            <Link to="/doctors" className="btn btn-outline">
              <span>Find a Doctor</span>
              <span>↗</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
