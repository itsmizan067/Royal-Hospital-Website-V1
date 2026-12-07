import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTotpUri,
  generateTotpCode,
  generateTotpSecret,
  hashPassword,
  hashToken,
  parseCookies,
  sanitizeRedirectPath,
  serializeCookie,
  validateStrongPassword,
  verifyPassword,
  verifyTotpCode,
} from '../utils/securityCrypto.js';
import { computeProgressiveLockoutMs, createSlidingWindowRateLimiter } from '../utils/rateLimiter.js';
import { sanitizeAuditMetadata } from '../services/auditLogService.js';
import {
  ALL_PERMISSION_KEYS,
  SYSTEM_ROLES,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from '../utils/rbacDefinitions.js';

test('scrypt password hashing verifies valid passwords, uses unique salts, and rejects wrong passwords', () => {
  const pw = 'Hospital#Guard2026!';
  const hashA = hashPassword(pw);
  const hashB = hashPassword(pw);

  assert.ok(hashA.startsWith('scrypt$'));
  assert.notEqual(hashA, hashB, 'Each hash should use a fresh random salt');
  assert.equal(verifyPassword(pw, hashA), true);
  assert.equal(verifyPassword(pw, hashB), true);
  assert.equal(verifyPassword('Wrong#Guard2026!', hashA), false);
  assert.equal(verifyPassword(pw, 'invalid-format'), false);
});

test('strong password policy enforces length and character complexity', () => {
  assert.equal(validateStrongPassword('Short1!').valid, false);
  assert.equal(validateStrongPassword('alllowercase123!').valid, false);
  assert.equal(validateStrongPassword('ALLUPPERCASE123!').valid, false);
  assert.equal(validateStrongPassword('NoNumbersHere!!').valid, false);
  assert.equal(validateStrongPassword('NoSymbolsHere123').valid, false);
  assert.equal(validateStrongPassword('Clinical#Safe2026').valid, true);
});

test('RFC 6238 TOTP MFA generates valid 6-digit codes and verifies within clock skew window', () => {
  const secret = generateTotpSecret();
  assert.ok(secret.length >= 16);

  const uri = buildTotpUri({ secret, email: 'director@royalhospital.bd' });
  assert.ok(uri.startsWith('otpauth://totp/'));
  assert.ok(uri.includes(secret));

  const t = 1_760_000_000_000;
  const code = generateTotpCode(secret, { timestamp: t });
  assert.match(code, /^\d{6}$/);
  assert.equal(verifyTotpCode(secret, code, { timestamp: t }), true);
  assert.equal(verifyTotpCode(secret, code, { timestamp: t + 30_000 }), true);
  assert.equal(verifyTotpCode(secret, code, { timestamp: t + 120_000 }), false);
  assert.equal(verifyTotpCode(secret, '000000', { timestamp: t }), false);
});

test('cookie serialization & parsing preserve HttpOnly, Secure, SameSite, and Partitioned flags', () => {
  const header = serializeCookie('royal_admin_session', 'tok_abc123', {
    path: '/',
    maxAge: 3600,
    httpOnly: true,
    secure: true,
    sameSite: 'None',
    partitioned: true,
  });
  assert.ok(header.includes('HttpOnly'));
  assert.ok(header.includes('Secure'));
  assert.ok(header.includes('SameSite=None'));
  assert.ok(header.includes('Partitioned'));
  assert.equal(parseCookies('foo=bar; royal_admin_session=tok_abc123').royal_admin_session, 'tok_abc123');
});

test('server-side redirect sanitizer blocks open redirects and token hashing is deterministic SHA-256', () => {
  assert.equal(sanitizeRedirectPath('/admin/staff'), '/admin/staff');
  assert.equal(sanitizeRedirectPath('https://attacker.tld/admin'), '/admin/dashboard');
  assert.equal(sanitizeRedirectPath('//attacker.tld/admin'), '/admin/dashboard');
  assert.equal(sanitizeRedirectPath('/admin/login'), '/admin/dashboard');
  assert.equal(hashToken('secret-token').length, 64);
  assert.notEqual(hashToken('secret-token'), 'secret-token');
});

test('sliding-window rate limiter blocks bursts and recovers after window expiry', () => {
  let now = 1_000_000;
  const limiter = createSlidingWindowRateLimiter({
    windowMs: 60_000,
    maxRequests: 3,
    now: () => now,
  });

  assert.equal(limiter.consume('ip:1').allowed, true);
  assert.equal(limiter.consume('ip:1').allowed, true);
  assert.equal(limiter.consume('ip:1').allowed, true);

  const blocked = limiter.consume('ip:1');
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);

  // Other keys remain unaffected
  assert.equal(limiter.consume('ip:2').allowed, true);

  // Advance clock beyond window
  now += 61_000;
  assert.equal(limiter.consume('ip:1').allowed, true);
});

