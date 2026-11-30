import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';

export default function ManageAppointmentPage() {
  const [searchParams] = useSearchParams();
  const [reference, setReference] = useState(searchParams.get('ref') || '');
  const [appointment, setAppointment] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('Morning');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const lookup = async (refId) => {
    if (!refId.trim()) return;
    setError('');
    setMessage('');
    try {
      const data = await api.getAppointment(refId.trim());
      setAppointment(data);
      setNewDate(data.preferredDate || '');
      setNewTime(data.preferredTime || 'Morning');
    } catch (err) {
      setAppointment(null);
      setError(err.message);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('ref');
    if (initial) lookup(initial);
  }, [searchParams]);

  const handleAction = async (action) => {
    setError('');
    setMessage('');
    try {
      const updated = await api.updateAppointment(appointment.reference, {
        action,
        preferredDate: newDate,
        preferredTime: newTime,
        reason,
      });
      setAppointment(updated);
      setMessage(
        action === 'cancel'
          ? 'Cancellation request received. Our team will update your booking.'
          : 'Change request received. Our team will call to confirm your new time.'
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div>
          <p className="eyebrow" style={{ marginBottom: 12 }}>Manage appointment request</p>
          <h1 style={{ margin: '0 0 12px', fontSize: 44, lineHeight: 1.15 }}>
            Review, change, or cancel a request.
          </h1>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--slate-muted)' }}>
            Enter your appointment reference number (e.g. RYL-2026-1234) or call +880 1780-800071.
          </p>
        </div>

        <form
          className="card"
          style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}
          onSubmit={(e) => {
            e.preventDefault();
            lookup(reference);
          }}
        >
          <div className="finder-field">
            <label htmlFor="ref-input">Reference number</label>
            <input
              id="ref-input"
              type="text"
              className="input-control"
              placeholder="RYL-2026-XXXX"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ minHeight: 49 }}>
            <span>Find request</span>
            <span>↗</span>
          </button>
        </form>

        {error && <p style={{ margin: 0, color: '#b42318' }}>{error}</p>}
        {message && (
          <div className="notice-box">
            <strong style={{ color: 'var(--navy)' }}>{message}</strong>
          </div>
        )}

        {appointment && (
          <div className="card" style={{ padding: 36, gap: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <p className="eyebrow">Reference · {appointment.reference}</p>
                <h2 style={{ margin: '6px 0 0', fontSize: 26 }}>
                  {appointment.doctorName || appointment.specialty}
                </h2>
              </div>
              <span className="chip active" style={{ height: 'fit-content' }}>
                {appointment.status}
              </span>
            </div>

            <div className="notice-box">
              <div><strong>Patient:</strong> {appointment.patientName} ({appointment.patientPhone})</div>
              <div><strong>Preferred date:</strong> {appointment.preferredDate} · {appointment.preferredTime}</div>
            </div>

            <div className="grid-2" style={{ gap: 20 }}>
              <div className="finder-field">
                <label htmlFor="new-date">New preferred date</label>
                <input
                  id="new-date"
                  type="date"
                  className="input-control"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
              </div>
              <div className="finder-field">
                <label htmlFor="new-time">New preferred time</label>
                <select
                  id="new-time"
                  className="select-control"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="No preference">No preference</option>
                </select>
              </div>
            </div>

            <div className="finder-field">
              <label htmlFor="reason">Reason for change or cancellation (optional)</label>
              <input
                id="reason"
                type="text"
                className="input-control"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <button type="button" className="btn btn-primary" onClick={() => handleAction('change')}>
                <span>Request date/time change</span>
              </button>
              <button type="button" className="btn btn-outline" onClick={() => handleAction('cancel')}>
                <span>Request cancellation</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
