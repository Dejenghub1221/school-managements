import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../context/SettingsContext.jsx';
import { processImageFile } from '../../utils/imageUpload.js';
import { Modal } from './Modal.jsx';
import { Badge } from './Badge.jsx';

export function IdBadgeModal({ badge, onClose, canUpload = false, onAvatarChange }) {
  const { settings } = useSettings();
  const fileInputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    setUploadErr('');
    setBusy(false);
    setDragActive(false);
  }, [badge?.id]);

  if (!badge) return null;

  const {
    entityLabel = 'Member',
    id = '—',
    name = '—',
    status = 'Active',
    subtitle = '',
    avatar = null,
    details = []
  } = badge;

  const initials = String(name || '?')
    .trim()
    .split(/\s+/)
    .map(part => part[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const editable = Boolean(canUpload && onAvatarChange);

  const handleFile = async file => {
    if (!file || !editable) return;
    setUploadErr('');
    setBusy(true);
    try {
      const dataUrl = await processImageFile(file);
      await onAvatarChange(dataUrl);
    } catch (err) {
      setUploadErr(err.message || 'Failed to upload ID badge image.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = async () => {
    if (!editable) return;
    setUploadErr('');
    setBusy(true);
    try {
      await onAvatarChange(null);
    } catch (err) {
      setUploadErr(err.message || 'Failed to remove ID badge image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`${entityLabel} ID Badge`} onClose={onClose}>
      <div className="print-area id-badge-card">
        <div className="id-badge-banner">
          <div className="id-badge-school">
            <img src="/School_icon.png" alt="School logo" className="id-badge-logo" />
            <div>
              <strong>{settings?.school || 'School Management'}</strong>
              <small>Academic Year {settings?.year || '2026/27'}</small>
            </div>
          </div>
          <span className="id-badge-role-chip">{entityLabel}</span>
        </div>

        <div className="id-badge-identity">
          <div
            className={`id-badge-avatar ${editable ? 'editable' : ''} ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={e => {
              if (!editable) return;
              e.preventDefault();
              setDragActive(true);
            }}
            onDragOver={e => {
              if (!editable) return;
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={e => {
              if (!editable) return;
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer?.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => editable && !busy && fileInputRef.current?.click()}
            role={editable ? 'button' : undefined}
            tabIndex={editable ? 0 : undefined}
            onKeyDown={e => {
              if (editable && !busy && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            title={editable ? 'Click or drop photo to upload ID badge image' : undefined}
            aria-label={editable ? `Upload ID badge photo for ${name}` : undefined}
          >
            {avatar ? (
              <img src={avatar} alt={name} className="id-badge-photo" />
            ) : (
              initials
            )}
            {editable && (
              <span className="id-badge-avatar-overlay no-print" aria-hidden="true">
                {busy ? '…' : '📷'}
              </span>
            )}
          </div>

          <div className="id-badge-person">
            <h3>{name}</h3>
            <div className="id-badge-meta-row">
              <code>{id}</code>
              {subtitle && <span className="muted">{subtitle}</span>}
              <Badge v={status || 'Active'} />
            </div>

            {editable && (
              <div className="id-badge-upload-bar no-print">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  style={{ display: 'none' }}
                  onChange={e => handleFile(e.target.files?.[0])}
                />
                <button
                  type="button"
                  className="btn sm"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {busy ? 'Uploading…' : avatar ? 'Change Photo' : '📷 Upload Photo'}
                </button>
                {avatar && (
                  <button
                    type="button"
                    className="btn sm"
                    style={{ color: 'var(--dg)', borderColor: 'color-mix(in srgb, var(--dg) 35%, transparent)' }}
                    disabled={busy}
                    onClick={handleRemove}
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {uploadErr && (
          <p className="err no-print" role="alert" style={{ margin: '10px 16px 0' }}>
            {uploadErr}
          </p>
        )}

        {details.length > 0 && (
          <dl className="id-badge-details">
            {details.map(([label, value]) => (
              <div key={label} className="id-badge-detail-item">
                <dt>{label}</dt>
                <dd>{value || '—'}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="acts no-print" style={{ marginTop: 16 }}>
        <button type="button" className="btn" onClick={() => window.print()}>
          🖨️ Print ID Badge
        </button>
        <button type="button" className="btn pr" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}
