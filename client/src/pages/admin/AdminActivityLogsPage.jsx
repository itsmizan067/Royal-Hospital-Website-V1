import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

const MODULES = [
  { key: 'all', en: 'All modules', bn: 'সব মডিউল' },
  { key: 'auth', en: 'auth', bn: 'লগইন ও সেশন' },
  { key: 'staff', en: 'staff', bn: 'স্টাফ' },
  { key: 'roles', en: 'roles', bn: 'রোল' },
  { key: 'security', en: 'security', bn: 'নিরাপত্তা' },
  { key: 'appointments', en: 'appointments', bn: 'অ্যাপয়েন্টমেন্ট' },
  { key: 'patients', en: 'patients', bn: 'রোগী' },
  { key: 'doctors', en: 'doctors', bn: 'ডাক্তার' },
  { key: 'content', en: 'content', bn: 'কনটেন্ট' },
  { key: 'media', en: 'media', bn: 'গ্যালারি' },
];

export default function AdminActivityLogsPage() {
  const { lang, L } = useLanguage();
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [moduleFilter, setModuleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminActivityLogs({
        module: moduleFilter,
        search: search.trim(),
        limit: 120,
      });
      setLogs(res.logs || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError(err.message || L('Failed to load activity logs.', 'অ্যাক্টিভিটি লগ লোড করা যায়নি।'));
    } finally {
      setLoading(false);
    }
  }, [moduleFilter, search, L]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="admin-panel-card">
      <div className="admin-panel-head">
        <div>
          <h3>{L('Administrative Activity & Security Audit Logs', 'অ্যাডমিন অ্যাক্টিভিটি ও সিকিউরিটি লগ')}</h3>
          <p className="tabular-nums">
            {lang === 'bn'
              ? `মোট ${total} টি ইভেন্টের মধ্যে ${logs.length} টি দেখানো হচ্ছে (পাসওয়ার্ড ও টোকেন কখনো লগ করা হয় না)`
              : `Showing ${logs.length} of ${total} recorded administrative events (passwords and tokens are never logged)`}
          </p>
        </div>
        <button type="button" className="btn btn-outline admin-btn-sm" onClick={loadLogs} disabled={loading}>
          {loading ? L('Refreshing...', 'রিফ্রেশ হচ্ছে...') : L('Refresh Logs', 'লগ রিফ্রেশ করুন')}
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div className="admin-subtab-row">
          {MODULES.map((mod) => (
            <button
              key={mod.key}
              type="button"
              className={`admin-subtab-btn ${moduleFilter === mod.key ? 'active' : ''}`}
              onClick={() => setModuleFilter(mod.key)}
            >
              {L(mod.en, mod.bn)}
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label={L('Search audit logs', 'অ্যাক্টিভিটি লগ খুঁজুন')}
          className="input-control"
          style={{ maxWidth: 280, height: 38 }}
          placeholder={L('Filter by action, email, target...', 'অ্যাকশন, ইমেইল বা টার্গেট দিয়ে খুঁজুন...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <p className="admin-error-banner" role="alert">
          {error}
        </p>
      )}

      {logs.length === 0 && !loading ? (
        <p style={{ margin: 0, color: 'var(--slate-muted)' }}>
          {L('No audit log entries match the current filter.', 'এই ফিল্টারে কোনো লগ পাওয়া যায়নি।')}
        </p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{L('Timestamp', 'সময়')}</th>
                <th>{L('Actor', 'ব্যবহারকারী')}</th>
                <th>{L('Action', 'অ্যাকশন')}</th>
                <th>{L('Module', 'মডিউল')}</th>
                <th>{L('Target', 'টার্গেট')}</th>
                <th>{L('Details', 'বিবরণ')}</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry) => (
                <tr key={entry.id}>
                  <td className="tabular-nums" style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <div>{entry.actorName || L('System', 'সিস্টেম')}</div>
                    {entry.actorEmail && <div className="admin-table-sub">{entry.actorEmail}</div>}
                  </td>
                  <td className="tabular-nums">
                    <strong>{entry.action}</strong>
                  </td>
                  <td>{entry.module}</td>
                  <td className="tabular-nums">
                    {entry.targetType ? `${entry.targetType}${entry.targetId ? ` #${entry.targetId}` : ''}` : '—'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--slate-muted)', maxWidth: 280 }}>
                    {entry.metadata && Object.keys(entry.metadata).length > 0
                      ? JSON.stringify(entry.metadata)
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
