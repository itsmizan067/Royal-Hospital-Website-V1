import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADMIN_BASE_PATH,
  hasAnyClientPermission,
  hasClientPermission,
  sanitizeAdminRedirect,
} from './adminRedirect.js';

test('sanitizeAdminRedirect allows valid internal admin routes with query params', () => {
  assert.equal(sanitizeAdminRedirect('/admin/staff'), '/admin/staff');
  assert.equal(sanitizeAdminRedirect('/admin/appointments?status=Pending'), '/admin/appointments?status=Pending');
  assert.equal(sanitizeAdminRedirect('/admin/activity-logs#latest'), '/admin/activity-logs#latest');
});

test('sanitizeAdminRedirect blocks open redirects, external URLs, and auth loop screens', () => {
  const fallback = `${ADMIN_BASE_PATH}/dashboard`;
  assert.equal(sanitizeAdminRedirect('https://evil.example/phish'), fallback);
  assert.equal(sanitizeAdminRedirect('//evil.example/admin/staff'), fallback);
  assert.equal(sanitizeAdminRedirect('javascript:alert(1)'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin\\..\\evil'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin/staff\r\nSet-Cookie: a=b'), fallback);
  assert.equal(sanitizeAdminRedirect('/doctors'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin/login'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin/forgot-password'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin/reset-password?token=abc'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin/access-denied'), fallback);
  assert.equal(sanitizeAdminRedirect('/admin'), fallback);
  assert.equal(sanitizeAdminRedirect(''), fallback);
  assert.equal(sanitizeAdminRedirect(null), fallback);
});

test('client permission helpers enforce explicit grants cleanly', () => {
  const user = { permissions: ['dashboard.view', 'blog.manage', 'gallery.manage'] };
  assert.equal(hasClientPermission(user, 'blog.manage'), true);
  assert.equal(hasClientPermission(user, 'staff.manage'), false);
  assert.equal(hasClientPermission(null, 'dashboard.view'), false);

  assert.equal(hasAnyClientPermission(user, ['staff.manage', 'gallery.manage']), true);
  assert.equal(hasAnyClientPermission(user, ['staff.manage', 'roles.manage']), false);
  assert.equal(hasAnyClientPermission(user, []), true);
});
