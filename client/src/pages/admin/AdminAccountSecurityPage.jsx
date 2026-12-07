import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function AdminAccountSecurityPage({ showSystemSettings = false }) {
  const { user, refreshSession } = useAdminAuth();
  const { L } = useLanguage();
  const [sessions, setSessions] = useState([]);
  const [systemSettings, setSystemSettings] = useState(null);
  const [notice, setNotice] = useState(null);

  // Change password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  // MFA enrollment state
  const [mfaSetup, setMfaSetup] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaDisablePassword, setMfaDisablePassword] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [sessRes, settingsRes] = await Promise.all([
        api.getAdminSessions(),
        showSystemSettings ? api.getAdminSettings() : Promise.resolve(null),
      ]);
      setSessions(sessRes.sessions || []);
      if (settingsRes) setSystemSettings(settingsRes);
    } catch (err) {
      setNotice({ message: err.message || L('Failed to load security data.', 'নিরাপত্তা তথ্য লোড করা যায়নি।'), tone: 'error' });
    }
  }, [showSystemSettings, L]);

  useEffect(() => {
    load();
  }, [load]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (newPassword !== confirmPassword) {
      setNotice({ message: L('New passwords do not match.', 'নতুন পাসওয়ার্ড দুটি মেলেনি।'), tone: 'error' });
      return;
    }
    setChangingPw(true);
    try {
      const res = await api.changeAdminPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice({
        message: L(
          `Password updated successfully (${res.revokedOtherSessions || 0} other session(s) signed out).`,
          `পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে (অন্য ${res.revokedOtherSessions || 0} টি সেশন সাইন আউট করা হয়েছে)।`
        ),
        tone: 'success',
      });
      await load();
    } catch (err) {
      setNotice({ message: err.message || L('Password change failed.', 'পাসওয়ার্ড পরিবর্তন করা যায়নি।'), tone: 'error' });
    } finally {
      setChangingPw(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    try {
      const res = await api.revokeAdminSession(sessionId);
      if (res.revokedCurrent) {
        await refreshSession();
        return;
      }
      setNotice({ message: L('Session revoked.', 'সেশন বাতিল করা হয়েছে।'), tone: 'success' });
      await load();
    } catch (err) {
      setNotice({ message: err.message || L('Failed to revoke session.', 'সেশন বাতিল করা যায়নি।'), tone: 'error' });
    }
  };

  const handleStartMfa = async () => {
    setMfaBusy(true);
    setNotice(null);
    try {
      const enrollment = await api.setupAdminMfa();
      setMfaSetup(enrollment);
    } catch (err) {
      setNotice({ message: err.message || L('Failed to generate MFA secret.', 'MFA সিক্রেট তৈরি করা যায়নি।'), tone: 'error' });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleEnableMfa = async (e) => {
    e.preventDefault();
    setMfaBusy(true);
    setNotice(null);
    try {
      await api.enableAdminMfa(mfaCode.trim());
      setMfaSetup(null);
      setMfaCode('');
      setNotice({
        message: L('Multi-factor authentication (TOTP) is now enabled.', 'টু-স্টেপ ভেরিফিকেশন (TOTP MFA) চালু করা হয়েছে।'),
        tone: 'success',
      });
      await refreshSession();
    } catch (err) {
      setNotice({ message: err.message || L('Invalid MFA code.', 'অবৈধ ভেরিফিকেশন কোড।'), tone: 'error' });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleDisableMfa = async (e) => {
    e.preventDefault();
    setMfaBusy(true);
    setNotice(null);
    try {
      await api.disableAdminMfa(mfaDisablePassword);
      setMfaDisablePassword('');
      setNotice({
        message: L('Multi-factor authentication has been disabled.', 'টু-স্টেপ ভেরিফিকেশন বন্ধ করা হয়েছে।'),
        tone: 'success',
      });
      await refreshSession();
    } catch (err) {
      setNotice({ message: err.message || L('Failed to disable MFA.', 'MFA বন্ধ করা যায়নি।'), tone: 'error' });
    } finally {
      setMfaBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {notice && (
        <div className={`admin-toast ${notice.tone === 'error' ? 'error' : 'success'}`} style={{ margin: 0 }} role="status">
          {notice.message}
        </div>
      )}

      {showSystemSettings && systemSettings && (
        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Hospital Admin Security & Mail Configuration', 'অ্যাডমিন নিরাপত্তা ও ইমেইল কনফিগারেশন')}</h3>
              <p>{L('Active backend controls enforced across the administrative portal', 'অ্যাডমিন পোর্টালে সক্রিয় সার্ভার-ভিত্তিক নিরাপত্তা ব্যবস্থা')}</p>
            </div>
          </div>

          <div className="admin-form-grid-2">
            <div className="admin-section-block" style={{ padding: 16 }}>
              <h4>{L('Authentication Controls', 'অথেনটিকেশন নিয়ন্ত্রণ')}</h4>
              <div className="admin-kv-list">
                <div>
                  <span>{L('Password Hashing', 'পাসওয়ার্ড হ্যাশিং')}</span>
                  <strong>{systemSettings.security.passwordHashing}</strong>
                </div>
                <div>
                  <span>{L('Session Transport', 'সেশন নিরাপত্তা')}</span>
                  <strong>{systemSettings.security.sessionTransport}</strong>
                </div>
                <div>
                  <span>{L('Session Lifetimes', 'সেশনের মেয়াদ')}</span>
                  <strong className="tabular-nums">
                    {systemSettings.security.standardSessionHours}h · {systemSettings.security.rememberMeDays}d
                  </strong>
                </div>
                <div>
                  <span>{L('Brute-Force Lockout', 'লগইন লকআউট নীতি')}</span>
                  <strong>{systemSettings.security.progressiveLockoutPolicy}</strong>
                </div>
                <div>
                  <span>{L('Active Staff Sessions', 'সক্রিয় স্টাফ সেশন')}</span>
                  <strong className="tabular-nums">{systemSettings.security.activeSessionCount}</strong>
                </div>
              </div>
            </div>

            <div className="admin-section-block" style={{ padding: 16 }}>
              <h4>{L('Password Recovery Email Service', 'পাসওয়ার্ড রিকভারি ইমেইল সার্ভিস')}</h4>
              <div className="admin-kv-list">
                <div>
                  <span>{L('Delivery Status', 'ইমেইল স্ট্যাটাস')}</span>
                  <strong>
                    {systemSettings.email.configured
                      ? L('Configured (SMTP)', 'চালু আছে (SMTP)')
                      : L('Not Configured', 'কনফিগার করা হয়নি')}
                  </strong>
                </div>
                <div>
                  <span>{L('Required Variables', 'প্রয়োজনীয় ভেরিয়েবল')}</span>
                  <code style={{ fontSize: 12 }}>
                    {systemSettings.email.requiredEnvVars.join(', ')}
                  </code>
                </div>
              </div>
              {!systemSettings.email.configured && (
                <p className="admin-hint" style={{ margin: 0 }}>
                  {L(
                    'Outbound password-reset emails will not be dispatched until SMTP environment variables are configured on the server. Super Admins can generate single-use recovery links from Staff Accounts.',
                    'সার্ভারে SMTP সেট না করা পর্যন্ত স্বয়ংক্রিয় রিসেট ইমেইল যাবে না। সুপার অ্যাডমিন স্টাফ অ্যাকাউন্ট পেজ থেকে একবার ব্যবহারযোগ্য রিসেট লিংক তৈরি করতে পারবেন।'
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="admin-split-grid">
        {/* Change Password */}
        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Change My Password', 'আমার পাসওয়ার্ড পরিবর্তন করুন')}</h3>
              <p>{L('Updating your password signs out all other active devices', 'পাসওয়ার্ড পরিবর্তন করলে অন্য সব ডিভাইস থেকে সাইন আউট হয়ে যাবে')}</p>
            </div>
          </div>
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label className="admin-field">
              <span>{L('Current Password', 'বর্তমান পাসওয়ার্ড')}</span>
              <input
                type="password"
                className="input-control"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
              />
            </label>
            <label className="admin-field">
              <span>
                {L(
                  'New Password (min. 10 chars, upper, lower, number, symbol)',
                  'নতুন পাসওয়ার্ড (কমপক্ষে ১০ অক্ষর, বড়/ছোট অক্ষর, সংখ্যা ও চিহ্ন)'
                )}
              </span>
              <input
                type="password"
                className="input-control"
                required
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
            <button type="submit" className="btn btn-primary" disabled={changingPw}>
              {changingPw ? L('Updating...', 'আপডেট হচ্ছে...') : L('Update Password', 'পাসওয়ার্ড আপডেট করুন')}
            </button>
          </form>
        </div>

        {/* TOTP Multi-Factor Authentication */}
        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Multi-Factor Authentication (TOTP)', 'টু-স্টেপ ভেরিফিকেশন (TOTP MFA)')}</h3>
              <p>{L('Recommended for Super Admin and privileged hospital staff accounts', 'সুপার অ্যাডমিন ও গুরুত্বপূর্ণ স্টাফ অ্যাকাউন্টের বাড়তি নিরাপত্তার জন্য')}</p>
            </div>
            <span className={`admin-status-text ${user?.mfaEnabled ? 'status-active' : 'status-on-leave'}`}>
              {user?.mfaEnabled ? L('Enabled', 'চালু আছে') : L('Not Enabled', 'চালু নেই')}
            </span>
          </div>

          {user?.mfaEnabled ? (
            <form onSubmit={handleDisableMfa} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--slate-muted)' }}>
                {L(
                  'Your account requires a 6-digit authenticator code on every sign-in.',
                  'প্রতিবার সাইন ইন করার সময় আপনার অথেনটিকেটর অ্যাপের ৬ সংখ্যার কোড প্রয়োজন হবে।'
                )}
              </p>
              <label className="admin-field">
                <span>{L('Confirm Current Password to Disable MFA', 'MFA বন্ধ করতে বর্তমান পাসওয়ার্ড দিন')}</span>
                <input
                  type="password"
                  className="input-control"
                  required
                  value={mfaDisablePassword}
                  onChange={(e) => setMfaDisablePassword(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn-outline" disabled={mfaBusy}>
                {L('Disable MFA', 'MFA বন্ধ করুন')}
              </button>
            </form>
          ) : mfaSetup ? (
            <form onSubmit={handleEnableMfa} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="admin-info-banner">
                <strong>{L('Step 1:', 'ধাপ ১:')}</strong>{' '}
                {L(
                  'Add this secret key to Google Authenticator, 1Password, or Authy:',
                  'নিচের সিক্রেট কী-টি Google Authenticator বা Authy অ্যাপে যোগ করুন:'
                )}
                <div className="tabular-nums" style={{ marginTop: 6, fontWeight: 700, letterSpacing: '0.06em' }}>
                  {mfaSetup.secret}
                </div>
              </div>
              <label className="admin-field">
                <span>{L('Step 2: Enter 6-Digit Code from Authenticator App', 'ধাপ ২: অ্যাপ থেকে ৬ সংখ্যার কোড দিন')}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="input-control tabular-nums"
                  required
                  placeholder="000000"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </label>
              <button type="submit" className="btn btn-primary" disabled={mfaBusy}>
                {L('Verify & Enable MFA', 'যাচাই করে MFA চালু করুন')}
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--slate-muted)' }}>
                {L(
                  'Protect your hospital administration account with time-based one-time passcodes (RFC 6238 TOTP).',
                  'আপনার অ্যাডমিন অ্যাকাউন্টের বাড়তি সুরক্ষার জন্য অথেনটিকেটর অ্যাপ (TOTP) যুক্ত করুন।'
                )}
              </p>
              <button type="button" className="btn btn-primary" onClick={handleStartMfa} disabled={mfaBusy}>
                {L('Set Up Authenticator App', 'অথেনটিকেটর অ্যাপ সেটআপ করুন')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Active Sessions */}
      <div className="admin-panel-card">
        <div className="admin-panel-head">
          <div>
            <h3>{L('My Active Sessions', 'আমার সক্রিয় সেশনসমূহ')} ({sessions.length})</h3>
            <p>{L('Revoke any unrecognized browser session immediately', 'অপরিচিত কোনো ব্রাউজার সেশন দেখলে সাথে সাথে বাতিল করুন')}</p>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{L('Session', 'সেশন')}</th>
                <th>{L('IP Address', 'আইপি ঠিকানা')}</th>
                <th>{L('Last Active', 'সর্বশেষ সক্রিয়')}</th>
                <th>{L('Expires', 'মেয়াদ')}</th>
                <th>{L('Action', 'অ্যাকশন')}</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.isCurrent ? L('Current Session', 'বর্তমান সেশন') : L('Browser Session', 'ব্রাউজার সেশন')}</strong>
                    <div className="admin-table-sub">
                      {s.rememberMe ? L('Remember Me (14d)', 'রিমেম্বার মি (১৪ দিন)') : L('Standard (8h)', 'স্ট্যান্ডার্ড (৮ ঘণ্টা)')}
                    </div>
                  </td>
                  <td className="tabular-nums">{s.ipAddress || '—'}</td>
                  <td className="tabular-nums">{new Date(s.lastActivityAt).toLocaleString()}</td>
                  <td className="tabular-nums">{new Date(s.expiresAt).toLocaleString()}</td>
                  <td>
                    <button
                      type="button"
                      className="admin-text-btn danger"
                      onClick={() => handleRevokeSession(s.id)}
                    >
                      {s.isCurrent ? L('Sign Out Here', 'সাইন আউট') : L('Revoke', 'বাতিল করুন')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
