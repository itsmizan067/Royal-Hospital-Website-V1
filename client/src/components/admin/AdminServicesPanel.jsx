import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import AdminImageField from './AdminImageField.jsx';

const EMPTY_FORM = {
  kind: 'service',
  slug: '',
  name: '',
  category: 'Diagnostics',
  filterTag: 'Medicine',
  summary: '',
  image: '/assets/gallery/pathology-lab.jpg',
  imageAlt: '',
  pointsText: '',
};

export default function AdminServicesPanel({ services = [], specialties = [], onRefresh, onNotify }) {
  const [kindFilter, setKindFilter] = useState('service');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('edit'); // 'edit' | 'create'
  const [selectedSlug, setSelectedSlug] = useState(services[0]?.slug || '');
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const activeList = kindFilter === 'specialty' ? specialties : services;
  const filteredList = activeList.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.name || '').toLowerCase().includes(q) ||
      (item.category || item.filterTag || '').toLowerCase().includes(q) ||
      (item.summary || '').toLowerCase().includes(q)
    );
  });

  const hydrateItem = (item, kind) => {
    if (!item) return;
    const bullets = kind === 'specialty' ? item.highlights || [] : item.details || [];
    setMode('edit');
    setSelectedSlug(item.slug);
    setForm({
      kind,
      slug: item.slug,
      name: item.name || '',
      category: item.category || 'Hospital Care',
      filterTag: item.filterTag || 'Medicine',
      summary: item.summary || '',
      image: item.image || '/assets/diagnostics-photo.png',
      imageAlt: item.imageAlt || item.name || '',
      pointsText: bullets.join('\n'),
    });
  };

  useEffect(() => {
    if (mode === 'create') return;
    const list = kindFilter === 'specialty' ? specialties : services;
    const found = list.find((item) => item.slug === selectedSlug) || list[0];
    if (found) {
      hydrateItem(found, kindFilter);
    }
  }, [kindFilter, services, specialties, selectedSlug, mode]);

  const startCreate = () => {
    setMode('create');
    setSelectedSlug('');
    setForm({
      ...EMPTY_FORM,
      kind: kindFilter,
      image:
        kindFilter === 'specialty'
          ? '/assets/services/cardiology.jpg'
          : '/assets/gallery/ultrasound-chamber.jpg',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onNotify('Card title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const points = form.pointsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        kind: form.kind,
        name: form.name.trim(),
        summary: form.summary.trim(),
        image: form.image.trim(),
        imageAlt: form.imageAlt.trim() || form.name.trim(),
        ...(form.kind === 'specialty'
          ? { filterTag: form.filterTag.trim() || form.name.trim(), highlights: points }
          : { category: form.category.trim() || 'Hospital Care', details: points }),
      };

      if (mode === 'create') {
        const created = await api.createAdminService(payload);
        setKindFilter(created.kind);
        setMode('edit');
        setSelectedSlug(created.item.slug);
        onNotify(`Added "${created.item.name}" to Care & Services.`);
      } else {
        await api.updateAdminService(form.kind, form.slug, payload);
        onNotify(`Updated "${form.name.trim()}" live on Care & Services.`);
      }
      await onRefresh();
    } catch (err) {
      onNotify(err.message || 'Failed to save service card.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (mode !== 'edit' || !form.slug) return;
    setSaving(true);
    try {
      await api.deleteAdminService(form.kind, form.slug);
      onNotify(`Removed "${form.name}" from Care & Services.`);
      setSelectedSlug('');
      await onRefresh();
    } catch (err) {
      onNotify(err.message || 'Failed to delete item.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-split-grid">
      {/* Left List */}
      <div className="admin-panel-card">
        <div className="admin-panel-head">
          <div>
            <h3>Care &amp; Services Cards ({services.length + specialties.length})</h3>
            <p>Change any service or specialty card image, title, description, and highlights</p>
          </div>
          <button type="button" className="btn btn-primary admin-btn-sm" onClick={startCreate}>
            + Add Card
          </button>
        </div>

        <div className="admin-subtab-row" role="tablist" aria-label="Service card groups">
          <button
            type="button"
            role="tab"
            aria-selected={kindFilter === 'service'}
            className={`admin-subtab-btn ${kindFilter === 'service' ? 'active' : ''}`}
            onClick={() => {
              setKindFilter('service');
              setMode('edit');
              setSelectedSlug('');
            }}
          >
            Hospital Services ({services.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kindFilter === 'specialty'}
            className={`admin-subtab-btn ${kindFilter === 'specialty' ? 'active' : ''}`}
            onClick={() => {
              setKindFilter('specialty');
              setMode('edit');
              setSelectedSlug('');
            }}
          >
            Medical Specialties ({specialties.length})
          </button>
        </div>

        <input
          type="search"
          className="input"
          placeholder="Search service or specialty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="admin-list-scroll">
          {filteredList.map((item) => {
            const active = mode === 'edit' && selectedSlug === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                className={`admin-media-row admin-media-row-btn ${active ? 'active' : ''}`}
                onClick={() => hydrateItem(item, kindFilter)}
              >
                <img
                  src={item.image || '/assets/diagnostics-photo.png'}
                  alt={item.name}
                  className="admin-media-thumb"
                  referrerPolicy="no-referrer"
                />
                <div className="admin-media-info">
                  <strong>{item.name}</strong>
                  <span>{item.category || item.filterTag}</span>
                </div>
                <span className="admin-text-btn" aria-hidden="true">
                  Edit
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Editor */}
      <form className="admin-panel-card" onSubmit={handleSave}>
        <div className="admin-panel-head">
          <div>
            <h3>
              {mode === 'create'
                ? `Add New ${form.kind === 'specialty' ? 'Medical Specialty' : 'Hospital Service'}`
                : form.name}
            </h3>
            <p>Updates go live immediately on Care &amp; Services and detail pages</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {mode === 'edit' && (
              <button
                type="button"
                className="btn btn-outline admin-btn-sm"
                style={{ color: '#dc2626', borderColor: 'rgba(220,38,38,0.28)' }}
                onClick={handleDelete}
                disabled={saving}
              >
                Delete
              </button>
            )}
            <button type="submit" className="btn btn-primary admin-btn-sm" disabled={saving}>
              {saving ? 'Saving...' : mode === 'create' ? 'Create Card' : 'Save Changes'}
            </button>
          </div>
        </div>

        {mode === 'create' && (
          <label className="admin-field">
            <span>Card Section</span>
            <select
              className="select"
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value }))}
            >
              <option value="service">Hospital &amp; Diagnostic Service</option>
              <option value="specialty">Medical Specialty</option>
            </select>
          </label>
        )}

        <div className="admin-form-grid-2">
          <label className="admin-field">
            <span>Card Title *</span>
            <input
              type="text"
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Pathology or Orthopaedics"
            />
          </label>

          {form.kind === 'specialty' ? (
            <label className="admin-field">
              <span>Specialty Kicker / Filter Tag</span>
              <input
                type="text"
                className="input"
                value={form.filterTag}
                onChange={(e) => setForm((f) => ({ ...f, filterTag: e.target.value }))}
                placeholder="e.g. Heart care, Child health"
              />
            </label>
          ) : (
            <label className="admin-field">
              <span>Service Category Label</span>
              <input
                type="text"
                className="input"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="e.g. Diagnostics, Hospital Support"
              />
            </label>
          )}
        </div>

        <label className="admin-field">
          <span>Card Description / Summary</span>
          <textarea
            className="textarea"
            rows={3}
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            placeholder="Concise description shown on the Care & Services card and detail header..."
          />
        </label>

        <AdminImageField
          label="Card Photograph"
          value={form.image}
          onChange={(url) => setForm((f) => ({ ...f, image: url }))}
          onNotify={onNotify}
        />

        <label className="admin-field">
          <span>Image Alt Text (Accessibility)</span>
          <input
            type="text"
            className="input"
            value={form.imageAlt}
            onChange={(e) => setForm((f) => ({ ...f, imageAlt: e.target.value }))}
            placeholder="Short description of the photograph"
          />
        </label>

        <label className="admin-field">
          <span>
            {form.kind === 'specialty'
              ? 'Specialty Highlights (one bullet per line)'
              : 'Service Details / Highlights (one bullet per line)'}
          </span>
          <textarea
            className="textarea"
            rows={4}
            value={form.pointsText}
            onChange={(e) => setForm((f) => ({ ...f, pointsText: e.target.value }))}
            placeholder="One key offering per line..."
          />
        </label>
      </form>
    </div>
  );
}
