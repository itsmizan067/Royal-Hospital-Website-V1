import { useState } from 'react';
import { api } from '../../api.js';
import { HOSPITAL_MEDIA_OPTIONS } from '../../context/SiteContentContext.jsx';

export default function AdminImageField({
  label = 'Section / Card Image',
  value = '',
  onChange,
  onNotify,
}) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onNotify?.('Only PNG, JPEG, and WEBP image files are allowed.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify?.('Please choose an image smaller than 5 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      setUploading(true);
      try {
        const res = await api.uploadAdminImage(String(reader.result || ''));
        onChange(res.url);
        onNotify?.('Image uploaded and ready to save.');
      } catch (err) {
        onNotify?.(err.message || 'Image upload failed.', 'error');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const libraryMatch = HOSPITAL_MEDIA_OPTIONS.some((opt) => opt.value === value) ? value : '';

  return (
    <div className="admin-upload-box">
      <img
        src={value || '/assets/diagnostics-photo.png'}
        alt={label}
        className="admin-upload-preview"
        referrerPolicy="no-referrer"
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
        <label className="admin-field" style={{ gap: 4 }}>
          <span>{label} — Upload from Device (PNG, JPG, WEBP · Max 5MB)</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
          />
          {uploading && <span style={{ fontSize: 12, color: 'var(--cerulean)' }}>Uploading image...</span>}
        </label>

        <div className="admin-form-grid-2" style={{ gap: 8, alignItems: 'end' }}>
          <label className="admin-field" style={{ gap: 4 }}>
            <span>Hospital Media Library</span>
            <select
              className="select"
              value={libraryMatch}
              onChange={(e) => {
                if (e.target.value) onChange(e.target.value);
              }}
            >
              <option value="">Custom / Uploaded image</option>
              {HOSPITAL_MEDIA_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field" style={{ gap: 4 }}>
            <span>Image Path or HTTPS URL</span>
            <input
              type="text"
              className="input"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/assets/... or /uploads/..."
            />
          </label>
        </div>
      </div>
    </div>
  );
}
