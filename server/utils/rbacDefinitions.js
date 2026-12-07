export const SYSTEM_PERMISSIONS = [
  // Dashboard
  { key: 'dashboard.view', module: 'dashboard', description: 'View administrative dashboard overview' },

  // Doctors
  { key: 'doctors.view', module: 'doctors', description: 'View doctors directory in admin portal' },
  { key: 'doctors.create', module: 'doctors', description: 'Add new doctors and visiting consultants' },
  { key: 'doctors.update', module: 'doctors', description: 'Update any doctor profile and status' },
  { key: 'doctors.delete', module: 'doctors', description: 'Remove doctor profiles' },
  { key: 'doctors.update_own', module: 'doctors', description: 'Update own assigned doctor profile' },
  { key: 'doctors.update_department', module: 'doctors', description: 'Update doctors within assigned department' },

  // Departments
  { key: 'departments.view', module: 'departments', description: 'View clinical departments and specialties' },
  { key: 'departments.manage', module: 'departments', description: 'Create, edit, and organize hospital departments' },

  // Schedules
  { key: 'schedules.view', module: 'schedules', description: 'View doctor chamber schedules and visiting dates' },
  { key: 'schedules.manage', module: 'schedules', description: 'Manage all doctor chamber schedules and availability' },
  { key: 'schedules.manage_own', module: 'schedules', description: 'Manage own approved chamber availability' },
  { key: 'schedules.manage_department', module: 'schedules', description: 'Manage schedules for doctors in assigned department' },

  // Appointments
  { key: 'appointments.view', module: 'appointments', description: 'View all hospital appointment requests' },
  { key: 'appointments.view_own', module: 'appointments', description: 'View appointments assigned to own doctor profile' },
  { key: 'appointments.view_department', module: 'appointments', description: 'View appointments within assigned department' },
  { key: 'appointments.create', module: 'appointments', description: 'Create new appointments from reception desk' },
  { key: 'appointments.update', module: 'appointments', description: 'Confirm, reschedule, or update appointment statuses' },
  { key: 'appointments.update_own', module: 'appointments', description: 'Update status/notes on own doctor appointments' },
  { key: 'appointments.cancel', module: 'appointments', description: 'Cancel appointment requests per hospital policy' },

  // Patients
  { key: 'patients.view', module: 'patients', description: 'Search and view authorized patient records' },
  { key: 'patients.create', module: 'patients', description: 'Register patients during appointment workflow' },
  { key: 'patients.update', module: 'patients', description: 'Update permitted patient contact and visit information' },

  // Services & Packages
  { key: 'services.view', module: 'services', description: 'View diagnostic services and care packages' },
  { key: 'services.manage', module: 'services', description: 'Create, edit, and delete diagnostic services and packages' },

  // Content & Media
  { key: 'content.view', module: 'content', description: 'View website pages, homepage sections, and news posts' },
  { key: 'content.create', module: 'content', description: 'Create blog posts, news articles, and announcements' },
  { key: 'content.update', module: 'content', description: 'Edit website sections, copy, banners, and news posts' },
  { key: 'content.publish', module: 'content', description: 'Publish, pin, schedule, or remove public news posts' },
  { key: 'media.manage', module: 'media', description: 'Upload, arrange, and manage gallery images and posters' },

  // Staff & RBAC
  { key: 'staff.view', module: 'staff', description: 'View hospital staff accounts and status' },
  { key: 'staff.create', module: 'staff', description: 'Provision new administrative and staff accounts' },
  { key: 'staff.update', module: 'staff', description: 'Edit staff profiles, department scope, and roles' },
  { key: 'staff.disable', module: 'staff', description: 'Disable, suspend, activate accounts and revoke sessions' },
  { key: 'roles.manage', module: 'roles', description: 'Manage roles and granular permission assignments' },

  // Reports, Settings & Audit Logs
  { key: 'reports.view', module: 'reports', description: 'View operational and departmental hospital reports' },
  { key: 'settings.manage', module: 'settings', description: 'Manage hospital security, session, and system settings' },
  { key: 'audit_logs.view', module: 'audit_logs', description: 'Inspect administrative authentication and activity audit logs' },
];

export const ALL_PERMISSION_KEYS = SYSTEM_PERMISSIONS.map((p) => p.key);

