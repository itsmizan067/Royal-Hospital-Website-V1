import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../api.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { localizeRoleName } from '../../utils/i18n.js';

export default function AdminRolesPage() {
  const { lang, L } = useLanguage();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [draftPerms, setDraftPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  // Create custom role
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getAdminRoles();
      const loadedRoles = data.roles || [];
      setRoles(loadedRoles);
      setPermissions(data.permissions || []);
      setSelectedRoleId((prev) => {
        if (prev && loadedRoles.some((r) => r.id === prev)) return prev;
        return loadedRoles[0]?.id ?? null;
      });
    } catch (err) {
      setNotice({ message: err.message || L('Failed to load roles.', 'রোল লোড করা যায়নি।'), tone: 'error' });
    } finally {
      setLoading(false);
    }
  }, [L]);

  useEffect(() => {
    load();
  }, [load]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) || null,
    [roles, selectedRoleId]
  );

  useEffect(() => {
    if (selectedRole) {
      setDraftPerms(selectedRole.permissions || []);
    }
  }, [selectedRole]);

  const groupedPermissions = useMemo(() => {
    const map = new Map();
    for (const perm of permissions) {
      const list = map.get(perm.module) || [];
      list.push(perm);
      map.set(perm.module, list);
    }
    return [...map.entries()];
  }, [permissions]);

  const togglePermission = (key) => {
    if (!selectedRole || selectedRole.slug === 'super_admin') return;
    setDraftPerms((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setSaving(true);
    setNotice(null);
    try {
      await api.updateAdminRolePermissions(selectedRole.id, draftPerms);
      setNotice({
        message: L(
          `Saved permission matrix for ${selectedRole.name}.`,
          `${localizeRoleName(selectedRole.name, 'bn')}-এর পারমিশন সংরক্ষণ করা হয়েছে।`
        ),
        tone: 'success',
      });
      await load();
    } catch (err) {
      setNotice({ message: err.message || L('Failed to save permissions.', 'পারমিশন সংরক্ষণ করা যায়নি।'), tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCustomRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    setNotice(null);
    try {
      const res = await api.createAdminRole({
        name: newRoleName.trim(),
        description: newRoleDesc.trim(),
        permissions: ['dashboard.view'],
      });
      setNewRoleName('');
      setNewRoleDesc('');
      setNotice({
        message: L(`Created custom role "${res.role.name}".`, `নতুন রোল "${res.role.name}" তৈরি হয়েছে।`),
        tone: 'success',
      });
      await load();
      setSelectedRoleId(res.role.id);
    } catch (err) {
      setNotice({ message: err.message || L('Failed to create role.', 'রোল তৈরি করা যায়নি।'), tone: 'error' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {notice && (
        <div className={`admin-toast ${notice.tone === 'error' ? 'error' : 'success'}`} style={{ margin: 0 }} role="status">
          {notice.message}
        </div>
      )}

      <div className="admin-split-grid">
        {/* Left: Roles list + Create Custom Role */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="admin-panel-card">
            <div className="admin-panel-head">
              <div>
                <h3>{L('System & Custom Roles', 'সিস্টেম ও কাস্টম রোল')} ({roles.length})</h3>
                <p>{L('Select a role to inspect or update its backend permissions', 'যেকোনো রোল নির্বাচন করে তার পারমিশন দেখুন বা পরিবর্তন করুন')}</p>
              </div>
            </div>

            {loading ? (
              <p style={{ margin: 0, color: 'var(--slate-muted)' }}>{L('Loading roles...', 'রোল তালিকা লোড হচ্ছে...')}</p>
            ) : (
              <div className="admin-list-scroll">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`admin-list-item ${r.id === selectedRoleId ? 'active' : ''}`}
                    onClick={() => setSelectedRoleId(r.id)}
                  >
                    <div className="admin-list-item-main">
                      <strong>{localizeRoleName(r.name, lang)}</strong>
                      <span>{r.description}</span>
                      <span className="admin-list-item-sub tabular-nums">
                        {lang === 'bn'
                          ? `${r.permissions.length} টি পারমিশন · ${r.userCount} জন স্টাফ`
                          : `${r.permissions.length} permissions · ${r.userCount} staff assigned`}
                      </span>
                    </div>
                    <span className="admin-status-text" style={{ color: 'var(--slate-muted)' }}>
                      {r.isSystemRole ? L('System', 'সিস্টেম') : L('Custom', 'কাস্টম')}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="admin-panel-card">
            <div className="admin-panel-head">
              <div>
                <h3>{L('Create Custom Role', 'নতুন কাস্টম রোল তৈরি করুন')}</h3>
                <p>{L('Add new hospital roles without changing authentication code', 'হাসপাতালের কাজের ধরন অনুযায়ী নতুন রোল যুক্ত করুন')}</p>
              </div>
            </div>
            <form onSubmit={handleCreateCustomRole} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className="admin-field">
                <span>{L('Role Name', 'রোলের নাম')}</span>
                <input
                  type="text"
                  className="input-control"
                  required
                  placeholder={L('e.g. Lab Coordinator', 'যেমন: Laboratory কো-অর্ডিনেটর')}
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                />
              </label>
              <label className="admin-field">
                <span>{L('Description', 'বিবরণ')}</span>
                <input
                  type="text"
                  className="input-control"
                  placeholder={L('Brief scope of responsibility', 'দায়িত্বের সংক্ষিপ্ত বিবরণ')}
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn-outline">
                {L('Add Custom Role', 'কাস্টম রোল যোগ করুন')}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Granular Permission Matrix */}
        <div className="admin-panel-card">
          {selectedRole ? (
            <>
              <div className="admin-panel-head">
                <div>
                  <h3>
                    {localizeRoleName(selectedRole.name, lang)} — {L('Permissions', 'পারমিশনসমূহ')}
                  </h3>
                  <p>
                    {selectedRole.slug === 'super_admin'
                      ? L(
                          'Super Admin retains full system authority and cannot be locked out.',
                          'সুপার অ্যাডমিনের সম্পূর্ণ সিস্টেম অ্যাক্সেস সর্বদা সংরক্ষিত থাকে।'
                        )
                      : L(
                          'Changes take effect immediately on all backend API authorization checks.',
                          'পরিবর্তন সংরক্ষণ করার সাথে সাথেই সব সার্ভার অ্যাক্সেসে কার্যকর হবে।'
                        )}
                  </p>
                </div>
                {selectedRole.slug !== 'super_admin' && (
                  <button
                    type="button"
                    className="btn btn-primary admin-btn-sm"
                    onClick={handleSavePermissions}
                    disabled={saving}
                  >
                    {saving ? L('Saving...', 'সংরক্ষণ হচ্ছে...') : L('Save Permissions', 'পারমিশন সংরক্ষণ করুন')}
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {groupedPermissions.map(([moduleName, perms]) => (
                  <div key={moduleName} className="admin-section-block" style={{ padding: 14 }}>
                    <h4 style={{ textTransform: 'capitalize', fontSize: 14 }}>
                      {moduleName.replace(/_/g, ' ')}
                    </h4>
                    <div className="admin-perm-grid">
                      {perms.map((perm) => {
                        const checked = draftPerms.includes(perm.key);
                        return (
                          <label key={perm.key} className="admin-perm-item">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={selectedRole.slug === 'super_admin'}
                              onChange={() => togglePermission(perm.key)}
                            />
                            <div>
                              <strong className="tabular-nums">{perm.key}</strong>
                              <span>{perm.description}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p style={{ margin: 0, color: 'var(--slate-muted)' }}>
              {L('Select a role to view permissions.', 'পারমিশন দেখতে একটি রোল নির্বাচন করুন।')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
