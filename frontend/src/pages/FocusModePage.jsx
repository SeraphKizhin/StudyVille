import { useEffect, useState } from 'react';
import { getUserSkills, completeFocusSession, cancelFocusSession } from '../api/focusApi';
import { getUserProfile } from '../api/profileApi';
import { getVirtualWorldLogs, generateVirtualWorldLog } from '../api/worldApi';
import PostSessionModal from '../components/PostSessionModal';
import SpotifyWidget from '../components/SpotifyWidget';

function buildSessionSchedule(totalMins, shouldSkipBreaks, customSeconds = null) {
  if (customSeconds !== null) {
    return [{ type: 'focus', label: 'Focus Period', seconds: customSeconds }];
  }

  if (totalMins < 30 || shouldSkipBreaks) {
    return [{ type: 'focus', label: 'Focus Period', seconds: totalMins * 60 }];
  }

  const focusChunks = [];
  if (totalMins <= 60) {
    const first = Math.min(30, Math.round((totalMins * 2) / 3));
    focusChunks.push(first, totalMins - first);
  } else {
    let remaining = totalMins;
    while (remaining > 0) {
      const chunk = Math.min(30, remaining);
      focusChunks.push(chunk);
      remaining -= chunk;
    }
  }

  const totalPeriods = focusChunks.length;
  const schedule = [];

  focusChunks.forEach((mins, idx) => {
    schedule.push({
      type: 'focus',
      label: `Focus Period (${idx + 1}/${totalPeriods})`,
      seconds: mins * 60
    });
    if (idx < totalPeriods - 1) {
      schedule.push({
        type: 'break',
        label: `Break Time (${idx + 1}/${totalPeriods - 1})`,
        seconds: 5 * 60
      });
    }
  });

  return schedule;
}

