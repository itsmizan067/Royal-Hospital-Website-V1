import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { localizeAppointmentStatus, localizeRoleName } from '../../utils/i18n.js';
import { ADMIN_BASE_PATH } from '../../utils/adminRedirect.js';

export default function AdminDashboardPage() {
  const { user, can, canAny } = useAdminAuth();
  const { lang, L } = useLanguage();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
    } catch (err) {
      setError(err.message || L('Unable to load dashboard overview.', 'ড্যাশবোর্ডের তথ্য লোড করা যায়নি।'));
    } finally {
      setLoading(false);
    }
  }, [L]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = overview?.stats || {};
  const recentAppointments = overview?.recentAppointments || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="admin-panel-card" style={{ padding: '20px 24px' }}>
        <div className="admin-panel-head" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <div>
            <p className="eyebrow" style={{ margin: '0 0 4px' }}>
              {L('Signed in as', 'বর্তমান রোল')}: {localizeRoleName(user?.roleName, lang)}
            </p>
            <h1 style={{ margin: 0, fontSize: 24, color: 'var(--navy-deep)' }}>
              {L(`Welcome back, ${user?.fullName}`, `স্বাগতম, ${user?.fullName}`)}
            </h1>
            <p style={{ marginTop: 4 }}>
              {lang === 'bn' ? (
                <>
                  আপনার রোলের জন্য অনুমোদিত মডিউলগুলো এখানে দেখানো হচ্ছে (মোট{' '}
                  <span className="tabular-nums">{user?.permissions?.length || 0}</span> টি সক্রিয় পারমিশন)।
                </>
              ) : (
                <>
                  Your workspace displays only modules authorized by your assigned role permissions (
                  <span className="tabular-nums">{user?.permissions?.length || 0}</span> active
                  permissions).
                </>
              )}
            </p>
          </div>
          <button type="button" className="btn btn-outline admin-btn-sm" onClick={load} disabled={loading}>
            {loading ? L('Refreshing...', 'রিফ্রেশ হচ্ছে...') : L('Refresh Overview', 'রিফ্রেশ করুন')}
          </button>
        </div>
      </div>

      {error && (
        <p className="admin-error-banner" role="alert">
          {error}
        </p>
      )}

      {/* Role-aware KPI strip */}
      <div className="admin-kpi-grid">
        {can('doctors.view') && (
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">{L('Visiting Specialists', 'বিশেষজ্ঞ চিকিৎসক')}</span>
            <strong className="admin-kpi-value tabular-nums">{stats.totalDoctors ?? '—'}</strong>
            <span className="admin-kpi-sub">
              {lang === 'bn'
                ? `${stats.activeDoctors ?? 0} জন অ্যাভেলেবেল ডাক্তার`
                : `${stats.activeDoctors ?? 0} active chambers`}
            </span>
          </div>
        )}

        {canAny(['appointments.view', 'appointments.view_own', 'appointments.view_department']) && (
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">{L('Appointments', 'অ্যাপয়েন্টমেন্ট')}</span>
            <strong className="admin-kpi-value tabular-nums">{stats.totalAppointments ?? '—'}</strong>
            <span className="admin-kpi-sub">
              {lang === 'bn'
                ? `${stats.pendingAppointments ?? 0} টি কনফার্মেশনের অপেক্ষায়`
                : `${stats.pendingAppointments ?? 0} awaiting desk action`}
            </span>
          </div>
        )}

        {can('patients.view') && (
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">{L('Registered Patients', 'নিবন্ধিত রোগী')}</span>
            <strong className="admin-kpi-value tabular-nums">{stats.totalPatients ?? 0}</strong>
            <span className="admin-kpi-sub">
              {L('Separate patient auth domain', 'রোগী অ্যাকাউন্ট ডেটাবেজ')}
            </span>
          </div>
        )}

        {can('staff.view') && (
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">{L('Staff Accounts', 'স্টাফ অ্যাকাউন্ট')}</span>
            <strong className="admin-kpi-value tabular-nums">{stats.totalStaff ?? 0}</strong>
            <span className="admin-kpi-sub">
              {L('RBAC-governed administrators', 'রোল-ভিত্তিক অনুমোদিত স্টাফ')}
            </span>
          </div>
        )}

        {can('content.view') && (
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">{L('Live Blog & News', 'প্রকাশিত ব্লগ ও সংবাদ')}</span>
            <strong className="admin-kpi-value tabular-nums">{stats.liveBlogPosts ?? '—'}</strong>
            <span className="admin-kpi-sub">
              {lang === 'bn'
                ? `মোট ${stats.totalBlogPosts ?? 0} টি পোস্টের মধ্যে`
                : `of ${stats.totalBlogPosts ?? 0} total articles`}
            </span>
          </div>
        )}

        {canAny(['media.manage', 'content.view']) && (
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">{L('Gallery Showcase', 'গ্যালারি ও পোস্টার')}</span>
            <strong className="admin-kpi-value tabular-nums">{stats.visibleGallery ?? '—'}</strong>
            <span className="admin-kpi-sub">
              {lang === 'bn'
                ? `মোট ${stats.totalGallery ?? 0} টি ছবির মধ্যে`
                : `of ${stats.totalGallery ?? 0} media items`}
            </span>
          </div>
        )}
      </div>

      {/* Quick Authorized Actions */}
      <div className="admin-panel-card">
        <div className="admin-panel-head">
          <div>
            <h3>{L('Authorized Workspace Modules', 'আপনার অনুমোদিত মডিউলসমূহ')}</h3>
            <p>{L('Jump directly into operational areas permitted for your role', 'দ্রুত কাজের জন্য যেকোনো সেকশনে প্রবেশ করুন')}</p>
          </div>
        </div>
        <div className="admin-quick-grid">
          {canAny(['appointments.view', 'appointments.view_own', 'appointments.view_department']) && (
            <Link to={`${ADMIN_BASE_PATH}/appointments`} className="admin-quick-card">
              <strong>{L('Appointments Desk', 'অ্যাপয়েন্টমেন্ট ডেস্ক')}</strong>
              <span>{L('Confirm serials, reschedule dates, or manage cancellations.', 'সিরিয়াল কনফার্ম করুন, তারিখ পরিবর্তন বা বাতিল ম্যানেজ করুন।')}</span>
            </Link>
          )}
          {can('staff.view') && (
            <Link to={`${ADMIN_BASE_PATH}/staff`} className="admin-quick-card">
              <strong>{L('Staff Accounts', 'স্টাফ অ্যাকাউন্ট')}</strong>
              <span>{L('Provision staff, assign roles, suspend accounts, or revoke sessions.', 'নতুন স্টাফ যোগ করুন, রোল নির্ধারণ ও সেশন নিয়ন্ত্রণ করুন।')}</span>
            </Link>
          )}
          {can('roles.manage') && (
            <Link to={`${ADMIN_BASE_PATH}/roles`} className="admin-quick-card">
              <strong>{L('RBAC Roles & Permissions', 'রোল ও পারমিশন (RBAC)')}</strong>
              <span>{L('Review 6 system roles and customize granular permission policies.', 'সিস্টেম রোল ও পারমিশন নীতিমালা পরিচালনা করুন।')}</span>
            </Link>
          )}
          {can('audit_logs.view') && (
            <Link to={`${ADMIN_BASE_PATH}/activity-logs`} className="admin-quick-card">
              <strong>{L('Audit Activity Logs', 'অ্যাক্টিভিটি লগ')}</strong>
              <span>{L('Inspect sign-ins, failed attempts, role changes, and security events.', 'লগইন, রোল পরিবর্তন এবং নিরাপত্তাজনিত ইভেন্ট দেখুন।')}</span>
            </Link>
          )}
          {can('doctors.view') && (
            <Link to={`${ADMIN_BASE_PATH}/doctors`} className="admin-quick-card">
              <strong>{L('Doctors & Schedules', 'ডাক্তার ও চেম্বারের সময়')}</strong>
              <span>{L('Manage specialist profiles, visiting days, and chamber hours.', 'বিশেষজ্ঞ চিকিৎসকদের প্রোফাইল ও চেম্বারের সময় হালনাগাদ করুন।')}</span>
            </Link>
          )}
          {can('content.view') && (
            <Link to={`${ADMIN_BASE_PATH}/posts`} className="admin-quick-card">
              <strong>{L('Blog & News CMS', 'ব্লগ ও সংবাদ প্রকাশনা')}</strong>
              <span>{L('Publish announcements, doctor joining notices, and expiry windows.', 'বিজ্ঞপ্তি, নতুন ডাক্তার যোগদান ও স্বাস্থ্য পোস্ট প্রকাশ করুন।')}</span>
            </Link>
          )}
          <Link to={`${ADMIN_BASE_PATH}/account`} className="admin-quick-card">
            <strong>{L('My Account Security', 'আমার অ্যাকাউন্ট নিরাপত্তা')}</strong>
            <span>{L('Change password, enable TOTP MFA, and inspect your active sessions.', 'পাসওয়ার্ড পরিবর্তন, TOTP MFA চালু ও সক্রিয় সেশন দেখুন।')}</span>
          </Link>
        </div>
      </div>

      {/* Recent Permitted Appointments */}
      {canAny(['appointments.view', 'appointments.view_own', 'appointments.view_department']) && (
        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Recent Appointment Requests', 'সাম্প্রতিক অ্যাপয়েন্টমেন্ট অনুরোধ')}</h3>
              <p>{L('Latest bookings within your authorized clinical scope', 'আপনার অনুমোদিত স্কোপের সর্বশেষ বুকিংসমূহ')}</p>
            </div>
            <Link to={`${ADMIN_BASE_PATH}/appointments`} className="btn btn-outline admin-btn-sm">
              {L('Open Appointments Desk ↗', 'অ্যাপয়েন্টমেন্ট ডেস্কে যান ↗')}
            </Link>
          </div>
          {recentAppointments.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--slate-muted)', fontSize: 14 }}>
              {L('No appointment requests recorded in your scope yet.', 'এখনো কোনো অ্যাপয়েন্টমেন্ট অনুরোধ জমা পড়েনি।')}
            </p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{L('Reference', 'রেফারেন্স')}</th>
                    <th>{L('Patient', 'রোগী')}</th>
                    <th>{L('Doctor / Department', 'ডাক্তার / ডিপার্টমেন্ট')}</th>
                    <th>{L('Preferred Date', 'পছন্দের তারিখ')}</th>
                    <th>{L('Status', 'অবস্থা')}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((appt) => (
                    <tr key={appt.reference}>
                      <td className="tabular-nums">
                        <strong>{appt.reference}</strong>
                      </td>
                      <td>
                        <div>{appt.patientName}</div>
                        <div className="admin-table-sub tabular-nums">{appt.patientPhone}</div>
                      </td>
                      <td>
                        <div>{appt.doctorName || L('General Desk', 'জেনারেল ডেস্ক')}</div>
                        <div className="admin-table-sub">{appt.specialty || appt.careMode}</div>
                      </td>
                      <td className="tabular-nums">
                        {appt.preferredDate} · {appt.preferredTime}
                      </td>
                      <td>{localizeAppointmentStatus(appt.status, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
