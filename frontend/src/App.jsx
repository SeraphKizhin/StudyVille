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

  const navItems = [
    { id: 'focus', label: 'Focus Sessions' },
    { id: 'community', label: 'Discover' },
    { id: 'profile', label: 'Profile' },
    { id: 'world', label: 'Avatar' }
  ];

  return (
    <div style={styles.shell}>
      {/* Left Sidebar */}
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.brand}>STUDYVILLE</div>
          <nav style={styles.navList}>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    ...styles.navItem,
                    backgroundColor: isActive ? '#cccccc' : 'transparent',
                    borderLeft: isActive ? '4px solid #facc15' : '4px solid transparent',
                    fontWeight: isActive ? '600' : '400'
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Settings / Logout */}
        <div style={styles.sidebarFooter}>
          <div style={styles.userTag}>@{user.username}</div>
          <button onClick={handleLogout} style={styles.settingsBtn}>
            Settings / Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={styles.main}>
        {activeTab === 'focus' && (
          <FocusModePage user={user} onNavigateToCommunity={() => setActiveTab('community')} />
        )}
        {activeTab === 'community' && <CommunityBoardPage user={user} />}
        {activeTab === 'profile' && <ProfilePage user={user} />}
        {activeTab === 'world' && <VirtualWorldPage user={user} />}
      </main>
    </div>
  );
}

const styles = {
  shell: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#ffffff',
    color: '#374151',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  sidebar: {
    width: '350px',
    flexShrink: 0,
    backgroundColor: '#f7f7f7',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  brand: {
    padding: '1rem 1.25rem',
    fontSize: '0.95rem',
    fontWeight: '600',
    letterSpacing: '0.5px',
    color: '#374151',
    borderBottom: '1px solid #e5e7eb'
  },
  navList: {
    display: 'flex',
    flexDirection: 'column',
    paddingTop: '0.25rem'
  },
  navItem: {
    width: '100%',
    textAlign: 'left',
    padding: '0.75rem 1.25rem',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.92rem',
    color: '#374151',
    transition: 'background-color 0.15s ease'
  },
  sidebarFooter: {
    borderTop: '1px solid #e5e7eb',
    padding: '1rem 1.25rem 1.25rem'
  },
  userTag: {
    fontSize: '0.78rem',
    color: '#6b7280',
    marginBottom: '0.35rem'
  },
  settingsBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: '#374151',
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  main: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: '#ffffff'
  }
};

export default App;