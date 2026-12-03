import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import FocusModePage from './pages/FocusModePage';
import CommunityBoardPage from './pages/CommunityBoardPage';
import VirtualWorldPage from './pages/VirtualWorldPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('studyville_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('focus');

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <h2 style={{ margin: 0, color: '#a78bfa' }}>StudyVille</h2>
          <button
            onClick={() => setActiveTab('focus')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 'bold',
              color: activeTab === 'focus' ? '#a78bfa' : '#9ca3af'
            }}
          >
            Focus Mode
          </button>
          <button
            onClick={() => setActiveTab('community')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 'bold',
              color: activeTab === 'community' ? '#a78bfa' : '#9ca3af'
            }}
          >
            Community Board
          </button>
          <button
            onClick={() => setActiveTab('world')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 'bold',
              color: activeTab === 'world' ? '#a78bfa' : '#9ca3af'
            }}
          >
            World & Wardrobe
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 'bold',
              color: activeTab === 'profile' ? '#a78bfa' : '#9ca3af'
            }}
          >
            Profile
          </button>
        </div>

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

      {activeTab === 'focus' && (
        <FocusModePage user={user} onNavigateToCommunity={() => setActiveTab('community')} />
      )}
      {activeTab === 'community' && (
        <CommunityBoardPage user={user} />
      )}
      {activeTab === 'world' && <VirtualWorldPage user={user} />}
      {activeTab === 'profile' && <ProfilePage user={user} />}
    </div>
  );
}

export default App;