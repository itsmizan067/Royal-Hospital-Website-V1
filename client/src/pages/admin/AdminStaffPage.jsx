import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { localizeRoleName, localizeSpecialtyName } from '../../utils/i18n.js';

export default function AdminStaffPage() {
  const { user: currentUser, can } = useAdminAuth();
  const { lang, L } = useLanguage();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [resetHandoff, setResetHandoff] = useState(null);

  // Create Staff form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('receptionist');
  const [departmentId, setDepartmentId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const showNotice = useCallback((message, tone = 'success') => {
    setNotice({ message, tone });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [staffRes, docRes, srvRes] = await Promise.all([
        api.getAdminUsers(),
        api.getDoctors().catch(() => ({ doctors: [] })),
        api.getServices().catch(() => ({ specialties: [] })),
      ]);
      setUsers(staffRes.users || []);
      setRoles(staffRes.roles || []);
      setDoctors(docRes.doctors || []);
      setSpecialties(srvRes.specialties || []);
    } catch (err) {
      showNotice(err.message || L('Failed to load staff directory.', 'স্টাফ তালিকা লোড করা যায়নি।'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotice, L]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      await api.createAdminUser({
        fullName,
        email,
        username,
        password,
        role,
        departmentId: departmentId || null,
        doctorId: doctorId || null,
      });
      setFullName('');
      setEmail('');
      setUsername('');
      setPassword('');
      setDepartmentId('');
      setDoctorId('');
      showNotice(L('Staff account provisioned successfully.', 'স্টাফ অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।'));
      await loadData();
    } catch (err) {
      showNotice(err.message || L('Failed to create staff account.', 'স্টাফ অ্যাকাউন্ট তৈরি করা যায়নি।'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (staff, action) => {
    try {
      if (action === 'disable') await api.disableAdminUser(staff.id);
      if (action === 'suspend') await api.suspendAdminUser(staff.id);
      if (action === 'activate') await api.activateAdminUser(staff.id);
      if (action === 'revoke') await api.revokeAdminUserSessions(staff.id);
      showNotice(
        action === 'revoke'
          ? L(`Revoked all active sessions for ${staff.fullName}.`, `${staff.fullName}-এর সব সক্রিয় সেশন বন্ধ করা হয়েছে।`)
          : L(`Updated account status for ${staff.fullName}.`, `${staff.fullName}-এর অ্যাকাউন্ট স্ট্যাটাস আপডেট হয়েছে।`)
      );
      await loadData();
    } catch (err) {
      showNotice(err.message || L('Action failed.', 'অ্যাকশন সম্পন্ন করা যায়নি।'), 'error');
    }
  };

  const handleRoleChange = async (staff, nextRoleSlug) => {
    try {
      await api.updateAdminUser(staff.id, { role: nextRoleSlug });
      showNotice(L(`Updated role for ${staff.fullName}.`, `${staff.fullName}-এর রোল আপডেট করা হয়েছে।`));
      await loadData();
    } catch (err) {
      showNotice(err.message || L('Failed to update role.', 'রোল আপডেট করা যায়নি।'), 'error');
    }
  };

  const handleTriggerReset = async (staff) => {
    try {
      const res = await api.triggerAdminUserPasswordReset(staff.id);
      setResetHandoff({
        staffName: staff.fullName,
        email: staff.email,
        ...res,
      });
      showNotice(L(`Password recovery initiated for ${staff.fullName}.`, `${staff.fullName}-এর পাসওয়ার্ড রিসেট লিংক তৈরি হয়েছে।`));
    } catch (err) {
      showNotice(err.message || L('Failed to trigger password reset.', 'পাসওয়ার্ড রিসেট শুরু করা যায়নি।'), 'error');
    }
  };

  const localizeStaffStatus = (status) => {
    if (lang !== 'bn') return status.charAt(0).toUpperCase() + status.slice(1);
    if (status === 'active') return 'সক্রিয়';
    if (status === 'suspended') return 'সাময়িক স্থগিত';
    return 'নিষ্ক্রিয়';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {notice && (
        <div className={`admin-toast ${notice.tone === 'error' ? 'error' : 'success'}`} style={{ margin: 0 }} role="status">
          {notice.message}
        </div>
      )}

      {resetHandoff && (
        <div className="admin-panel-card" style={{ borderColor: 'rgba(0, 136, 204, 0.35)' }}>
          <div className="admin-panel-head">
            <div>
              <h3>{L('Password Recovery Link', 'পাসওয়ার্ড রিকভারি লিংক')} — {resetHandoff.staffName}</h3>
              <p>{resetHandoff.notice}</p>
            </div>
            <button type="button" className="btn btn-outline admin-btn-sm" onClick={() => setResetHandoff(null)}>
              {L('Dismiss', 'বন্ধ করুন')}
            </button>
          </div>
          {resetHandoff.manualHandoffUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--navy-deep)' }}>
                {L('Single-Use Reset URL', 'একবার ব্যবহারযোগ্য রিসেট লিংক')} (
                {L('expires', 'মেয়াদ')} {new Date(resetHandoff.expiresAt).toLocaleTimeString()}):
              </span>
              <input
                type="text"
                readOnly
                className="input-control tabular-nums"
                value={resetHandoff.manualHandoffUrl}
                onFocus={(e) => e.target.select()}
              />
            </div>
          )}
        </div>
      )}

      <div className="admin-split-grid">
        {/* Provision New Staff Account */}
        {can('staff.create') && (
          <div className="admin-panel-card">
            <div className="admin-panel-head">
              <div>
                <h3>{L('Provision Staff Account', 'নতুন স্টাফ অ্যাকাউন্ট তৈরি করুন')}</h3>
                <p>{L('Create authorized hospital staff credentials (public signup is disabled)', 'হাসপাতালের অনুমোদিত স্টাফদের জন্য নতুন অ্যাকাউন্ট তৈরি করুন')}</p>
              </div>
            </div>

            <form onSubmit={handleCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className="admin-field">
                <span>{L('Full Name', 'পূর্ণ নাম')}</span>
                <input
                  type="text"
                  className="input-control"
                  required
                  placeholder={L('e.g. Farhana Akter', 'যেমন: ফারহানা আক্তার')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </label>

              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>{L('Staff Email', 'স্টাফ ইমেইল')}</span>
                  <input
                    type="email"
                    className="input-control"
                    required
                    placeholder="staff@royalhospital.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>{L('Username', 'ইউজারনেম')}</span>
                  <input
                    type="text"
                    className="input-control"
                    required
                    placeholder="farhana.desk"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>
              </div>

              <label className="admin-field">
                <span>
                  {L(
                    'Initial Password (min. 10 chars, upper, lower, number, symbol)',
                    'প্রাথমিক পাসওয়ার্ড (কমপক্ষে ১০ অক্ষর, বড়/ছোট অক্ষর, সংখ্যা ও চিহ্ন)'
                  )}
                </span>
                <input
                  type="password"
                  className="input-control"
                  required
                  placeholder={L('Strong temporary password', 'শক্তিশালী পাসওয়ার্ড লিখুন')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>{L('Assigned Role', 'নির্ধারিত রোল')}</span>
                <select
                  className="select-control"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  {roles.map((r) => (
                    <option
                      key={r.slug}
                      value={r.slug}
                      disabled={r.slug === 'super_admin' && currentUser?.role !== 'super_admin'}
                    >
                      {localizeRoleName(r.name, lang)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>{L('Department Scope', 'ডিপার্টমেন্ট স্কোপ')}</span>
                  <select
                    className="select-control"
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                  >
                    <option value="">{L('All departments', 'সব ডিপার্টমেন্ট')}</option>
                    {specialties.map((s) => (
                      <option key={s.slug} value={s.name}>
                        {localizeSpecialtyName(s, lang)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="admin-field">
                  <span>{L('Linked Doctor Profile', 'যুক্ত ডাক্তার প্রোফাইল')}</span>
                  <select
                    className="select-control"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                  >
                    <option value="">{L('None', 'কোনোটিই নয়')}</option>
                    {doctors.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <span>
                  {submitting
                    ? L('Creating account...', 'অ্যাকাউন্ট তৈরি হচ্ছে...')
                    : L('Create Staff Account', 'স্টাফ অ্যাকাউন্ট তৈরি করুন')}
                </span>
              </button>
            </form>
          </div>
        )}

        {/* Staff Accounts Table */}
        <div className="admin-panel-card" style={!can('staff.create') ? { gridColumn: '1 / -1' } : undefined}>
          <div className="admin-panel-head">
            <div>
              <h3>{L('Hospital Staff Directory', 'হাসপাতালের স্টাফ তালিকা')} ({users.length})</h3>
              <p>{L('Manage roles, account status, active sessions, and recovery links', 'রোল, অ্যাকাউন্ট স্ট্যাটাস, সক্রিয় সেশন ও পাসওয়ার্ড রিসেট পরিচালনা করুন')}</p>
            </div>
            <button type="button" className="btn btn-outline admin-btn-sm" onClick={loadData} disabled={loading}>
              {L('Refresh', 'রিফ্রেশ')}
            </button>
          </div>

          {loading ? (
            <p style={{ margin: 0, color: 'var(--slate-muted)' }}>{L('Loading staff accounts...', 'স্টাফ তালিকা লোড হচ্ছে...')}</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{L('Staff Member', 'স্টাফ সদস্য')}</th>
                    <th>{L('Role', 'রোল')}</th>
                    <th>{L('Status & Sessions', 'অবস্থা ও সেশন')}</th>
                    <th>{L('Controls', 'অ্যাকশন')}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((staff) => {
                    const isSelf = staff.id === currentUser?.id;
                    return (
                      <tr key={staff.id}>
                        <td>
                          <strong>{staff.fullName}</strong>
                          <div className="admin-table-sub">
                            {staff.email} · @{staff.username}
                          </div>
                          {(staff.departmentId || staff.doctorId) && (
                            <div className="admin-table-sub">
                              {L('Scope', 'স্কোপ')}: {staff.departmentId || staff.doctorId}
                            </div>
                          )}
                        </td>
                        <td>
                          {can('staff.update') && !isSelf ? (
                            <select
                              aria-label={`Role for ${staff.fullName}`}
                              className="select-control admin-status-select"
                              style={{ minWidth: 150 }}
                              value={staff.role}
                              onChange={(e) => handleRoleChange(staff, e.target.value)}
                            >
                              {roles.map((r) => (
                                <option
                                  key={r.slug}
                                  value={r.slug}
                                  disabled={r.slug === 'super_admin' && currentUser?.role !== 'super_admin'}
                                >
                                  {localizeRoleName(r.name, lang)}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span>{localizeRoleName(staff.roleName, lang)}</span>
                          )}
                        </td>
                        <td>
                          <span
                            className={`admin-status-text ${
                              staff.status === 'active'
                                ? 'status-active'
                                : staff.status === 'suspended'
                                  ? 'status-on-leave'
                                  : 'status-disabled'
                            }`}
                          >
                            {localizeStaffStatus(staff.status)}
                          </span>
                          <div className="admin-table-sub tabular-nums">
                            {lang === 'bn'
                              ? `${staff.activeSessions} টি সক্রিয় সেশন`
                              : `${staff.activeSessions} active session${staff.activeSessions === 1 ? '' : 's'}`}
                            {staff.mfaEnabled ? ' · MFA On' : ''}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {can('staff.disable') && !isSelf && staff.status === 'active' && (
                              <>
                                <button
                                  type="button"
                                  className="admin-text-btn"
                                  onClick={() => handleStatusChange(staff, 'suspend')}
                                >
                                  {L('Suspend', 'স্থগিত')}
                                </button>
                                <button
                                  type="button"
                                  className="admin-text-btn danger"
                                  onClick={() => handleStatusChange(staff, 'disable')}
                                >
                                  {L('Disable', 'নিষ্ক্রিয়')}
                                </button>
                              </>
                            )}
                            {can('staff.disable') && staff.status !== 'active' && (
                              <button
                                type="button"
                                className="admin-text-btn"
                                onClick={() => handleStatusChange(staff, 'activate')}
                              >
                                {L('Activate', 'সক্রিয় করুন')}
                              </button>
                            )}
                            {can('staff.disable') && staff.activeSessions > 0 && (
                              <button
                                type="button"
                                className="admin-text-btn"
                                onClick={() => handleStatusChange(staff, 'revoke')}
                              >
                                {L('Revoke Sessions', 'সেশন বাতিল')}
                              </button>
                            )}
                            {can('staff.update') && staff.status === 'active' && (
                              <button
                                type="button"
                                className="admin-text-btn"
                                onClick={() => handleTriggerReset(staff)}
                              >
                                {L('Reset Password', 'পাসওয়ার্ড রিসেট')}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
