import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api.js';
import RoyalLogo from '../../components/RoyalLogo.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { ADMIN_BASE_PATH } from '../../utils/adminRedirect.js';

export default function AdminResetPasswordPage() {
  const { L } = useLanguage();
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token.trim()) {
      setError(L('A valid password reset token is required.', 'একটি বৈধ পাসওয়ার্ড রিসেট টোকেন প্রয়োজন।'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(L('Passwords do not match.', 'দুটি পাসওয়ার্ড মেলেনি।'));
      return;
    }

    setSubmitting(true);
    try {
      await api.resetAdminPassword({ token: token.trim(), newPassword });
      setCompleted(true);
    } catch (err) {
      setError(err.message || L('Password reset failed.', 'পাসওয়ার্ড রিসেট করা যায়নি।'));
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
            {L('Single-Use Recovery Link', 'একবার ব্যবহারযোগ্য রিকভারি টোকেন')}
          </p>
          <h1 className="admin-auth-form-title" style={{ fontSize: 26 }}>
            {L('Choose a New Password', 'নতুন পাসওয়ার্ড নির্ধারণ করুন')}
          </h1>
          <p className="admin-auth-form-lead">
            {L(
              'Passwords must contain at least 10 characters with uppercase, lowercase, a number, and a special character. Completing reset revokes all prior active sessions.',
              'পাসওয়ার্ড কমপক্ষে ১০ অক্ষরের হতে হবে (বড় ও ছোট হাতের অক্ষর, সংখ্যা ও বিশেষ চিহ্নসহ)। পাসওয়ার্ড রিসেট হলে আগের সব সেশন বন্ধ হয়ে যাবে।'
            )}
          </p>
        </div>

        {completed ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="admin-success-banner" role="status">
              {L(
                'Your administrative password has been updated and all previous sessions were signed out.',
                'আপনার অ্যাডমিন পাসওয়ার্ড সফলভাবে আপডেট হয়েছে এবং আগের সব সেশন সাইন আউট করা হয়েছে।'
              )}
            </div>
            <Link to={`${ADMIN_BASE_PATH}/login`} className="btn btn-primary" style={{ width: '100%' }}>
              {L('Sign In with New Password', 'নতুন পাসওয়ার্ড দিয়ে সাইন ইন করুন')}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="admin-auth-form">
            <label className="admin-field">
              <span>{L('Reset Token', 'রিসেট টোকেন')}</span>
              <input
                type="text"
                className="input-control tabular-nums"
                required
                placeholder={L('Paste single-use recovery token', 'রিকভারি টোকেনটি এখানে পেস্ট করুন')}
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </label>

            <label className="admin-field">
              <span>{L('New Password', 'নতুন পাসওয়ার্ড')}</span>
              <input
                type="password"
                className="input-control"
                required
                placeholder={L(
                  'Min. 10 chars, upper, lower, number, symbol',
                  'কমপক্ষে ১০ অক্ষর (বড়/ছোট হাতের অক্ষর, সংখ্যা ও চিহ্ন)'
                )}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
            </label>

            <label className="admin-field">
              <span>{L('Confirm New Password', 'নতুন পাসওয়ার্ড নিশ্চিত করুন')}</span>
              <input
                type="password"
                className="input-control"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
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
                  ? L('Updating password...', 'পাসওয়ার্ড আপডেট হচ্ছে...')
                  : L('Reset Password', 'পাসওয়ার্ড রিসেট করুন')}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
