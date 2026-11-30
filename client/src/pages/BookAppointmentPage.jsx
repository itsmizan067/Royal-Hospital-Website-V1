import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';

const STEPS = [
  '1. Choose care',
  '2. Patient details',
  '3. Review request',
  '4. Received',
];

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);

  const [careMode, setCareMode] = useState('doctor');
  const [doctorSlug, setDoctorSlug] = useState(searchParams.get('doctor') || 'dr-harun-ur-rashid');
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || 'ENT');
  const [visitPreference, setVisitPreference] = useState('In-person hospital visit');
  const [preferredDate, setPreferredDate] = useState('2026-12-05');
  const [preferredTime, setPreferredTime] = useState('Morning');

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    api.getDoctors().then((d) => setDoctors(d.doctors)).catch(() => {});
    api.getServices().then((s) => setSpecialties(s.specialties)).catch(() => {});
  }, []);

  const selectedDoctor = doctors.find((d) => d.slug === doctorSlug);

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const created = await api.createAppointment({
        careMode,
        doctorSlug: careMode === 'doctor' ? doctorSlug : null,
        doctorName: careMode === 'doctor' ? selectedDoctor?.name : null,
        specialty: careMode === 'specialty' ? specialty : selectedDoctor?.specialty,
        visitPreference,
        preferredDate,
        preferredTime,
        patientName,
        patientPhone,
        patientAge,
        notes,
      });
      setReceipt(created);
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="section-pad" style={{ paddingBottom: 40 }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 24,
              marginBottom: 28,
            }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: 14 }}>
                Appointment request · Step {step} of 4
              </p>
              <h1 style={{ margin: 0, fontSize: 50, lineHeight: 1.15 }}>
                Let’s find your next step.
              </h1>
            </div>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)', maxWidth: 420 }}>
              Choose your care and preferred date. We’ll call to confirm.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 20,
            }}
          >
            {STEPS.map((label, idx) => {
              const active = idx + 1 <= step;
              return (
                <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div
                    style={{
                      height: 3,
                      background: active ? 'var(--navy)' : 'var(--border-blue)',
                    }}
                  />
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: active ? 600 : 400,
                      color: active ? 'var(--navy)' : 'var(--slate-muted)',
                    }}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad" style={{ paddingTop: 24 }}>
        <div className="container" style={{ maxWidth: 860 }}>
          {step === 1 && (
            <div className="card" style={{ padding: 40, gap: 24 }}>
              <p className="eyebrow">01 / Your care preference</p>
              <h2 style={{ margin: 0, fontSize: 32 }}>Who would you like to see?</h2>

              <div className="filter-chips">
                <button
                  type="button"
                  className={`chip ${careMode === 'doctor' ? 'active' : ''}`}
                  onClick={() => setCareMode('doctor')}
                >
                  {careMode === 'doctor' ? '✓  Choose a doctor' : 'Choose a doctor'}
                </button>
                <button
                  type="button"
                  className={`chip ${careMode === 'specialty' ? 'active' : ''}`}
                  onClick={() => setCareMode('specialty')}
                >
                  {careMode === 'specialty' ? '✓  Choose a specialty' : 'Choose a specialty'}
                </button>
              </div>

              {careMode === 'doctor' ? (
                <div className="finder-field">
                  <label htmlFor="doctor-select">Find a doctor</label>
                  <select
                    id="doctor-select"
                    className="select-control"
                    value={doctorSlug}
                    onChange={(e) => setDoctorSlug(e.target.value)}
                  >
                    {doctors.map((doc) => (
                      <option key={doc.slug} value={doc.slug}>
                        {doc.name}
                      </option>
                    ))}
                  </select>
                  {selectedDoctor && (
                    <span style={{ fontSize: 12, color: 'var(--slate-muted)' }}>
                      Selected · {selectedDoctor.specialty}
                    </span>
                  )}
                </div>
              ) : (
                <div className="finder-field">
                  <label htmlFor="specialty-select">Select specialty</label>
                  <select
                    id="specialty-select"
                    className="select-control"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                  >
                    {specialties.map((s) => (
                      <option key={s.slug} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="notice-box">
                <strong style={{ fontSize: 14, color: 'var(--navy)' }}>
                  Not sure who to choose?
                </strong>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--slate-muted)' }}>
                  Choose a specialty, or call 01780-800071 for help.
                </p>
              </div>

              <div className="grid-2" style={{ gap: 20 }}>
                <div className="finder-field">
                  <label htmlFor="visit-pref">Visit preference</label>
                  <select
                    id="visit-pref"
                    className="select-control"
                    value={visitPreference}
                    onChange={(e) => setVisitPreference(e.target.value)}
                  >
                    <option value="In-person hospital visit">In-person hospital visit</option>
                    <option value="Follow-up consultation">Follow-up consultation</option>
                  </select>
                </div>
                <div className="finder-field">
                  <label htmlFor="pref-date">Preferred date</label>
                  <input
                    id="pref-date"
                    type="date"
                    className="input-control"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                  <span style={{ fontSize: 12, color: 'var(--slate-muted)' }}>
                    Preferred date, not a confirmed slot.
                  </span>
                </div>
              </div>

              <div className="finder-field">
                <label>Preferred part of day</label>
                <div className="filter-chips">
                  {['Morning', 'Afternoon', 'No preference'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`chip ${preferredTime === t ? 'active' : ''}`}
                      onClick={() => setPreferredTime(t)}
                    >
                      {preferredTime === t ? `✓  ${t}` : t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
                  <span>Continue to patient details</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="card" style={{ padding: 40, gap: 22 }}>
              <p className="eyebrow">02 / Patient details</p>
              <h2 style={{ margin: 0, fontSize: 32 }}>Who is this visit for?</h2>

              <div className="finder-field">
                <label htmlFor="patient-name">Patient full name *</label>
                <input
                  id="patient-name"
                  type="text"
                  className="input-control"
                  placeholder="Enter patient name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />
              </div>

              <div className="grid-2" style={{ gap: 20 }}>
                <div className="finder-field">
                  <label htmlFor="patient-phone">Mobile number *</label>
                  <input
                    id="patient-phone"
                    type="tel"
                    className="input-control"
                    placeholder="e.g. 017XXXXXXXX"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                  />
                </div>
                <div className="finder-field">
                  <label htmlFor="patient-age">Age (optional)</label>
                  <input
                    id="patient-age"
                    type="text"
                    className="input-control"
                    placeholder="e.g. 34"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                  />
                </div>
              </div>

              <div className="finder-field">
                <label htmlFor="patient-notes">Reason for visit or notes (optional)</label>
                <textarea
                  id="patient-notes"
                  rows={3}
                  className="textarea-control"
                  placeholder="Briefly share symptoms or questions"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {error && <p style={{ margin: 0, color: '#b42318', fontSize: 14 }}>{error}</p>}

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!patientName.trim() || !patientPhone.trim()) {
                      setError('Please enter both patient name and mobile number.');
                      return;
                    }
                    setError('');
                    setStep(3);
                  }}
                >
                  <span>Review request</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="card" style={{ padding: 40, gap: 22 }}>
              <p className="eyebrow">03 / Review your request</p>
              <h2 style={{ margin: 0, fontSize: 32 }}>Check your visit details</h2>

              <div className="notice-box" style={{ gap: 12 }}>
                <div>
                  <strong>Care:</strong>{' '}
                  {careMode === 'doctor' ? selectedDoctor?.name : specialty}
                </div>
                <div>
                  <strong>Visit preference:</strong> {visitPreference}
                </div>
                <div>
                  <strong>Preferred date &amp; time:</strong> {preferredDate} · {preferredTime}
                </div>
                <div>
                  <strong>Patient:</strong> {patientName} ({patientPhone})
                  {patientAge ? `, Age ${patientAge}` : ''}
                </div>
                {notes && (
                  <div>
                    <strong>Notes:</strong> {notes}
                  </div>
                )}
              </div>

              {error && <p style={{ margin: 0, color: '#b42318', fontSize: 14 }}>{error}</p>}

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>
                  ← Edit details
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={submitting}
                  onClick={handleSubmit}
                >
                  <span>{submitting ? 'Submitting...' : 'Submit appointment request'}</span>
                  <span>↗</span>
                </button>
              </div>
            </div>
          )}

          {step === 4 && receipt && (
            <div className="card" style={{ padding: 40, gap: 22 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'var(--bg-ice)',
                  color: 'var(--navy)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                ✓
              </div>
              <p className="eyebrow">Request received</p>
              <h2 style={{ margin: 0, fontSize: 34 }}>We’ve received your request.</h2>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--slate-muted)' }}>
                Reference number: <strong style={{ color: 'var(--navy)' }}>{receipt.reference}</strong>.
                Our coordination team will call <strong>{receipt.patientPhone}</strong> to confirm
                your doctor and appointment time.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <Link
                  to={`/appointments/manage?ref=${encodeURIComponent(receipt.reference)}`}
                  className="btn btn-outline"
                >
                  <span>Manage this request</span>
                  <span>↗</span>
                </Link>
                <Link to="/" className="btn btn-primary">
                  <span>Return home</span>
                  <span>↗</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
