import { useEffect, useState } from 'react';
import { getUserSkills, completeFocusSession, cancelFocusSession } from '../api/focusApi';
import PostSessionModal from '../components/PostSessionModal';
import SpotifyWidget from '../components/SpotifyWidget';

export default function FocusModePage({ user, onNavigateToCommunity }) {
  const [skills, setSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [reward, setReward] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchSkills = async () => {
    try {
      const res = await getUserSkills(user.userId);
      setSkills(res.data);
      if (res.data.length > 0 && !selectedSkillId) {
        setSelectedSkillId(res.data[0].skillId);
      }
    } catch (err) {
      console.error('Failed to load skills:', err);
    }
  };

  useEffect(() => {
    fetchSkills();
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

  const handleSelectDuration = (mins) => {
    if (isRunning) return;
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
    setReward(null);
    setStatusMessage('');
  };

  const handleStart = (customSeconds = null) => {
    setReward(null);
    setStatusMessage('');
    if (customSeconds !== null) {
      setSecondsLeft(customSeconds);
    } else {
      setSecondsLeft(durationMinutes * 60);
    }
    setIsRunning(true);
  };

  const handleSessionComplete = async () => {
    setIsRunning(false);
    try {
      const res = await completeFocusSession(user.userId, Number(selectedSkillId), durationMinutes);
      setReward(res.data);
      await fetchSkills();
    } catch (err) {
      setStatusMessage('Error saving session rewards.');
    }
  };

  const handleGiveUp = async () => {
    setIsRunning(false);
    setSecondsLeft(durationMinutes * 60);
    try {
      await cancelFocusSession(user.userId, Number(selectedSkillId), durationMinutes);
      setStatusMessage('Session abandoned. Potential EXP forfeited.');
    } catch (err) {
      setStatusMessage('Session cancelled.');
    }
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeSkill = skills.find((s) => s.skillId === Number(selectedSkillId));
  const expProgressPercent = activeSkill
    ? Math.min(100, Math.round((activeSkill.currentExp / activeSkill.expToNextLevel) * 100))
    : 0;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Skill Selector Dropdown */}
        <label style={styles.label}>Active Skill</label>
        <select
          value={selectedSkillId}
          onChange={(e) => setSelectedSkillId(e.target.value)}
          disabled={isRunning}
          style={styles.select}
        >
          {skills.map((s) => (
            <option key={s.skillId} value={s.skillId}>
              {s.skillName} — Lv. {s.currentLevel} ({s.currentExp}/{s.expToNextLevel} EXP)
            </option>
          ))}
        </select>

        {/* Active Skill EXP Bar */}
        {activeSkill && (
          <div style={styles.progressWrapper}>
            <div style={styles.progressTrack}>
              <div style={{ ...styles.progressFill, width: `${expProgressPercent}%` }} />
            </div>
            <span style={styles.progressText}>
              Lv. {activeSkill.currentLevel} • {activeSkill.currentExp} / {activeSkill.expToNextLevel} EXP
            </span>
          </div>
        )}

        {/* Timer Display */}
        <div style={styles.timerDisplay}>{formatTime(secondsLeft)}</div>
        <p style={styles.expPreview}>+{durationMinutes * 10} EXP on finish</p>

        {/* Duration Presets */}
        {!isRunning && (
          <div style={styles.presets}>
            {[15, 25, 45, 60].map((mins) => (
              <button
                key={mins}
                onClick={() => handleSelectDuration(mins)}
                style={{
                  ...styles.presetBtn,
                  backgroundColor: durationMinutes === mins ? '#7c3aed' : '#2a2a3c'
                }}
              >
                {mins}m
              </button>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div style={styles.actions}>
          {!isRunning ? (
            <>
              <button onClick={() => handleStart()} style={styles.startBtn}>
                Start Focus
              </button>
              <button onClick={() => handleStart(5)} style={styles.demoBtn} title="Runs a 5-second countdown for testing">
                5s Demo
              </button>
            </>
          ) : (
            <button onClick={handleGiveUp} style={styles.giveUpBtn}>
              Give Up (Forfeit EXP)
            </button>
          )}
        </div>

        {/* Status / Cancel Message */}
        {statusMessage && <div style={styles.warning}>{statusMessage}</div>}

        <SpotifyWidget isRunning="{isRunning}"/>

        {/* Reward Summary */}
        {reward && (
          <PostSessionModal
            user={user}
            reward={reward}
            onClose={() => setReward(null)}
            onPostSuccess={() => {
              setReward(null);
              fetchSkills();
              onNavigateToCommunity();
            }}
          />
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', padding: '2rem 1rem' },
  card: {
    width: '100%', maxWidth: '460px', padding: '2rem', borderRadius: '16px',
    backgroundColor: '#1e1e2e', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', textAlign: 'center'
  },
  label: { display: 'block', textAlign: 'left', fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.4rem' },
  select: {
    width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #374151',
    backgroundColor: '#12121a', color: '#fff', fontSize: '1rem', marginBottom: '0.75rem'
  },
  progressWrapper: { marginBottom: '1.5rem' },
  progressTrack: { width: '100%', height: '8px', backgroundColor: '#12121a', borderRadius: '999px', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#a78bfa', transition: 'width 0.3s ease' },
  progressText: { display: 'block', marginTop: '0.35rem', fontSize: '0.8rem', color: '#9ca3af' },
  timerDisplay: { fontSize: '4.5rem', fontWeight: 'bold', letterSpacing: '2px', margin: '0.5rem 0' },
  expPreview: { color: '#a78bfa', fontWeight: 'bold', margin: '0 0 1.5rem' },
  presets: { display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' },
  presetBtn: {
    padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 'bold'
  },
  actions: { display: 'flex', justifyContent: 'center', gap: '0.75rem' },
  startBtn: {
    padding: '0.8rem 1.8rem', borderRadius: '10px', border: 'none', backgroundColor: '#7c3aed',
    color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer'
  },
  demoBtn: {
    padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid #4b5563', backgroundColor: 'transparent',
    color: '#d1d5db', fontSize: '0.9rem', cursor: 'pointer'
  },
  giveUpBtn: {
    padding: '0.8rem 1.5rem', borderRadius: '10px', border: 'none', backgroundColor: '#dc2626',
    color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer'
  },
  warning: {
    marginTop: '1.25rem', padding: '0.75rem', borderRadius: '8px',
    backgroundColor: '#451a1a', color: '#fca5a5', fontSize: '0.9rem'
  },
  rewardBox: {
    marginTop: '1.25rem', padding: '1rem', borderRadius: '10px',
    backgroundColor: '#064e3b', color: '#ecfdf5', border: '1px solid #10b981'
  }
};