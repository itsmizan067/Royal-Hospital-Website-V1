import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { ADMIN_BASE_PATH, sanitizeAdminRedirect } from '../../utils/adminRedirect.js';

export default function AdminProtectedRoute({ requiredPermissions = [], children }) {
  const { loading, authenticated, user, canAny } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="admin-auth-shell">
        <div className="admin-auth-card" style={{ textAlign: 'center', maxWidth: 420 }}>
          <p className="eyebrow" style={{ margin: 0 }}>
            Royal Hospital Administration
          </p>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--slate-muted)' }}>
            Verifying staff session and permissions...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated || !user) {
    const attempted = `${location.pathname}${location.search}`;
    const safeNext = sanitizeAdminRedirect(attempted);
    const query =
      safeNext && safeNext !== `${ADMIN_BASE_PATH}/dashboard`
        ? `?next=${encodeURIComponent(safeNext)}`
        : '';
    return <Navigate to={`${ADMIN_BASE_PATH}/login${query}`} replace />;
  }

  if (requiredPermissions.length > 0 && !canAny(requiredPermissions)) {
    return (
      <Navigate
        to={`${ADMIN_BASE_PATH}/access-denied`}
        state={{
          attemptedPath: location.pathname,
          requiredPermissions,
        }}
        replace
      />
    );
  }

  return children;
}
