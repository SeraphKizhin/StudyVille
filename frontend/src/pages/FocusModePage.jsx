import { useEffect, useState } from 'react';
import { getUserSkills, completeFocusSession, cancelFocusSession } from '../api/focusApi';
import { getUserProfile } from '../api/profileApi';
import PostSessionModal from '../components/PostSessionModal';
import SpotifyWidget from '../components/SpotifyWidget';

export default function FocusModePage({ user, onNavigateToCommunity }) {
  const [skills, setSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSessionControls, setShowSessionControls] = useState(false);
  const [reward, setReward] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  const loadDashboardData = async () => {
    try {
      const [skillsRes, profileRes] = await Promise.all([
        getUserSkills(user.userId),
        getUserProfile(user.userId)
      ]);
      setSkills(skillsRes.data);
      if (skillsRes.data.length > 0 && !selectedSkillId) {
        setSelectedSkillId(skillsRes.data[0].skillId);
      }
      setTotalFocusMinutes(profileRes.data.totalFocusMinutes || 0);
      setStreakCount(profileRes.data.totalSessionsCompleted || 0);
    } catch (err) {
      console.error('Failed to load focus dashboard:', err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user.userId]);

  useEffect(() => {
    if (!isRunning) return;

    if (secondsLeft <= 0) {
      handleSessionComplete();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const handleStart = (customSeconds = null) => {
    const secs = customSeconds !== null ? customSeconds : durationMinutes * 60;
    setReward(null);
    setStatusMessage('');
    setTotalDurationSeconds(secs);
    setSecondsLeft(secs);
    setShowSessionControls(false);
    setIsRunning(true);
  };

  const handleSessionComplete = async () => {
    setIsRunning(false);
    try {
      const res = await completeFocusSession(user.userId, Number(selectedSkillId), durationMinutes);
      setReward(res.data);
      await loadDashboardData();
    } catch {
      setStatusMessage('Error saving session rewards.');
    }
  };

  const handleGiveUp = async () => {
    setIsRunning(false);
    setSecondsLeft(durationMinutes * 60);
    try {
      await cancelFocusSession(user.userId, Number(selectedSkillId), durationMinutes);
      setStatusMessage('Session abandoned. Potential EXP forfeited.');
    } catch {
      setStatusMessage('Session cancelled.');
    }
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatTotalHours = (mins) => {
    if (mins < 60) return `${mins} mins`;
    const hrs = (mins / 60).toFixed(1).replace(/\.0$/, '');
    return `${hrs} ${hrs === '1' ? 'hour' : 'hours'}`;
  };

  const activeSkill = skills.find((s) => s.skillId === Number(selectedSkillId));
  const actionProgressPercent = isRunning
    ? Math.min(100, Math.round(((totalDurationSeconds - secondsLeft) / totalDurationSeconds) * 100))
    : 50; // Idle cozy bar state

  return (
    <div style={styles.page}>
      <div style={styles.column}>
        {/* 1. Art Banner Card */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>Art by StudyVille</div>
          <div style={styles.artBody}>
            <div style={styles.scenicWrapper}>
              <svg viewBox="0 0 800 180" preserveAspectRatio="xMidYMid slice" style={styles.scenicSvg}>
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#bae6fd" />
                    <stop offset="100%" stopColor="#f0f9ff" />
                  </linearGradient>
                </defs>
                <rect width="800" height="180" fill="url(#skyGrad)" />
                {/* Clouds */}
                <g fill="#ffffff" opacity="0.95">
                  <ellipse cx="90" cy="45" rx="22" ry="11" />
                  <ellipse cx="105" cy="40" rx="16" ry="12" />
                  <ellipse cx="280" cy="42" rx="26" ry="12" />
                  <ellipse cx="298" cy="36" rx="18" ry="13" />
                  <ellipse cx="430" cy="46" rx="34" ry="15" />
                  <ellipse cx="450" cy="35" rx="22" ry="16" />
                  <ellipse cx="620" cy="44" rx="20" ry="10" />
                  <ellipse cx="760" cy="42" rx="24" ry="12" />
                </g>
                {/* Back Hills */}
                <path d="M0,150 Q120,105 240,140 T480,130 T720,145 L800,140 L800,180 L0,180 Z" fill="#bef264" />
                {/* Front Hills */}
                <path d="M0,155 Q70,100 140,150 T280,135 T440,155 T600,130 T760,140 L800,150 L800,180 L0,180 Z" fill="#84a900" />
              </svg>

              {/* Bottom-right Play/Action Icon */}
              <button
                type="button"
                onClick={() => (isRunning ? handleGiveUp() : setShowSessionControls((p) => !p))}
                title={isRunning ? 'Stop Session' : 'Quick Start Session'}
                style={styles.artPlayBtn}
              >
                {isRunning ? '■' : '↻'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. Current Action Card */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>Current Action</div>
          <div style={styles.actionBody}>
            <div style={styles.actionText}>
              {isRunning
                ? `Focusing on ${activeSkill?.skillName || 'Skill'}.... (${formatTime(secondsLeft)})`
                : 'Walking through the forest....'}
            </div>
            <div style={styles.progressTrack}>
              <div style={{ ...styles.progressFill, width: `${actionProgressPercent}%` }} />
            </div>
            {statusMessage && <div style={styles.warningText}>{statusMessage}</div>}
          </div>
        </div>

        {/* 3. Middle Row: Stats (Left) + Spotify (Right) */}
        <div style={styles.middleGrid}>
          {/* Stats Card */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>Stats</div>
            <div style={styles.statsBody}>
              <div style={styles.statsGrid}>
                {skills.map((skill) => {
                  const pct = Math.min(100, Math.round((skill.currentExp / skill.expToNextLevel) * 100));
                  const isSelected = Number(selectedSkillId) === skill.skillId;
                  return (
                    <div
                      key={skill.skillId}
                      onClick={() => !isRunning && setSelectedSkillId(skill.skillId)}
                      title="Click to select this skill for your next session"
                      style={{
                        ...styles.statRow,
                        backgroundColor: isSelected ? '#fef9c3' : 'transparent',
                        cursor: isRunning ? 'default' : 'pointer'
                      }}
                    >
                      <span style={styles.skillName}>{skill.skillName}</span>
                      <div style={styles.miniTrack}>
                        <div style={{ ...styles.miniFill, width: `${Math.max(pct, 6)}%` }} />
                      </div>
                      <span style={styles.lvlText}>Lvl {skill.currentLevel}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Spotify Card */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>Spotify</div>
            <div style={{ padding: '0.75rem' }}>
              <SpotifyWidget isRunning={isRunning} />
            </div>
          </div>
        </div>

        {/* 4. Start Session Bar */}
        {!isRunning ? (
          <div>
            <button
              type="button"
              onClick={() => setShowSessionControls((prev) => !prev)}
              style={styles.startBarBtn}
            >
              Start Session {activeSkill ? `(${activeSkill.skillName} • ${durationMinutes}m)` : ''}
            </button>

            {showSessionControls && (
              <div style={styles.sessionDrawer}>
                <div style={styles.drawerRow}>
                  <span style={{ fontSize: '0.85rem', color: '#4b5563', fontWeight: '600' }}>Duration:</span>
                  {[15, 25, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      style={{
                        ...styles.presetPill,
                        backgroundColor: durationMinutes === mins ? '#facc15' : '#ffffff',
                        fontWeight: durationMinutes === mins ? '700' : '500'
                      }}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
                <div style={styles.drawerRow}>
                  <button type="button" onClick={() => handleStart()} style={styles.confirmStartBtn}>
                    Begin Focus (+{durationMinutes * 10} EXP)
                  </button>
                  <button type="button" onClick={() => handleStart(5)} style={styles.demoBtn}>
                    5s Demo
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button type="button" onClick={handleGiveUp} style={styles.giveUpBarBtn}>
            Give Up (Forfeit EXP)
          </button>
        )}

        {/* 5. Bottom Row: Total Time Spent + Streak */}
        <div style={styles.bottomGrid}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>Total Time Spent</div>
            <div style={styles.bigMetricBody}>
              <span style={styles.bigMetricText}>{formatTotalHours(totalFocusMinutes)}</span>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>Streak</div>
            <div style={styles.bigMetricBody}>
              <span style={styles.bigMetricText}>{streakCount} 🔥</span>
            </div>
          </div>
        </div>
      </div>

      {/* Post-Session Proof & Loot Modal */}
      {reward && (
        <PostSessionModal
          user={user}
          reward={reward}
          onClose={() => setReward(null)}
          onPostSuccess={() => {
            setReward(null);
            loadDashboardData();
            onNavigateToCommunity();
          }}
        />
      )}
    </div>
  );
}

const styles = {
  // Full-height white canvas that centers the invisible framing card
  page: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: '100%',
    minHeight: '100vh',
    padding: '1.25rem 2rem 2rem'
  },
  // Invisible framing card matching the mockup's centered column width
  column: {
    width: '100%',
    maxWidth: '950px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem'
  },
  card: {
    backgroundColor: '#f7f7f7',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  cardHeader: {
    backgroundColor: '#eeeeee',
    padding: '0.45rem 1rem',
    textAlign: 'center',
    fontSize: '0.88rem',
    fontWeight: '500',
    color: '#374151',
    borderBottom: '1px solid #e5e7eb'
  },
  artBody: {
    padding: '0.65rem 1.15rem'
  },
  scenicWrapper: {
    position: 'relative',
    width: '100%',
    height: '185px',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  scenicSvg: {
    width: '100%',
    height: '100%',
    display: 'block'
  },
  artPlayBtn: {
    position: 'absolute',
    right: '10px',
    bottom: '8px',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: '2px solid #111827',
    backgroundColor: 'rgba(255,255,255,0.75)',
    color: '#111827',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionBody: {
    padding: '0.65rem 1.25rem 0.9rem',
    textAlign: 'center'
  },
  actionText: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '0.95rem',
    color: '#374151',
    marginBottom: '0.55rem'
  },
  progressTrack: {
    width: '100%',
    height: '13px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '999px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fcd34d',
    borderRadius: '999px',
    transition: 'width 0.4s ease'
  },
  warningText: {
    marginTop: '0.45rem',
    fontSize: '0.82rem',
    color: '#dc2626'
  },
  middleGrid: {
    display: 'grid',
    gridTemplateColumns: '1.9fr 1fr',
    gap: '0.85rem',
    alignItems: 'stretch',
    minHeight: '260px'
  },
  statsBody: {
    flex: 1,
    padding: '0.85rem 1rem',
    display: 'flex',
    alignItems: 'flex-start'
  },
  statsGrid: {
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.55rem 1rem'
  },
  statRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.3rem 0.4rem',
    borderRadius: '6px',
    transition: 'background-color 0.15s ease'
  },
  skillName: {
    fontSize: '0.88rem',
    color: '#374151',
    minWidth: '58px'
  },
  miniTrack: {
    flex: 1,
    height: '10px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '999px',
    overflow: 'hidden'
  },
  miniFill: {
    height: '100%',
    backgroundColor: '#fcd34d',
    borderRadius: '999px'
  },
  lvlText: {
    fontSize: '0.78rem',
    color: '#4b5563',
    minWidth: '32px',
    textAlign: 'right'
  },
  startBarBtn: {
    width: '100%',
    padding: '0.65rem 1rem',
    borderRadius: '10px',
    border: '1px solid #e5e7eb',
    backgroundColor: '#f3f4f6',
    color: '#111827',
    fontSize: '0.98rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  giveUpBarBtn: {
    width: '100%',
    padding: '0.65rem 1rem',
    borderRadius: '10px',
    border: '1px solid #fca5a5',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    fontSize: '0.98rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  sessionDrawer: {
    marginTop: '0.5rem',
    padding: '0.75rem 1rem',
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.5rem'
  },
  drawerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem'
  },
  presetPill: {
    padding: '0.35rem 0.7rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    color: '#1f2937',
    fontSize: '0.82rem',
    cursor: 'pointer'
  },
  confirmStartBtn: {
    padding: '0.4rem 0.95rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#facc15',
    color: '#111827',
    fontWeight: '700',
    fontSize: '0.84rem',
    cursor: 'pointer'
  },
  demoBtn: {
    padding: '0.4rem 0.8rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#374151',
    fontSize: '0.82rem',
    cursor: 'pointer'
  },
  // Slightly inset horizontally just like the bottom two cards in StudyVille.png
  bottomGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    padding: '0 0.75rem'
  },
  bigMetricBody: {
    padding: '2.35rem 1.25rem',
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bigMetricText: {
    fontSize: '2.85rem',
    fontWeight: '400',
    color: '#374151'
  }
};