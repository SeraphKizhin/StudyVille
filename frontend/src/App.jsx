import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import FocusModePage from './pages/FocusModePage';

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('studyville_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleAuthSuccess = (userData) => {
    localStorage.setItem('studyville_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('studyville_user');
    setUser(null);
  };

  if (!user) {
    return <LoginPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#12121a', color: '#f3f4f6', fontFamily: 'sans-serif' }}>
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 2rem', backgroundColor: '#1e1e2e', borderBottom: '1px solid #2a2a3c'
      }}>
        <h2 style={{ margin: 0, color: '#a78bfa' }}>StudyVille</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>Villager: <strong>{user.username}</strong></span>
          <button
            onClick={handleLogout}
            style={{ padding: '0.4rem 0.9rem', borderRadius: '6px', border: 'none', backgroundColor: '#ef4444', color: '#fff', cursor: 'pointer' }}
          >
            Logout
          </button>
        </div>
      </nav>

      <FocusModePage user={user} />
    </div>
  );
}

export default App;