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
        <div style={styles.cardHeader}>STUDYVILLE</div>
        <div style={styles.cardBody}>
          <h1 style={styles.title}>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
          <p style={styles.subtitle}>
            {isRegister ? 'Create your villager account' : 'Sign in to continue your focus journey'}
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
            {isRegister ? 'Already have an account? ' : 'New to StudyVille? '}
            <span onClick={() => { setIsRegister(!isRegister); setError(''); }} style={styles.link}>
              {isRegister ? 'Login' : 'Register'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--bg-page)',
    color: 'var(--text-secondary)',
    padding: '1rem'
  },
  card: {
    width: '100%',
    maxWidth: '370px',
    borderRadius: '12px',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    boxShadow: 'var(--shadow-card)',
    overflow: 'hidden'
  },
  cardHeader: {
    backgroundColor: 'var(--bg-card-header)',
    padding: '0.65rem 1rem',
    textAlign: 'center',
    fontSize: '0.92rem',
    fontWeight: '600',
    letterSpacing: '0.6px',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-color)'
  },
  cardBody: {
    padding: '1.75rem',
    textAlign: 'center'
  },
  title: { margin: '0 0 0.25rem', fontSize: '1.45rem', color: 'var(--text-primary)' },
  subtitle: { margin: '0 0 1.4rem', color: 'var(--text-muted)', fontSize: '0.9rem' },
  error: {
    backgroundColor: 'var(--danger-bg)',
    color: 'var(--danger)',
    padding: '0.6rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontSize: '0.85rem'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  input: {
    padding: '0.7rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '0.95rem'
  },
  button: {
    padding: '0.7rem',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-text)',
    fontSize: '0.95rem',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '0.4rem'
  },
  toggleText: { marginTop: '1.25rem', marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-muted)' },
  link: { color: 'var(--text-primary)', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }
};