test('progressive brute-force lockout escalates at 5, 8, and 10 failed attempts', () => {
  assert.equal(computeProgressiveLockoutMs(4), 0);
  assert.equal(computeProgressiveLockoutMs(5), 5 * 60 * 1000);
  assert.equal(computeProgressiveLockoutMs(8), 15 * 60 * 1000);
  assert.equal(computeProgressiveLockoutMs(10), 30 * 60 * 1000);
});

test('audit metadata sanitizer redacts secrets, passwords, tokens, and cookies recursively', () => {
  const clean = sanitizeAuditMetadata({
    email: 'admin@royal.local',
    password: 'SecretPassword!123',
    nested: {
      csrfToken: 'tok-xyz',
      sessionHash: 'abc',
      mfa_secret: 'BASE32SECRET',
      safeField: 'allowed',
    },
  });

  assert.equal(clean.email, 'admin@royal.local');
  assert.equal(clean.password, '[REDACTED]');
  assert.equal(clean.nested.csrfToken, '[REDACTED]');
  assert.equal(clean.nested.sessionHash, '[REDACTED]');
  assert.equal(clean.nested.mfa_secret, '[REDACTED]');
  assert.equal(clean.nested.safeField, 'allowed');
});

test('RBAC system definitions enforce strict separation across all 6 hospital roles', () => {
  const bySlug = Object.fromEntries(SYSTEM_ROLES.map((r) => [r.slug, r.permissions]));
  assert.equal(SYSTEM_ROLES.length, 6);

  // Super Admin has every permission
  assert.equal(hasAllPermissions(bySlug.super_admin, ALL_PERMISSION_KEYS), true);

  // Hospital Admin manages hospital operations, NOT staff accounts, roles, audit logs, or system settings
  assert.equal(hasPermission(bySlug.hospital_admin, 'doctors.create'), true);
  assert.equal(hasPermission(bySlug.hospital_admin, 'roles.manage'), false);
  assert.equal(hasPermission(bySlug.hospital_admin, 'settings.manage'), false);
  assert.equal(hasPermission(bySlug.hospital_admin, 'staff.create'), false);

  // Content Manager manages content & gallery, never staff, patients, appointments, or roles
  assert.equal(hasPermission(bySlug.content_manager, 'content.publish'), true);
  assert.equal(hasPermission(bySlug.content_manager, 'media.manage'), true);
  assert.equal(hasAnyPermission(bySlug.content_manager, ['staff.view', 'patients.view', 'appointments.view']), false);

  // Receptionist manages appointments & patients, not staff or content
  assert.equal(hasPermission(bySlug.receptionist, 'appointments.create'), true);
  assert.equal(hasPermission(bySlug.receptionist, 'patients.view'), true);
  assert.equal(hasAnyPermission(bySlug.receptionist, ['staff.view', 'content.publish', 'roles.manage']), false);

  // Doctor has own-scope permissions only
  assert.equal(hasPermission(bySlug.doctor, 'doctors.update_own'), true);
  assert.equal(hasPermission(bySlug.doctor, 'appointments.view_own'), true);
  assert.equal(hasAnyPermission(bySlug.doctor, ['doctors.update', 'staff.view', 'patients.view']), false);

  // Department Manager has department-scoped permissions
  assert.equal(hasPermission(bySlug.department_manager, 'doctors.update_department'), true);
  assert.equal(hasPermission(bySlug.department_manager, 'schedules.manage_department'), true);
  assert.equal(hasPermission(bySlug.department_manager, 'appointments.view_department'), true);
  assert.equal(hasAnyPermission(bySlug.department_manager, ['staff.view', 'roles.manage', 'settings.manage']), false);
});
