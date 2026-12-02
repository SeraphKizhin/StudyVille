import { useState } from 'react';
import LoginPage from './pages/LoginPage';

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
    <div style={{ minHeight: '100vh', backgroundColor: '#12121a', color: '#f3f4f6', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Welcome to StudyVille, {user.username}!</h1>
      <p>User ID: {user.userId}</p>
      <button
        onClick={handleLogout}
        style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', backgroundColor: '#ef4444', color: '#fff', cursor: 'pointer' }}
      >
        Logout
      </button>
    </div>
  );
}

export default App;