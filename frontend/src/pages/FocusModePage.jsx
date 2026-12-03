import { useEffect, useState } from 'react';
import { getUserSkills, completeFocusSession, cancelFocusSession } from '../api/focusApi';
import { getUserProfile } from '../api/profileApi';
import PostSessionModal from '../components/PostSessionModal';
import SpotifyWidget from '../components/SpotifyWidget';

export default function FocusModePage({ user, onNavigateToCommunity }) {
  const [skills, setSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState('');
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);

  // sessionActive = switches UI to Focus Period + Tasks view
  // isRunning = controls whether the countdown is actively ticking (Play / Pause)
  const [sessionActive, setSessionActive] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showSessionControls, setShowSessionControls] = useState(false);

  const [reward, setReward] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  // Tasks state for active session
  const [tasks, setTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState('');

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
    if (!sessionActive || !isRunning) return;

    if (secondsLeft <= 0) {
      handleSessionComplete();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionActive, isRunning, secondsLeft]);

  const handleSelectPreset = (mins) => {
    setDurationMinutes(mins);
    setCustomMinutes('');
  };

  const handleCustomChange = (e) => {
    const val = e.target.value;
    setCustomMinutes(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 300) {
      setDurationMinutes(parsed);
    }
  };

  const handleStart = (customSeconds = null) => {
    const validMins = Math.max(1, Number(durationMinutes) || 25);
    const secs = customSeconds !== null ? customSeconds : validMins * 60;
    setDurationMinutes(validMins);
    setReward(null);
    setStatusMessage('');
    setTotalDurationSeconds(secs);
    setSecondsLeft(secs);
    setShowSessionControls(false);
    setSessionActive(true);
    setIsRunning(true);
  };

  const handleSessionComplete = async () => {
    setIsRunning(false);
    setSessionActive(false);
    try {
      const res = await completeFocusSession(user.userId, Number(selectedSkillId), durationMinutes);
      setReward(res.data);
      await loadDashboardData();
    } catch {
      setStatusMessage('Error saving session rewards.');
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(totalDurationSeconds);
  };

  const handleGiveUp = async () => {
    setIsRunning(false);
    setSessionActive(false);
    setSecondsLeft(durationMinutes * 60);
    try {
      await cancelFocusSession(user.userId, Number(selectedSkillId), durationMinutes);
      setStatusMessage('Session abandoned. Potential EXP forfeited.');
    } catch {
      setStatusMessage('Session cancelled.');
    }
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    setTasks((prev) => [...prev, { id: Date.now(), text: trimmed, done: false }]);
    setNewTaskText('');
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatClockLabel = (totalSeconds) => {
    if (totalSeconds % 60 === 0 && totalSeconds >= 60) {
      return `${totalSeconds / 60} min`;
    }
    return formatTime(totalSeconds);
  };

  const formatTotalHours = (mins) => {
    if (mins < 60) return `${mins} mins`;
    const hrs = (mins / 60).toFixed(1).replace(/\.0$/, '');
    return `${hrs} ${hrs === '1' ? 'hour' : 'hours'}`;
  };

  const activeSkill = skills.find((s) => s.skillId === Number(selectedSkillId));
  const actionProgressPercent = sessionActive
    ? Math.min(100, Math.round(((totalDurationSeconds - secondsLeft) / totalDurationSeconds) * 100))
    : 50;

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
                <path d="M0,150 Q120,105 240,140 T480,130 T720,145 L800,140 L800,180 L0,180 Z" fill="#bef264" />
                <path d="M0,155 Q70,100 140,150 T280,135 T440,155 T600,130 T760,140 L800,150 L800,180 L0,180 Z" fill="#84a900" />
              </svg>

              <button
                type="button"
                onClick={() => (sessionActive ? handleGiveUp() : setShowSessionControls((p) => !p))}
                title={sessionActive ? 'End Session' : 'Quick Start Session'}
                style={styles.artPlayBtn}
              >
                {sessionActive ? '■' : '↻'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. Current Action Card */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>Current Action</div>
          <div style={styles.actionBody}>
            <div style={styles.actionText}>
              {sessionActive
                ? isRunning
                  ? `Focusing on ${activeSkill?.skillName || 'Skill'}....`
                  : `Paused (${activeSkill?.skillName || 'Skill'})`
                : 'Walking through the forest....'}
            </div>
            <div style={styles.progressTrack}>
              <div style={{ ...styles.progressFill, width: `${actionProgressPercent}%` }} />
            </div>
            {statusMessage && <div style={styles.warningText}>{statusMessage}</div>}
          </div>
        </div>

        {/* 3. Middle Row: Stats OR Focus Period (Left) + Spotify (Right) */}
        <div style={styles.middleGrid}>
          {!sessionActive ? (
            /* Idle: Stats Card */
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
                        onClick={() => setSelectedSkillId(skill.skillId)}
                        title="Click to select this skill for your next session"
                        style={{
                          ...styles.statRow,
                          backgroundColor: isSelected ? '#fef9c3' : 'transparent',
                          cursor: 'pointer'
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
          ) : (
            /* Active Session: Focus Period Card */
            <div style={styles.card}>
              <div style={styles.cardHeader}>Focus Period</div>
              <div style={styles.focusPeriodBody}>
                {/* Circular Tick-Mark Clock */}
                <div style={styles.clockContainer}>
                  <svg viewBox="0 0 200 200" style={styles.clockSvg}>
                    <circle cx="100" cy="100" r="92" fill="none" stroke="#111827" strokeWidth="2.5" />
                    {Array.from({ length: 60 }).map((_, i) => {
                      const angle = i * 6;
                      const isCardinal = i % 15 === 0;
                      if (isCardinal) {
                        return (
                          <polygon
                            key={i}
                            points="100,12 96,20 104,20"
                            fill="#111827"
                            transform={`rotate(${angle} 100 100)`}
                          />
                        );
                      }
                      return (
                        <line
                          key={i}
                          x1="100"
                          y1="12"
                          x2="100"
                          y2={i % 5 === 0 ? '18' : '16'}
                          stroke="#111827"
                          strokeWidth={i % 5 === 0 ? '2' : '1.2'}
                          transform={`rotate(${angle} 100 100)`}
                        />
                      );
                    })}
                  </svg>
                  <div style={styles.clockTimeText}>{formatClockLabel(secondsLeft)}</div>
                </div>

                {/* Right Controls: Play/Pause, Reset, Up Next, Give Up */}
                <div style={styles.focusControls}>
                  <button
                    type="button"
                    onClick={() => setIsRunning((prev) => !prev)}
                    style={styles.controlRowBtn}
                  >
                    <span style={styles.controlCircleIcon}>{isRunning ? '❚❚' : '▶'}</span>
                    <span>{isRunning ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetTimer}
                    style={styles.controlRowBtn}
                  >
                    <span style={styles.controlCircleIcon}>↺</span>
                    <span>Reset</span>
                  </button>

                  <div style={styles.upNextText}>Up next: 5 min break</div>

                  <button
                    type="button"
                    onClick={handleGiveUp}
                    style={styles.subtleGiveUpBtn}
                  >
                    Give Up (Forfeit EXP)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Spotify Card (Always Mounted) */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>Spotify</div>
            <div style={{ padding: '0.75rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <SpotifyWidget isRunning={isRunning} />
            </div>
          </div>
        </div>

        {/* 4 & 5. Idle Bottom (Start Session + Metrics) OR Active Bottom (Tasks Card) */}
        {!sessionActive ? (
          <>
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
                        onClick={() => handleSelectPreset(mins)}
                        style={{
                          ...styles.presetPill,
                          backgroundColor: durationMinutes === mins && !customMinutes ? '#facc15' : '#ffffff',
                          fontWeight: durationMinutes === mins && !customMinutes ? '700' : '500'
                        }}
                      >
                        {mins}m
                      </button>
                    ))}
                    <div style={styles.customInputWrap}>
                      <input
                        type="number"
                        min="1"
                        max="300"
                        value={customMinutes}
                        onChange={handleCustomChange}
                        placeholder="Custom"
                        style={styles.customInput}
                      />
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>min</span>
                    </div>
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
          </>
        ) : (
          /* Active Session: Tasks Card */
          <div style={styles.card}>
            <div style={styles.cardHeader}>Tasks</div>
            <div style={styles.tasksBody}>
              <form onSubmit={handleAddTask} style={styles.addTaskForm}>
                <span style={styles.taskPlaceholderBox} />
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add task"
                  style={styles.addTaskInput}
                />
                {newTaskText.trim() && (
                  <button type="submit" style={styles.addTaskBtn}>
                    Add
                  </button>
                )}
              </form>

              <div style={styles.taskList}>
                {tasks.map((task) => (
                  <div key={task.id} style={styles.taskItem}>
                    <label style={styles.taskLabel}>
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                        style={styles.taskCheckbox}
                      />
                      <span
                        style={{
                          textDecoration: task.done ? 'line-through' : 'none',
                          color: task.done ? '#9ca3af' : '#374151'
                        }}
                      >
                        {task.text}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      style={styles.deleteTaskBtn}
                      title="Remove task"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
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
  page: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: '100%',
    minHeight: '100vh',
    padding: '1.25rem 2rem 2rem'
  },
  column: {
    width: '100%',
    maxWidth: '940px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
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
    padding: '0.5rem 1rem',
    textAlign: 'center',
    fontSize: '0.94rem',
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
    minWidth: '64px'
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
  // Focus Period (Active Session)
  focusPeriodBody: {
    flex: 1,
    padding: '1.25rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    gap: '1.5rem'
  },
  clockContainer: {
    position: 'relative',
    width: '175px',
    height: '175px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  clockSvg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%'
  },
  clockTimeText: {
    fontSize: '2rem',
    fontWeight: '400',
    color: '#374151',
    letterSpacing: '0.5px'
  },
  focusControls: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '0.85rem'
  },
  controlRowBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.7rem',
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    fontSize: '0.95rem',
    color: '#4b5563',
    fontWeight: '500'
  },
  controlCircleIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#b5b5b5',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.9rem'
  },
  upNextText: {
    fontSize: '0.88rem',
    color: '#4b5563',
    marginTop: '0.2rem'
  },
  subtleGiveUpBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: '#dc2626',
    fontSize: '0.8rem',
    cursor: 'pointer',
    textDecoration: 'underline'
  },
  // Start Session Bar & Drawer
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
    gap: '0.65rem'
  },
  drawerRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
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
  customInputWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.3rem',
    marginLeft: '0.2rem'
  },
  customInput: {
    width: '72px',
    padding: '0.35rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#111827',
    fontSize: '0.82rem'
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
  // Idle Bottom Metrics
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
  },
  // Active Session Tasks Card
  tasksBody: {
    padding: '1rem 1.25rem',
    minHeight: '200px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem'
  },
  addTaskForm: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem'
  },
  taskPlaceholderBox: {
    width: '18px',
    height: '18px',
    borderRadius: '3px',
    backgroundColor: '#cccccc',
    flexShrink: 0
  },
  addTaskInput: {
    flex: 1,
    border: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.92rem',
    color: '#374151',
    outline: 'none'
  },
  addTaskBtn: {
    padding: '0.3rem 0.7rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#facc15',
    color: '#111827',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginTop: '0.25rem'
  },
  taskItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.35rem 0.25rem'
  },
  taskLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    fontSize: '0.92rem',
    cursor: 'pointer'
  },
  taskCheckbox: {
    width: '16px',
    height: '16px',
    cursor: 'pointer'
  },
  deleteTaskBtn: {
    background: 'none',
    border: 'none',
    color: '#9ca3af',
    fontSize: '1.1rem',
    cursor: 'pointer',
    padding: '0 0.25rem'
  }
};