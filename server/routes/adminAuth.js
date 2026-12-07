import { Router } from 'express';
import { getDb } from '../db/database.js';
import {
  requireAdminAuth,
  requireCsrfProtection,
  verifyAdminOrigin,
} from '../middleware/adminSecurity.js';
import {
  ADMIN_SESSION_COOKIE,
  AuthError,
  authenticateStaffCredentials,
  changeStaffPassword,
  clearAdminSessionCookie,
  completePasswordReset,
  createAdminSession,
  disableStaffMfa,
  enableStaffMfa,
  generateMfaEnrollment,
  getAdminPortalAuthStatus,
  initiatePasswordReset,
  isFirstRunBootstrapAllowed,
  listSessionsForUser,
  loadStaffUserWithPermissions,
  revokeSessionById,
  revokeSessionByRawToken,
  setAdminSessionCookie,
} from '../services/adminAuthService.js';
import { logAdminActivity } from '../services/auditLogService.js';
import { provisionInitialSuperAdmin } from '../scripts/provisionSuperAdmin.js';
import { createSlidingWindowRateLimiter, getClientIp } from '../utils/rateLimiter.js';
import { generateSecureToken, hashToken, parseCookies } from '../utils/securityCrypto.js';

function rotateSessionCsrfToken(db, sessionId) {
  const token = generateSecureToken(24);
  db.prepare('UPDATE admin_sessions SET csrf_token_hash = ? WHERE id = ?').run(
    hashToken(token),
    sessionId
  );
  return token;
}

