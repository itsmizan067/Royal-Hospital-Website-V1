import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { localizeAppointmentStatus, localizeSpecialtyName } from '../../utils/i18n.js';
import AdminBlogPanel from '../../components/admin/AdminBlogPanel.jsx';
import AdminDoctorsPanel from '../../components/admin/AdminDoctorsPanel.jsx';
import AdminGalleryPanel from '../../components/admin/AdminGalleryPanel.jsx';
import AdminServicesPanel from '../../components/admin/AdminServicesPanel.jsx';
import AdminSiteContentPanel from '../../components/admin/AdminSiteContentPanel.jsx';

const APPOINTMENT_STATUSES = [
  'Pending confirmation',
  'Confirmed',
  'Completed',
  'Change requested',
  'Cancelled',
];

function useModuleNotice() {
  const [notice, setNotice] = useState(null);
  const showNotice = useCallback((message, tone = 'success') => {
    setNotice({ message, tone });
    window.clearTimeout(window.__royalAdminModNotice);
    window.__royalAdminModNotice = window.setTimeout(() => setNotice(null), 4200);
  }, []);
  return { notice, showNotice };
}

function NoticeBar({ notice }) {
  if (!notice) return null;
  return (
    <div
      className={`admin-toast ${notice.tone === 'error' ? 'error' : 'success'}`}
      style={{ margin: '0 0 16px' }}
      role="status"
    >
      {notice.message}
    </div>
  );
}

/* =========================================================
   Doctors & Schedules Route Views
   ========================================================= */

export function AdminDoctorsRoutePage() {
  const { L } = useLanguage();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notice, showNotice } = useModuleNotice();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminDoctors();
      setDoctors(res.doctors || []);
    } catch (err) {
      showNotice(err.message || L('Failed to load doctors.', 'ডাক্তারদের তালিকা লোড করা যায়নি।'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotice, L]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <NoticeBar notice={notice} />
      {loading && doctors.length === 0 ? (
        <div className="admin-panel-card">
          {L('Loading doctors & chamber schedules...', 'ডাক্তার ও চেম্বারের সময় লোড হচ্ছে...')}
        </div>
      ) : (
        <AdminDoctorsPanel doctors={doctors} onRefresh={load} onNotify={showNotice} />
      )}
    </div>
  );
}

/* =========================================================
   Appointments Desk Route View
   ========================================================= */

