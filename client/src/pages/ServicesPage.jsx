import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function ServicesPage() {
  const [data, setData] = useState({ specialties: [], services: [] });

  useEffect(() => {
    api.getServices().then(setData).catch(() => {});
  }, []);

  return (
    <div>
      <section className="section-pad" style={{ paddingBottom: 48 }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: 14 }}>Care &amp; Services</p>
          <h1 style={{ margin: '0 0 18px', fontSize: 52, lineHeight: 1.15 }}>
            Care for every stage of life.
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: 'var(--slate-muted)', maxWidth: 680 }}>
            From specialist consultations and maternity care to 4D ultrasound, pathology, and 24/7
            emergency support in Taherpur.
          </p>
        </div>
      </section>

      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)' }}>
        <div className="container">
          <h2 style={{ margin: '0 0 28px', fontSize: 34 }}>Hospital &amp; Diagnostic Services</h2>
          <div className="grid-3">
            {data.services.map((service) => (
              <Link key={service.slug} to={`/services/${service.slug}`} className="card doctor-card">
                <p className="eyebrow">{service.category}</p>
                <h3 style={{ margin: 0, fontSize: 22 }}>{service.name}</h3>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)', flex: 1 }}>
                  {service.summary}
                </p>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>
                  Explore service ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <h2 style={{ margin: '0 0 28px', fontSize: 34 }}>Medical Specialties</h2>
          <div className="grid-3">
            {data.specialties.map((spec) => (
              <Link key={spec.slug} to={`/services/${spec.slug}`} className="card doctor-card">
                <p className="eyebrow">{spec.filterTag}</p>
                <h3 style={{ margin: 0, fontSize: 22 }}>{spec.name}</h3>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)', flex: 1 }}>
                  {spec.summary}
                </p>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>
                  View specialty ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
