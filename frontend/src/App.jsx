import { useEffect, useState } from 'react';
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

  const [theme, setTheme] = useState(
    () => localStorage.getItem('studyville_theme') || 'light'
  );
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('studyville_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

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
                  onClick={() => {
                    setActiveTab(item.id);
                    setShowSettingsMenu(false);
                  }}
                  style={{
                    ...styles.navItem,
                    backgroundColor: isActive ? 'var(--bg-nav-active)' : 'transparent',
                    borderLeft: isActive ? '4px solid var(--accent)' : '4px solid transparent',
                    fontWeight: isActive ? '600' : '400',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)'
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom-left Settings Drop-up */}
        <div style={styles.sidebarFooter}>
          {showSettingsMenu && (
            <div style={styles.settingsDropUp}>
              <button
                type="button"
                onClick={toggleTheme}
                style={styles.settingsMenuItem}
              >
                <span>{theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}</span>
                <span style={styles.themePill}>
                  {theme === 'light' ? 'Light' : 'Dark'}
                </span>
              </button>

              <div style={styles.menuDivider} />

              <button
                type="button"
                onClick={() => {
                  setShowSettingsMenu(false);
                  handleLogout();
                }}
                style={{ ...styles.settingsMenuItem, color: 'var(--danger)' }}
              >
                <span>Log out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSettingsMenu((prev) => !prev)}
            style={styles.settingsTriggerBtn}
          >
            <span>⚙️ Settings</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {showSettingsMenu ? '▼' : '▲'}
            </span>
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
    backgroundColor: 'var(--bg-page)',
    color: 'var(--text-secondary)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  sidebar: {
    width: '350px',
    flexShrink: 0,
    backgroundColor: 'var(--bg-sidebar)',
    borderRight: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  brand: {
    padding: '1rem 1.25rem',
    fontSize: '0.95rem',
    fontWeight: '600',
    letterSpacing: '0.5px',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-color)'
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
    transition: 'background-color 0.15s ease'
  },
  sidebarFooter: {
    position: 'relative',
    borderTop: '1px solid var(--border-color)',
    padding: '0.85rem 1.25rem 1.15rem'
  },
  settingsTriggerBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.55rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-card)',
    color: 'var(--text-primary)',
    fontSize: '0.92rem',
    fontWeight: '500',
    cursor: 'pointer'
  },
  settingsDropUp: {
    position: 'absolute',
    left: '1.25rem',
    right: '1.25rem',
    bottom: 'calc(100% + 8px)',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    padding: '0.4rem',
    boxShadow: 'var(--shadow-menu)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    zIndex: 50
  },
  settingsMenuItem: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.55rem 0.7rem',
    borderRadius: '7px',
    border: 'none',
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    fontSize: '0.88rem',
    fontWeight: '500',
    cursor: 'pointer',
    textAlign: 'left'
  },
  themePill: {
    fontSize: '0.74rem',
    padding: '0.15rem 0.5rem',
    borderRadius: '999px',
    backgroundColor: 'var(--bg-subtle)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-muted)'
  },
  menuDivider: {
    height: '1px',
    backgroundColor: 'var(--border-color)',
    margin: '0.2rem 0.35rem'
  },
  main: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: 'var(--bg-page)'
  }
};

export default App;