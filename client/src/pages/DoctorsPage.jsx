import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import DoctorCard from '../components/DoctorCard.jsx';

const FILTER_CHIPS = [
  'All doctors',
  'Women’s health',
  'Child health',
  'Medicine',
  'ENT',
  'Surgery',
  'Skin & VD',
  'Orthopaedics',
  'Neuromedicine',
  'Heart care',
  'Diabetes',
];

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSpecialty = searchParams.get('specialty') || 'All doctors';
  const [selectedChip, setSelectedChip] = useState(initialSpecialty);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('directory');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getDoctors({
        search,
        specialty: selectedChip === 'All doctors' ? '' : selectedChip,
      })
      .then((data) => {
        const list = [...data.doctors];
        if (sortBy === 'name') {
          list.sort((a, b) => a.name.localeCompare(b.name));
        }
        setDoctors(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, selectedChip, sortBy]);

  const handleChipClick = (chip) => {
    setSelectedChip(chip);
    if (chip === 'All doctors') {
      searchParams.delete('specialty');
    } else {
      searchParams.set('specialty', chip);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div>
      {/* Page introduction */}
      <section className="section-pad" style={{ paddingBottom: 48 }}>
        <div className="container">
          <h1 style={{ margin: '0 0 18px', fontSize: 54, lineHeight: 1.15 }}>
            The right person.
            <br />
            A reassuring start.
          </h1>
          <p style={{ margin: 0, fontSize: 17, color: 'var(--slate-muted)' }}>
            Find a specialist and request a consultation.
          </p>
        </div>
      </section>

      {/* Search & filters */}
      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)', paddingTop: 56, paddingBottom: 56 }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 28,
              alignItems: 'flex-end',
            }}
          >
            <div style={{ flex: '2 1 420px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label htmlFor="doctor-search" style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>
                Search by doctor name or specialty
              </label>
              <input
                id="doctor-search"
                type="text"
                className="input-control"
                placeholder="Search doctors, e.g. Harun or ENT"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <p style={{ flex: '1 1 240px', margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              Need help choosing? Call our team on 01780-800071.
            </p>
          </div>

          <div className="filter-chips">
            {FILTER_CHIPS.map((chip) => {
              const active = selectedChip === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  className={`chip ${active ? 'active' : ''}`}
                  onClick={() => handleChipClick(chip)}
                >
                  {active ? `✓  ${chip}` : chip}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <span style={{ fontSize: 14, color: 'var(--navy)' }}>
              {loading
                ? 'Loading doctors...'
                : `Showing ${doctors.length} published doctor${doctors.length === 1 ? '' : 's'}`}
            </span>
            <select
              className="select-control"
              style={{ width: 'auto', minHeight: 38, padding: '6px 12px', fontSize: 13 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="directory">Sort: Directory order</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Doctor grid */}
      <section className="section-pad">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {doctors.length === 0 && !loading ? (
            <div className="card">
              <p style={{ margin: 0, fontSize: 16, color: 'var(--slate-muted)' }}>
                No doctors matched your filter. Try clearing your search or selecting All doctors.
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}

          <div className="notice-box">
            <strong style={{ fontSize: 14, color: 'var(--navy)' }}>Plan before you travel</strong>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
              Requests are not confirmed appointments. The hospital will confirm your doctor, date
              and availability.
            </p>
          </div>
        </div>
      </section>

      {/* Pink CTA band */}
      <section className="section-pad" style={{ backgroundColor: 'var(--pink-soft)', paddingTop: 52, paddingBottom: 52 }}>
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 32,
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 10px', fontSize: 36 }}>Not sure which doctor to see?</h2>
            <p style={{ margin: 0, fontSize: 16, color: 'var(--slate-muted)' }}>
              Call us for help choosing a doctor.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
            <Link to="/appointments" className="btn btn-primary">
              <span>Request an appointment</span>
              <span>↗</span>
            </Link>
            <span style={{ fontSize: 14, color: 'var(--navy)' }}>Or call +880 1780-800071</span>
          </div>
        </div>
      </section>
    </div>
  );
}
