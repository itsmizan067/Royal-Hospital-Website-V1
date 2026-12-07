import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import RoyalLogo from '../../components/RoyalLogo.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { ADMIN_BASE_PATH } from '../../utils/adminRedirect.js';

export default function AdminForgotPasswordPage() {
  const { L } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.forgotAdminPassword(email.trim());
      setResult(res);
    } catch (err) {
      setError(err.message || L('Unable to process recovery request.', 'পাসওয়ার্ড রিকভারি অনুরোধ প্রক্রিয়া করা যায়নি।'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-card" style={{ maxWidth: 480 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <RoyalLogo height={38} interactive={false} />
          <Link to={`${ADMIN_BASE_PATH}/login`} className="admin-inline-link">
            {L('← Back to Sign In', '← সাইন ইন পেজে ফিরুন')}
          </Link>
        </div>

        <div>
          <p className="eyebrow" style={{ margin: '0 0 6px' }}>
            {L('Administrative Password Recovery', 'অ্যাডমিন পাসওয়ার্ড রিকভারি')}
          </p>
          <h1 className="admin-auth-form-title" style={{ fontSize: 26 }}>
            {L('Reset Staff Password', 'স্টাফ পাসওয়ার্ড রিসেট করুন')}
          </h1>
          <p className="admin-auth-form-lead">
            {L(
              'Enter your registered hospital staff email address. If an active account exists, a single-use password reset token valid for 30 minutes will be issued.',
              'আপনার নিবন্ধিত স্টাফ ইমেইল দিন। সক্রিয় অ্যাকাউন্ট থাকলে ৩০ মিনিটের জন্য একবার ব্যবহারযোগ্য রিসেট টোকেন পাঠানো হবে।'
            )}
          </p>
        </div>

        {result ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="admin-success-banner" role="status">
              {result.message}
            </div>
            {result.emailNotice && (
              <div className="admin-info-banner">
                <strong>{L('Email delivery notice:', 'ইমেইল বিজ্ঞপ্তি:')}</strong> {result.emailNotice}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to={`${ADMIN_BASE_PATH}/reset-password`} className="btn btn-primary" style={{ flex: 1 }}>
                {L('Enter Reset Token', 'রিসেট টোকেন দিন')}
              </Link>
              <Link to={`${ADMIN_BASE_PATH}/login`} className="btn btn-outline" style={{ flex: 1 }}>
                {L('Return to Sign In', 'সাইন ইন পেজে ফিরুন')}
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="admin-auth-form">
            <label className="admin-field">
              <span>{L('Registered Work Email', 'নিবন্ধিত অফিশিয়াল ইমেইল')}</span>
              <input
                type="email"
                className="input-control"
                required
                placeholder="staff@royalhospital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>

            {error && (
              <p className="admin-error-banner" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
              <span>
                {submitting
                  ? L('Processing request...', 'অনুরোধ প্রক্রিয়া হচ্ছে...')
                  : L('Request Password Reset', 'পাসওয়ার্ড রিসেট অনুরোধ পাঠান')}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
