export const ADMIN_BASE_PATH = '/admin';

/**
 * Validates post-login redirect destinations inside the Admin Portal to prevent open redirects.
 */
export function sanitizeAdminRedirect(
  rawPath,
  { basePath = ADMIN_BASE_PATH, fallback = `${ADMIN_BASE_PATH}/dashboard` } = {}
) {
  if (typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed) return fallback;

  if (
    trimmed.startsWith('//') ||
    trimmed.includes('://') ||
    trimmed.includes('\\') ||
    /[\r\n]/.test(trimmed) ||
    trimmed.toLowerCase().startsWith('javascript:')
  ) {
    return fallback;
  }

  const normalizedBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  if (trimmed !== normalizedBase && !trimmed.startsWith(`${normalizedBase}/`)) {
    return fallback;
  }

  const pathOnly = trimmed.split('?')[0].split('#')[0];
  const authScreens = new Set([
    `${normalizedBase}/login`,
    `${normalizedBase}/forgot-password`,
    `${normalizedBase}/reset-password`,
    `${normalizedBase}/access-denied`,
  ]);

  if (authScreens.has(pathOnly) || pathOnly === normalizedBase) {
    return fallback;
  }

  return trimmed;
}

export function hasClientPermission(user, permissionKey) {
  if (!user || !Array.isArray(user.permissions)) return false;
  return user.permissions.includes(permissionKey);
}

export function hasAnyClientPermission(user, permissionKeys = []) {
  if (!user || !Array.isArray(user.permissions)) return false;
  if (!Array.isArray(permissionKeys) || permissionKeys.length === 0) return true;
  return permissionKeys.some((key) => user.permissions.includes(key));
}
