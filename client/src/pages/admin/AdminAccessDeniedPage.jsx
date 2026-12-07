import { Link, useLocation } from 'react-router-dom';
import RoyalLogo from '../../components/RoyalLogo.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { localizeRoleName } from '../../utils/i18n.js';
import { ADMIN_BASE_PATH } from '../../utils/adminRedirect.js';

export default function AdminAccessDeniedPage() {
  const { user, logout } = useAdminAuth();
  const { lang, L } = useLanguage();
  const location = useLocation();
  const attemptedPath = location.state?.attemptedPath || '';
  const requiredPermissions = location.state?.requiredPermissions || [];

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-card" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <RoyalLogo height={38} interactive={false} />
          <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 700, color: '#b91c1c' }}>
            HTTP 403 · {L('Forbidden', 'অনুমতি নেই')}
          </span>
        </div>

        <div>
          <p className="eyebrow" style={{ margin: '0 0 6px', color: '#b91c1c' }}>
            {L('Access Denied', 'অ্যাক্সেস অনুমোদিত নয়')}
          </p>
          <h1 className="admin-auth-form-title" style={{ fontSize: 26 }}>
            {L(
              'You do not have permission to view this module.',
              'এই মডিউলটি দেখার জন্য আপনার অনুমতি নেই।'
            )}
          </h1>
          <p className="admin-auth-form-lead">
            {lang === 'bn' ? (
              <>
                আপনার অ্যাকাউন্ট{' '}
                <strong>
                  {user ? `${user.fullName} (${localizeRoleName(user.roleName, 'bn')})` : 'একজন লগইনকৃত ব্যবহারকারী'}
                </strong>{' '}
                হিসেবে সাইন ইন করা আছে, যেখানে এই সেকশনের পারমিশন যুক্ত নেই।
              </>
            ) : (
              <>
                Your staff account is signed in as{' '}
                <strong>{user ? `${user.fullName} (${user.roleName})` : 'an authenticated user'}</strong>,
                which does not include authorization for this administrative section.
              </>
            )}
          </p>
        </div>

        {(attemptedPath || requiredPermissions.length > 0) && (
          <div className="admin-info-banner" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {attemptedPath && (
              <div>
                <strong>{L('Requested route:', 'অনুরোধকৃত পেজ:')}</strong> <code>{attemptedPath}</code>
              </div>
            )}
            {requiredPermissions.length > 0 && (
              <div>
                <strong>{L('Required permission:', 'প্রয়োজনীয় পারমিশন:')}</strong>{' '}
                <code>{requiredPermissions.join(' or ')}</code>
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link
            to={user?.defaultRoute || `${ADMIN_BASE_PATH}/dashboard`}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            {L('Go to My Dashboard', 'ড্যাশবোর্ডে ফিরুন')}
          </Link>
          <button
            type="button"
            className="btn btn-outline"
            style={{ flex: 1 }}
            onClick={() => logout()}
          >
            {L('Sign Out', 'সাইন আউট')}
          </button>
        </div>
      </div>
    </div>
  );
}