export const SYSTEM_ROLES = [
  {
    slug: 'super_admin',
    name: 'Super Admin',
    description:
      'Full system-level authority across hospital administration, staff accounts, RBAC roles, security settings, and audit logs.',
    isSystemRole: true,
    permissions: ALL_PERMISSION_KEYS,
  },
  {
    slug: 'hospital_admin',
    name: 'Hospital Admin',
    description:
      'Operational administrator managing doctors, departments, services, schedules, appointments, website content, and reports.',
    isSystemRole: true,
    permissions: [
      'dashboard.view',
      'doctors.view',
      'doctors.create',
      'doctors.update',
      'doctors.delete',
      'departments.view',
      'departments.manage',
      'schedules.view',
      'schedules.manage',
      'appointments.view',
      'appointments.create',
      'appointments.update',
      'appointments.cancel',
      'patients.view',
      'patients.create',
      'patients.update',
      'services.view',
      'services.manage',
      'content.view',
      'content.create',
      'content.update',
      'content.publish',
      'media.manage',
      'reports.view',
    ],
  },
  {
    slug: 'content_manager',
    name: 'Content Manager',
    description:
      'Manages public-facing website pages, homepage content, banners, blog articles, announcements, and hospital gallery media.',
    isSystemRole: true,
    permissions: [
      'dashboard.view',
      'services.view',
      'services.manage',
      'content.view',
      'content.create',
      'content.update',
      'content.publish',
      'media.manage',
    ],
  },
  {
    slug: 'receptionist',
    name: 'Receptionist',
    description:
      'Front-desk staff managing patient appointment registration, confirmations, rescheduling, cancellations, and authorized patient lookup.',
    isSystemRole: true,
    permissions: [
      'dashboard.view',
      'doctors.view',
      'departments.view',
      'schedules.view',
      'appointments.view',
      'appointments.create',
      'appointments.update',
      'appointments.cancel',
      'patients.view',
      'patients.create',
      'patients.update',
    ],
  },
  {
    slug: 'doctor',
    name: 'Doctor',
    description:
      'Clinical specialist with scoped access to their own assigned chamber schedule, permitted appointment list, and own profile details.',
    isSystemRole: true,
    permissions: [
      'dashboard.view',
      'doctors.view',
      'doctors.update_own',
      'schedules.view',
      'schedules.manage_own',
      'appointments.view_own',
      'appointments.update_own',
    ],
  },
  {
    slug: 'department_manager',
    name: 'Department Manager',
    description:
      'Oversees an assigned clinical department, its doctors, associated chamber schedules, departmental appointments, and reports.',
    isSystemRole: true,
    permissions: [
      'dashboard.view',
      'departments.view',
      'doctors.view',
      'doctors.update_department',
      'schedules.view',
      'schedules.manage_department',
      'appointments.view_department',
      'reports.view',
    ],
  },
];

export function hasPermission(userPermissions, requiredPermission) {
  if (!Array.isArray(userPermissions) || !requiredPermission) return false;
  return userPermissions.includes(requiredPermission);
}

export function hasAnyPermission(userPermissions, requiredPermissions = []) {
  if (!Array.isArray(userPermissions)) return false;
  if (!Array.isArray(requiredPermissions) || requiredPermissions.length === 0) return true;
  return requiredPermissions.some((perm) => userPermissions.includes(perm));
}

export function hasAllPermissions(userPermissions, requiredPermissions = []) {
  if (!Array.isArray(userPermissions)) return false;
  if (!Array.isArray(requiredPermissions) || requiredPermissions.length === 0) return true;
  return requiredPermissions.every((perm) => userPermissions.includes(perm));
}

export function canManageRoleAssignment(actorRoleSlug, targetRoleSlug) {
  if (actorRoleSlug === 'super_admin') return true;
  // Non-super-admins can never assign or escalate to super_admin or roles.manage
  if (targetRoleSlug === 'super_admin') return false;
  return false;
}

export function getDefaultAdminRoute(roleSlug, permissions = []) {
  if (hasPermission(permissions, 'dashboard.view')) return '/admin/dashboard';
  if (roleSlug === 'receptionist' && hasPermission(permissions, 'appointments.view')) {
    return '/admin/appointments';
  }
  if (roleSlug === 'content_manager' && hasPermission(permissions, 'content.view')) {
    return '/admin/posts';
  }
  if (roleSlug === 'doctor' && hasPermission(permissions, 'schedules.view')) {
    return '/admin/schedules';
  }
  return '/admin/dashboard';
}
