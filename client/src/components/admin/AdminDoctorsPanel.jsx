import { useState } from 'react';
import { api } from '../../api.js';

const WEEK_DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const STATUS_OPTIONS = ['Active', 'On Leave', 'Visiting Soon'];

export default function AdminDoctorsPanel({ doctors, onRefresh, onNotify }) {
  const [selectedId, setSelectedId] = useState(doctors[0]?.id || '');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [creatingNew, setCreatingNew] = useState(false);
  const [newDateInput, setNewDateInput] = useState('');
  const [closedDateInput, setClosedDateInput] = useState('');

  const activeDoc = doctors.find((d) => d.id === selectedId) || doctors[0] || null;
  const [form, setForm] = useState(() => (activeDoc ? { ...activeDoc } : null));

  const selectDoctor = (doc) => {
    setCreatingNew(false);
    setSelectedId(doc.id);
    setForm({
      ...doc,
      chamberDays: Array.isArray(doc.chamberDays) ? [...doc.chamberDays] : [],
      availableDates: Array.isArray(doc.availableDates) ? [...doc.availableDates] : [],
      closedDates: Array.isArray(doc.closedDates) ? [...doc.closedDates] : [],
    });
  };

  const startNewDoctor = () => {
    setCreatingNew(true);
    setSelectedId('');
    setForm({
      name: '',
      specialty: '',
      qualifications: '',
      chamberDays: ['Sat', 'Mon', 'Wed'],
      chamberHours: '3:00 PM – 8:00 PM',
      availableDates: [],
      closedDates: [],
      dailySlotLimit: 25,
      roomNumber: 'Chamber 111',
      status: 'Active',
      featured: false,
      scheduleNotice: 'Call +880 1780-800071 to confirm before travel',
      bio: '',
      portrait: '',
    });
  };

  const currentForm = form || (activeDoc ? { ...activeDoc } : null);

  const toggleDay = (day) => {
    if (!currentForm) return;
    const exists = (currentForm.chamberDays || []).includes(day);
    const nextDays = exists
      ? currentForm.chamberDays.filter((d) => d !== day)
      : [...(currentForm.chamberDays || []), day];
    setForm({ ...currentForm, chamberDays: nextDays });
  };

  const addAvailableDate = () => {
    if (!newDateInput || !currentForm) return;
    const next = [...new Set([...(currentForm.availableDates || []), newDateInput])].sort();
    setForm({ ...currentForm, availableDates: next });
    setNewDateInput('');
  };

  const removeAvailableDate = (dateStr) => {
    if (!currentForm) return;
    setForm({
      ...currentForm,
      availableDates: (currentForm.availableDates || []).filter((d) => d !== dateStr),
    });
  };

  const addClosedDate = () => {
    if (!closedDateInput || !currentForm) return;
    const next = [...new Set([...(currentForm.closedDates || []), closedDateInput])].sort();
    setForm({ ...currentForm, closedDates: next });
    setClosedDateInput('');
  };

  const removeClosedDate = (dateStr) => {
    if (!currentForm) return;
    setForm({
      ...currentForm,
      closedDates: (currentForm.closedDates || []).filter((d) => d !== dateStr),
    });
  };

  const handlePortraitUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentForm) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const uploaded = await api.uploadAdminImage(reader.result);
        setForm((prev) => ({ ...prev, portrait: uploaded.url }));
        onNotify('Doctor portrait uploaded.');
      } catch (err) {
        onNotify(err.message || 'Portrait upload failed.', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!currentForm) return;
    setSaving(true);
    try {
      if (creatingNew) {
        const created = await api.createAdminDoctor(currentForm);
        await onRefresh();
        setCreatingNew(false);
        setSelectedId(created.id);
        setForm(created);
        onNotify(`Added ${created.name} to the specialist directory.`);
      } else {
        const updated = await api.updateAdminDoctor(currentForm.id, currentForm);
        await onRefresh();
        setForm(updated);
        onNotify(`Updated schedule & chamber dates for ${updated.name}.`);
      }
    } catch (err) {
      onNotify(err.message || 'Failed to save doctor settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      (doc.roomNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-split-grid">
      {/* Left Column: Doctor Directory List */}
      <div className="admin-panel-card">
        <div className="admin-panel-head">
          <div>
            <h3>Specialists ({doctors.length})</h3>
            <p>Select a doctor to edit weekly days, hours, or specific dates</p>
          </div>
          <button type="button" className="btn btn-primary admin-btn-sm" onClick={startNewDoctor}>
            + Add Doctor
          </button>
        </div>

        <input
          type="search"
          className="input"
          placeholder="Search doctor or specialty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="admin-list-scroll">
          {filteredDoctors.map((doc) => {
            const isSelected = !creatingNew && currentForm?.id === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                className={`admin-list-item ${isSelected ? 'active' : ''}`}
                onClick={() => selectDoctor(doc)}
              >
                <div className="admin-list-item-main">
                  <strong>{doc.name}</strong>
                  <span>{doc.specialty}</span>
                  <span className="admin-list-item-sub tabular-nums">
                    {(doc.chamberDays || []).join(', ') || 'By appointment'} · {doc.chamberHours}
                  </span>
                </div>
                <span className={`admin-status-text status-${(doc.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}>
                  {doc.status || 'Active'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Schedule & Date Editor */}
      {currentForm && (
        <form className="admin-panel-card" onSubmit={handleSave}>
          <div className="admin-panel-head">
            <div>
              <h3>{creatingNew ? 'Add New Visiting Specialist' : currentForm.name}</h3>
              <p>
                {creatingNew
                  ? 'Create a new doctor profile with weekly chamber schedule'
                  : 'Updates go live immediately on Find a Doctor and booking pages'}
              </p>
            </div>
            <button type="submit" className="btn btn-primary admin-btn-sm" disabled={saving}>
              {saving ? 'Saving...' : creatingNew ? 'Create Doctor' : 'Save Schedule'}
            </button>
          </div>

          <div className="admin-form-grid-2">
            <label className="admin-field">
              <span>Doctor Full Name *</span>
              <input
                type="text"
                className="input"
                required
                value={currentForm.name || ''}
                onChange={(e) => setForm({ ...currentForm, name: e.target.value })}
              />
            </label>

            <label className="admin-field">
              <span>Specialty *</span>
              <input
                type="text"
                className="input"
                required
                value={currentForm.specialty || ''}
                onChange={(e) => setForm({ ...currentForm, specialty: e.target.value })}
              />
            </label>

            <label className="admin-field">
              <span>Qualifications</span>
              <input
                type="text"
                className="input"
                value={currentForm.qualifications || ''}
                onChange={(e) => setForm({ ...currentForm, qualifications: e.target.value })}
                placeholder="e.g. MBBS, BCS (Health), FCPS"
              />
            </label>

            <label className="admin-field">
              <span>Chamber Hours</span>
              <input
                type="text"
                className="input"
                value={currentForm.chamberHours || ''}
                onChange={(e) => setForm({ ...currentForm, chamberHours: e.target.value })}
                placeholder="e.g. 3:00 PM – 8:00 PM"
              />
            </label>
          </div>

          {/* Weekly Chamber Days */}
          <div className="admin-field">
            <span>Weekly Chamber Days (Sat – Fri)</span>
            <div className="admin-day-toggle-row">
              {WEEK_DAYS.map((day) => {
                const active = (currentForm.chamberDays || []).includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`admin-day-btn ${active ? 'active' : ''}`}
                    onClick={() => toggleDay(day)}
                    aria-pressed={active}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Specific Upcoming Dates & Closed Holiday Dates */}
          <div className="admin-form-grid-2">
            <div className="admin-field">
              <span>Special / Confirmed Upcoming Dates</span>
              <div className="admin-inline-add">
                <input
                  type="date"
                  className="input"
                  value={newDateInput}
                  onChange={(e) => setNewDateInput(e.target.value)}
                />
                <button type="button" className="btn btn-outline admin-btn-sm" onClick={addAvailableDate}>
                  Add
                </button>
              </div>
              <div className="admin-date-list">
                {(currentForm.availableDates || []).length === 0 ? (
                  <span className="admin-hint">No special override dates set</span>
                ) : (
                  currentForm.availableDates.map((d) => (
                    <span key={d} className="admin-date-chip tabular-nums">
                      {d}
                      <button type="button" onClick={() => removeAvailableDate(d)} aria-label={`Remove ${d}`}>
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="admin-field">
              <span>Unavailable / Leave Dates</span>
              <div className="admin-inline-add">
                <input
                  type="date"
                  className="input"
                  value={closedDateInput}
                  onChange={(e) => setClosedDateInput(e.target.value)}
                />
                <button type="button" className="btn btn-outline admin-btn-sm" onClick={addClosedDate}>
                  Add
                </button>
              </div>
              <div className="admin-date-list">
                {(currentForm.closedDates || []).length === 0 ? (
                  <span className="admin-hint">No leave dates scheduled</span>
                ) : (
                  currentForm.closedDates.map((d) => (
                    <span key={d} className="admin-date-chip admin-date-chip-off tabular-nums">
                      {d}
                      <button type="button" onClick={() => removeClosedDate(d)} aria-label={`Remove ${d}`}>
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="admin-form-grid-3">
            <label className="admin-field">
              <span>Chamber Room</span>
              <input
                type="text"
                className="input"
                value={currentForm.roomNumber || ''}
                onChange={(e) => setForm({ ...currentForm, roomNumber: e.target.value })}
              />
            </label>

            <label className="admin-field">
              <span>Daily Serial Limit</span>
              <input
                type="number"
                min={1}
                max={200}
                className="input tabular-nums"
                value={currentForm.dailySlotLimit ?? 25}
                onChange={(e) => setForm({ ...currentForm, dailySlotLimit: Number(e.target.value) })}
              />
            </label>

            <label className="admin-field">
              <span>Availability Status</span>
              <select
                className="select"
                value={currentForm.status || 'Active'}
                onChange={(e) => setForm({ ...currentForm, status: e.target.value })}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="admin-field">
            <span>Schedule Notice Line</span>
            <input
              type="text"
              className="input"
              value={currentForm.scheduleNotice || ''}
              onChange={(e) => setForm({ ...currentForm, scheduleNotice: e.target.value })}
            />
          </label>

          <div className="admin-form-grid-2" style={{ alignItems: 'center' }}>
            <label className="admin-field">
              <span>Upload / Replace Portrait (PNG/JPG/WEBP)</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePortraitUpload} />
            </label>

            <label className="admin-checkbox-row">
              <input
                type="checkbox"
                checked={Boolean(currentForm.featured)}
                onChange={(e) => setForm({ ...currentForm, featured: e.target.checked })}
              />
              <span>Feature this specialist on Home Page</span>
            </label>
          </div>
        </form>
      )}
    </div>
  );
}
