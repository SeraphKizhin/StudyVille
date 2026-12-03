import { useEffect, useState } from 'react';

const PRESET_PLAYLISTS = [
  { name: 'Lofi Beats', id: '37i9dQZF1DWWQRwui0ExPn' },
  { name: 'Deep Focus', id: '37i9dQZF1DWZeKCadgRdKQ' },
  { name: 'Peaceful Piano', id: '37i9dQZF1DX4sWSpwq3LiO' }
];

export default function SpotifyWidget({ isRunning }) {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(PRESET_PLAYLISTS[0].id);
  const [customUrl, setCustomUrl] = useState('');
  const [spotifyToken, setSpotifyToken] = useState(() => localStorage.getItem('spotify_access_token') || '');
  const [showApiPanel, setShowApiPanel] = useState(false);
  const [apiStatus, setApiStatus] = useState('');

  // Auto-play / Auto-pause via Spotify Web API when token is connected (FR-3.2 & BR-08)
  useEffect(() => {
    if (!spotifyToken) return;

    const controlPlayback = async () => {
      const endpoint = isRunning
        ? 'https://api.spotify.com/v1/me/player/play'
        : 'https://api.spotify.com/v1/me/player/pause';

      try {
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${spotifyToken}`,
            'Content-Type': 'application/json'
          },
          body: isRunning
            ? JSON.stringify({ context_uri: `spotify:playlist:${selectedPlaylistId}` })
            : undefined
        });

        if (res.status === 401) {
          setApiStatus('Spotify token expired. Please reconnect.');
        } else if (res.ok || res.status === 204) {
          setApiStatus(isRunning ? 'Spotify API: Playing focus playlist' : 'Spotify API: Paused');
        }
      } catch {
        setApiStatus('Could not reach Spotify API.');
      }
    };

    controlPlayback();
  }, [isRunning, spotifyToken, selectedPlaylistId]);

  const handleLoadCustomPlaylist = (e) => {
    e.preventDefault();
    const match = customUrl.match(/playlist\/([a-zA-Z0-9]+)/);
    if (match && match[1]) {
      setSelectedPlaylistId(match[1]);
      setCustomUrl('');
    }
  };

  const handleSaveToken = (e) => {
    e.preventDefault();
    localStorage.setItem('spotify_access_token', spotifyToken.trim());
    setShowApiPanel(false);
    setApiStatus(spotifyToken.trim() ? 'Spotify API linked for auto-play!' : '');
  };

  return (
    <div style={styles.widget}>
      <div style={styles.topRow}>
        <span style={styles.title}>🎵 Focus Soundtrack (Spotify)</span>
        <button
          type="button"
          onClick={() => setShowApiPanel(!showApiPanel)}
          style={styles.linkBtn}
        >
          {spotifyToken ? 'API Linked ✓' : 'Link Spotify API'}
        </button>
      </div>

      {/* Playlist Quick-Switch Pills */}
      <div style={styles.pills}>
        {PRESET_PLAYLISTS.map((pl) => (
          <button
            key={pl.id}
            type="button"
            onClick={() => setSelectedPlaylistId(pl.id)}
            style={{
              ...styles.pill,
              backgroundColor: selectedPlaylistId === pl.id ? '#1db954' : '#2a2a3c',
              color: selectedPlaylistId === pl.id ? '#000' : '#d1d5db'
            }}
          >
            {pl.name}
          </button>
        ))}
      </div>

      {/* Embedded Spotify Player */}
      <iframe
        title="Spotify Focus Player"
        src={`https://open.spotify.com/embed/playlist/${selectedPlaylistId}?utm_source=generator&theme=0`}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        style={{ borderRadius: '12px', marginTop: '0.6rem' }}
      />

      {/* Custom Playlist URL Loader */}
      <form onSubmit={handleLoadCustomPlaylist} style={styles.urlForm}>
        <input
          type="text"
          placeholder="Paste any Spotify playlist URL..."
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={styles.loadBtn}>Load</button>
      </form>

      {apiStatus && <div style={styles.statusText}>{apiStatus}</div>}

      {/* Optional Spotify Web API Token Input for Auto-Play/Pause */}
      {showApiPanel && (
        <form onSubmit={handleSaveToken} style={styles.apiPanel}>
          <label style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
            Spotify Web API Access Token (auto-plays when timer starts, pauses at 00:00):
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
            <input
              type="password"
              placeholder="Paste Bearer token..."
              value={spotifyToken}
              onChange={(e) => setSpotifyToken(e.target.value)}
              style={styles.input}
            />
            <button type="submit" style={styles.saveBtn}>Save</button>
          </div>
        </form>
      )}
    </div>
  );
}

const styles = {
  widget: {
    marginTop: '1.5rem', padding: '1rem', borderRadius: '12px',
    backgroundColor: '#12121a', border: '1px solid #2a2a3c', textAlign: 'left'
  },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' },
  title: { fontSize: '0.88rem', fontWeight: 'bold', color: '#1db954' },
  linkBtn: {
    background: 'none', border: '1px solid #374151', borderRadius: '6px',
    color: '#9ca3af', fontSize: '0.75rem', padding: '0.25rem 0.55rem', cursor: 'pointer'
  },
  pills: { display: 'flex', gap: '0.45rem', flexWrap: 'wrap' },
  pill: {
    padding: '0.3rem 0.7rem', borderRadius: '999px', border: 'none',
    fontSize: '0.78rem', fontWeight: 'bold', cursor: 'pointer'
  },
  urlForm: { display: 'flex', gap: '0.5rem', marginTop: '0.6rem' },
  input: {
    flex: 1, padding: '0.4rem 0.65rem', borderRadius: '6px', border: '1px solid #374151',
    backgroundColor: '#1e1e2e', color: '#fff', fontSize: '0.8rem'
  },
  loadBtn: {
    padding: '0.4rem 0.75rem', borderRadius: '6px', border: 'none',
    backgroundColor: '#2a2a3c', color: '#fff', fontSize: '0.8rem', cursor: 'pointer'
  },
  saveBtn: {
    padding: '0.4rem 0.75rem', borderRadius: '6px', border: 'none',
    backgroundColor: '#1db954', color: '#000', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer'
  },
  statusText: { marginTop: '0.5rem', fontSize: '0.78rem', color: '#34d399' },
  apiPanel: { marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #2a2a3c' }
};