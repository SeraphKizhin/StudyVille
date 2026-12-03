import { useState } from 'react';

function parseSpotifyEmbedUrl(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const webMatch = trimmed.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track)\/([a-zA-Z0-9]+)/
  );
  if (webMatch) {
    return `https://open.spotify.com/embed/${webMatch[1]}/${webMatch[2]}?utm_source=generator`;
  }

  const uriMatch = trimmed.match(/^spotify:(playlist|album|track):([a-zA-Z0-9]+)$/);
  if (uriMatch) {
    return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator`;
  }

  return null;
}

const STORAGE_KEY = 'studyville_spotify_playlist';

export default function SpotifyWidget() {
  const [embedUrl, setEmbedUrl] = useState(
      () => localStorage.getItem(STORAGE_KEY) || ''
    );
  const [linkInput, setLinkInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');

  const handleLoadPlaylist = (e) => {
      e.preventDefault();
      const parsed = parseSpotifyEmbedUrl(linkInput);

    if (!parsed) {
        setError('Paste a valid Spotify playlist link (e.g. open.spotify.com/playlist/...)');
        return;
    }

    localStorage.setItem(STORAGE_KEY, parsed);
    setEmbedUrl(parsed);
    setLinkInput('');
    setError('');
    setIsEditing(false);
  };

  const handleRemovePlaylist = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEmbedUrl('');
    setIsEditing(false);
  };

  if (!embedUrl || isEditing) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.promptTitle}>
          {embedUrl ? 'Change Playlist' : 'No playlist loaded'}
        </div>
        <div style={styles.promptSub}>
          Paste a Spotify playlist link to play during your focus session.
        </div>

        <form onSubmit={handleLoadPlaylist} style={styles.form}>
          <input
            type="text"
            value={linkInput}
            onChange={(e) => {
              setLinkInput(e.target.value);
              if (error) setError('');
            }}
            placeholder="https://open.spotify.com/playlist/..."
            style={styles.input}
          />
          <div style={styles.btnRow}>
            <button type="submit" style={styles.loadBtn}>
              Load Playlist
            </button>
            {embedUrl && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError('');
                }}
                style={styles.cancelBtn}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && <div style={styles.errorText}>{error}</div>}
      </div>
    );
  }

  return (
    <div style={styles.playerContainer}>
      <iframe
        title="Spotify Focus Player"
        src={embedUrl}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        style={styles.iframe}
      />
      <div style={{ ...styles.playerFooter, gap: '0.4rem' }}>
        <button
          type="button"
          onClick={handleRemovePlaylist}
          style={styles.changeBtn}
        >
          Remove
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          style={styles.changeBtn}
        >
          Change Playlist
        </button>
      </div>
    </div>
  );
}

const styles = {
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    minHeight: '175px',
    padding: '0.5rem'
  },
  promptTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '0.25rem'
  },
  promptSub: {
    fontSize: '0.78rem',
    color: '#6b7280',
    marginBottom: '0.85rem',
    maxWidth: '240px',
    lineHeight: 1.4
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  input: {
    width: '100%',
    padding: '0.5rem 0.65rem',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#111827',
    fontSize: '0.8rem',
    outline: 'none'
  },
  btnRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem'
  },
  loadBtn: {
    padding: '0.45rem 0.9rem',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#1db954',
    color: '#ffffff',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  cancelBtn: {
    padding: '0.45rem 0.8rem',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#374151',
    fontSize: '0.8rem',
    cursor: 'pointer'
  },
  errorText: {
    marginTop: '0.45rem',
    fontSize: '0.75rem',
    color: '#dc2626'
  },
  playerContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  iframe: {
    borderRadius: '10px',
    display: 'block'
  },
  playerFooter: {
    display: 'flex',
    justifyContent: 'flex-end'
  },
  changeBtn: {
    padding: '0.3rem 0.65rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#374151',
    fontSize: '0.76rem',
    fontWeight: '500',
    cursor: 'pointer'
  }
};