export default function FocusModePage({ user, onNavigateToCommunity }) {
  const [skills, setSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState('');
  const [skipBreaks, setSkipBreaks] = useState(false);

  const [schedule, setSchedule] = useState([]);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);

  const [sessionActive, setSessionActive] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showSessionControls, setShowSessionControls] = useState(false);

  const [reward, setReward] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  const [tasks, setTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState('');

  const [showLogbook, setShowLogbook] = useState(false);
  const [notableOnly, setNotableOnly] = useState(false);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [pullingLog, setPullingLog] = useState(false);

  const currentPhase = schedule[phaseIndex] || null;
  const nextPhase = schedule[phaseIndex + 1] || null;
  const activeSkill = skills.find((s) => s.skillId === Number(selectedSkillId));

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

  const loadLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await getVirtualWorldLogs(user.userId);
      setLogs(res.data || []);
    } catch (err) {
      console.error('Failed to load logbook:', err);
    } finally {
      setLogsLoading(false);
    }
  };

  const handlePullCatalogLog = async () => {
    setPullingLog(true);
    try {
      const currentSkillName = activeSkill?.skillName || null;
      const res = await generateVirtualWorldLog(user.userId, currentSkillName);
      setLogs((prev) => [res.data, ...prev]);
    } catch (err) {
      console.error('Failed to pull catalog log:', err);
    } finally {
      setPullingLog(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user.userId]);

  useEffect(() => {
    if (showLogbook) {
      loadLogs();
    }
  }, [showLogbook, user.userId]);

  useEffect(() => {
    if (!sessionActive || !isRunning) return;

    if (secondsLeft <= 0) {
      if (phaseIndex < schedule.length - 1) {
        const nextIdx = phaseIndex + 1;
        setPhaseIndex(nextIdx);
        setTotalDurationSeconds(schedule[nextIdx].seconds);
        setSecondsLeft(schedule[nextIdx].seconds);
      } else {
        handleSessionComplete();
      }
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionActive, isRunning, secondsLeft, phaseIndex, schedule]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      handlePullCatalogLog();
    }, 60000);
    return () => clearInterval(interval);
  }, [isRunning, activeSkill]);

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
    const newSchedule = buildSessionSchedule(validMins, skipBreaks, customSeconds);

    setDurationMinutes(validMins);
    setSchedule(newSchedule);
    setPhaseIndex(0);
    setTotalDurationSeconds(newSchedule[0].seconds);
    setSecondsLeft(newSchedule[0].seconds);

    setReward(null);
    setStatusMessage('');
    setShowSessionControls(false);
    setSessionActive(true);
    setIsRunning(true);
  };

  const handleSkipCurrentBreak = () => {
    if (currentPhase?.type !== 'break' || !nextPhase) return;
    const nextIdx = phaseIndex + 1;
    setPhaseIndex(nextIdx);
    setTotalDurationSeconds(schedule[nextIdx].seconds);
    setSecondsLeft(schedule[nextIdx].seconds);
    setIsRunning(true);
  };

  const handleSessionComplete = async () => {
    setIsRunning(false);
    setSessionActive(false);
    setSchedule([]);
    setPhaseIndex(0);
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
    setSchedule([]);
    setPhaseIndex(0);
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

  const formatLogTime = (isoString) => {
    if (!isoString) return '--:--';
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const isNotableLog = (entry) => {
    if (typeof entry.notable === 'boolean') return entry.notable;
    const lower = (entry.logText || '').toLowerCase();
    return (
      lower.includes('(+') ||
      lower.includes('put on') ||
      lower.includes('level') ||
      lower.includes('unlocked') ||
      lower.includes('completed')
    );
  };

  const displayedLogs = notableOnly ? logs.filter((l) => isNotableLog(l)) : logs;

  const actionProgressPercent = sessionActive
    ? Math.min(100, Math.round(((totalDurationSeconds - secondsLeft) / totalDurationSeconds) * 100))
    : 50;

  const previewSchedule = buildSessionSchedule(durationMinutes, skipBreaks);
  const previewText = previewSchedule
    .map((p) => `${Math.round(p.seconds / 60)}m ${p.type === 'break' ? 'break' : 'focus'}`)
    .join(' → ');

  const getUpNextLabel = () => {
    if (!nextPhase) return 'Up next: Session complete';
    const mins = Math.round(nextPhase.seconds / 60);
    return nextPhase.type === 'break'
      ? `Up next: ${mins} min break`
      : `Up next: ${mins} min focus`;
  };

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

              {/* Bottom-right Replay / Logbook Toggle Button */}
              <button
                type="button"
                onClick={() => setShowLogbook((prev) => !prev)}
                title={showLogbook ? 'Back to Focus Dashboard' : 'Open Logbook'}
                style={{
                  ...styles.artPlayBtn,
                  backgroundColor: showLogbook ? '#fef08a' : 'rgba(255,255,255,0.85)'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                  <polyline points="21 3 21 9 15 9" />
                  <polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="#111827" stroke="none" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Logbook View */}
        {showLogbook && (
          <div style={styles.card}>
            <div style={styles.logbookHeader}>
              <button
                type="button"
                onClick={() => setNotableOnly((prev) => !prev)}
                style={{
                  ...styles.notableBtn,
                  backgroundColor: notableOnly ? 'var(--accent)' : 'var(--bg-input)',
                  color: notableOnly ? 'var(--accent-text)' : 'var(--text-secondary)',
                  borderColor: notableOnly ? 'var(--accent-hover)' : 'var(--border-strong)',
                  fontWeight: notableOnly ? '600' : '500'
                }}
              >
                Notable Events
              </button>
              <span>Logbook</span>
              <button
                type="button"
                onClick={handlePullCatalogLog}
                disabled={pullingLog}
                style={styles.pullLogBtn}
              >
                {pullingLog ? '...' : '+ Check Villager'}
              </button>
            </div>

            <div style={styles.logbookBody}>
              {logsLoading ? (
                <div style={styles.logEmpty}>Loading entries...</div>
              ) : displayedLogs.length === 0 ? (
                <div style={styles.logEmpty}>
                  {notableOnly
                    ? 'No notable events yet. Complete a focus session or equip an item!'
                    : 'No logbook entries yet.'}
                </div>
              ) : (
                displayedLogs.map((entry) => (
                  <div key={entry.logId} style={styles.logRow}>
                    <span style={styles.logTime}>{formatLogTime(entry.generatedAt)}</span>
                    <span style={styles.logText}>{entry.logText}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Main Dashboard Sections (kept mounted so timer & Spotify stay active) */}
        <div style={{ display: showLogbook ? 'none' : 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* 2. Current Action Card */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>Current Action</div>
            <div style={styles.actionBody}>
              <div style={styles.actionText}>
                {sessionActive
                  ? currentPhase?.type === 'break'
                    ? isRunning
                      ? 'Taking a short break....'
                      : 'Break paused'
                    : isRunning
                      ? `Focusing on ${activeSkill?.skillName || 'Skill'}....`
                      : `Paused (${activeSkill?.skillName || 'Skill'})`
                  : 'Walking through the forest....'}
              </div>
              <div style={styles.progressTrack}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${actionProgressPercent}%`,
                    backgroundColor: currentPhase?.type === 'break' ? '#86efac' : '#fcd34d'
                  }}
                />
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
                            backgroundColor: isSelected ? 'var(--bg-selected)' : 'transparent',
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
              /* Active Session: Focus Period / Break Card */
              <div style={styles.card}>
                <div style={styles.cardHeader}>{currentPhase?.label || 'Focus Period'}</div>
                <div style={styles.focusPeriodBody}>
                  {/* Circular Tick-Mark Clock */}
                  <div style={styles.clockContainer}>
                    <svg viewBox="0 0 200 200" style={styles.clockSvg}>
                      <circle cx="100" cy="100" r="92" fill="none" stroke="var(--text-primary)" strokeWidth="2.5" />
                      {Array.from({ length: 60 }).map((_, i) => {
                        const angle = i * 6;
                        const isCardinal = i % 15 === 0;
                        if (isCardinal) {
                          return (
                            <polygon
                              key={i}
                              points="100,12 96,20 104,20"
                              fill="var(--text-primary)"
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
                            stroke="var(--text-primary)"
                            strokeWidth={i % 5 === 0 ? '2' : '1.2'}
                            transform={`rotate(${angle} 100 100)`}
                          />
                        );
                      })}
                    </svg>
                    <div style={styles.clockTimeText}>{formatClockLabel(secondsLeft)}</div>
                  </div>

                  {/* Right Controls */}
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

                    {currentPhase?.type === 'break' && (
                      <button
                        type="button"
                        onClick={handleSkipCurrentBreak}
                        style={styles.skipBreakBtn}
                      >
                        Skip Break →
                      </button>
                    )}

                    <div style={styles.upNextText}>{getUpNextLabel()}</div>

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
                    <div style={styles.drawerTop}>
                      <div style={styles.drawerRow}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Duration:</span>
                        {[15, 25, 30, 45, 60].map((mins) => {
                          const active = durationMinutes === mins && !customMinutes;
                          return (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => handleSelectPreset(mins)}
                              style={{
                                ...styles.presetPill,
                                backgroundColor: active ? 'var(--accent)' : 'var(--bg-input)',
                                color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                                fontWeight: active ? '700' : '500'
                              }}
                            >
                              {mins}m
                            </button>
                          );
                        })}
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
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>min</span>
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

                    {/* Break Preview & Skip Breaks Option */}
                    <div style={styles.breakOptionRow}>
                      <label style={styles.skipLabel}>
                        <input
                          type="checkbox"
                          checked={skipBreaks}
                          onChange={(e) => setSkipBreaks(e.target.checked)}
                          disabled={durationMinutes < 30}
                        />
                        <span>Skip breaks</span>
                      </label>
                      <span style={styles.breakPreviewText}>
                        {durationMinutes < 30
                          ? 'No breaks for sessions under 30m'
                          : skipBreaks
                            ? `1 continuous ${durationMinutes}m focus period`
                            : `Schedule: ${previewText}`}
                      </span>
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
                            color: task.done ? 'var(--text-muted)' : 'var(--text-secondary)'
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
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  cardHeader: {
    backgroundColor: 'var(--bg-card-header)',
    padding: '0.5rem 1rem',
    textAlign: 'center',
    fontSize: '0.94rem',
    fontWeight: '500',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-color)'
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
    color: '#111827',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  logbookHeader: {
    position: 'relative',
    backgroundColor: 'var(--bg-card-header)',
    padding: '0.55rem 1rem',
    textAlign: 'center',
    fontSize: '0.94rem',
    fontWeight: '500',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  notableBtn: {
    position: 'absolute',
    left: '12px',
    padding: '0.2rem 0.65rem',
    borderRadius: '999px',
    border: '1px solid var(--border-strong)',
    fontSize: '0.78rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  },
  pullLogBtn: {
    position: 'absolute',
    right: '12px',
    padding: '0.2rem 0.65rem',
    borderRadius: '999px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    fontSize: '0.78rem',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    cursor: 'pointer'
  },
  logbookBody: {
    padding: '1.35rem 1.25rem',
    minHeight: '520px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  logRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1.5rem',
    fontSize: '0.92rem',
    lineHeight: 1.45,
    color: 'var(--text-secondary)'
  },
  logTime: {
    color: 'var(--text-muted)',
    fontVariantNumeric: 'tabular-nums',
    minWidth: '46px',
    flexShrink: 0
  },
  logText: {
    flex: 1,
    textAlign: 'left'
  },
  logEmpty: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    textAlign: 'center',
    marginTop: '2rem'
  },
  actionBody: {
    padding: '0.65rem 1.25rem 0.9rem',
    textAlign: 'center'
  },
  actionText: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.55rem'
  },
  progressTrack: {
    width: '100%',
    height: '13px',
    backgroundColor: 'var(--bg-subtle)',
    border: '1px solid var(--border-strong)',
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
    color: 'var(--danger)'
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
    color: 'var(--text-primary)',
    minWidth: '64px'
  },
  miniTrack: {
    flex: 1,
    height: '10px',
    backgroundColor: 'var(--bg-subtle)',
    border: '1px solid var(--border-strong)',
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
    color: 'var(--text-muted)',
    minWidth: '32px',
    textAlign: 'right'
  },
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
    color: 'var(--text-primary)',
    letterSpacing: '0.5px'
  },
  focusControls: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '0.75rem'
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
    color: 'var(--text-secondary)',
    fontWeight: '500'
  },
  controlCircleIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: 'var(--text-muted)',
    color: 'var(--bg-page)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.9rem'
  },
  skipBreakBtn: {
    padding: '0.35rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '0.82rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  upNextText: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    marginTop: '0.15rem'
  },
  subtleGiveUpBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: 'var(--danger)',
    fontSize: '0.8rem',
    cursor: 'pointer',
    textDecoration: 'underline'
  },
  startBarBtn: {
    width: '100%',
    padding: '0.65rem 1rem',
    borderRadius: '10px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-subtle)',
    color: 'var(--text-primary)',
    fontSize: '0.98rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  sessionDrawer: {
    marginTop: '0.5rem',
    padding: '0.85rem 1rem',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem'
  },
  drawerTop: {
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
    border: '1px solid var(--border-strong)',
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
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '0.82rem'
  },
  confirmStartBtn: {
    padding: '0.4rem 0.95rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-text)',
    fontWeight: '700',
    fontSize: '0.84rem',
    cursor: 'pointer'
  },
  demoBtn: {
    padding: '0.4rem 0.8rem',
    borderRadius: '6px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-secondary)',
    fontSize: '0.82rem',
    cursor: 'pointer'
  },
  breakOptionRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.5rem',
    paddingTop: '0.5rem',
    borderTop: '1px solid var(--border-color)',
    fontSize: '0.82rem',
    color: 'var(--text-secondary)'
  },
  skipLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    cursor: 'pointer',
    fontWeight: '500'
  },
  breakPreviewText: {
    color: 'var(--text-muted)'
  },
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
    color: 'var(--text-primary)'
  },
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
    backgroundColor: 'var(--border-strong)',
    flexShrink: 0
  },
  addTaskInput: {
    flex: 1,
    border: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.92rem',
    color: 'var(--text-primary)',
    outline: 'none'
  },
  addTaskBtn: {
    padding: '0.3rem 0.7rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-text)',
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
    color: 'var(--text-muted)',
    fontSize: '1.1rem',
    cursor: 'pointer',
    padding: '0 0.25rem'
  }
};