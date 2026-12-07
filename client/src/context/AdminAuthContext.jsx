import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAdminCsrfToken, setSessionExpiredHandler } from '../api.js';
import { hasAnyClientPermission, hasClientPermission } from '../utils/adminRedirect.js';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [portalStatus, setPortalStatus] = useState({
    hasSuperAdmin: true,
    bootstrapRequired: false,
    allowBootstrap: false,
    emailConfigured: false,
  });
  const [sessionNotice, setSessionNotice] = useState('');

  const hydrateAuth = useCallback(async () => {
    setLoading(true);
    try {
      const status = await api.getAdminAuthStatus();
      setPortalStatus(status);

      try {
        const me = await api.getAdminMe();
        setAdminCsrfToken(me.csrfToken || '');
        setUser(me.user || null);
        setSession(me.session || null);
      } catch {
        setAdminCsrfToken('');
        setUser(null);
        setSession(null);
      }
    } catch {
      setUser(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  useEffect(() => {
    setSessionExpiredHandler((message) => {
      setAdminCsrfToken('');
      setUser(null);
      setSession(null);
      setSessionNotice(message || 'Your session has expired. Please sign in again.');
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const login = useCallback(async (credentials) => {
    setSessionNotice('');
    const result = await api.loginAdmin(credentials);
    if (result.mfaRequired) {
      return result;
    }
    setAdminCsrfToken(result.csrfToken || '');
    setUser(result.user);
    setSession({ expiresAt: result.expiresAt });
    setPortalStatus((prev) => ({
      ...prev,
      hasSuperAdmin: true,
      bootstrapRequired: false,
      allowBootstrap: false,
    }));
    return result;
  }, []);

  const bootstrapSuperAdmin = useCallback(async (payload) => {
    setSessionNotice('');
    const result = await api.bootstrapSuperAdmin(payload);
    setAdminCsrfToken(result.csrfToken || '');
    setUser(result.user);
    setSession({ expiresAt: result.expiresAt });
    setPortalStatus((prev) => ({
      ...prev,
      hasSuperAdmin: true,
      bootstrapRequired: false,
      allowBootstrap: false,
    }));
    return result;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logoutAdmin();
    } catch {
      // Clear local state regardless of network response
    }
    setAdminCsrfToken('');
    setUser(null);
    setSession(null);
    setSessionNotice('');
  }, []);

  const can = useCallback((permissionKey) => hasClientPermission(user, permissionKey), [user]);
  const canAny = useCallback(
    (permissionKeys) => hasAnyClientPermission(user, permissionKeys),
    [user]
  );

  const value = useMemo(
    () => ({
      loading,
      authenticated: Boolean(user && user.status === 'active'),
      user,
      session,
      portalStatus,
      sessionNotice,
      clearSessionNotice: () => setSessionNotice(''),
      login,
      bootstrapSuperAdmin,
      logout,
      refreshSession: hydrateAuth,
      can,
      canAny,
    }),
    [loading, user, session, portalStatus, sessionNotice, login, bootstrapSuperAdmin, logout, hydrateAuth, can, canAny]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider.');
  }
  return ctx;
}
