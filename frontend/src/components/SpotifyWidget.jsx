import { useEffect, useState } from 'react';

const PRESET_PLAYLISTS = [
  { name: 'Lofi', id: '37i9dQZF1DWWQRwui0ExPn' },
  { name: 'Focus', id: '37i9dQZF1DWZeKCadgRdKQ' },
  { name: 'Piano', id: '37i9dQZF1DX4sWSpwq3LiO' }
];

export default function SpotifyWidget({ isRunning }) {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(PRESET_PLAYLISTS[0].id);
  const [spotifyToken] = useState(() => localStorage.getItem('spotify_access_token') || '');

  useEffect(() => {
    if (!spotifyToken) return;
    const endpoint = isRunning
      ? 'https://api.spotify.com/v1/me/player/play'
      : 'https://api.spotify.com/v1/me/player/pause';

    fetch(endpoint, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${spotifyToken}`,
        'Content-Type': 'application/json'
      },
      body: isRunning
        ? JSON.stringify({ context_uri: `spotify:playlist:${selectedPlaylistId}` })
        : undefined
    }).catch(() => {});
  }, [isRunning, spotifyToken, selectedPlaylistId]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
        {PRESET_PLAYLISTS.map((pl) => (
          <button
            key={pl.id}
            type="button"
            onClick={() => setSelectedPlaylistId(pl.id)}
            style={{
              padding: '0.2rem 0.6rem',
              borderRadius: '999px',
              border: '1px solid #d1d5db',
              fontSize: '0.75rem',
              fontWeight: '600',
              cursor: 'pointer',
              backgroundColor: selectedPlaylistId === pl.id ? '#1db954' : '#ffffff',
              color: selectedPlaylistId === pl.id ? '#ffffff' : '#4b5563'
            }}
          >
            {pl.name}
          </button>
        ))}
      </div>

      <iframe
        title="Spotify Focus Player"
        src={`https://open.spotify.com/embed/playlist/${selectedPlaylistId}?utm_source=generator`}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        style={{ borderRadius: '10px' }}
      />
    </div>
  );
}