export function createAdminAuthRouter({
  loginRateLimiter = createSlidingWindowRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 25 }),
  recoveryRateLimiter = createSlidingWindowRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 8 }),
} = {}) {
  const router = Router();

  router.use(verifyAdminOrigin);

  // Public auth status check (never exposes staff details or emails)
  router.get('/auth/status', (_req, res) => {
    try {
      res.json(getAdminPortalAuthStatus(getDb()));
    } catch {
      res.status(500).json({ error: 'Unable to check portal status.' });
    }
  });

  // One-time initial Super Admin bootstrap (permanently locked once provisioned; disabled in production by default)
  router.post('/auth/bootstrap', (req, res) => {
    try {
      const db = getDb();
      const status = getAdminPortalAuthStatus(db);
      if (status.hasSuperAdmin || !status.bootstrapRequired) {
        return res.status(403).json({
          error: 'Initial Super Admin has already been provisioned.',
          code: 'BOOTSTRAP_LOCKED',
        });
      }
      if (!isFirstRunBootstrapAllowed()) {
        return res.status(403).json({
          error:
            'Web bootstrap is disabled in production. Provision the initial Super Admin using the CLI command: npm run admin:provision',
          code: 'BOOTSTRAP_DISABLED_IN_PRODUCTION',
        });
      }

      const { fullName, email, username, password } = req.body || {};
      const created = provisionInitialSuperAdmin({
        db,
        fullName,
        email,
        username,
        password,
        source: 'first_run_bootstrap',
        req,
      });

      const session = createAdminSession({ db, userId: created.id, rememberMe: false, req });
      setAdminSessionCookie(res, req, session.rawSessionToken, session.maxAgeSeconds);
      const user = loadStaffUserWithPermissions(db, created.id);

      return res.status(201).json({
        user,
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
      });
    } catch (err) {
      return res.status(400).json({ error: err.message || 'Initial Super Admin setup failed.' });
    }
  });

  // Admin Login (Email or Username + Password + optional Remember Me + optional MFA)
  router.post('/auth/login', (req, res) => {
    try {
      const ip = getClientIp(req);
      const limitCheck = loginRateLimiter.consume(`login:${ip}`);
      if (!limitCheck.allowed) {
        res.setHeader('Retry-After', String(limitCheck.retryAfterSeconds));
        logAdminActivity({
          actorUserId: null,
          actorEmail: String(req.body?.identifier || req.body?.email || '').slice(0, 120) || null,
          action: 'auth.rate_limited',
          module: 'auth',
          targetType: 'ip',
          targetId: ip,
          metadata: { retryAfterSeconds: limitCheck.retryAfterSeconds },
          req,
        });
        return res.status(429).json({
          error: 'Too many login attempts from this network. Please wait before trying again.',
          code: 'RATE_LIMITED',
          retryAfterSeconds: limitCheck.retryAfterSeconds,
        });
      }

      const db = getDb();
      const status = getAdminPortalAuthStatus(db);
      if (status.bootstrapRequired) {
        return res.status(409).json({
          error: 'No Super Admin account has been provisioned yet.',
          code: 'BOOTSTRAP_REQUIRED',
          allowBootstrap: status.allowBootstrap,
        });
      }

      const body = req.body || {};
      const identifier = body.identifier ?? body.email ?? body.username ?? '';
      const password = body.password ?? '';
      const rememberMe = Boolean(body.rememberMe);
      const mfaCode = body.mfaCode ?? '';

      const result = authenticateStaffCredentials({
        db,
        identifier,
        password,
        mfaCode,
        rememberMe,
        req,
      });

      if (result.mfaRequired) {
        return res.status(200).json({
          mfaRequired: true,
          message: 'Enter the 6-digit code from your authenticator app to complete sign-in.',
        });
      }

      setAdminSessionCookie(res, req, result.session.rawSessionToken, result.session.maxAgeSeconds);
      return res.json({
        user: result.user,
        csrfToken: result.session.csrfToken,
        expiresAt: result.session.expiresAt,
      });
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.extra?.retryAfterSeconds) {
          res.setHeader('Retry-After', String(err.extra.retryAfterSeconds));
        }
        return res.status(err.status).json({
          error: err.message,
          code: err.code,
          ...(err.extra || {}),
        });
      }
      return res.status(500).json({ error: 'Sign-in failed due to an internal error.' });
    }
  });

  // Admin Logout (Server-side session invalidation + cookie clearing)
  router.post('/auth/logout', (req, res) => {
    try {
      const db = getDb();
      const cookies = parseCookies(req.headers?.cookie || '');
      const rawToken = cookies[ADMIN_SESSION_COOKIE];

      if (rawToken) {
        const tokenHash = hashToken(rawToken);
        const owner = db
          .prepare(
            `
            SELECT s.id AS sessionId, u.id AS userId, u.email
            FROM admin_sessions s
            JOIN staff_users u ON u.id = s.user_id
            WHERE s.session_token_hash = ? AND s.revoked_at IS NULL
            LIMIT 1
          `
          )
          .get(tokenHash);

        revokeSessionByRawToken(db, rawToken);
        if (owner) {
          logAdminActivity({
            db,
            actorUserId: owner.userId,
            actorEmail: owner.email,
            action: 'auth.logout',
            module: 'auth',
            targetType: 'admin_session',
            targetId: owner.sessionId,
            metadata: {},
            req,
          });
        }
      }

      clearAdminSessionCookie(res, req);
      return res.json({ ok: true });
    } catch {
      clearAdminSessionCookie(res, req);
      return res.json({ ok: true });
    }
  });

  // Current authenticated staff user + permissions + fresh CSRF token for SPA memory
  router.get('/auth/me', requireAdminAuth, (req, res) => {
    const db = getDb();
    const rawCsrf = rotateSessionCsrfToken(db, req.adminSession.id);
    return res.json({
      authenticated: true,
      user: req.adminUser,
      session: {
        id: req.adminSession.id,
        rememberMe: req.adminSession.rememberMe,
        expiresAt: req.adminSession.expiresAt,
      },
      csrfToken: rawCsrf,
    });
  });

  // Forgot Password (Generic non-enumerating response + rate limiting + hashed single-use token)
  router.post('/auth/forgot-password', async (req, res) => {
    try {
      const ip = getClientIp(req);
      const email = String(req.body?.email || '').trim().toLowerCase();
      const ipLimit = recoveryRateLimiter.consume(`forgot:ip:${ip}`);
      const emailLimit = email ? recoveryRateLimiter.consume(`forgot:email:${email}`) : { allowed: true };

      if (!ipLimit.allowed || !emailLimit.allowed) {
        const retryAfter = Math.max(ipLimit.retryAfterSeconds || 0, emailLimit.retryAfterSeconds || 0);
        res.setHeader('Retry-After', String(retryAfter || 60));
        return res.status(429).json({
          error: 'Too many password recovery requests. Please wait before trying again.',
          code: 'RATE_LIMITED',
          retryAfterSeconds: retryAfter || 60,
        });
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid work email address.' });
      }

      const result = await initiatePasswordReset({ db: getDb(), email, req });
      const emailConfigured = getAdminPortalAuthStatus(getDb()).emailConfigured;

      return res.json({
        ok: true,
        message:
          'If an active administrative account matches that email address, a password recovery token has been generated.',
        emailConfigured,
        emailNotice: emailConfigured
          ? null
          : 'Outbound SMTP email delivery is not configured on this server. Contact the Super Admin to obtain a reset link or configure SMTP environment variables.',
        deliveryStatus: emailConfigured ? result.emailResult?.status || 'queued' : 'smtp_not_configured',
      });
    } catch {
      return res.status(500).json({ error: 'Unable to process password recovery request.' });
    }
  });

  // Reset Password using single-use token
  router.post('/auth/reset-password', (req, res) => {
    try {
      const ip = getClientIp(req);
      const limitCheck = recoveryRateLimiter.consume(`reset:${ip}`);
      if (!limitCheck.allowed) {
        res.setHeader('Retry-After', String(limitCheck.retryAfterSeconds));
        return res.status(429).json({
          error: 'Too many password reset attempts. Please try again later.',
          code: 'RATE_LIMITED',
        });
      }

      const { token, newPassword } = req.body || {};
      completePasswordReset({ db: getDb(), token, newPassword, req });
      clearAdminSessionCookie(res, req);
      return res.json({
        ok: true,
        message: 'Your password has been updated. All prior sessions have been signed out.',
      });
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.status).json({ error: err.message, code: err.code });
      }
      return res.status(400).json({ error: err.message || 'Password reset failed.' });
    }
  });

  // Change own password (authenticated + CSRF protected)
  router.post('/auth/change-password', requireAdminAuth, requireCsrfProtection, (req, res) => {
    try {
      const { currentPassword = '', newPassword = '' } = req.body || {};
      const result = changeStaffPassword({
        db: getDb(),
        userId: req.adminUser.id,
        currentPassword,
        newPassword,
        currentSessionId: req.adminSession.id,
        req,
      });
      return res.json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.status).json({ error: err.message, code: err.code });
      }
      return res.status(400).json({ error: err.message || 'Failed to update password.' });
    }
  });

  // TOTP Multi-Factor Authentication management
  router.post('/auth/mfa/setup', requireAdminAuth, requireCsrfProtection, (req, res) => {
    try {
      const enrollment = generateMfaEnrollment({ db: getDb(), userId: req.adminUser.id });
      return res.json(enrollment);
    } catch (err) {
      return res.status(400).json({ error: err.message || 'Failed to initialize MFA.' });
    }
  });

  router.post('/auth/mfa/enable', requireAdminAuth, requireCsrfProtection, (req, res) => {
    try {
      const { code = '' } = req.body || {};
      const result = enableStaffMfa({ db: getDb(), userId: req.adminUser.id, code, req });
      return res.json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.status).json({ error: err.message, code: err.code });
      }
      return res.status(400).json({ error: err.message || 'Failed to enable MFA.' });
    }
  });

  router.post('/auth/mfa/disable', requireAdminAuth, requireCsrfProtection, (req, res) => {
    try {
      const { currentPassword = '' } = req.body || {};
      const result = disableStaffMfa({
        db: getDb(),
        userId: req.adminUser.id,
        currentPassword,
        req,
      });
      return res.json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.status).json({ error: err.message, code: err.code });
      }
      return res.status(400).json({ error: err.message || 'Failed to disable MFA.' });
    }
  });

  // Current user's permission catalog & active sessions
  router.get('/permissions', requireAdminAuth, (req, res) => {
    const db = getDb();
    const allPermissions = db
      .prepare('SELECT id, permission_key AS key, module, description FROM permissions ORDER BY module, permission_key')
      .all();
    return res.json({
      role: req.adminUser.role,
      roleName: req.adminUser.roleName,
      permissions: req.adminUser.permissions,
      catalog: allPermissions,
    });
  });

  router.get('/sessions', requireAdminAuth, (req, res) => {
    const sessions = listSessionsForUser(getDb(), req.adminUser.id, req.adminSession.id);
    return res.json({ sessions });
  });

  router.delete('/sessions/:id', requireAdminAuth, requireCsrfProtection, (req, res) => {
    const db = getDb();
    const targetId = String(req.params.id || '');
    const revoked = revokeSessionById(db, targetId, req.adminUser.id);
    if (!revoked) {
      return res.status(404).json({ error: 'Active session not found.' });
    }
    logAdminActivity({
      db,
      actorUserId: req.adminUser.id,
      actorEmail: req.adminUser.email,
      action: 'auth.session_revoked',
      module: 'auth',
      targetType: 'admin_session',
      targetId,
      metadata: { selfRevoked: true },
      req,
    });
    if (targetId === req.adminSession.id) {
      clearAdminSessionCookie(res, req);
    }
    return res.json({ ok: true, revokedCurrent: targetId === req.adminSession.id });
  });

  return router;
}

export default createAdminAuthRouter();
