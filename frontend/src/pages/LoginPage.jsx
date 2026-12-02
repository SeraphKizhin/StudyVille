import { useState } from 'react';
import { loginUser, registerUser } from '../api/authApi';

export default function LoginPage({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = isRegister
        ? await registerUser(username, password)
        : await loginUser(username, password);

      onAuthSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>StudyVille</h1>
        <p style={styles.subtitle}>
          {isRegister ? 'Create your villager account' : 'Welcome back, villager'}
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <p style={styles.toggleText}>
          {isRegister ? 'Already have an account? ' : "New to StudyVille? "}
          <span onClick={() => { setIsRegister(!isRegister); setError(''); }} style={styles.link}>
            {isRegister ? 'Login' : 'Register'}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#12121a', color: '#f3f4f6', fontFamily: 'sans-serif'
  },
  card: {
    width: '100%', maxWidth: '360px', padding: '2rem', borderRadius: '12px',
    backgroundColor: '#1e1e2e', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', textAlign: 'center'
  },
  title: { margin: '0 0 0.25rem', fontSize: '2rem', color: '#a78bfa' },
  subtitle: { margin: '0 0 1.5rem', color: '#9ca3af', fontSize: '0.95rem' },
  error: {
    backgroundColor: '#451a1a', color: '#fca5a5', padding: '0.6rem',
    borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '0.85rem' },
  input: {
    padding: '0.75rem', borderRadius: '8px', border: '1px solid #374151',
    backgroundColor: '#12121a', color: '#fff', fontSize: '1rem'
  },
  button: {
    padding: '0.75rem', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed',
    color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem'
  },
  toggleText: { marginTop: '1.25rem', fontSize: '0.9rem', color: '#9ca3af' },
  link: { color: '#a78bfa', cursor: 'pointer', textDecoration: 'underline' }
};