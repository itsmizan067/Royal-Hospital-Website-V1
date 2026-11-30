import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import DoctorCard from '../components/DoctorCard.jsx';

const SPECIALTY_COL_1 = [
  { name: 'Pediatrics', slug: 'pediatrics' },
  { name: 'Gynaecology & Obstetrics / Maternity', slug: 'gynaecology-obstetrics-maternity' },
  { name: 'General Surgery', slug: 'general-surgery' },
  { name: 'Dermatology & Venereology', slug: 'dermatology-venereology' },
  { name: 'ENT', slug: 'ent' },
];

const SPECIALTY_COL_2 = [
  { name: 'Medicine', slug: 'medicine' },
  { name: 'Orthopaedics', slug: 'orthopaedics' },
  { name: 'Infertility care', slug: 'infertility-care' },
  { name: 'Neuromedicine', slug: 'neuromedicine' },
  { name: 'Heart & Medicine care', slug: 'heart-medicine-care' },
];

export default function HomePage({ lang }) {
  const navigate = useNavigate();
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [articles, setArticles] = useState([]);
  const [careType, setCareType] = useState('specialist');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');

  useEffect(() => {
    api.getDoctors({ featured: 'true' }).then((data) => setFeaturedDoctors(data.doctors)).catch(() => {});
    api.getJournal().then((data) => setArticles(data.articles)).catch(() => {});
  }, []);

  const handleFindCare = (e) => {
    e.preventDefault();
    if (careType === 'diagnostics') {
      navigate('/services/ultrasound-imaging');
      return;
    }
    if (careType === 'appointment') {
      navigate(
        selectedSpecialty
          ? `/appointments?specialty=${encodeURIComponent(selectedSpecialty)}`
          : '/appointments'
      );
      return;
    }
    navigate(
      selectedSpecialty
        ? `/doctors?specialty=${encodeURIComponent(selectedSpecialty)}`
        : '/doctors'
    );
  };

  return (
    <div>
      {/* Hero upper panel */}
      <section className="hero-upper">
        <div className="eyebrow-row">
          <span className="eyebrow-rule" />
          <p className="eyebrow" style={{ fontSize: 10 }}>
            Taherpur, Bagmara · Since 2018
          </p>
        </div>

        <h1 className="hero-title">
          {lang === 'bn'
            ? 'আপনার ঘরের কাছেই নির্ভরযোগ্য চিকিৎসা।'
            : 'Care that feels close to home.'}
        </h1>

        <p className="hero-subtitle">
          {lang === 'bn'
            ? 'তাহেরপুর ও বাগমারায় আপনার ও আপনার পরিবারের জন্য বিশেষজ্ঞ চিকিৎসা সেবা।'
            : 'Specialist care for you and your family, here in Taherpur.'}
        </p>

        <div className="hero-actions">
          <Link to="/appointments" className="btn btn-primary">
            <span>{lang === 'bn' ? 'অ্যাপয়েন্টমেন্ট নিন' : 'Book an Appointment'}</span>
            <span>↗</span>
          </Link>
          <Link to="/doctors" className="btn btn-secondary">
            <span>{lang === 'bn' ? 'ডাক্তার খুঁজুন' : 'Find a Doctor'}</span>
            <span>↗</span>
          </Link>
        </div>

        <p className="hero-note">
          24/7 hospital &amp; emergency care · Appointments by request
        </p>
      </section>

      {/* Hero photo band */}
      <section className="hero-photo-band">
        <img
          src="/assets/hero-photo.png"
          alt="Royal Ultrasound & Hospital care team"
          className="hero-photo-bg"
        />
        <div className="hero-photo-fade" />
        <img
          src="/assets/icons/sweeping-hero-boundary.svg"
          alt=""
          className="hero-sweep"
        />

        <div className="hero-caption-row">
          <span style={{ color: '#f0f6fc', fontSize: 15, fontStyle: 'italic' }}>
            Every person. Every story.
          </span>
          <span style={{ color: '#c8e4f0', fontSize: 10 }}>
            ROYAL CARE / OUR PROMISE · Illustrative care photography.
          </span>
        </div>

        <div className="brand-medallion">
          <img src="/assets/royal-logo.png" alt="Royal Ultrasound & Hospital logo" />
        </div>
      </section>

      {/* Floating Quick Care Finder */}
      <section className="care-finder-wrap">
        <form className="care-finder-card" onSubmit={handleFindCare}>
          <div className="finder-heading">
            <p className="eyebrow" style={{ fontSize: 10 }}>Your next step</p>
            <h2>How can we help you today?</h2>
          </div>

          <div className="finder-divider" />

          <div className="finder-field">
            <label htmlFor="care-type">I&apos;m looking for</label>
            <select
              id="care-type"
              className="select-control"
              value={careType}
              onChange={(e) => setCareType(e.target.value)}
            >
              <option value="specialist">A specialist consultation</option>
              <option value="appointment">Request an appointment</option>
              <option value="diagnostics">Ultrasound, X-ray &amp; pathology</option>
            </select>
          </div>

          <div className="finder-divider" />

          <div className="finder-field">
            <label htmlFor="area-of-care">Area of care</label>
            <select
              id="area-of-care"
              className="select-control"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
            >
              <option value="">Choose a specialty</option>
              <option value="Women’s health">Gynaecology &amp; Obstetrics / Maternity</option>
              <option value="Child health">Pediatrics</option>
              <option value="ENT">ENT</option>
              <option value="Medicine">Medicine</option>
              <option value="Surgery">General Surgery</option>
              <option value="Skin & VD">Dermatology &amp; Venereology</option>
              <option value="Orthopaedics">Orthopaedics</option>
              <option value="Neuromedicine">Neuromedicine</option>
              <option value="Heart care">Heart &amp; Medicine care</option>
              <option value="Diabetes">Diabetes care</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '16px 28px' }}>
            <span>Find care</span>
            <span>↗</span>
          </button>
        </form>
      </section>

      {/* Specialty overview */}
      <section className="section-pad">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 32,
              marginBottom: 38,
            }}
          >
            <div style={{ maxWidth: 680 }}>
              <p className="eyebrow" style={{ marginBottom: 14 }}>Care for every chapter</p>
              <h2
                style={{
                  margin: 0,
                  fontSize: 48,
                  lineHeight: 1.15,
                  letterSpacing: '-0.3px',
                }}
              >
                The right care. A little closer.
              </h2>
            </div>
            <div style={{ maxWidth: 360 }}>
              <p style={{ margin: '0 0 16px', fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
                Care for every stage of life.
              </p>
              <Link to="/services" style={{ fontSize: 14, color: 'var(--navy)', fontWeight: 500 }}>
                Explore all care &amp; services ↗
              </Link>
            </div>
          </div>

          <div className="grid-2">
            <div>
              {SPECIALTY_COL_1.map((item) => (
                <Link key={item.slug} to={`/services/${item.slug}`} className="specialty-link">
                  <span>{item.name}</span>
                  <span>↗</span>
                </Link>
              ))}
            </div>
            <div>
              {SPECIALTY_COL_2.map((item) => (
                <Link key={item.slug} to={`/services/${item.slug}`} className="specialty-link">
                  <span>{item.name}</span>
                  <span>↗</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Diagnostics feature band */}
      <section className="dark-band section-pad">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 56,
            alignItems: 'center',
          }}
        >
          <div>
            <img
              src="/assets/diagnostics-photo.png"
              alt="Diagnostic care at Royal Ultrasound & Hospital"
              style={{
                width: '100%',
                height: 400,
                objectFit: 'cover',
                borderRadius: 6,
                display: 'block',
              }}
            />
            <p style={{ margin: '8px 0 0', fontSize: 10, color: 'var(--ice-subtext)' }}>
              Illustrative diagnostic care imagery.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <p className="eyebrow" style={{ color: 'var(--pink-soft)' }}>
              Clarity starts with a conversation
            </p>
            <h2 style={{ margin: 0, fontSize: 44, lineHeight: 1.12, color: 'var(--bg-page)' }}>
              Thoughtful support. Modern diagnostics.
            </h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--ice-text)' }}>
              4D ultrasound, digital and dental X-ray, ECG and pathology.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <Link to="/services/ultrasound-imaging" className="btn btn-pink">
                <span>Ultrasound &amp; Imaging</span>
                <span>↗</span>
              </Link>
              <Link to="/services/pathology" className="btn btn-pink">
                <span>Explore pathology</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section-pad">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 24,
              marginBottom: 32,
            }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: 14 }}>People behind your care</p>
              <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.12 }}>
                Find someone to turn to.
              </h2>
            </div>
            <Link to="/doctors" className="btn btn-outline">
              <span>Meet all doctors</span>
              <span>↗</span>
            </Link>
          </div>

          <div className="grid-3">
            {featuredDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          <p style={{ margin: '24px 0 0', fontSize: 13, color: 'var(--slate-muted)' }}>
            Request a visit. We’ll call to confirm the details.
          </p>
        </div>
      </section>

      {/* Hospital Story */}
      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 64,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
            <p className="eyebrow">Rooted in Bagmara</p>
            <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.12 }}>
              A local beginning. A lasting commitment.
            </h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              Serving Bagmara with modern healthcare since 2018.
            </p>
            <Link to="/about" className="btn btn-outline">
              <span>The Royal Care story</span>
              <span>↗</span>
            </Link>
          </div>

          <div>
            <img
              src="/assets/story-photo.png"
              alt="Serving our community since 2018"
              style={{
                width: '100%',
                height: 360,
                objectFit: 'cover',
                borderRadius: 6,
                display: 'block',
              }}
            />
            <p style={{ margin: '8px 0 14px', fontSize: 10, color: 'var(--slate-muted)' }}>
              Illustrative care imagery
            </p>
            <p style={{ margin: 0, fontSize: 20, fontWeight: 600, color: 'var(--navy)' }}>
              Serving our community since 2018.
            </p>
          </div>
        </div>
      </section>

      {/* Patient Journey */}
      <section className="section-pad">
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: 14 }}>A simpler way to begin</p>
          <h2 style={{ margin: '0 0 36px', fontSize: 48, lineHeight: 1.15 }}>
            You don’t have to figure it out alone.
          </h2>

          <div className="grid-3">
            <div className="card">
              <p className="eyebrow">01 / Find your care</p>
              <h3 style={{ margin: 0, fontSize: 26, lineHeight: 1.15 }}>
                Start with what you need
              </h3>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)', flex: 1 }}>
                Choose a specialty or doctor. Need help? Call us.
              </p>
              <Link to="/doctors" style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>
                Find care ↗
              </Link>
            </div>

            <div className="card">
              <p className="eyebrow">02 / Request a visit</p>
              <h3 style={{ margin: 0, fontSize: 24, lineHeight: 1.15 }}>
                Tell us your preference
              </h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--slate-muted)', flex: 1 }}>
                Choose your care, preferred date and contact details.
              </p>
              <Link to="/appointments" style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>
                Request an appointment ↗
              </Link>
            </div>

            <div className="card">
              <p className="eyebrow">03 / We’ll confirm</p>
              <h3 style={{ margin: 0, fontSize: 26, lineHeight: 1.15 }}>
                Plan your visit together
              </h3>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)', flex: 1 }}>
                Wait for our call to confirm your doctor and date.
              </p>
              <Link to="/patient-guide" style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>
                Read the patient guide ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 24/7 Urgent Care Banner */}
      <section className="dark-band" style={{ padding: '52px 72px' }}>
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 40,
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 72, fontWeight: 700, color: 'var(--pink-soft)', lineHeight: 1 }}>
            24/7
          </span>
          <div style={{ flex: 1, minWidth: 260 }}>
            <h2 style={{ margin: '0 0 10px', fontSize: 32, color: 'var(--bg-page)' }}>
              Here when care can’t wait.
            </h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--ice-text)' }}>
              Hospital, emergency care and pharmacy: open 24/7. For urgent symptoms, seek care
              now—don’t wait for an online request.
            </p>
          </div>
          <Link to="/contact" className="btn btn-pink">
            <span>Contact &amp; directions</span>
            <span>↗</span>
          </Link>
        </div>
      </section>

      {/* Health Journal */}
      <section className="section-pad">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 24,
              marginBottom: 34,
            }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: 14 }}>The health journal</p>
              <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.12 }}>
                Small steps. A healthier everyday.
              </h2>
            </div>
            <Link to="/journal" className="btn btn-outline">
              <span>Visit the journal</span>
              <span>↗</span>
            </Link>
          </div>

          <div className="grid-3">
            {articles.map((article) => (
              <Link
                key={article.slug}
                to={`/journal/${article.slug}`}
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
              >
                <div>
                  <img
                    src={article.image}
                    alt={article.title}
                    style={{
                      width: '100%',
                      height: 245,
                      objectFit: 'cover',
                      borderRadius: 6,
                      display: 'block',
                    }}
                  />
                  <p style={{ margin: '8px 0 0', fontSize: 10, color: 'var(--slate-muted)' }}>
                    Illustrative care imagery
                  </p>
                </div>
                <p className="eyebrow">
                  {article.category} · {article.date}
                </p>
                <h3 style={{ margin: 0, fontSize: 24, lineHeight: 1.2, color: 'var(--navy-deep)' }}>
                  {article.title}
                </h3>
                <span style={{ fontSize: 13, color: 'var(--navy)' }}>Read story ↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Taherpur Map */}
      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 56,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p className="eyebrow">Your neighbourhood hospital</p>
            <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.12 }}>Find us in Taherpur.</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              South of Khandakar Mosque, beside the nursery, Taherpur Municipality, Bagmara,
              Rajshahi, Bangladesh.
            </p>
            <p style={{ margin: 0, fontSize: 15, color: 'var(--navy)' }}>
              Hospital open 24 hours · Appointments +880 1780-800071
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <Link to="/appointments" className="btn btn-primary">
                <span>Plan your visit</span>
                <span>↗</span>
              </Link>
              <Link to="/contact" className="btn btn-outline">
                <span>Get directions</span>
                <span>↗</span>
              </Link>
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              height: 390,
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid var(--border-blue)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <img
              src="/assets/taherpur-map.png"
              alt="Taherpur area map"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <div
              style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <p className="eyebrow" style={{ fontSize: 11 }}>
                  Area map · call to confirm the entrance
                </p>
                <strong style={{ fontSize: 24, color: 'var(--navy)' }}>Taherpur area</strong>
              </div>
              <Link
                to="/contact"
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--border-blue)',
                  borderRadius: 999,
                  padding: '8px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  color: 'var(--slate-muted)',
                }}
              >
                <img src="/assets/icons/search.svg" alt="" style={{ width: 15, height: 15 }} />
                <span>Directions</span>
              </Link>
            </div>

            <div
              style={{
                position: 'relative',
                background: '#ffffff',
                borderRadius: 16,
                padding: 16,
              }}
            >
              <p className="eyebrow" style={{ marginBottom: 6 }}>Hospital address</p>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--navy)' }}>
                Royal Ultrasound &amp; Hospital, south of Khandakar Mosque, beside the nursery,
                Taherpur Municipality, Bagmara, Rajshahi.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
