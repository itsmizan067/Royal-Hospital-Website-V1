import { useState } from 'react';
import { api } from '../api.js';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.createInquiry({ name, phone, topic, message });
      setSubmitted(res);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <section className="section-pad" style={{ paddingBottom: 48 }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: 14 }}>Contact &amp; Visit</p>
          <h1 style={{ margin: '0 0 18px', fontSize: 50, lineHeight: 1.15 }}>
            Find us in Taherpur.
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: 'var(--slate-muted)', maxWidth: 680 }}>
            South of Khandakar Mosque, beside the nursery, Taherpur Municipality, Bagmara,
            Rajshahi, Bangladesh.
          </p>
        </div>
      </section>

      <section className="section-pad" style={{ backgroundColor: 'var(--bg-ice)' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 40,
          }}
        >
          <div className="card" style={{ padding: 36, gap: 18 }}>
            <h2 style={{ margin: 0, fontSize: 28 }}>Direct phone &amp; hours</h2>
            <div>
              <p className="eyebrow">Appointments</p>
              <p style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 600 }}>+880 1780-800071</p>
            </div>
            <div>
              <p className="eyebrow">Information desk</p>
              <p style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 600 }}>+880 1314-200607</p>
            </div>
            <div>
              <p className="eyebrow">Email</p>
              <p style={{ margin: '4px 0 0', fontSize: 16 }}>admin@royalcarebd.com</p>
            </div>
            <div>
              <p className="eyebrow">Hours</p>
              <p style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--berry)', fontWeight: 600 }}>
                Open 24 hours (Hospital, Emergency &amp; Pharmacy)
              </p>
            </div>
            <img
              src="/assets/taherpur-map.png"
              alt="Taherpur area map"
              style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 8 }}
            />
          </div>

          <form className="card" style={{ padding: 36, gap: 18 }} onSubmit={handleSubmit}>
            <h2 style={{ margin: 0, fontSize: 28 }}>Send an inquiry</h2>

            {submitted ? (
              <div className="notice-box">
                <strong style={{ color: 'var(--navy)' }}>
                  Inquiry received ({submitted.reference})
                </strong>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--slate-muted)' }}>
                  Thank you, {submitted.name}. Our team will get back to you on {submitted.phone}.
                </p>
              </div>
            ) : (
              <>
                <div className="finder-field">
                  <label htmlFor="inq-name">Your name *</label>
                  <input
                    id="inq-name"
                    type="text"
                    className="input-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="finder-field">
                  <label htmlFor="inq-phone">Mobile number *</label>
                  <input
                    id="inq-phone"
                    type="tel"
                    className="input-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="finder-field">
                  <label htmlFor="inq-topic">Topic</label>
                  <select
                    id="inq-topic"
                    className="select-control"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    <option value="General inquiry">General inquiry</option>
                    <option value="Doctor schedule">Doctor schedule</option>
                    <option value="Diagnostics & Ultrasound">Diagnostics &amp; Ultrasound</option>
                    <option value="Feedback">Feedback</option>
                  </select>
                </div>
                <div className="finder-field">
                  <label htmlFor="inq-msg">Message *</label>
                  <textarea
                    id="inq-msg"
                    rows={4}
                    className="textarea-control"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>
                {error && <p style={{ margin: 0, color: '#b42318', fontSize: 14 }}>{error}</p>}
                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
                  <span>Send inquiry</span>
                  <span>↗</span>
                </button>
              </>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
