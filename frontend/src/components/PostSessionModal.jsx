import { useState } from 'react';
import { createPostLog } from '../api/communityApi';

export default function PostSessionModal({ user, reward, onClose, onPostSuccess }) {
  const [contentText, setContentText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file || null);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await createPostLog(user.userId, reward.sessionId, contentText, imageFile);
      onPostSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload proof.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.title}>
          {reward.leveledUp ? `LEVEL UP! Lv. ${reward.newLevel} ${reward.skillName}` : 'Session Complete!'}
        </h2>
        <p style={styles.expBadge}>
          +{reward.earnedExp} {reward.skillName} EXP Earned!
        </p>

        <div style={styles.divider} />

        <h3 style={styles.subTitle}>Claim +50 Bonus EXP (Optional)</h3>
        <p style={styles.helper}>
          Share a photo of your notes/work or a quick summary to the Community Board.
        </p>

        {reward.droppedItem && (
          <div style={{
            backgroundColor: '#2e2347', border: '1px solid #a78bfa', borderRadius: '10px',
            padding: '0.75rem', marginBottom: '1rem', textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#c4b5fd', letterSpacing: '1px' }}>
              New Cosmetic Unlocked! ({reward.droppedItem.rarity})
            </div>
            <div style={{ fontSize: '1.8rem', margin: '0.25rem 0' }}>
              {reward.droppedItem.imageAssetPath}
            </div>
            <div style={{ fontWeight: 'bold', color: '#f9e2af' }}>
              {reward.droppedItem.itemName} <span style={{ color: '#9ca3af', fontWeight: 'normal' }}>• {reward.droppedItem.itemCategory}</span>
            </div>
          </div>
        )}

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <textarea
            rows={3}
            placeholder="What did you work on during this session?"
            value={contentText}
            onChange={(e) => setContentText(e.target.value)}
            style={styles.textarea}
          />

          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={styles.fileInput}
          />

          {previewUrl && (
            <img src={previewUrl} alt="Preview" style={styles.preview} />
          )}

          <div style={styles.actions}>
            <button type="button" onClick={onClose} style={styles.skipBtn}>
              Skip
            </button>
            <button type="submit" disabled={submitting} style={styles.submitBtn}>
              {submitting ? 'Uploading...' : 'Submit & Share (+50 EXP)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem'
  },
  modal: {
    width: '100%', maxWidth: '460px', backgroundColor: '#1e1e2e', color: '#f3f4f6',
    padding: '1.75rem', borderRadius: '16px', boxShadow: '0 12px 32px rgba(0,0,0,0.5)'
  },
  title: { margin: '0 0 0.5rem', color: '#34d399', textAlign: 'center' },
  expBadge: {
    textAlign: 'center', fontWeight: 'bold', color: '#f9e2af',
    backgroundColor: '#2a2a3c', padding: '0.5rem', borderRadius: '8px', margin: '0 0 1rem'
  },
  divider: { height: '1px', backgroundColor: '#2a2a3c', margin: '1rem 0' },
  subTitle: { margin: '0 0 0.25rem', fontSize: '1.05rem', color: '#a78bfa' },
  helper: { margin: '0 0 1rem', fontSize: '0.85rem', color: '#9ca3af' },
  error: {
    backgroundColor: '#451a1a', color: '#fca5a5', padding: '0.6rem',
    borderRadius: '6px', marginBottom: '0.75rem', fontSize: '0.85rem'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  textarea: {
    width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #374151',
    backgroundColor: '#12121a', color: '#fff', fontSize: '0.95rem', resize: 'vertical', boxSizing: 'border-box'
  },
  fileInput: { color: '#d1d5db', fontSize: '0.85rem' },
  preview: { width: '100%', maxHeight: '180px', objectFit: 'cover', borderRadius: '8px' },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' },
  skipBtn: {
    padding: '0.65rem 1.2rem', borderRadius: '8px', border: '1px solid #4b5563',
    backgroundColor: 'transparent', color: '#d1d5db', cursor: 'pointer'
  },
  submitBtn: {
    padding: '0.65rem 1.2rem', borderRadius: '8px', border: 'none',
    backgroundColor: '#7c3aed', color: '#fff', fontWeight: 'bold', cursor: 'pointer'
  }
};