export function AdminAppointmentsRoutePage() {
  const { can } = useAdminAuth();
  const { lang, L } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notice, showNotice } = useModuleNotice();

  // Receptionist quick-book form
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [doctorSlug, setDoctorSlug] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-05');
  const [preferredTime, setPreferredTime] = useState('Morning');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, docRes] = await Promise.all([
        api.getAdminAppointments(),
        api.getDoctors().catch(() => ({ doctors: [] })),
      ]);
      setAppointments(apptRes.appointments || []);
      const docs = docRes.doctors || [];
      setDoctors(docs);
      if (docs.length > 0) {
        setDoctorSlug((prev) => prev || docs[0].slug);
      }
    } catch (err) {
      showNotice(err.message || L('Failed to load appointments.', 'অ্যাপয়েন্টমেন্ট তালিকা লোড করা যায়নি।'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotice, L]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (reference, updates) => {
    try {
      await api.updateAdminAppointment(reference, updates);
      showNotice(L(`Updated appointment ${reference}.`, `অ্যাপয়েন্টমেন্ট ${reference} আপডেট করা হয়েছে।`));
      await load();
    } catch (err) {
      showNotice(err.message || L('Unable to update appointment.', 'অ্যাপয়েন্টমেন্ট আপডেট করা যায়নি।'), 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.createAdminAppointment({
        patientName,
        patientPhone,
        doctorSlug,
        preferredDate,
        preferredTime,
        status: 'Confirmed',
      });
      setPatientName('');
      setPatientPhone('');
      showNotice(L('Appointment booked and confirmed from desk.', 'রিসেপশন থেকে অ্যাপয়েন্টমেন্ট কনফার্ম করা হয়েছে।'));
      await load();
    } catch (err) {
      showNotice(err.message || L('Failed to create appointment.', 'অ্যাপয়েন্টমেন্ট তৈরি করা যায়নি।'), 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <NoticeBar notice={notice} />

      {can('appointments.create') && (
        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Create Reception Appointment', 'রিসেপশন থেকে অ্যাপয়েন্টমেন্ট বুক করুন')}</h3>
              <p>{L('Register a walk-in or phone appointment directly into the schedule', 'সরাসরি আসা বা ফোনের মাধ্যমে রোগীর অ্যাপয়েন্টমেন্ট কনফার্ম করুন')}</p>
            </div>
          </div>
          <form onSubmit={handleCreate} className="admin-form-grid-3" style={{ alignItems: 'end' }}>
            <label className="admin-field">
              <span>{L('Patient Full Name', 'রোগীর পূর্ণ নাম')}</span>
              <input
                type="text"
                className="input-control"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>{L('Mobile Number', 'মোবাইল নম্বর')}</span>
              <input
                type="tel"
                className="input-control"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>{L('Doctor', 'ডাক্তার')}</span>
              <select
                className="select-control"
                value={doctorSlug}
                onChange={(e) => setDoctorSlug(e.target.value)}
              >
                {doctors.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({localizeSpecialtyName(d.specialty, lang)})
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>{L('Date', 'তারিখ')}</span>
              <input
                type="date"
                className="input-control"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>{L('Chamber Time', 'চেম্বারের সময়')}</span>
              <select
                className="select-control"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
              >
                <option value="Morning">{L('Morning', 'সকাল')}</option>
                <option value="Afternoon">{L('Afternoon', 'বিকাল')}</option>
                <option value="Evening">{L('Evening', 'সন্ধ্যা')}</option>
              </select>
            </label>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? L('Booking...', 'বুক হচ্ছে...') : L('Book & Confirm', 'অ্যাপয়েন্টমেন্ট কনফার্ম করুন')}
            </button>
          </form>
        </div>
      )}

      <div className="admin-panel-card">
        <div className="admin-panel-head">
          <div>
            <h3>{L('Appointments Queue', 'অ্যাপয়েন্টমেন্ট তালিকা')} ({appointments.length})</h3>
            <p>{L('Manage patient booking confirmations, reschedules, and cancellations', 'রোগীদের অ্যাপয়েন্টমেন্ট কনফার্ম, সময় পরিবর্তন ও বাতিল পরিচালনা করুন')}</p>
          </div>
          <button type="button" className="btn btn-outline admin-btn-sm" onClick={load} disabled={loading}>
            {L('Refresh', 'রিফ্রেশ')}
          </button>
        </div>

        {appointments.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--slate-muted)' }}>
            {L('No appointment requests are currently in your authorized scope.', 'বর্তমানে কোনো অ্যাপয়েন্টমেন্ট অনুরোধ নেই।')}
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{L('Reference', 'রেফারেন্স')}</th>
                  <th>{L('Patient', 'রোগী')}</th>
                  <th>{L('Doctor / Department', 'ডাক্তার / ডিপার্টমেন্ট')}</th>
                  <th>{L('Preferred Date & Slot', 'তারিখ ও চেম্বারের সময়')}</th>
                  <th>{L('Status', 'অবস্থা')}</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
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
                      <div className="admin-table-sub">{localizeSpecialtyName(appt.specialty, lang) || appt.careMode}</div>
                    </td>
                    <td className="tabular-nums">
                      <input
                        type="date"
                        aria-label={`Date for ${appt.reference}`}
                        className="admin-inline-date"
                        defaultValue={appt.preferredDate}
                        disabled={!can('appointments.update') && !can('appointments.update_own')}
                        onBlur={(e) => {
                          if (e.target.value && e.target.value !== appt.preferredDate) {
                            handleUpdate(appt.reference, { preferredDate: e.target.value });
                          }
                        }}
                      />
                      <div className="admin-table-sub">{appt.preferredTime}</div>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${appt.reference}`}
                        className="select-control admin-status-select"
                        value={appt.status}
                        disabled={!can('appointments.update') && !can('appointments.update_own') && !can('appointments.cancel')}
                        onChange={(e) => handleUpdate(appt.reference, { status: e.target.value })}
                      >
                        {APPOINTMENT_STATUSES.map((st) => (
                          <option
                            key={st}
                            value={st}
                            disabled={st === 'Cancelled' && !can('appointments.cancel')}
                          >
                            {localizeAppointmentStatus(st, lang)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   Patients Directory Route View
   ========================================================= */

export function AdminPatientsRoutePage() {
  const { can } = useAdminAuth();
  const { L } = useLanguage();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { notice, showNotice } = useModuleNotice();

  // Reception patient registration (No OTP)
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminPatients(search.trim());
      setPatients(res.patients || []);
    } catch (err) {
      showNotice(err.message || L('Failed to load patients.', 'রোগীর তালিকা লোড করা যায়নি।'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showNotice, L]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createAdminPatient({ fullName, phone, address, age, gender, password });
      setFullName('');
      setPhone('');
      setAddress('');
      setAge('');
      setPassword('');
      showNotice(L('Patient registered successfully (no OTP required).', 'রোগী সফলভাবে নিবন্ধিত হয়েছে (কোনো OTP লাগবে না)।'));
      await load();
    } catch (err) {
      showNotice(err.message || L('Failed to register patient.', 'রোগী নিবন্ধন করা যায়নি।'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <NoticeBar notice={notice} />

      <div className="admin-split-grid">
        {can('patients.create') && (
          <div className="admin-panel-card">
            <div className="admin-panel-head">
              <div>
                <h3>{L('Register Patient', 'নতুন রোগী নিবন্ধন')}</h3>
                <p>{L('Standard reception registration (isolated from staff accounts, no OTP)', 'রিসেপশন থেকে রোগী অ্যাকাউন্ট তৈরি করুন (কোনো OTP লাগবে না)')}</p>
              </div>
            </div>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className="admin-field">
                <span>{L('Full Name', 'রোগীর পূর্ণ নাম')}</span>
                <input
                  type="text"
                  className="input-control"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </label>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>{L('Phone Number', 'মোবাইল নম্বর')}</span>
                  <input
                    type="tel"
                    className="input-control"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>{L('Age', 'বয়স')}</span>
                  <input
                    type="number"
                    min="0"
                    max="130"
                    className="input-control"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>{L('Address', 'ঠিকানা')}</span>
                <input
                  type="text"
                  className="input-control"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>{L('Gender', 'লিঙ্গ')}</span>
                  <select className="select-control" value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="Male">{L('Male', 'পুরুষ')}</option>
                    <option value="Female">{L('Female', 'মহিলা')}</option>
                    <option value="Other">{L('Other', 'অন্যান্য')}</option>
                  </select>
                </label>
                <label className="admin-field">
                  <span>{L('Patient Password', 'রোগীর পাসওয়ার্ড')}</span>
                  <input
                    type="password"
                    className="input-control"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? L('Registering...', 'নিবন্ধন হচ্ছে...') : L('Register Patient', 'রোগী নিবন্ধন করুন')}
              </button>
            </form>
          </div>
        )}

        <div className="admin-panel-card" style={!can('patients.create') ? { gridColumn: '1 / -1' } : undefined}>
          <div className="admin-panel-head">
            <div>
              <h3>{L('Registered Patients', 'নিবন্ধিত রোগী তালিকা')} ({patients.length})</h3>
              <p>{L('Authorized lookup of patient accounts registered through appointments', 'অ্যাপয়েন্টমেন্টের মাধ্যমে নিবন্ধিত রোগীদের তালিকা')}</p>
            </div>
            <input
              type="search"
              aria-label={L('Search patients', 'রোগী খুঁজুন')}
              className="input-control"
              style={{ maxWidth: 240, height: 36 }}
              placeholder={L('Search name or phone...', 'নাম বা মোবাইল নম্বর লিখুন...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p style={{ margin: 0, color: 'var(--slate-muted)' }}>{L('Loading patients...', 'রোগীর তালিকা লোড হচ্ছে...')}</p>
          ) : patients.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--slate-muted)' }}>{L('No registered patient accounts found.', 'কোনো নিবন্ধিত রোগী পাওয়া যায়নি।')}</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{L('Patient', 'রোগী')}</th>
                    <th>{L('Phone', 'মোবাইল')}</th>
                    <th>{L('Age / Gender', 'বয়স / লিঙ্গ')}</th>
                    <th>{L('Address', 'ঠিকানা')}</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.fullName}</strong>
                      </td>
                      <td className="tabular-nums">{p.phone}</td>
                      <td className="tabular-nums">
                        {p.age ?? '—'} ·{' '}
                        {p.gender === 'Female'
                          ? L('Female', 'মহিলা')
                          : p.gender === 'Other'
                            ? L('Other', 'অন্যান্য')
                            : L('Male', 'পুরুষ')}
                      </td>
                      <td>{p.address || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   Existing CMS Modules (Services, Departments, Gallery, Blog, Site Content)
   ========================================================= */

export function AdminServicesRoutePage() {
  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const { notice, showNotice } = useModuleNotice();

  const load = useCallback(async () => {
    try {
      const res = await api.getAdminServices();
      setServices(res.services || []);
      setSpecialties(res.specialties || []);
    } catch (err) {
      showNotice(err.message || 'Failed to load services.', 'error');
    }
  }, [showNotice]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <NoticeBar notice={notice} />
      <AdminServicesPanel
        services={services}
        specialties={specialties}
        onRefresh={load}
        onNotify={showNotice}
      />
    </div>
  );
}

export function AdminGalleryRoutePage() {
  const [items, setItems] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const { notice, showNotice } = useModuleNotice();

  const load = useCallback(async () => {
    try {
      const [galRes, docRes] = await Promise.all([
        api.getAdminGallery(),
        api.getDoctors().catch(() => ({ doctors: [] })),
      ]);
      setItems(galRes.items || []);
      setDoctors(docRes.doctors || []);
    } catch (err) {
      showNotice(err.message || 'Failed to load gallery.', 'error');
    }
  }, [showNotice]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <NoticeBar notice={notice} />
      <AdminGalleryPanel items={items} doctors={doctors} onRefresh={load} onNotify={showNotice} />
    </div>
  );
}

export function AdminBlogRoutePage() {
  const [posts, setPosts] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const { notice, showNotice } = useModuleNotice();

  const load = useCallback(async () => {
    try {
      const [blogRes, docRes] = await Promise.all([
        api.getAdminBlogPosts(),
        api.getDoctors().catch(() => ({ doctors: [] })),
      ]);
      setPosts(blogRes.posts || []);
      setDoctors(docRes.doctors || []);
    } catch (err) {
      showNotice(err.message || 'Failed to load blog posts.', 'error');
    }
  }, [showNotice]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <NoticeBar notice={notice} />
      <AdminBlogPanel posts={posts} doctors={doctors} onRefresh={load} onNotify={showNotice} />
    </div>
  );
}

export function AdminSiteContentRoutePage() {
  const [siteContent, setSiteContent] = useState(null);
  const { notice, showNotice } = useModuleNotice();

  const load = useCallback(async () => {
    try {
      const res = await api.getAdminSiteContent();
      setSiteContent(res.content || null);
    } catch (err) {
      showNotice(err.message || 'Failed to load site content.', 'error');
    }
  }, [showNotice]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <NoticeBar notice={notice} />
      <AdminSiteContentPanel siteContent={siteContent} onRefresh={load} onNotify={showNotice} />
    </div>
  );
}

/* =========================================================
   Operational Reports Route View
   ========================================================= */

export function AdminReportsRoutePage() {
  const { lang, L } = useLanguage();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAdminReports()
      .then((data) => setReport(data))
      .catch((err) => setError(err.message || L('Failed to load reports.', 'রিপোর্ট লোড করা যায়নি।')));
  }, [L]);

  if (error) return <p className="admin-error-banner">{error}</p>;
  if (!report) {
    return (
      <div className="admin-panel-card">
        {L('Loading operational report...', 'রিপোর্ট লোড হচ্ছে...')}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">{L('Report Scope', 'রিপোর্ট স্কোপ')}</span>
          <strong style={{ fontSize: 18, color: 'var(--navy-deep)' }}>{report.scope}</strong>
          <span className="admin-kpi-sub">{L('RBAC-scoped live totals', 'অনুমোদিত স্কোপের লাইভ হিসাব')}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">{L('Doctors', 'ডাক্তার')}</span>
          <strong className="admin-kpi-value tabular-nums">{report.totals.doctors}</strong>
          <span className="admin-kpi-sub">
            {report.totals.activeDoctors} {L('active', 'অ্যাভেলেবেল')}
          </span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">{L('Appointments', 'অ্যাপয়েন্টমেন্ট')}</span>
          <strong className="admin-kpi-value tabular-nums">{report.totals.appointments}</strong>
          <span className="admin-kpi-sub">{L('Tracked requests', 'মোট বুকিং অনুরোধ')}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">{L('Departments & Services', 'ডিপার্টমেন্ট ও রোগ নির্ণয় সেবা')}</span>
          <strong className="admin-kpi-value tabular-nums">
            {report.totals.departments} / {report.totals.services}
          </strong>
          <span className="admin-kpi-sub">{L('Clinical units & diagnostics', 'ডিপার্টমেন্ট ও ডায়াগনস্টিক ইউনিট')}</span>
        </div>
      </div>

      <div className="admin-split-grid">
        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Appointments by Status', 'অবস্থা অনুযায়ী অ্যাপয়েন্টমেন্ট')}</h3>
              <p>{L('Live distribution of booking statuses', 'বর্তমান বুকিং অবস্থার বিভাজন')}</p>
            </div>
          </div>
          {Object.keys(report.appointmentsByStatus).length === 0 ? (
            <p style={{ margin: 0, color: 'var(--slate-muted)' }}>
              {L('No appointments recorded yet.', 'এখনো কোনো অ্যাপয়েন্টমেন্ট রেকর্ড হয়নি।')}
            </p>
          ) : (
            <div className="admin-kv-list">
              {Object.entries(report.appointmentsByStatus).map(([status, count]) => (
                <div key={status}>
                  <span>{localizeAppointmentStatus(status, lang)}</span>
                  <strong className="tabular-nums">{count}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>{L('Specialists by Department', 'ডিপার্টমেন্ট অনুযায়ী বিশেষজ্ঞ চিকিৎসক')}</h3>
              <p>{L('Active consultant coverage per specialty', 'প্রতিটি ডিপার্টমেন্টে অ্যাভেলেবেল ডাক্তারের সংখ্যা')}</p>
            </div>
          </div>
          <div className="admin-kv-list">
            {Object.entries(report.doctorsBySpecialty).map(([spec, count]) => (
              <div key={spec}>
                <span>{localizeSpecialtyName(spec, lang)}</span>
                <strong className="tabular-nums">{count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
